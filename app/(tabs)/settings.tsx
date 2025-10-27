import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Modal, Alert, TextInput, ActivityIndicator } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { User, Globe, Bell, Lock, Shield, Info, LogOut, Mail, Download, RefreshCw, UserPlus, Users, UserX, Edit3, Baby, Plus, Trash2 } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { router } from 'expo-router';
import { getAllLanguages, Language } from '@/constants/languages';
import { useTranslation } from '@/hooks/useTranslation';
import { useFocusEffect } from '@react-navigation/native';
import { AuthService } from '@/services/auth';
import { ChildrenService, Child } from '@/services/children';

export default function SettingsScreen() {
  const { user, signOut, language, setLanguage, isPremium, partnership, partnerProfile, disconnectPartnership, refreshPartnership } = useApp();
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState(true);
  const [aiAutoUpdate, setAiAutoUpdate] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [showPartnerNameModal, setShowPartnerNameModal] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [partnerDisplayName, setPartnerDisplayName] = useState('');
  const [tempPartnerName, setTempPartnerName] = useState('');
  const [children, setChildren] = useState<Child[]>([]);
  const [showChildModal, setShowChildModal] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [childName, setChildName] = useState('');
  const [childBirthDate, setChildBirthDate] = useState('');
  const [submittingChild, setSubmittingChild] = useState(false);
  const availableLanguages = getAllLanguages();

  useFocusEffect(
    useCallback(() => {
      console.log('=== Settings screen focused ===');
      console.log('User:', user?.id, user?.email);
      console.log('Partnership:', partnership);
      console.log('Partner Profile:', partnerProfile);
      refreshPartnership();
      if (partnership) {
        loadChildren();
      }
    }, [refreshPartnership, partnership])
  );

  useEffect(() => {
    if (user?.partner_display_name) {
      setPartnerDisplayName(user.partner_display_name);
    } else if (partnerProfile?.name) {
      setPartnerDisplayName(partnerProfile.name);
    }
  }, [user?.partner_display_name, partnerProfile?.name]);

  const loadChildren = async () => {
    if (!partnership) return;
    try {
      const data = await ChildrenService.getChildren(partnership.id);
      setChildren(data);
    } catch (error) {
      console.error('Error loading children:', error);
    }
  };

  const handleAddChild = () => {
    setEditingChild(null);
    setChildName('');
    setChildBirthDate('');
    setShowChildModal(true);
  };

  const handleEditChild = (child: Child) => {
    setEditingChild(child);
    setChildName(child.name);
    setChildBirthDate(child.birth_date || '');
    setShowChildModal(true);
  };

  const handleSaveChild = async () => {
    if (!partnership || !user || !childName.trim()) {
      Alert.alert(t('common.error'), t('settings.childError'));
      return;
    }

    try {
      setSubmittingChild(true);
      if (editingChild) {
        await ChildrenService.updateChild(editingChild.id, {
          name: childName.trim(),
          birth_date: childBirthDate || undefined,
        });
        Alert.alert(t('common.success'), t('settings.childUpdatedSuccess'));
      } else {
        await ChildrenService.addChild(partnership.id, user.id, {
          name: childName.trim(),
          birth_date: childBirthDate || undefined,
        });
        Alert.alert(t('common.success'), t('settings.childAddedSuccess'));
      }
      await loadChildren();
      setShowChildModal(false);
    } catch (error) {
      console.error('Error saving child:', error);
      Alert.alert(t('common.error'), t('settings.childError'));
    } finally {
      setSubmittingChild(false);
    }
  };

  const handleDeleteChild = (child: Child) => {
    Alert.alert(
      t('settings.deleteChildTitle'),
      t('settings.deleteChildMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await ChildrenService.deleteChild(child.id);
              Alert.alert(t('common.success'), t('settings.childDeletedSuccess'));
              await loadChildren();
            } catch (error) {
              console.error('Error deleting child:', error);
              Alert.alert(t('common.error'), t('settings.childError'));
            }
          },
        },
      ]
    );
  };

  const handleLogout = async () => {
    await signOut();
    router.replace('/auth/login');
  };

  const handleInvitePartner = () => {
    router.push('/auth/invite-partner');
  };

  const handleContactAdmin = () => {
    console.log('Contact admin');
  };

  const handleCheckAiUpdates = () => {
    console.log('Checking for AI model updates...');
  };

  const handleImportAiModel = () => {
    console.log('Import AI model');
  };

  const handleLanguageChange = async () => {
    await setLanguage(selectedLanguage);
    setShowLanguageModal(false);
  };

  const handleDisconnectPartner = () => {
    console.log('=== handleDisconnectPartner called ===');
    console.log('Partnership:', partnership);
    console.log('User:', user?.id);
    setShowDisconnectModal(true);
  };

  const confirmDisconnect = async () => {
    console.log('=== Disconnect confirmed ===');
    setShowDisconnectModal(false);
    try {
      await disconnectPartnership();
      console.log('=== Partnership disconnected successfully ===');
    } catch (error) {
      console.error('=== Error disconnecting partnership ===', error);
    }
  };

  const handleEditPartnerName = () => {
    setTempPartnerName(partnerDisplayName);
    setShowPartnerNameModal(true);
  };

  const handleSavePartnerName = async () => {
    if (!user) return;

    try {
      console.log('Updating partner display name to:', tempPartnerName);
      await AuthService.updateProfile(user.id, { partner_display_name: tempPartnerName });
      console.log('Profile updated successfully');

      setPartnerDisplayName(tempPartnerName);
      setShowPartnerNameModal(false);
      Alert.alert(t.common.success, t.settings.partnerDisplayNameSuccess);
    } catch (error) {
      console.error('Error updating partner display name:', error);
      Alert.alert(t.common.error, t.settings.partnerDisplayNameError);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>Manage your account and preferences</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <View style={styles.profileCard}>
            <View style={styles.profileIcon}>
              <User size={32} color={Colors.primary} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              {isPremium && (
                <View style={styles.premiumBadge}>
                  <Text style={styles.premiumText}>Premium Member</Text>
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity style={styles.settingItem} onPress={() => setShowLanguageModal(true)}>
            <Globe size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Language</Text>
              <Text style={styles.settingValue}>{language.toUpperCase()}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.settingItem}>
            <Bell size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Push Notifications</Text>
              <Text style={styles.settingSubtitle}>Receive updates about calendar and expenses</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Co-Parenting Partnership</Text>

          {partnership && partnerProfile ? (
            <>
              <View style={styles.partnerCard}>
                <View style={styles.partnerIcon}>
                  <Users size={24} color={Colors.primary} />
                </View>
                <View style={styles.partnerInfo}>
                  <Text style={styles.partnerLabel}>{t.settings.connectedWith}</Text>
                  <Text style={styles.partnerName}>{partnerProfile.name}</Text>
                  <Text style={styles.partnerEmail}>{partnerProfile.email}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.settingItem} onPress={handleEditPartnerName}>
                <Edit3 size={20} color={Colors.text.secondary} />
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>{t.settings.partnerDisplayName}</Text>
                  <Text style={styles.settingSubtitle}>
                    {partnerDisplayName || partnerProfile.name}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.childrenSection}>
                <View style={styles.childrenHeader}>
                  <View style={styles.childrenHeaderIcon}>
                    <Baby size={20} color={Colors.text.secondary} />
                  </View>
                  <Text style={styles.childrenHeaderText}>{t('settings.children')}</Text>
                  <TouchableOpacity onPress={handleAddChild} style={styles.addChildButton}>
                    <Plus size={20} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
                {children.length === 0 ? (
                  <Text style={styles.noChildrenText}>{t('settings.noChildren')}</Text>
                ) : (
                  children.map((child) => (
                    <View key={child.id} style={styles.childItem}>
                      <Text style={styles.childName}>{child.name}</Text>
                      {child.birth_date && (
                        <Text style={styles.childBirthDate}>{child.birth_date}</Text>
                      )}
                      <View style={styles.childActions}>
                        <TouchableOpacity onPress={() => handleEditChild(child)} style={styles.childActionButton}>
                          <Edit3 size={16} color={Colors.primary} />
                        </TouchableOpacity>
                        <View style={styles.childActionSpacer} />
                        <TouchableOpacity onPress={() => handleDeleteChild(child)} style={styles.childActionButton}>
                          <Trash2 size={16} color={Colors.error} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </View>

              <TouchableOpacity style={styles.disconnectButton} onPress={handleDisconnectPartner}>
                <UserX size={20} color={Colors.error} />
                <Text style={styles.disconnectText}>{t.settings.disconnectPartner}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.noPartnerCard}>
              <UserPlus size={32} color={Colors.text.secondary} />
              <Text style={styles.noPartnerTitle}>No Co-Parent Connected</Text>
              <Text style={styles.noPartnerText}>
                Invite your co-parent to share calendar, expenses and communicate together
              </Text>
              <TouchableOpacity style={styles.inviteButton} onPress={handleInvitePartner}>
                <UserPlus size={20} color={Colors.white} />
                <Text style={styles.inviteButtonText}>Invite Co-Parent</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Model Management</Text>

          <View style={styles.aiInfoCard}>
            <Text style={styles.aiInfoTitle}>🤖 Local AI Model</Text>
            <Text style={styles.aiInfoText}>
              Current Version: Flan-T5-small v1.2
            </Text>
            <Text style={styles.aiInfoText}>
              Last Updated: October 1, 2025
            </Text>
            <Text style={styles.aiInfoText}>
              Status: Active
            </Text>
          </View>

          <TouchableOpacity style={styles.settingItem} onPress={handleCheckAiUpdates}>
            <RefreshCw size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Check for Updates</Text>
              <Text style={styles.settingSubtitle}>Manually check for new AI model versions</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.settingItem}>
            <Download size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Automatic Updates</Text>
              <Text style={styles.settingSubtitle}>Update AI model automatically when available</Text>
            </View>
            <Switch
              value={aiAutoUpdate}
              onValueChange={setAiAutoUpdate}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>

          <TouchableOpacity style={styles.settingItem} onPress={handleImportAiModel}>
            <Upload size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Import Model</Text>
              <Text style={styles.settingSubtitle}>Upload a new AI model manually</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Security</Text>

          <TouchableOpacity style={styles.settingItem}>
            <Lock size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Privacy Settings</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <Shield size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Terms & Conditions</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <Info size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Privacy Policy</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>

          <TouchableOpacity style={styles.settingItem} onPress={handleContactAdmin}>
            <Mail size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Contact Administrator</Text>
              <Text style={styles.settingSubtitle}>Get help or report an issue</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.settingItem}>
            <Info size={20} color={Colors.text.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>App Version</Text>
              <Text style={styles.settingValue}>1.0.0</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>CoParent Zen v1.0.0</Text>
          <Text style={styles.footerText}>Made with peace and care</Text>
        </View>
      </ScrollView>

      <Modal
        visible={showLanguageModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalLanguages}>
              {availableLanguages.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageOption,
                    selectedLanguage === lang.code && styles.languageOptionSelected,
                  ]}
                  onPress={() => setSelectedLanguage(lang.code)}
                >
                  <Text
                    style={[
                      styles.languageText,
                      selectedLanguage === lang.code && styles.languageTextSelected,
                    ]}
                  >
                    {lang.nativeName}
                  </Text>
                  <Text
                    style={[
                      styles.languageSubtext,
                      selectedLanguage === lang.code && styles.languageSubtextSelected,
                    ]}
                  >
                    {lang.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalButton} onPress={handleLanguageChange}>
              <Text style={styles.modalButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showPartnerNameModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPartnerNameModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.settings.partnerDisplayNameModal}</Text>
              <TouchableOpacity onPress={() => setShowPartnerNameModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                {t.settings.partnerDisplayNameDescription}
              </Text>
              <TextInput
                style={styles.textInput}
                value={tempPartnerName}
                onChangeText={setTempPartnerName}
                placeholder={partnerProfile?.name || 'Partner name'}
                placeholderTextColor={Colors.text.light}
                autoFocus
              />
            </View>
            <TouchableOpacity style={styles.modalButton} onPress={handleSavePartnerName}>
              <Text style={styles.modalButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDisconnectModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowDisconnectModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.alertModal}>
            <View style={styles.alertHeader}>
              <UserX size={32} color={Colors.error} />
              <Text style={styles.alertTitle}>{t.settings.disconnectTitle}</Text>
            </View>
            <Text style={styles.alertMessage}>{t.settings.disconnectMessage}</Text>
            <View style={styles.alertButtons}>
              <TouchableOpacity
                style={[styles.alertButton, styles.alertButtonCancel]}
                onPress={() => setShowDisconnectModal(false)}
              >
                <Text style={styles.alertButtonTextCancel}>{t.common.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.alertButton, styles.alertButtonConfirm]}
                onPress={confirmDisconnect}
              >
                <Text style={styles.alertButtonTextConfirm}>{t.settings.disconnectConfirm}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showChildModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowChildModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingChild ? t('settings.editChild') : t('settings.addChild')}
              </Text>
              <TouchableOpacity onPress={() => setShowChildModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>{t('settings.childName')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('settings.childNamePlaceholder')}
                placeholderTextColor={Colors.text.light}
                value={childName}
                onChangeText={setChildName}
              />
              <Text style={styles.inputLabel}>{t('settings.birthDate')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('settings.birthDatePlaceholder')}
                placeholderTextColor={Colors.text.light}
                value={childBirthDate}
                onChangeText={setChildBirthDate}
              />
              <TouchableOpacity
                style={[styles.saveButton, submittingChild && styles.saveButtonDisabled]}
                onPress={handleSaveChild}
                disabled={submittingChild}
              >
                {submittingChild ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.saveButtonText}>{t('common.save')}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Upload({ size, color }: { size: number; color: string }) {
  return (
    <View style={{ width: size, height: size }}>
      <Download size={size} color={color} style={{ transform: [{ rotate: '180deg' }] }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.white,
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.secondary,
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  profileCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  premiumBadge: {
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.premium,
  },
  premiumText: {
    color: Colors.premium,
    fontSize: 12,
    fontWeight: 'bold',
  },
  settingItem: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
    marginLeft: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
  settingValue: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  partnerCard: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  partnerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerLabel: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  partnerEmail: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  noPartnerCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 12,
  },
  noPartnerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginTop: 12,
    marginBottom: 8,
  },
  noPartnerText: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  inviteButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inviteButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  aiInfoCard: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  aiInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  aiInfoText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  logoutButton: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.error,
    marginLeft: 8,
  },
  disconnectButton: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.error,
    gap: 8,
    marginTop: 12,
  },
  disconnectText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.error,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 12,
    color: Colors.text.light,
    marginBottom: 4,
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
    maxHeight: '80%',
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
  modalLanguages: {
    padding: 20,
  },
  languageOption: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  languageOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.accent,
  },
  languageText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  languageTextSelected: {
    color: Colors.primary,
  },
  languageSubtext: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  languageSubtextSelected: {
    color: Colors.primary,
  },
  modalButton: {
    backgroundColor: Colors.primary,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  modalButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  modalBody: {
    padding: 20,
  },
  modalDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  textInput: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text.primary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  alertModal: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginHorizontal: 40,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  alertHeader: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
    lineHeight: 22,
  },
  alertButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  alertButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  alertButtonCancel: {
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  alertButtonConfirm: {
    backgroundColor: 'transparent',
  },
  alertButtonTextCancel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  alertButtonTextConfirm: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.error,
  },
  childrenSection: {
    marginTop: 16,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
  },
  childrenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  childrenHeaderIcon: {
    marginRight: 8,
  },
  childrenHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    flex: 1,
  },
  addChildButton: {
    padding: 4,
  },
  noChildrenText: {
    fontSize: 14,
    color: Colors.text.light,
    textAlign: 'center',
    paddingVertical: 12,
  },
  childItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  childName: {
    fontSize: 16,
    color: Colors.text.primary,
    flex: 1,
  },
  childBirthDate: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginRight: 12,
  },
  childActions: {
    flexDirection: 'row',
  },
  childActionButton: {
    padding: 8,
  },
  childActionSpacer: {
    width: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text.primary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
});
