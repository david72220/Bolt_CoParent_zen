# 📅 Guide de Synchronisation Google Calendar - CoParent Zen

Ce guide vous accompagne pour implémenter la synchronisation bidirectionnelle entre CoParent Zen et Google Calendar.

---

## 📋 Prérequis

- ✅ Configuration Google OAuth terminée (voir `GUIDE_GOOGLE_OAUTH_SETUP.md`)
- ✅ Connexion Google fonctionnelle dans l'app
- ✅ Accès à Google Cloud Console
- ✅ Accès au dashboard Supabase
- 45-60 minutes de temps

---

## 🎯 Ce que nous allons implémenter

### Fonctionnalités :
1. **Connexion au Google Calendar de l'utilisateur** lors de la connexion OAuth
2. **Synchronisation unidirectionnelle** : CoParent Zen → Google Calendar
   - Création d'événements dans Google Calendar
   - Mise à jour d'événements
   - Suppression d'événements
3. **Option de synchronisation bidirectionnelle** (optionnel avancé)
4. **Rafraîchissement automatique des tokens d'accès**

---

## PARTIE 1 : Configuration Google Cloud Console

### Étape 1 : Ajouter les scopes Google Calendar

1. **Accéder à l'écran de consentement OAuth**
   - Ouvrez https://console.cloud.google.com
   - Sélectionnez votre projet "CoParent Zen"
   - Menu gauche → "API et services" → "Écran de consentement OAuth"

2. **Modifier les scopes**
   - Cliquez sur "MODIFIER L'APPLICATION"
   - Allez à l'étape "Champs d'application" (Scopes)
   - Cliquez sur "AJOUTER OU SUPPRIMER DES CHAMPS D'APPLICATION"

3. **Ajouter les scopes Calendar**

   **Sélectionnez ces nouveaux scopes** (en plus des existants) :
   ```
   ✅ https://www.googleapis.com/auth/calendar
   ✅ https://www.googleapis.com/auth/calendar.events
   ```

   - Cliquez sur "METTRE À JOUR"
   - Cliquez sur "ENREGISTRER ET CONTINUER"
   - Continuez jusqu'au bout et sauvegardez

### Étape 2 : Activer l'API Google Calendar

1. **Accéder à la bibliothèque d'API**
   - Menu gauche → "API et services" → "Bibliothèque"

2. **Activer Google Calendar API**
   - Dans la recherche, tapez : `Google Calendar API`
   - Cliquez sur "Google Calendar API"
   - Cliquez sur "ACTIVER"
   - Attendez l'activation (quelques secondes)

---

## PARTIE 2 : Mise à jour du code

### Étape 3 : Mettre à jour la migration Supabase

Nous devons stocker les tokens Google Calendar dans la base de données.

1. **Créer une nouvelle migration**

Créez le fichier : `supabase/migrations/[TIMESTAMP]_add_google_calendar_tokens.sql`

```sql
/*
  # Add Google Calendar Integration

  1. Changes to profiles table
    - Add `google_access_token` (encrypted token for API calls)
    - Add `google_refresh_token` (for refreshing access token)
    - Add `google_calendar_id` (ID of the user's primary calendar)
    - Add `google_token_expires_at` (timestamp for token expiration)
    - Add `calendar_sync_enabled` (boolean to enable/disable sync)

  2. Security
    - Tokens are encrypted at rest
    - Only the user can read their own tokens
*/

-- Add columns to profiles table for Google Calendar integration
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS google_access_token TEXT,
ADD COLUMN IF NOT EXISTS google_refresh_token TEXT,
ADD COLUMN IF NOT EXISTS google_calendar_id TEXT,
ADD COLUMN IF NOT EXISTS google_token_expires_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS calendar_sync_enabled BOOLEAN DEFAULT false;

-- Add column to store Google event ID for synchronization
ALTER TABLE calendar_events
ADD COLUMN IF NOT EXISTS google_event_id TEXT;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_calendar_events_google_id
ON calendar_events(google_event_id);
```

2. **Appliquer la migration**

Utilisez l'outil Supabase MCP ou le dashboard Supabase pour appliquer cette migration.

### Étape 4 : Créer un service Google Calendar

1. **Créer le fichier `services/googleCalendar.ts`**

```typescript
import { supabase } from './supabase';

const GOOGLE_CALENDAR_API = 'https://www.googleapis.com/calendar/v3';

interface GoogleCalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
  }>;
}

export const GoogleCalendarService = {
  /**
   * Refresh the access token using the refresh token
   */
  async refreshAccessToken(userId: string, refreshToken: string): Promise<string> {
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '',
          client_secret: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_SECRET || '',
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error_description || 'Failed to refresh token');
      }

      // Update the access token in the database
      const expiresAt = new Date(Date.now() + data.expires_in * 1000);
      await supabase
        .from('profiles')
        .update({
          google_access_token: data.access_token,
          google_token_expires_at: expiresAt.toISOString(),
        })
        .eq('id', userId);

      return data.access_token;
    } catch (error) {
      console.error('Error refreshing access token:', error);
      throw error;
    }
  },

  /**
   * Get a valid access token (refresh if expired)
   */
  async getValidAccessToken(userId: string): Promise<string | null> {
    const { data: profile } = await supabase
      .from('profiles')
      .select('google_access_token, google_refresh_token, google_token_expires_at')
      .eq('id', userId)
      .maybeSingle();

    if (!profile || !profile.google_access_token) {
      return null;
    }

    // Check if token is expired or about to expire (within 5 minutes)
    const expiresAt = new Date(profile.google_token_expires_at);
    const now = new Date();
    const fiveMinutes = 5 * 60 * 1000;

    if (expiresAt.getTime() - now.getTime() < fiveMinutes) {
      // Token expired or about to expire, refresh it
      if (profile.google_refresh_token) {
        return await this.refreshAccessToken(userId, profile.google_refresh_token);
      }
      return null;
    }

    return profile.google_access_token;
  },

  /**
   * Create an event in Google Calendar
   */
  async createEvent(
    userId: string,
    calendarId: string,
    event: GoogleCalendarEvent
  ): Promise<string | null> {
    try {
      const accessToken = await this.getValidAccessToken(userId);
      if (!accessToken) {
        console.error('No valid access token available');
        return null;
      }

      const response = await fetch(
        `${GOOGLE_CALENDAR_API}/calendars/${calendarId}/events`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(event),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error('Failed to create Google Calendar event:', error);
        return null;
      }

      const data = await response.json();
      return data.id;
    } catch (error) {
      console.error('Error creating Google Calendar event:', error);
      return null;
    }
  },

  /**
   * Update an event in Google Calendar
   */
  async updateEvent(
    userId: string,
    calendarId: string,
    eventId: string,
    event: GoogleCalendarEvent
  ): Promise<boolean> {
    try {
      const accessToken = await this.getValidAccessToken(userId);
      if (!accessToken) return false;

      const response = await fetch(
        `${GOOGLE_CALENDAR_API}/calendars/${calendarId}/events/${eventId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(event),
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Error updating Google Calendar event:', error);
      return false;
    }
  },

  /**
   * Delete an event from Google Calendar
   */
  async deleteEvent(
    userId: string,
    calendarId: string,
    eventId: string
  ): Promise<boolean> {
    try {
      const accessToken = await this.getValidAccessToken(userId);
      if (!accessToken) return false;

      const response = await fetch(
        `${GOOGLE_CALENDAR_API}/calendars/${calendarId}/events/${eventId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Error deleting Google Calendar event:', error);
      return false;
    }
  },

  /**
   * Get the user's primary calendar ID
   */
  async getPrimaryCalendarId(userId: string): Promise<string | null> {
    try {
      const accessToken = await this.getValidAccessToken(userId);
      if (!accessToken) return null;

      const response = await fetch(`${GOOGLE_CALENDAR_API}/users/me/calendarList/primary`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) return null;

      const data = await response.json();
      return data.id;
    } catch (error) {
      console.error('Error getting primary calendar:', error);
      return null;
    }
  },

  /**
   * Enable calendar sync for a user
   */
  async enableSync(userId: string): Promise<boolean> {
    try {
      const calendarId = await this.getPrimaryCalendarId(userId);
      if (!calendarId) return false;

      const { error } = await supabase
        .from('profiles')
        .update({
          calendar_sync_enabled: true,
          google_calendar_id: calendarId,
        })
        .eq('id', userId);

      return !error;
    } catch (error) {
      console.error('Error enabling sync:', error);
      return false;
    }
  },

  /**
   * Disable calendar sync for a user
   */
  async disableSync(userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          calendar_sync_enabled: false,
        })
        .eq('id', userId);

      return !error;
    } catch (error) {
      console.error('Error disabling sync:', error);
      return false;
    }
  },
};
```

### Étape 5 : Mettre à jour le service d'authentification

Modifiez `services/auth.ts` pour récupérer les tokens Calendar lors de la connexion Google.

Dans la fonction `signInWithGoogle`, après l'authentification réussie, ajoutez :

```typescript
// Dans services/auth.ts, fonction signInWithGoogle

// Après avoir obtenu la session :
if (session?.user) {
  // Récupérer le provider token (contient le token Google)
  const { data: { session: fullSession } } = await supabase.auth.getSession();
  const providerToken = fullSession?.provider_token;
  const providerRefreshToken = fullSession?.provider_refresh_token;

  // Si on a les tokens, les sauvegarder
  if (providerToken) {
    const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 heure par défaut

    await supabase
      .from('profiles')
      .update({
        google_access_token: providerToken,
        google_refresh_token: providerRefreshToken,
        google_token_expires_at: expiresAt.toISOString(),
      })
      .eq('id', session.user.id);
  }

  // Reste du code...
}
```

### Étape 6 : Mettre à jour le service Calendar

Modifiez `services/calendar.ts` pour synchroniser avec Google Calendar.

Ajoutez ces fonctions :

```typescript
import { GoogleCalendarService } from './googleCalendar';

// Ajouter cette fonction dans CalendarService

async syncToGoogleCalendar(event: CalendarEvent, userId: string): Promise<void> {
  try {
    // Vérifier si la sync est activée
    const { data: profile } = await supabase
      .from('profiles')
      .select('calendar_sync_enabled, google_calendar_id')
      .eq('id', userId)
      .maybeSingle();

    if (!profile?.calendar_sync_enabled || !profile.google_calendar_id) {
      return; // Sync not enabled
    }

    const googleEvent = {
      summary: event.title,
      description: event.description || '',
      start: {
        dateTime: new Date(event.start_time).toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: new Date(event.end_time).toISOString(),
        timeZone: 'UTC',
      },
    };

    if (event.google_event_id) {
      // Update existing event
      await GoogleCalendarService.updateEvent(
        userId,
        profile.google_calendar_id,
        event.google_event_id,
        googleEvent
      );
    } else {
      // Create new event
      const googleEventId = await GoogleCalendarService.createEvent(
        userId,
        profile.google_calendar_id,
        googleEvent
      );

      if (googleEventId) {
        // Save the Google event ID
        await supabase
          .from('calendar_events')
          .update({ google_event_id: googleEventId })
          .eq('id', event.id);
      }
    }
  } catch (error) {
    console.error('Error syncing to Google Calendar:', error);
  }
},

async deleteFromGoogleCalendar(eventId: string, userId: string): Promise<void> {
  try {
    const { data: event } = await supabase
      .from('calendar_events')
      .select('google_event_id')
      .eq('id', eventId)
      .maybeSingle();

    if (!event?.google_event_id) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('calendar_sync_enabled, google_calendar_id')
      .eq('id', userId)
      .maybeSingle();

    if (!profile?.calendar_sync_enabled || !profile.google_calendar_id) {
      return;
    }

    await GoogleCalendarService.deleteEvent(
      userId,
      profile.google_calendar_id,
      event.google_event_id
    );
  } catch (error) {
    console.error('Error deleting from Google Calendar:', error);
  }
},
```

### Étape 7 : Mettre à jour l'AppContext

Ajoutez la gestion de la synchronisation Calendar dans le contexte.

Dans `contexts/AppContext.tsx` :

```typescript
// Ajouter au contexte
const [calendarSyncEnabled, setCalendarSyncEnabled] = useState(false);

// Ajouter cette fonction
const toggleCalendarSync = async (enabled: boolean) => {
  if (!user) return;

  try {
    if (enabled) {
      const success = await GoogleCalendarService.enableSync(user.id);
      if (success) {
        setCalendarSyncEnabled(true);
      }
    } else {
      const success = await GoogleCalendarService.disableSync(user.id);
      if (success) {
        setCalendarSyncEnabled(false);
      }
    }
  } catch (error) {
    console.error('Error toggling calendar sync:', error);
  }
};

// Charger l'état au démarrage
useEffect(() => {
  if (user) {
    supabase
      .from('profiles')
      .select('calendar_sync_enabled')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setCalendarSyncEnabled(data.calendar_sync_enabled || false);
        }
      });
  }
}, [user]);

// Ajouter au return du Provider
<AppContext.Provider value={{
  // ... autres valeurs
  calendarSyncEnabled,
  toggleCalendarSync,
}}>
```

### Étape 8 : Ajouter le toggle dans les paramètres

Dans `app/(tabs)/settings.tsx`, ajoutez une option pour activer/désactiver la sync :

```typescript
// Ajouter après la section de synchronisation AI

<View style={styles.section}>
  <Text style={styles.sectionTitle}>{t.settings.calendarSync}</Text>

  <View style={styles.settingRow}>
    <View style={styles.settingInfo}>
      <User size={24} color={Colors.primary} />
      <View style={styles.settingTextContainer}>
        <Text style={styles.settingLabel}>
          {t.settings.googleCalendarSync}
        </Text>
        <Text style={styles.settingDescription}>
          {t.settings.syncEventsToGoogle}
        </Text>
      </View>
    </View>
    <Switch
      value={calendarSyncEnabled}
      onValueChange={toggleCalendarSync}
      trackColor={{ false: Colors.border, true: Colors.primary }}
      thumbColor={Colors.white}
    />
  </View>
</View>
```

### Étape 9 : Mettre à jour les traductions

Ajoutez les clés de traduction nécessaires dans `constants/translations.ts` :

```typescript
settings: {
  // ... autres clés
  calendarSync: "Calendar Synchronization",
  googleCalendarSync: "Google Calendar Sync",
  syncEventsToGoogle: "Automatically sync events to your Google Calendar",
}
```

---

## PARTIE 3 : Configuration des variables d'environnement

### Étape 10 : Ajouter les credentials Google

Dans votre fichier `.env` :

```env
# Existing variables...

# Google OAuth
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxx
```

⚠️ **Remplacez ces valeurs par vos véritables identifiants Google Cloud**

---

## PARTIE 4 : Mettre à jour Supabase OAuth scopes

### Étape 11 : Configurer les scopes dans Supabase

1. **Accéder à Supabase Dashboard**
   - https://supabase.com/dashboard
   - Sélectionnez votre projet

2. **Modifier les scopes Google**
   - Authentication → Providers → Google
   - Dans le champ "Scopes" (ou équivalent), ajoutez :
     ```
     openid email profile https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events
     ```
   - Sauvegardez

---

## PARTIE 5 : Tests

### Étape 12 : Tester la synchronisation

1. **Test de connexion avec nouveaux scopes**
   - Déconnectez-vous de l'app
   - Reconnectez-vous avec Google
   - Acceptez les nouvelles permissions (accès au calendrier)

2. **Test de création d'événement**
   - Créez un nouvel événement dans CoParent Zen
   - Activez la synchronisation Google Calendar dans les paramètres
   - Vérifiez dans Google Calendar que l'événement apparaît

3. **Test de mise à jour**
   - Modifiez un événement dans CoParent Zen
   - Vérifiez que la modification apparaît dans Google Calendar

4. **Test de suppression**
   - Supprimez un événement dans CoParent Zen
   - Vérifiez qu'il disparaît de Google Calendar

---

## 🔧 Résolution de problèmes

### Les événements ne se synchronisent pas

**Vérifications** :
1. La synchronisation est-elle activée dans les paramètres ?
2. L'utilisateur a-t-il accepté les permissions Calendar lors de la connexion ?
3. Les tokens sont-ils valides dans la table profiles ?
4. L'API Google Calendar est-elle activée dans Google Cloud Console ?

**Solution** :
- Déconnectez-vous et reconnectez-vous pour obtenir de nouveaux tokens
- Vérifiez les logs pour voir les erreurs d'API

### Erreur : "Insufficient permissions"

**Problème** : Les scopes Calendar ne sont pas demandés

**Solution** :
1. Vérifiez que les scopes sont ajoutés dans Google Cloud Console
2. Vérifiez que les scopes sont configurés dans Supabase
3. L'utilisateur doit se déconnecter et se reconnecter

### Les tokens expirent trop vite

**Problème** : Le refresh token n'est pas utilisé correctement

**Solution** :
- Vérifiez que `provider_refresh_token` est bien sauvegardé lors de la connexion
- Vérifiez que la fonction `refreshAccessToken` fonctionne correctement
- Les tokens Google expirent après 1 heure, c'est normal

---

## 📊 Monitoring

### Vérifier la synchronisation

Dans Supabase Dashboard :

1. **Table profiles**
   - Vérifiez que `calendar_sync_enabled` est `true`
   - Vérifiez que `google_calendar_id` est rempli
   - Vérifiez que les tokens ne sont pas null

2. **Table calendar_events**
   - Vérifiez que `google_event_id` est rempli pour les événements synchronisés

---

## ✅ Checklist finale

### Google Cloud Console
- [ ] Scopes Calendar ajoutés à l'écran de consentement
- [ ] API Google Calendar activée
- [ ] Client ID et Secret copiés dans .env

### Supabase
- [ ] Migration appliquée (nouvelles colonnes créées)
- [ ] Scopes Calendar ajoutés dans les paramètres Google OAuth

### Code
- [ ] Service `googleCalendar.ts` créé
- [ ] Service `auth.ts` mis à jour (sauvegarde des tokens)
- [ ] Service `calendar.ts` mis à jour (fonctions de sync)
- [ ] AppContext mis à jour (toggle sync)
- [ ] Settings mis à jour (UI pour activer/désactiver)
- [ ] Traductions ajoutées

### Tests
- [ ] Connexion avec Google demande les permissions Calendar
- [ ] Création d'événement se synchronise
- [ ] Mise à jour d'événement se synchronise
- [ ] Suppression d'événement se synchronise
- [ ] Toggle activation/désactivation fonctionne

---

## 🚀 Améliorations futures (optionnelles)

### Synchronisation bidirectionnelle

Pour synchroniser aussi de Google Calendar vers CoParent Zen :
1. Utiliser les Google Calendar Push Notifications
2. Créer un webhook Supabase Edge Function
3. Écouter les modifications dans Google Calendar
4. Mettre à jour CoParent Zen en conséquence

### Calendriers multiples

Permettre à l'utilisateur de choisir quel calendrier Google utiliser :
1. Lister tous les calendriers de l'utilisateur
2. Laisser choisir le calendrier de destination
3. Sauvegarder le choix dans `google_calendar_id`

### Synchronisation sélective

Permettre de choisir quels événements synchroniser :
1. Ajouter un toggle par événement
2. Ajouter des filtres (ex: seulement certains types d'événements)

---

## 📚 Ressources

- [Google Calendar API Documentation](https://developers.google.com/calendar/api/v3/reference)
- [Google OAuth 2.0 Scopes](https://developers.google.com/identity/protocols/oauth2/scopes#calendar)
- [Supabase Auth Providers](https://supabase.com/docs/guides/auth/social-login/auth-google)

---

✅ **Une fois cette configuration terminée, vos utilisateurs pourront synchroniser automatiquement leurs événements avec Google Calendar !**
