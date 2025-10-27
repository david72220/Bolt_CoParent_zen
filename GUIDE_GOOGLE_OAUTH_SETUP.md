# 🔐 Guide de Configuration Google OAuth - CoParent Zen

Ce guide vous accompagne pas à pas pour activer la connexion avec Google dans votre application.

---

## 📋 Prérequis

- Un compte Google (idéalement `accueil.coparent.zen@gmail.com`)
- Accès au dashboard Supabase de votre projet
- 20-30 minutes de temps

---

## PARTIE 1 : Configuration Google Cloud Console

### Étape 1 : Créer un projet Google Cloud

1. **Aller sur Google Cloud Console**
   - Ouvrez https://console.cloud.google.com
   - Connectez-vous avec votre compte Google

2. **Créer un nouveau projet**
   - Cliquez sur le sélecteur de projet en haut (à côté de "Google Cloud")
   - Cliquez sur "NOUVEAU PROJET"
   - Nom du projet : `CoParent Zen`
   - Cliquez sur "CRÉER"
   - Attendez la création (quelques secondes)
   - Sélectionnez le projet créé dans le sélecteur

### Étape 2 : Activer l'API Google+

1. **Accéder à la bibliothèque d'API**
   - Menu de gauche → "API et services" → "Bibliothèque"

2. **Activer l'API**
   - Dans la recherche, tapez : `Google+ API`
   - Cliquez sur "Google+ API"
   - Cliquez sur "ACTIVER"
   - Attendez l'activation

### Étape 3 : Configurer l'écran de consentement OAuth

1. **Accéder à l'écran de consentement**
   - Menu gauche → "API et services" → "Écran de consentement OAuth"

2. **Choisir le type d'utilisateur**
   - Sélectionnez "Externe"
   - Cliquez sur "CRÉER"

3. **Page 1 : Informations sur l'application**
   ```
   Nom de l'application : CoParent Zen
   Adresse e-mail d'assistance : accueil.coparent.zen@gmail.com
   Logo de l'application : [Optionnel]
   Adresses e-mail des développeurs : accueil.coparent.zen@gmail.com
   ```
   - Cliquez sur "ENREGISTRER ET CONTINUER"

4. **Page 2 : Champs d'application (Scopes)**
   - Cliquez sur "AJOUTER OU SUPPRIMER DES CHAMPS D'APPLICATION"
   - Sélectionnez :
     * ✅ `.../auth/userinfo.email`
     * ✅ `.../auth/userinfo.profile`
     * ✅ `openid`
   - Cliquez sur "METTRE À JOUR"
   - Cliquez sur "ENREGISTRER ET CONTINUER"

5. **Page 3 : Utilisateurs test**
   - Cliquez sur "AJOUTER DES UTILISATEURS"
   - Ajoutez vos emails de test :
     ```
     accueil.coparent.zen@gmail.com
     [Votre email personnel pour tester]
     ```
   - Cliquez sur "AJOUTER"
   - Cliquez sur "ENREGISTRER ET CONTINUER"
   - Vérifiez le récapitulatif et cliquez sur "RETOUR AU TABLEAU DE BORD"

### Étape 4 : Créer l'ID client OAuth

1. **Accéder à la création d'identifiants**
   - Menu gauche → "API et services" → "Identifiants"
   - Cliquez sur "+ CRÉER DES IDENTIFIANTS"
   - Sélectionnez "ID client OAuth"

2. **Configurer l'ID client**
   - Type d'application : "Application Web"
   - Nom : `CoParent Zen - Web Client`

3. **⚠️ IMPORTANT : Obtenir l'URL Supabase d'abord**

   **Avant de continuer, vous devez obtenir l'URL de callback Supabase :**

   a. Ouvrez un nouvel onglet : https://supabase.com/dashboard
   b. Sélectionnez votre projet CoParent Zen
   c. Menu gauche → "Authentication" → "Providers"
   d. Trouvez "Google" dans la liste (ne l'activez pas encore)
   e. Cliquez sur "Google" pour voir les détails
   f. Copiez l'URL "Callback URL (for OAuth)" qui ressemble à :
      ```
      https://[VOTRE-ID].supabase.co/auth/v1/callback
      ```
   g. Notez aussi votre ID de projet (la partie avant .supabase.co)

4. **Retour dans Google Cloud Console**

   **Origines JavaScript autorisées :**
   ```
   https://[VOTRE-ID].supabase.co
   ```

   **URI de redirection autorisés :**
   ```
   https://[VOTRE-ID].supabase.co/auth/v1/callback
   ```

   - Remplacez `[VOTRE-ID]` par votre véritable ID de projet Supabase

5. **Créer et récupérer les identifiants**
   - Cliquez sur "CRÉER"
   - Une popup s'affiche avec :
     ```
     ID client : [Quelque chose comme : 123456789-abcdefgh.apps.googleusercontent.com]
     Code secret : [Quelque chose comme : GOCSPX-xxxxxxxxxxxxxxxx]
     ```
   - ⚠️ **COPIEZ CES DEUX VALEURS DANS UN ENDROIT SÛR**
   - Cliquez sur "OK"

---

## PARTIE 2 : Configuration Supabase

### Étape 5 : Activer Google dans Supabase

1. **Accéder au Dashboard Supabase**
   - Ouvrez https://supabase.com/dashboard
   - Sélectionnez votre projet CoParent Zen

2. **Ouvrir les paramètres Auth**
   - Menu gauche → "Authentication"
   - Cliquez sur "Providers"

3. **Activer et configurer Google**
   - Trouvez "Google" dans la liste
   - Activez le toggle (il devient vert)
   - Remplissez les champs :
     ```
     Client ID (for OAuth) : [Collez votre Client ID de Google Cloud]
     Client Secret (for OAuth) : [Collez votre Client Secret de Google Cloud]
     ```

4. **Sauvegarder**
   - Cliquez sur "Save"
   - Attendez la confirmation

---

## PARTIE 3 : Tester la connexion

### Étape 6 : Test sur l'application

1. **Ouvrir votre application CoParent Zen**
   - Sur l'écran de connexion, vous verrez le bouton "Sign in with Google"

2. **Tester la connexion**
   - Cliquez sur "Sign in with Google"
   - Un navigateur s'ouvre
   - Sélectionnez un compte Google de test
   - Autorisez l'accès à CoParent Zen
   - Vous devriez être redirigé vers l'app et connecté

3. **Vérifier dans Supabase**
   - Retournez dans Supabase Dashboard
   - Authentication → Users
   - Vous devriez voir votre utilisateur avec :
     * Provider: `google`
     * Email du compte Google
     * Avatar (si disponible)

---

## 🔧 Résolution de problèmes

### Erreur : "redirect_uri_mismatch"

**Problème** : L'URL de redirection ne correspond pas

**Solution** :
1. Vérifiez que les URLs dans Google Cloud sont EXACTEMENT les mêmes que dans Supabase
2. Format : `https://[id].supabase.co/auth/v1/callback`
3. Pas de `/` à la fin
4. Attendez 5 minutes après modification

### Erreur : "Access blocked: This app's request is invalid"

**Problème** : Écran de consentement mal configuré

**Solution** :
1. Retournez dans Google Cloud Console
2. Vérifiez l'écran de consentement OAuth
3. Vérifiez que les scopes sont bien ajoutés
4. Ajoutez votre email comme utilisateur test

### Le bouton ne fait rien

**Solutions** :
1. Vérifiez que Google est bien activé dans Supabase (toggle vert)
2. Vérifiez que le Client ID et Secret sont corrects
3. Testez sur un vrai appareil (pas seulement un émulateur)
4. Regardez les logs de l'application pour les erreurs

### L'utilisateur est bloqué après autorisation

**Problème** : L'app ne reçoit pas la redirection

**Solution** :
1. Vérifiez le scheme de l'app dans `app.json`
2. Assurez-vous que `expo-auth-session` et `expo-web-browser` sont installés
3. Redémarrez le serveur de développement

---

## ✅ Checklist finale

Avant de considérer la configuration terminée :

### Google Cloud Console
- [ ] Projet créé
- [ ] API Google+ activée
- [ ] Écran de consentement OAuth configuré
- [ ] Scopes ajoutés (email, profile, openid)
- [ ] Utilisateurs test ajoutés
- [ ] ID client OAuth créé
- [ ] Client ID et Secret copiés
- [ ] URLs de redirection Supabase ajoutées

### Supabase
- [ ] Provider Google activé (toggle vert)
- [ ] Client ID configuré
- [ ] Client Secret configuré
- [ ] Configuration sauvegardée

### Test
- [ ] Bouton "Sign in with Google" visible
- [ ] Connexion Google fonctionne
- [ ] Utilisateur créé dans Supabase
- [ ] Redirection vers l'app fonctionne
- [ ] Profil utilisateur créé correctement

---

## 🚀 Pour aller plus loin

### Configuration mobile native (optionnel)

Pour une meilleure expérience sur mobile :

**Android** :
1. Créez un ID client OAuth Android dans Google Cloud
2. Type : "Android"
3. Package : `com.coparentzen.app`
4. SHA-1 : Obtenez-le avec `keytool` ou Expo

**iOS** :
1. Créez un ID client OAuth iOS dans Google Cloud
2. Type : "iOS"
3. Bundle ID : `com.coparentzen.app`

### Passer en production

Avant de publier l'app :
1. Dans Google Cloud Console, passez l'écran de consentement de "Test" à "En production"
2. Ajoutez les liens vers votre politique de confidentialité et CGU
3. Google peut demander une vérification (cela peut prendre quelques jours)

---

## 📚 Ressources

- [Documentation Supabase OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Expo Auth Session](https://docs.expo.dev/versions/latest/sdk/auth-session/)

---

✅ **Une fois cette configuration terminée, vos utilisateurs pourront se connecter avec Google !**

Passez maintenant au guide suivant : `GUIDE_GOOGLE_CALENDAR_SYNC.md` pour activer la synchronisation calendrier.
