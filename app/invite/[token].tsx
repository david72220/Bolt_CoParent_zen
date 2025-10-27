import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Linking, Platform } from 'react-native';
import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { PartnershipService } from '@/services/partnership';
import { Colors } from '@/constants/colors';
import { Download, ExternalLink, Copy, CheckCircle } from 'lucide-react-native';

export default function InviteRedirectPage() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const [invitation, setInvitation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (token) {
      loadInvitation();
      tryOpenApp();
    }
  }, [token]);

  const loadInvitation = async () => {
    try {
      const invite = await PartnershipService.getInvitationByToken(token!);
      if (invite) {
        setInvitation(invite);
      } else {
        setError('Invitation expirée ou invalide');
      }
    } catch (err) {
      console.error('Error loading invitation:', err);
      setError('Erreur lors du chargement de l\'invitation');
    } finally {
      setLoading(false);
    }
  };

  const tryOpenApp = async () => {
    const deepLink = `coparentzen://auth/login?invite=${token}`;

    try {
      const supported = await Linking.canOpenURL(deepLink);
      if (supported) {
        await Linking.openURL(deepLink);
      }
    } catch (err) {
      console.log('Cannot open app, user will see instructions');
    }
  };

  const handleOpenApp = async () => {
    const deepLink = `coparentzen://auth/login?invite=${token}`;
    try {
      await Linking.openURL(deepLink);
    } catch (err) {
      alert('Impossible d\'ouvrir l\'application. Assurez-vous qu\'elle est installée.');
    }
  };

  const handleCopyToken = () => {
    if (Platform.OS === 'web' && navigator.clipboard) {
      navigator.clipboard.writeText(token || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyLink = () => {
    const link = `coparentzen://auth/login?invite=${token}`;
    if (Platform.OS === 'web' && navigator.clipboard) {
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement de l'invitation...</Text>
      </View>
    );
  }

  if (error || !invitation) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorTitle}>Invitation introuvable</Text>
        <Text style={styles.errorText}>
          {error || 'Cette invitation est expirée ou invalide.'}
        </Text>
        <Text style={styles.errorSubtext}>
          Demandez à votre partenaire de vous envoyer une nouvelle invitation.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logoEmoji}>🧘‍♀️</Text>
        <Text style={styles.title}>Invitation CoParent Zen</Text>
        <Text style={styles.subtitle}>
          Vous avez été invité à rejoindre CoParent Zen
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Comment accepter l'invitation ?</Text>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Ouvrir l'application</Text>
              <Text style={styles.stepText}>
                Si vous avez déjà l'application, cliquez sur le bouton ci-dessous
              </Text>
              <TouchableOpacity style={styles.primaryButton} onPress={handleOpenApp}>
                <ExternalLink size={20} color={Colors.white} />
                <Text style={styles.primaryButtonText}>Ouvrir CoParent Zen</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Ou télécharger l'app</Text>
              <Text style={styles.stepText}>
                Si vous n'avez pas encore l'application, téléchargez-la d'abord
              </Text>
              <View style={styles.downloadButtons}>
                <TouchableOpacity style={styles.downloadButton}>
                  <Download size={16} color={Colors.primary} />
                  <Text style={styles.downloadButtonText}>App Store</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.downloadButton}>
                  <Download size={16} color={Colors.primary} />
                  <Text style={styles.downloadButtonText}>Play Store</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Ou coller le lien dans l'app</Text>
              <Text style={styles.stepText}>
                Si le lien ne s'ouvre pas automatiquement, copiez-le et collez-le dans l'application
              </Text>
              <View style={styles.tokenContainer}>
                <Text style={styles.tokenLabel}>Lien d'invitation :</Text>
                <View style={styles.tokenBox}>
                  <Text style={styles.tokenText} numberOfLines={2}>
                    coparentzen://auth/login?invite={token}
                  </Text>
                </View>
                <TouchableOpacity style={styles.copyButton} onPress={handleCopyLink}>
                  {copied ? (
                    <CheckCircle size={16} color={Colors.success} />
                  ) : (
                    <Copy size={16} color={Colors.primary} />
                  )}
                  <Text style={styles.copyButtonText}>
                    {copied ? 'Copié !' : 'Copier le lien'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>4</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Ou utiliser le code d'invitation</Text>
              <Text style={styles.stepText}>
                Créez votre compte avec votre email et entrez ce code dans l'application
              </Text>
              <View style={styles.tokenContainer}>
                <Text style={styles.tokenLabel}>Code d'invitation :</Text>
                <View style={styles.codeBox}>
                  <Text style={styles.codeText}>{token}</Text>
                </View>
                <TouchableOpacity style={styles.copyButton} onPress={handleCopyToken}>
                  {copied ? (
                    <CheckCircle size={16} color={Colors.success} />
                  ) : (
                    <Copy size={16} color={Colors.primary} />
                  )}
                  <Text style={styles.copyButtonText}>
                    {copied ? 'Copié !' : 'Copier le code'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Si vous rencontrez des problèmes, contactez-nous à contact@coparent-zen.eu
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  logoEmoji: {
    fontSize: 60,
    textAlign: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 24,
    textAlign: 'center',
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    flexShrink: 0,
  },
  stepNumberText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  stepText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  downloadButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  downloadButton: {
    flex: 1,
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  downloadButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  tokenContainer: {
    marginTop: 8,
  },
  tokenLabel: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  tokenBox: {
    backgroundColor: Colors.accent,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  tokenText: {
    fontSize: 12,
    color: Colors.text.primary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  codeBox: {
    backgroundColor: Colors.accent,
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    alignItems: 'center',
  },
  codeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 2,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    borderRadius: 8,
    padding: 10,
    gap: 6,
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 20,
  },
  footer: {
    padding: 16,
    backgroundColor: Colors.accent,
    borderRadius: 12,
  },
  footerText: {
    fontSize: 12,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.text.secondary,
  },
  errorEmoji: {
    fontSize: 60,
    textAlign: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: Colors.error,
    textAlign: 'center',
    marginBottom: 16,
  },
  errorSubtext: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});
