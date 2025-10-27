import { View, Text, StyleSheet, TextInput, TouchableOpacity, Share, ScrollView, ActivityIndicator, Clipboard, Platform, Modal } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { Mail, Copy, Share as ShareIcon, ArrowRight, Link } from 'lucide-react-native';
import { useApp } from '@/contexts/AppContext';
import { PartnershipService } from '@/services/partnership';
import { Colors } from '@/constants/colors';
import { useTranslation } from '@/hooks/useTranslation';

export default function InvitePartnerScreen() {
  const { user } = useApp();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [error, setError] = useState('');
  const [showPasteLink, setShowPasteLink] = useState(false);
  const [pastedLink, setPastedLink] = useState('');
  const [pasteLoading, setPasteLoading] = useState(false);

  const handleSendInvite = async () => {
    if (!email || !user) return;

    setError('');
    setLoading(true);

    try {
      if (!email.includes('@')) {
        setError(t.auth.invitePartner.errors.validEmail);
        return;
      }

      const invitation = await PartnershipService.createInvitation(user.email, email, user.name || undefined);
      const link = `coparentzen://auth/login?invite=${invitation.token}`;

      setInviteLink(link);
      setInviteSent(true);
    } catch (err: any) {
      setError(err.message || t.auth.invitePartner.errors.sendFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    Clipboard.setString(inviteLink);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join me on CoParent Zen! We can manage our co-parenting schedule, expenses, and communicate peacefully. Click here to join: ${inviteLink}`,
        title: 'CoParent Zen Invitation',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleSkip = () => {
    router.replace('/partnership-pending');
  };

  const handlePasteLink = async () => {
    if (!pastedLink || !user) return;

    setError('');
    setPasteLoading(true);

    try {
      let token = pastedLink.trim();

      const tokenMatch = pastedLink.match(/invite=([^&]+)/);
      if (tokenMatch) {
        token = tokenMatch[1];
      }

      const invitation = await PartnershipService.getInvitationByToken(token);

      if (!invitation) {
        setError('Invitation expired or invalid');
        return;
      }

      await PartnershipService.acceptInvitation(token, user.id);
      setShowPasteLink(false);
      router.replace('/partnership-check');
    } catch (err: any) {
      setError(err.message || 'Error accepting invitation');
    } finally {
      setPasteLoading(false);
    }
  };

  if (inviteSent) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.successEmoji}>✉️</Text>
          <Text style={styles.title}>{t.auth.invitePartner.successTitle}</Text>
          <Text style={styles.subtitle}>
            {t.auth.invitePartner.successSubtitle}
          </Text>
        </View>

        <View style={styles.linkContainer}>
          <Text style={styles.linkLabel}>{t.auth.invitePartner.inviteLink}</Text>
          <View style={styles.linkBox}>
            <Text style={styles.linkText} numberOfLines={2}>{inviteLink}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCopyLink}>
            <Copy size={20} color={Colors.primary} />
            <Text style={styles.actionButtonText}>{t.auth.invitePartner.copyLink}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, styles.primaryButton]} onPress={handleShare}>
            <ShareIcon size={20} color={Colors.white} />
            <Text style={[styles.actionButtonText, styles.primaryButtonText]}>
              {t.auth.invitePartner.shareLink}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>{t.auth.invitePartner.steps.title}</Text>
          <Text style={styles.infoText}>
            {t.auth.invitePartner.steps.step1}
            {'\n'}
            {t.auth.invitePartner.steps.step2}
            {'\n'}
            {t.auth.invitePartner.steps.step3}
            {'\n'}
            {t.auth.invitePartner.steps.step4}
          </Text>
        </View>

        <TouchableOpacity style={styles.continueButton} onPress={handleSkip}>
          <Text style={styles.continueButtonText}>{t.auth.invitePartner.continueToApp}</Text>
          <ArrowRight size={20} color={Colors.white} />
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.logoEmoji}>👥</Text>
        <Text style={styles.title}>{t.auth.invitePartner.title}</Text>
        <Text style={styles.subtitle}>
          {t.auth.invitePartner.subtitle}
        </Text>
      </View>

      <View style={styles.form}>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.inputContainer}>
          <Text style={styles.label}>{t.auth.invitePartner.emailLabel}</Text>
          <TextInput
            style={styles.input}
            placeholder={t.auth.invitePartner.emailPlaceholder}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
        </View>

        <TouchableOpacity
          style={[styles.sendButton, loading && styles.sendButtonDisabled]}
          onPress={handleSendInvite}
          disabled={loading || !email}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Mail size={20} color={Colors.white} />
              <Text style={styles.sendButtonText}>{t.auth.invitePartner.sendInvite}</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.divider} />
        </View>

        <TouchableOpacity
          style={styles.pasteButton}
          onPress={() => setShowPasteLink(true)}
        >
          <Link size={20} color={Colors.primary} />
          <Text style={styles.pasteButtonText}>I received an invitation link</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipButtonText}>{t.auth.invitePartner.skip}</Text>
        </TouchableOpacity>

        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>Why connect?</Text>
          <Text style={styles.benefitsText}>
            • Share custody calendar and schedule pickups{'\n'}
            • Track and split expenses fairly{'\n'}
            • Communicate peacefully with AI assistance{'\n'}
            • Access shared resources and tools
          </Text>
        </View>
      </View>

      <Modal
        visible={showPasteLink}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPasteLink(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Paste Invitation Link</Text>
              <TouchableOpacity onPress={() => setShowPasteLink(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                If your partner sent you an invitation link, paste it below to connect.
              </Text>

              {error ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Invitation Link</Text>
                <TextInput
                  style={[styles.input, styles.linkInput]}
                  placeholder="coparentzen://auth/login?invite=..."
                  value={pastedLink}
                  onChangeText={setPastedLink}
                  autoCapitalize="none"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <TouchableOpacity
                style={[styles.sendButton, (pasteLoading || !pastedLink) && styles.sendButtonDisabled]}
                onPress={handlePasteLink}
                disabled={pasteLoading || !pastedLink}
              >
                {pasteLoading ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <>
                    <Link size={20} color={Colors.white} />
                    <Text style={styles.sendButtonText}>Accept Invitation</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  successEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  form: {
    flex: 1,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: Colors.error,
    fontSize: 14,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  skipButton: {
    padding: 12,
    alignItems: 'center',
  },
  skipButtonText: {
    color: Colors.text.secondary,
    fontSize: 16,
  },
  benefitsCard: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  benefitsText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  linkContainer: {
    marginBottom: 24,
  },
  linkLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  linkBox: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  linkText: {
    fontSize: 14,
    color: Colors.primary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  primaryButtonText: {
    color: Colors.white,
  },
  infoBox: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  continueButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  pasteButton: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  pasteButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  modalClose: {
    fontSize: 28,
    color: Colors.text.secondary,
  },
  modalBody: {
    padding: 20,
  },
  modalDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 20,
    lineHeight: 20,
  },
  linkInput: {
    height: 80,
    textAlignVertical: 'top',
  },
});
