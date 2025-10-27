# ⚡ Configuration SMTP - GUIDE RAPIDE

**Pour la configuration complète et détaillée, consultez : `CONFIGURATION_EMAILS.md`**

---

## 🎯 EN BREF

Configurer l'envoi d'emails depuis `accueil.coparent.zen@gmail.com` en **3 étapes** :

1. ✅ Créer un mot de passe d'application Gmail
2. ✅ Configurer SMTP dans Supabase
3. ✅ Personnaliser les templates (optionnel)

**Temps estimé : 15-20 minutes**

---

## 📧 ÉTAPE 1 : Mot de passe d'application Gmail (5 min)

### URLs importantes :
- **Activer validation 2 étapes :** https://myaccount.google.com/security
- **Créer mot de passe d'app :** https://myaccount.google.com/apppasswords

### Actions :
1. Allez sur https://myaccount.google.com/apppasswords
2. Connectez-vous avec `accueil.coparent.zen@gmail.com`
3. Sélectionnez : **Mail** / **Autre (CoParent Zen)**
4. Cliquez sur **Générer**
5. **Copiez le code de 16 caractères** (ex: `abcd efgh ijkl mnop`)
6. ⚠️ Gardez-le sous la main pour l'étape 2

---

## 🔧 ÉTAPE 2 : Configuration Supabase (10 min)

### URLs importantes :
- **Dashboard :** https://supabase.com/dashboard
- **Page Emails :** `https://supabase.com/dashboard/project/[VOTRE-ID]/auth/emails`

### Navigation :
1. Ouvrez https://supabase.com/dashboard
2. Sélectionnez votre projet **CoParent Zen**
3. Cliquez sur **🔐 Authentication** (barre de gauche)
4. Cliquez sur **"Emails"** (dans la section CONFIGURATION)
5. ⚠️ **NE PAS** cliquer sur "Sign In / Providers" !
6. La section **"SMTP Settings"** est visible directement
7. Cochez **"Enable Custom SMTP"**

### Les 6 champs à remplir :

| Champ | Valeur à copier-coller |
|-------|------------------------|
| **Host** | `smtp.gmail.com` |
| **Port number** | `587` |
| **Sender email** | `accueil.coparent.zen@gmail.com` |
| **Sender name** | `CoParent Zen` |
| **Username** | `accueil.coparent.zen@gmail.com` |
| **Password** | `[Votre mot de passe d'app de l'étape 1]` |

### Finalisation :
1. Cliquez sur **"Test connection"** pour vérifier
2. Si ✅ succès, cliquez sur **"Save"**
3. Vous devez voir : `✓ SMTP settings saved successfully`

---

## 📝 ÉTAPE 3 : Templates d'emails (5 min - OPTIONNEL)

### Navigation :
Sur la même page **Authentication > Emails**, faites défiler vers le bas jusqu'à **"Email Templates"**

### Templates à personnaliser :

#### **Confirm signup** (Email de bienvenue)
- **Objet :** `Bienvenue sur CoParent Zen ! 🧘‍♀️`
- **Personnalisez** le corps du message (voir guide détaillé)

#### **Reset password** (Réinitialisation)
- **Objet :** `Réinitialisation de votre mot de passe CoParent Zen`
- **Personnalisez** le corps du message (voir guide détaillé)

---

## ✅ VÉRIFICATION FINALE

### Checklist rapide :

- [ ] Mot de passe d'app Gmail créé et copié
- [ ] SMTP activé dans Supabase (`Enable Custom SMTP` coché)
- [ ] Les 6 champs SMTP remplis
- [ ] Test de connexion réussi ✓
- [ ] Configuration sauvegardée dans Supabase
- [ ] (Optionnel) Templates personnalisés

---

## 🧪 TESTER

### Test rapide :
1. Créez un nouveau compte dans l'app CoParent Zen
2. Vérifiez votre boîte email
3. Vous devriez recevoir un email de `accueil.coparent.zen@gmail.com`

### Si ça ne marche pas :
- Vérifiez vos spams/courrier indésirable
- Attendez 5-10 minutes
- Consultez le guide détaillé : `CONFIGURATION_EMAILS.md`

---

## 📞 PROBLÈMES COURANTS

| Problème | Solution rapide |
|----------|-----------------|
| "Invalid credentials" | Revérifiez le mot de passe d'app Gmail |
| Validation 2 étapes demandée | Activez-la sur le compte Gmail |
| Email non reçu | Vérifiez spams, attendez 10 min |
| Mot de passe refusé | Générez un nouveau mot de passe d'app |

---

## 📚 POUR PLUS DE DÉTAILS

**Guide complet avec captures d'écran :** `CONFIGURATION_EMAILS.md`

**Guide Google OAuth :** `CONFIGURATION_GOOGLE_OAUTH.md`

---

**Une fois configuré, tous les emails seront envoyés automatiquement depuis `accueil.coparent.zen@gmail.com` ! 🎉**
