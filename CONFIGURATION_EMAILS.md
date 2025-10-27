# 📧 Configuration des Emails pour CoParent Zen

Ce guide détaille comment configurer l'envoi d'emails depuis **accueil.coparent.zen@gmail.com** pour votre application CoParent Zen.

---

## 📋 Vue d'ensemble

Vous devez configurer **2 choses principales** :

1. **Configuration SMTP dans Supabase** - Pour envoyer les emails depuis votre adresse Gmail
2. **Templates d'emails personnalisés** - Pour personnaliser les emails envoyés

---

## 🔧 ÉTAPE 1 : Créer un mot de passe d'application Gmail

### Pourquoi ?
Gmail ne permet pas d'utiliser votre mot de passe normal pour des applications tierces. Vous devez créer un "App Password" (mot de passe d'application).

### Comment faire ?

1. **Allez sur votre compte Google**
   - Ouvrez https://myaccount.google.com
   - Connectez-vous avec **accueil.coparent.zen@gmail.com**

2. **Activez la validation en 2 étapes** (si ce n'est pas déjà fait)
   - Allez dans **Sécurité** → **Validation en deux étapes**
   - Suivez les étapes pour l'activer
   - ⚠️ **Obligatoire** : Vous ne pouvez pas créer un App Password sans la validation en 2 étapes

3. **Créez un mot de passe d'application**
   - Allez sur https://myaccount.google.com/apppasswords
   - Ou : **Sécurité** → **Validation en deux étapes** → **Mots de passe des applications**
   - Cliquez sur **Sélectionner une application** → Choisissez **Mail**
   - Cliquez sur **Sélectionner un appareil** → Choisissez **Autre (nom personnalisé)**
   - Tapez : `CoParent Zen Supabase`
   - Cliquez sur **Générer**

4. **Copiez le mot de passe généré**
   - Google affichera un mot de passe de 16 caractères (format: xxxx xxxx xxxx xxxx)
   - **⚠️ IMPORTANT** : Copiez-le maintenant, vous ne pourrez plus le voir après !
   - Exemple : `abcd efgh ijkl mnop`

---

## 🔧 ÉTAPE 2 : Configurer SMTP dans Supabase

### 📍 RÉCAPITULATIF RAPIDE - Les 3 URLs importantes

Si vous êtes pressé, voici les URLs à suivre dans l'ordre :

1. **Dashboard Supabase :** https://supabase.com/dashboard
2. **Sélectionnez votre projet** dans la liste
3. **Page Authentication > Emails :** `https://supabase.com/dashboard/project/[VOTRE-ID]/auth/emails`

⚠️ **Important :** Cliquez sur "Emails" dans le menu (PAS sur "Sign In / Providers")

⬇️ La section "SMTP Settings" apparaît directement sur cette page.

---

### 1. Accédez au Dashboard Supabase

**🔗 URL directe :** https://supabase.com/dashboard

**Étapes détaillées :**

1. Ouvrez votre navigateur web (Chrome, Firefox, Safari, etc.)
2. Allez sur **https://supabase.com/dashboard**
3. Si vous n'êtes pas connecté, cliquez sur **"Sign in"**
4. Connectez-vous avec votre compte Supabase (email/password ou GitHub)
5. Vous arrivez sur la page avec la liste de vos projets

**Ce que vous voyez :**
```
┌─────────────────────────────────────────────────┐
│  Supabase Dashboard                              │
├─────────────────────────────────────────────────┤
│  Your projects                                   │
│                                                  │
│  🟢 CoParent Zen                                │
│     Active • Created X days ago                  │
│     [View project]                               │
└─────────────────────────────────────────────────┘
```

6. **Cliquez sur votre projet "CoParent Zen"** (ou le nom que vous lui avez donné)

---

### 2. Accédez à la section Emails

**Une fois dans votre projet :**

**⚠️ IMPORTANT : Ne pas confondre avec "Sign In / Providers" !**

Vous devez aller dans **Authentication > Emails** (section différente)

**Navigation détaillée :**

1. Dans la **barre latérale gauche**, cherchez l'icône 🔐 **"Authentication"**
2. Cliquez sur **🔐 Authentication**
3. Un sous-menu s'ouvre dans la barre de gauche avec plusieurs options :
   ```
   MANAGE
   - Users

   CONFIGURATION
   - Policies
   - Sign In / Providers    ⬅️ PAS ICI ! (c'est pour OAuth)
   - Sessions
   - Rate Limits
   - Emails                 ⬅️ CLIQUEZ ICI ! ✅
   - Multi-Factor
   - URL Configuration
   - Attack Protection
   - Auth Hooks
   - Audit Logs
   - Advanced
   ```
4. **Cliquez sur "Emails"** (dans la section CONFIGURATION)

**URL directe :**
```
https://supabase.com/dashboard/project/[VOTRE-PROJECT-ID]/auth/emails
```

Remplacez `[VOTRE-PROJECT-ID]` par l'ID de votre projet (visible dans l'URL)

**Exemple :**
```
https://supabase.com/dashboard/project/abcdefghijklmnop/auth/emails
```

**Ce que vous voyez après avoir cliqué sur "Emails" :**
```
┌─────────────────────────────────────────────────┐
│  Authentication > Emails                         │
├─────────────────────────────────────────────────┤
│  SMTP Settings                                   │
│  ⬇ (C'est ici !)                                │
│                                                  │
│  Email Templates                                 │
│  ...                                             │
└─────────────────────────────────────────────────┘
```

---

### 3. Localisez la section SMTP Settings

**Étapes :**

1. Sur la page **Authentication > Emails**, la section **"SMTP Settings"** est directement visible
2. **Pas besoin de faire défiler** ! Elle est en haut de la page
3. Vous voyez immédiatement la section avec la case à cocher

**Ce que vous voyez :**
```
┌─────────────────────────────────────────────────┐
│  Authentication > Emails                         │
├─────────────────────────────────────────────────┤
│  SMTP Settings                                   │
│                                                  │
│  Configure a custom SMTP server to send auth    │
│  emails from your own domain.                    │
│                                                  │
│  ☐ Enable Custom SMTP                           │
└─────────────────────────────────────────────────┘
```

---

### 4. Activez Custom SMTP

**Étapes :**

1. Trouvez la case à cocher **"Enable Custom SMTP"**
2. **Cliquez sur la case** pour l'activer (elle deviendra cochée ✓)
3. Dès que vous l'activez, **de nouveaux champs apparaissent en dessous**

**Ce que vous voyez après activation :**
```
┌─────────────────────────────────────────────────┐
│  SMTP Settings                                   │
├─────────────────────────────────────────────────┤
│  ☑ Enable Custom SMTP                           │
│                                                  │
│  Host *                                          │
│  [_________________________________]             │
│                                                  │
│  Port number *                                   │
│  [_________________________________]             │
│                                                  │
│  Sender email *                                  │
│  [_________________________________]             │
│                                                  │
│  Sender name                                     │
│  [_________________________________]             │
│                                                  │
│  Username *                                      │
│  [_________________________________]             │
│                                                  │
│  Password *                                      │
│  [_________________________________]             │
│                                                  │
│  [Test connection] [Cancel] [Save]              │
└─────────────────────────────────────────────────┘
```

---

### 5. Remplissez TOUS les champs (COPIER-COLLER recommandé)

**⚠️ IMPORTANT : Les champs marqués avec * sont OBLIGATOIRES**

**Remplissez exactement comme ceci :**

```
┌─────────────────────────────────────────────────────────────┐
│ SMTP Settings                                                │
├─────────────────────────────────────────────────────────────┤
│ Enable Custom SMTP:        [✓] Activé                       │
│                                                              │
│ Host:                      smtp.gmail.com                    │
│ Port number:               587                               │
│ Sender email:              accueil.coparent.zen@gmail.com   │
│ Sender name:               CoParent Zen                      │
│ Username:                  accueil.coparent.zen@gmail.com   │
│ Password:                  [Votre App Password de 16 car.]  │
└─────────────────────────────────────────────────────────────┘
```

**Détails CHAMP PAR CHAMP :**

#### **Champ 1 : Host*** (Obligatoire)
```
smtp.gmail.com
```
- **Cliquez** dans le champ "Host"
- **Tapez** (ou copiez-collez) : `smtp.gmail.com`
- ⚠️ **Attention** : Pas d'espace avant ou après
- ⚠️ **Pas de `https://`** ni de `www.` devant

#### **Champ 2 : Port number*** (Obligatoire)
```
587
```
- **Cliquez** dans le champ "Port number"
- **Tapez** : `587`
- ⚠️ C'est un **nombre**, pas du texte
- ⚠️ **Ne PAS mettre** `465` ou `25` (ports différents)

#### **Champ 3 : Sender email*** (Obligatoire)
```
accueil.coparent.zen@gmail.com
```
- **Cliquez** dans le champ "Sender email"
- **Tapez** votre adresse Gmail complète
- ⚠️ Ce sera l'adresse **"De:"** que vos utilisateurs verront
- ⚠️ Doit être **exactement** la même que le compte Gmail configuré à l'étape 1

#### **Champ 4 : Sender name** (Optionnel mais recommandé)
```
CoParent Zen
```
- **Cliquez** dans le champ "Sender name"
- **Tapez** : `CoParent Zen`
- ℹ️ C'est le **nom** qui apparaîtra à côté de l'email
- Exemple dans la boîte de réception : **"CoParent Zen <accueil.coparent.zen@gmail.com>"**

#### **Champ 5 : Username*** (Obligatoire)
```
accueil.coparent.zen@gmail.com
```
- **Cliquez** dans le champ "Username"
- **Tapez** : `accueil.coparent.zen@gmail.com`
- ⚠️ **EXACTEMENT le même** que "Sender email"
- ⚠️ C'est votre identifiant Gmail

#### **Champ 6 : Password*** (Obligatoire) ⚠️ LE PLUS IMPORTANT
```
xxxx xxxx xxxx xxxx
```
- **Cliquez** dans le champ "Password"
- **Collez** le **mot de passe d'application** créé à l'étape 1
- ⚠️ **PAS votre mot de passe Gmail normal** !
- ⚠️ C'est le code de 16 caractères genre `abcd efgh ijkl mnop`
- ℹ️ Vous pouvez coller avec ou sans espaces, les deux fonctionnent

**Exemple de remplissage :**
```
┌─────────────────────────────────────────────────────────────┐
│ SMTP Settings                                                │
├─────────────────────────────────────────────────────────────┤
│ ☑ Enable Custom SMTP                                        │
│                                                              │
│ Host *                                                       │
│ [smtp.gmail.com__________________________]                  │
│                                                              │
│ Port number *                                                │
│ [587_____________________________________]                  │
│                                                              │
│ Sender email *                                               │
│ [accueil.coparent.zen@gmail.com_________]                  │
│                                                              │
│ Sender name                                                  │
│ [CoParent Zen___________________________]                   │
│                                                              │
│ Username *                                                   │
│ [accueil.coparent.zen@gmail.com_________]                  │
│                                                              │
│ Password *                                                   │
│ [abcd efgh ijkl mnop____________________]                   │
│                                                              │
│ [Test connection] [Cancel] [Save]                            │
└─────────────────────────────────────────────────────────────┘
```

---

### 6. Testez AVANT de sauvegarder (Optionnel mais recommandé)

**Étapes :**

1. Une fois tous les champs remplis, vous voyez **3 boutons** en bas :
   - **"Test connection"** (Tester la connexion)
   - **"Cancel"** (Annuler)
   - **"Save"** (Sauvegarder)

2. **Cliquez sur "Test connection"**
   - Supabase va essayer de se connecter au serveur SMTP Gmail
   - Vous verrez un petit indicateur de chargement

3. **Résultat du test :**

   **✅ SI SUCCÈS :**
   ```
   ✓ SMTP connection successful
   ```
   - Parfait ! Vous pouvez passer à l'étape suivante

   **❌ SI ERREUR :**
   ```
   ✗ Failed to connect to SMTP server
     Error: Invalid login credentials
   ```

   **Causes possibles et solutions :**

   | Erreur | Cause probable | Solution |
   |--------|----------------|----------|
   | "Invalid login credentials" | Mauvais mot de passe | Revérifiez le mot de passe d'app (étape 1) |
   | "Invalid login credentials" | Validation 2 étapes non activée | Activez-la sur le compte Gmail |
   | "Connection timeout" | Pare-feu / réseau | Essayez depuis un autre réseau |
   | "Authentication failed" | Mauvais username | Vérifiez que c'est bien l'email complet |

---

### 7. Sauvegardez la configuration

**Étapes :**

1. Si le test a réussi (ou si vous voulez sauvegarder quand même)
2. **Cliquez sur le bouton "Save"** (en bas à droite)
3. Un message de confirmation apparaît :
   ```
   ✓ SMTP settings saved successfully
   ```
4. **C'est terminé pour cette partie !**

**⚠️ ATTENTION :**
- Une fois sauvegardé, le **mot de passe** sera masqué (affiché comme `••••••••••`)
- C'est **normal** et **sécurisé**
- Vous ne pourrez plus le voir (pour des raisons de sécurité)
- Si vous devez le changer, il faudra générer un nouveau mot de passe d'app

---

### 8. Vérification visuelle - Ce que vous devez avoir

**Après avoir cliqué sur "Save", voici ce que vous devriez voir :**

```
┌─────────────────────────────────────────────────────────────┐
│ ✓ SMTP settings saved successfully                          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ SMTP Settings                                                │
├─────────────────────────────────────────────────────────────┤
│ ☑ Enable Custom SMTP                                        │
│                                                              │
│ Host *                                                       │
│ smtp.gmail.com                                               │
│                                                              │
│ Port number *                                                │
│ 587                                                          │
│                                                              │
│ Sender email *                                               │
│ accueil.coparent.zen@gmail.com                              │
│                                                              │
│ Sender name                                                  │
│ CoParent Zen                                                 │
│                                                              │
│ Username *                                                   │
│ accueil.coparent.zen@gmail.com                              │
│                                                              │
│ Password *                                                   │
│ ••••••••••••••••                                            │
│                                                              │
│ [Test connection] [Cancel] [Save]                            │
└─────────────────────────────────────────────────────────────┘
```

**✅ Points à vérifier :**
- [ ] Le toggle "Enable Custom SMTP" est coché (☑)
- [ ] Host = `smtp.gmail.com`
- [ ] Port = `587`
- [ ] Sender email = votre adresse Gmail
- [ ] Username = même adresse Gmail
- [ ] Password = masqué avec des points `••••••••`
- [ ] Message de succès affiché en haut

**🎉 Si tout est comme ci-dessus, la configuration SMTP est TERMINÉE !**

---

## 📋 CHECKLIST ÉTAPE 2 - À cocher au fur et à mesure

Utilisez cette checklist pour suivre votre progression :

- [ ] **1.** J'ai ouvert https://supabase.com/dashboard
- [ ] **2.** Je me suis connecté à mon compte Supabase
- [ ] **3.** J'ai sélectionné mon projet "CoParent Zen"
- [ ] **4.** J'ai cliqué sur 🔐 Authentication dans la barre de gauche
- [ ] **5.** J'ai cliqué sur "Emails" (dans la section CONFIGURATION)
- [ ] **6.** J'ai vu la section "SMTP Settings" en haut de la page
- [ ] **7.** J'ai coché "Enable Custom SMTP"
- [ ] **8.** J'ai rempli le champ "Host" : `smtp.gmail.com`
- [ ] **9.** J'ai rempli le champ "Port number" : `587`
- [ ] **10.** J'ai rempli le champ "Sender email" : `accueil.coparent.zen@gmail.com`
- [ ] **11.** J'ai rempli le champ "Sender name" : `CoParent Zen`
- [ ] **12.** J'ai rempli le champ "Username" : `accueil.coparent.zen@gmail.com`
- [ ] **13.** J'ai collé le mot de passe d'application dans "Password"
- [ ] **14.** J'ai cliqué sur "Test connection" (optionnel)
- [ ] **15.** Le test a réussi ✓ (ou j'ai résolu l'erreur)
- [ ] **16.** J'ai cliqué sur "Save"
- [ ] **17.** J'ai vu le message "✓ SMTP settings saved successfully"
- [ ] **18.** Le mot de passe est maintenant masqué avec des points

**✅ Si tous les points sont cochés, passez à l'ÉTAPE 3 !**

---

## 📝 ÉTAPE 3 : Personnaliser les templates d'emails

### 1. Accédez aux Email Templates

- Toujours dans **Settings** → **Authentication**
- Faites défiler jusqu'à **Email Templates**

### 2. Templates à personnaliser

Supabase propose plusieurs templates d'emails :

#### A. **Confirm signup** (Email de confirmation d'inscription)

**Objet suggéré :**
```
Bienvenue sur CoParent Zen ! 🧘‍♀️
```

**Corps du message suggéré :**
```html
<h2>Bienvenue sur CoParent Zen !</h2>

<p>Bonjour {{ .Name }},</p>

<p>Nous sommes ravis de vous accueillir dans la communauté CoParent Zen. Vous avez fait le premier pas vers une co-parentalité plus sereine.</p>

<p>Pour compléter votre inscription, veuillez confirmer votre adresse email en cliquant sur le lien ci-dessous :</p>

<p><a href="{{ .ConfirmationURL }}">Confirmer mon email</a></p>

<p>Ce lien expirera dans 24 heures.</p>

<h3>Prochaines étapes :</h3>
<ol>
  <li>Confirmez votre email</li>
  <li>Invitez votre co-parent à rejoindre l'application</li>
  <li>Commencez à partager votre calendrier et vos dépenses</li>
</ol>

<p>Si vous n'avez pas créé de compte CoParent Zen, vous pouvez ignorer cet email.</p>

<p>Cordialement,<br>
L'équipe CoParent Zen</p>

<hr>
<p style="font-size: 12px; color: #666;">
CoParent Zen - Co-parentalité en paix<br>
accueil.coparent.zen@gmail.com
</p>
```

#### B. **Invite user** (Email d'invitation - NON UTILISÉ ACTUELLEMENT)

⚠️ **Note** : Actuellement, l'application utilise un système de liens d'invitation partagés manuellement, pas d'emails automatiques pour les invitations de partenariat.

#### C. **Magic Link** (Connexion sans mot de passe - OPTIONNEL)

Si vous souhaitez activer la connexion sans mot de passe plus tard.

#### D. **Reset password** (Réinitialisation du mot de passe)

**Objet suggéré :**
```
Réinitialisation de votre mot de passe CoParent Zen
```

**Corps du message suggéré :**
```html
<h2>Réinitialisation de mot de passe</h2>

<p>Bonjour,</p>

<p>Vous avez demandé à réinitialiser votre mot de passe CoParent Zen.</p>

<p>Cliquez sur le lien ci-dessous pour créer un nouveau mot de passe :</p>

<p><a href="{{ .ConfirmationURL }}">Réinitialiser mon mot de passe</a></p>

<p>Ce lien expirera dans 1 heure.</p>

<p>Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email en toute sécurité.</p>

<p>Cordialement,<br>
L'équipe CoParent Zen</p>

<hr>
<p style="font-size: 12px; color: #666;">
CoParent Zen - Co-parentalité en paix<br>
accueil.coparent.zen@gmail.com
</p>
```

### 3. Variables disponibles dans les templates

Vous pouvez utiliser ces variables dans vos templates :

- `{{ .Email }}` - Email de l'utilisateur
- `{{ .Name }}` - Nom de l'utilisateur
- `{{ .ConfirmationURL }}` - Lien de confirmation
- `{{ .Token }}` - Token de sécurité
- `{{ .RedirectTo }}` - URL de redirection

---

## 🔧 ÉTAPE 4 : Configuration de la confirmation d'email

### Activer/Désactiver la confirmation d'email

1. Allez dans **Authentication** → **Settings**
2. Trouvez la section **Email Confirmation**
3. Vous pouvez choisir :

**Option A : Confirmation requise (RECOMMANDÉ pour la production)**
- ✅ Cochez **Enable email confirmations**
- Les utilisateurs doivent confirmer leur email avant de pouvoir se connecter
- Plus sécurisé

**Option B : Confirmation non requise (Mode développement)**
- ❌ Décochez **Enable email confirmations**
- Les utilisateurs peuvent se connecter immédiatement
- ⚠️ Actuellement utilisé dans l'app

---

## 📧 EMAILS AUTOMATIQUES ACTUELLEMENT ENVOYÉS

Avec cette configuration, les emails suivants seront envoyés **automatiquement** :

### 1. ✅ Email de bienvenue lors de l'inscription
- **Quand** : Lorsqu'un utilisateur crée un compte
- **Envoyé depuis** : accueil.coparent.zen@gmail.com
- **Template** : "Confirm signup"

### 2. ✅ Email de réinitialisation de mot de passe
- **Quand** : Lorsqu'un utilisateur clique sur "Mot de passe oublié"
- **Envoyé depuis** : accueil.coparent.zen@gmail.com
- **Template** : "Reset password"

### 3. ❌ Email d'invitation de partenariat (PAS AUTOMATIQUE)
- **Actuellement** : L'utilisateur partage manuellement un lien
- **Futur** : Pourrait être automatisé avec un Edge Function

---

## 🧪 TESTER LA CONFIGURATION

### Test 1 : Inscription d'un nouvel utilisateur

1. Ouvrez l'application CoParent Zen
2. Créez un nouveau compte avec une vraie adresse email
3. Vérifiez votre boîte de réception
4. Vous devriez recevoir l'email de bienvenue depuis `accueil.coparent.zen@gmail.com`

### Test 2 : Réinitialisation de mot de passe

1. Sur l'écran de connexion, cliquez sur "Mot de passe oublié"
2. Entrez votre email
3. Cliquez sur "Envoyer"
4. Vérifiez votre boîte de réception
5. Vous devriez recevoir l'email de réinitialisation

### En cas de problème :

❌ **Email non reçu ?**
- Vérifiez vos spams/courrier indésirable
- Attendez 5-10 minutes (délai de livraison)
- Vérifiez les logs dans Supabase Dashboard → Logs → Auth

❌ **Erreur SMTP ?**
- Revérifiez le mot de passe d'application
- Assurez-vous que la validation en 2 étapes est activée
- Testez avec un autre appareil/réseau

---

## 🚀 FONCTIONNALITÉS FUTURES

### Email automatique d'invitation de partenariat

Pour envoyer automatiquement un email quand un utilisateur invite son co-parent, vous devrez créer une **Edge Function Supabase** qui :

1. Se déclenche lors de la création d'une invitation
2. Envoie un email personnalisé avec le lien d'invitation
3. Utilise l'API Supabase Auth pour envoyer l'email

**Code exemple (à implémenter plus tard) :**

```typescript
// supabase/functions/send-partner-invitation/index.ts
import { createClient } from '@supabase/supabase-js'

Deno.serve(async (req) => {
  const { recipientEmail, senderName, inviteLink } = await req.json()

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // Envoyer l'email via un service comme SendGrid, Resend, ou directement SMTP
  // ...

  return new Response(JSON.stringify({ success: true }))
})
```

---

## 📞 BESOIN D'AIDE ?

Si vous rencontrez des problèmes :

1. **Vérifiez les logs Supabase** : Dashboard → Logs → Auth
2. **Consultez la documentation Gmail** : https://support.google.com/accounts/answer/185833
3. **Support Supabase** : https://supabase.com/docs/guides/auth/auth-smtp

---

## ✅ CHECKLIST DE CONFIGURATION

- [ ] Compte Gmail `accueil.coparent.zen@gmail.com` créé
- [ ] Validation en 2 étapes activée sur le compte Gmail
- [ ] Mot de passe d'application créé et copié
- [ ] SMTP configuré dans Supabase Dashboard
- [ ] Test de connexion SMTP réussi
- [ ] Templates d'emails personnalisés
- [ ] Test d'inscription effectué
- [ ] Test de réinitialisation de mot de passe effectué
- [ ] Emails reçus dans la boîte de réception

---

**Une fois cette configuration terminée, tous les emails seront envoyés depuis `accueil.coparent.zen@gmail.com` ! 🎉**
