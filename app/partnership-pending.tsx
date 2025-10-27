import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { UserPlus, Clock, RefreshCw, LogOut, X, LogIn } from 'lucide-react-native';
import { useApp } from '@/contexts/AppContext';
import { PartnershipService } from '@/services/partnership';
import { Colors } from '@/constants/colors';
import { useTranslation } from '@/hooks/useTranslation';

export default function PartnershipPendingScreen() {
  const { user, partnership, refreshPartnership, signOut } = useApp();
  const { t } = useTranslation();
  const [invitations, setInvitations] = useState<any[]>([]);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    loadInvitations();
    const interval = setInterval(checkPartnership, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadInvitations = async () => {
    if (!user) return;
    try {
      const invites = await PartnershipService.getSentInvitations(user.id);
      setInvitations(invites);
    } catch (error) {
      console.error('Error loading invitations:', error);
    }
  };

  const checkPartnership = async () => {
    if (checking) return;
    setChecking(true);
    try {
      await refreshPartnership();
      if (partnership) {
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.error('Error checking partnership:', error);
    } finally {
      setChecking(false);
    }
  };

  const handleSendInvitation = () => {
    router.push('/auth/invite-partner');
  };

  const handleLogout = async () => {
    await signOut();
    router.replace('/auth/login');
  };

  const handleReconnect = () => {
    router.push('/auth/login');
  };

  const handleDeleteInvitation = async (invitationId: string, email: string) => {
    if (!user) return;

    console.log('handleDeleteInvitation called:', { invitationId, email, userId: user.id });

    const confirmMessage = `${t.partnershipPending.deleteConfirmMessage || 'Êtes-vous sûr de vouloir supprimer l\'invitation envoyée à'} ${email} ?`;

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(confirmMessage);
      console.log('User confirmed:', confirmed);

      if (!confirmed) return;

      try {
        console.log('Calling deleteInvitation service...');
        await PartnershipService.deleteInvitation(invitationId, user.id);
        console.log('Invitation deleted, reloading list...');
        await loadInvitations();
        console.log('Invitations reloaded');
      } catch (error) {
        console.error('Error deleting invitation:', error);
        window.alert(t.partnershipPending.deleteError || 'Impossible de supprimer l\'invitation');
      }
    }
  };

  const pendingInvitations = invitations.filter(inv => inv.status === 'pending');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.logoEmoji}>⏳</Text>
        <Text style={styles.title}>{t.partnershipPending.title}</Text>
        <Text style={styles.subtitle}>
          {t.partnershipPending.subtitle}
        </Text>
      </View>

      {pendingInvitations.length > 0 ? (
        <View style={styles.statusCard}>
          <Clock size={32} color={Colors.primary} />
          <Text style={styles.statusTitle}>{t.partnershipPending.invitationSent}</Text>
          <Text style={styles.statusText}>
            {t.partnershipPending.waitingMessage}
          </Text>
          <View style={styles.invitationsList}>
            {pendingInvitations.map((invitation) => (
              <View key={invitation.id} style={styles.invitationItem}>
                <View style={styles.invitationContent}>
                  <Text style={styles.invitationEmail}>{invitation.recipient_email}</Text>
                  <Text style={styles.invitationDate}>
                    {t.partnershipPending.sent} {new Date(invitation.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteInvitation(invitation.id, invitation.recipient_email)}
                >
                  <X size={20} color={Colors.error} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={checkPartnership}
            disabled={checking}
          >
            <RefreshCw size={20} color={Colors.primary} />
            <Text style={styles.refreshButtonText}>
              {checking ? t.common.checking : t.common.checkStatus}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reconnectButton}
            onPress={handleReconnect}
          >
            <LogIn size={18} color={Colors.primary} />
            <Text style={styles.reconnectButtonText}>
              Accéder à la messagerie avec le lien reçu
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.noInvitationCard}>
          <UserPlus size={48} color={Colors.text.secondary} />
          <Text style={styles.noInvitationTitle}>{t.partnershipPending.noInvitationTitle}</Text>
          <Text style={styles.noInvitationText}>
            {t.partnershipPending.noInvitationText}
          </Text>
        </View>
      )}

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>{t.partnershipPending.whyTitle}</Text>
        <Text style={styles.infoText}>
          {t.partnershipPending.whyText}
        </Text>
      </View>

      <TouchableOpacity style={styles.inviteButton} onPress={handleSendInvitation}>
        <UserPlus size={20} color={Colors.white} />
        <Text style={styles.inviteButtonText}>
          {pendingInvitations.length > 0 ? t.partnershipPending.sendAnother : t.partnershipPending.sendInvitation}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <LogOut size={20} color={Colors.error} />
        <Text style={styles.logoutText}>{t.partnershipPending.signOut}</Text>
      </TouchableOpacity>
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
    lineHeight: 24,
  },
  statusCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text.primary,
    marginTop: 12,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  invitationsList: {
    width: '100%',
    marginBottom: 16,
  },
  invitationItem: {
    backgroundColor: Colors.accent,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  invitationContent: {
    flex: 1,
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
  invitationEmail: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  invitationDate: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  refreshButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  reconnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  reconnectButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
    textAlign: 'center',
  },
  noInvitationCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
  },
  noInvitationTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  noInvitationText: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  infoBox: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  inviteButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  inviteButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.error,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.error,
  },
});
