# 🔐 Configuration Google OAuth pour CoParent Zen

Ce guide détaille comment configurer l'authentification Google (connexion avec le compte Google du téléphone) pour votre application CoParent Zen.

---

## 📋 Vue d'ensemble

L'authentification Google OAuth permet aux utilisateurs de :
- ✅ Se connecter avec leur compte Google déjà connecté sur le téléphone
- ✅ Éviter de créer un nouveau mot de passe
- ✅ Inscription plus rapide en un seul clic
- ✅ Plus sécurisé (gestion par Google)

---

## 🎯 CE QUI A ÉTÉ FAIT CÔTÉ CODE

✅ **Service d'authentification Google** (`services/auth.ts`)
- Fonction `signInWithGoogle()` ajoutée
- Gère la création automatique du profil

✅ **Bouton "Se connecter avec Google"** (`app/auth/login.tsx`)
- Ajouté sur l'écran de connexion
- Design professionnel avec logo Google
- Fonctionne en mode inscription ET connexion

✅ **Packages installés**
- `expo-auth-session` : Gère le flux OAuth
- `expo-web-browser` : Ouvre le navigateur pour l'authentification

---

## 🔧 CONFIGURATION REQUISE

Vous devez configurer **2 choses** :

1. **Google Cloud Console** - Créer les identifiants OAuth
2. **Supabase Dashboard** - Activer le provider Google avec ces identifiants

---

## 📝 ÉTAPE 1 : Créer un projet Google Cloud

### 1. Accédez à Google Cloud Console

- Allez sur https://console.cloud.google.com
- Connectez-vous avec un compte Google (idéalement `accueil.coparent.zen@gmail.com`)

### 2. Créez un nouveau projet

1. Cliquez sur le sélecteur de projet en haut (à côté de "Google Cloud")
2. Cliquez sur **"NOUVEAU PROJET"**
3. Remplissez les informations :
   ```
   Nom du projet : CoParent Zen
   Organisation : (laissez vide si vous n'en avez pas)
   ```
4. Cliquez sur **"CRÉER"**
5. Attendez quelques secondes que le projet soit créé
6. Sélectionnez le projet créé

---

## 🔧 ÉTAPE 2 : Activer l'API Google+

### 1. Accédez à la bibliothèque d'API

- Dans le menu de gauche, cliquez sur **"API et services"** → **"Bibliothèque"**

### 2. Recherchez et activez Google+ API

1. Dans la barre de recherche, tapez : `Google+ API`
2. Cliquez sur **"Google+ API"** dans les résultats
3. Cliquez sur le bouton **"ACTIVER"**
4. Attendez que l'API soit activée

---

## 🔐 ÉTAPE 3 : Configurer l'écran de consentement OAuth

### 1. Accédez à l'écran de consentement

- Menu de gauche : **"API et services"** → **"Écran de consentement OAuth"**

### 2. Choisissez le type d'utilisateur

- Sélectionnez **"Externe"** (pour que n'importe qui puisse se connecter)
- Cliquez sur **"CRÉER"**

### 3. Remplissez les informations de l'application

**Page 1 : Informations sur l'application**

```
Nom de l'application :           CoParent Zen
Adresse e-mail d'assistance :    accueil.coparent.zen@gmail.com
Logo de l'application :          [Optionnel - upload votre logo]
```

**Domaines de l'application (optionnel pour l'instant)**
```
Domaine de l'application :       [Laissez vide pour le développement]
Lien vers les règles de confidentialité :  [À ajouter plus tard]
Lien vers les conditions d'utilisation :    [À ajouter plus tard]
```

**Adresses e-mail des développeurs**
```
accueil.coparent.zen@gmail.com
```

4. Cliquez sur **"ENREGISTRER ET CONTINUER"**

**Page 2 : Champs d'application (Scopes)**

1. Cliquez sur **"AJOUTER OU SUPPRIMER DES CHAMPS D'APPLICATION"**
2. Sélectionnez ces scopes :
   - ✅ `.../auth/userinfo.email`
   - ✅ `.../auth/userinfo.profile`
   - ✅ `openid`
3. Cliquez sur **"METTRE À JOUR"**
4. Cliquez sur **"ENREGISTRER ET CONTINUER"**

**Page 3 : Utilisateurs test (pour le mode développement)**

1. Cliquez sur **"AJOUTER DES UTILISATEURS"**
2. Ajoutez vos adresses email de test :
   ```
   accueil.coparent.zen@gmail.com
   [Votre email personnel]
   [Autres testeurs]
   ```
3. Cliquez sur **"AJOUTER"**
4. Cliquez sur **"ENREGISTRER ET CONTINUER"**

5. **Vérifiez le récapitulatif** et cliquez sur **"RETOUR AU TABLEAU DE BORD"**

---

## 🔑 ÉTAPE 4 : Créer les identifiants OAuth

### 1. Accédez à la création d'identifiants

- Menu de gauche : **"API et services"** → **"Identifiants"**
- Cliquez sur **"+ CRÉER DES IDENTIFIANTS"**
- Sélectionnez **"ID client OAuth"**

### 2. Configurez l'ID client OAuth

**Type d'application :**
- Sélectionnez **"Application Web"**

**Nom :**
```
CoParent Zen - Web Client
```

**Origines JavaScript autorisées :**

Ajoutez les URLs Supabase (vous les obtiendrez à l'étape suivante) :
```
https://[VOTRE-PROJET-ID].supabase.co
```

**URI de redirection autorisés :**

Ajoutez l'URL de callback Supabase :
```
https://[VOTRE-PROJET-ID].supabase.co/auth/v1/callback
```

> **Note** : Remplacez `[VOTRE-PROJET-ID]` par l'ID réel de votre projet Supabase. Vous pouvez le trouver dans l'URL de votre dashboard Supabase.

### 3. Récupérez vos identifiants

1. Cliquez sur **"CRÉER"**
2. Une fenêtre s'affiche avec vos identifiants
3. **⚠️ IMPORTANT : Copiez et sauvegardez ces informations :**
   ```
   ID client :      [Long code comme : 123456-abcdef.apps.googleusercontent.com]
   Code secret :    [Code secret comme : GOCSPX-xxxxxxxxxxxxxxxx]
   ```
4. Cliquez sur **"OK"**

---

## 🔧 ÉTAPE 5 : Configurer Google OAuth dans Supabase

### 1. Accédez au Dashboard Supabase

- Allez sur https://supabase.com/dashboard
- Sélectionnez votre projet **CoParent Zen**

### 2. Ouvrez les paramètres Auth

- Menu de gauche : **"Authentication"**
- Cliquez sur **"Providers"**

### 3. Activez Google

1. Trouvez **"Google"** dans la liste des providers
2. Cliquez sur le toggle pour l'activer (il doit devenir vert)

### 4. Configurez les identifiants

Remplissez les champs avec les informations de l'étape 4 :

```
┌─────────────────────────────────────────────────────────────┐
│ Google OAuth Configuration                                   │
├─────────────────────────────────────────────────────────────┤
│ Enabled:              [✓] Activé                            │
│                                                              │
│ Client ID:            [Votre Client ID de Google Cloud]     │
│ Client Secret:        [Votre Client Secret de Google Cloud] │
│                                                              │
│ Redirect URL:         (Copié automatiquement)               │
└─────────────────────────────────────────────────────────────┘
```

### 5. Copiez l'URL de redirection

1. **Copiez** l'URL de redirection affichée par Supabase
   - Elle ressemble à : `https://[votre-id].supabase.co/auth/v1/callback`

2. **Retournez dans Google Cloud Console**
   - Allez dans **"Identifiants"**
   - Cliquez sur votre ID client OAuth créé précédemment
   - Dans **"URI de redirection autorisés"**, ajoutez cette URL (si pas déjà fait)
   - Cliquez sur **"ENREGISTRER"**

### 6. Sauvegardez dans Supabase

- Cliquez sur **"Save"** dans Supabase

---

## 📱 ÉTAPE 6 : Configuration spécifique pour Expo/React Native

### 1. Configurez le scheme de l'app

Dans votre `app.json`, vérifiez que vous avez :

```json
{
  "expo": {
    "scheme": "coparentzen",
    "ios": {
      "bundleIdentifier": "com.coparentzen.app"
    },
    "android": {
      "package": "com.coparentzen.app"
    }
  }
}
```

### 2. Pour Android : Créez un ID client OAuth Android (optionnel mais recommandé)

Si vous voulez une meilleure expérience sur Android :

1. Dans Google Cloud Console, créez un **nouvel ID client OAuth**
2. Type : **"Android"**
3. Nom : `CoParent Zen - Android`
4. Nom du package : `com.coparentzen.app`
5. Empreinte de certificat SHA-1 : (obtenez-la avec `keytool` ou Expo)

### 3. Pour iOS : Créez un ID client OAuth iOS (optionnel mais recommandé)

Si vous voulez une meilleure expérience sur iOS :

1. Dans Google Cloud Console, créez un **nouvel ID client OAuth**
2. Type : **"iOS"**
3. Nom : `CoParent Zen - iOS`
4. Bundle ID : `com.coparentzen.app`

---

## 🧪 TESTER L'AUTHENTIFICATION GOOGLE

### Test sur l'application

1. **Ouvrez l'application CoParent Zen**
2. Sur l'écran de connexion, vous devriez voir le bouton **"Sign in with Google"**
3. Cliquez dessus
4. Un navigateur s'ouvre avec la page de connexion Google
5. Connectez-vous avec un compte Google de test
6. Autorisez l'application
7. Vous devriez être redirigé vers l'app et connecté automatiquement

### Vérification dans Supabase

1. Allez dans **Authentication** → **Users**
2. Vous devriez voir l'utilisateur créé avec :
   - Provider : `google`
   - Email du compte Google
   - Photo de profil (si disponible)

---

## ❌ RÉSOLUTION DE PROBLÈMES

### Erreur : "redirect_uri_mismatch"

**Cause** : L'URL de redirection ne correspond pas

**Solution** :
1. Vérifiez que l'URL dans Google Cloud Console est exactement la même que celle dans Supabase
2. Format attendu : `https://[id].supabase.co/auth/v1/callback`
3. Pas de slash `/` à la fin
4. Attendez 5 minutes après modification dans Google Cloud Console

### Erreur : "Access blocked: This app's request is invalid"

**Cause** : L'écran de consentement OAuth n'est pas configuré correctement

**Solution** :
1. Retournez dans Google Cloud Console
2. Vérifiez l'écran de consentement OAuth
3. Assurez-vous que les scopes sont corrects
4. Ajoutez votre email comme utilisateur test

### Erreur : "User cancelled authentication"

**Cause** : L'utilisateur a fermé la fenêtre de connexion

**Solution** : Normal, l'utilisateur peut réessayer

### Le bouton Google ne fait rien

**Vérifications** :
1. Vérifiez que Google est activé dans Supabase
2. Vérifiez les credentials (Client ID et Secret)
3. Consultez les logs du navigateur pour voir les erreurs
4. Testez sur un vrai appareil (pas seulement le simulateur)

---

## 🚀 PASSER EN PRODUCTION

### Avant de publier l'app :

1. **Vérifiez l'écran de consentement OAuth**
   - Statut de publication : Changez de "Test" à "En production"
   - Cela nécessite une vérification Google si vous demandez des scopes sensibles

2. **Mettez à jour les URLs de redirection**
   - Ajoutez l'URL de votre domaine personnalisé si vous en avez un

3. **Ajoutez les liens légaux**
   - Politique de confidentialité
   - Conditions d'utilisation
   - Ces liens doivent être accessibles publiquement

4. **Testez sur de vrais appareils**
   - iOS et Android
   - Différents comptes Google

---

## 📊 STATISTIQUES ET MONITORING

### Dans Supabase Dashboard

- Allez dans **Authentication** → **Users**
- Filtrez par provider : `google`
- Voyez combien d'utilisateurs se connectent via Google

### Dans Google Cloud Console

- Allez dans **"API et services"** → **"Tableau de bord"**
- Voyez les statistiques d'utilisation de l'API Google+

---

## ✅ CHECKLIST DE CONFIGURATION

### Google Cloud Console
- [ ] Projet créé dans Google Cloud Console
- [ ] API Google+ activée
- [ ] Écran de consentement OAuth configuré
- [ ] ID client OAuth Web créé
- [ ] Client ID et Client Secret copiés
- [ ] URL de redirection Supabase ajoutée
- [ ] Utilisateurs test ajoutés (mode développement)

### Supabase
- [ ] Provider Google activé
- [ ] Client ID configuré
- [ ] Client Secret configuré
- [ ] Configuration sauvegardée

### Application
- [ ] Bouton "Sign in with Google" visible
- [ ] Test de connexion réussi
- [ ] Profil utilisateur créé automatiquement
- [ ] Redirection vers l'app fonctionne

---

## 📞 RESSOURCES ET SUPPORT

- **Documentation Supabase OAuth** : https://supabase.com/docs/guides/auth/social-login/auth-google
- **Google OAuth 2.0** : https://developers.google.com/identity/protocols/oauth2
- **Expo Auth Session** : https://docs.expo.dev/versions/latest/sdk/auth-session/

---

**Une fois cette configuration terminée, vos utilisateurs pourront se connecter avec leur compte Google en un seul clic ! 🎉**
