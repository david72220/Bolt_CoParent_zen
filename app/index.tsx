import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { getAllLanguages, Language } from '@/constants/languages';
import { Colors } from '@/constants/colors';
import { useTranslation } from '@/hooks/useTranslation';

export default function LanguageSelectionScreen() {
  const { setLanguage, language, user } = useApp();
  const { t } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState<string>(language);
  const availableLanguages = getAllLanguages();

  useEffect(() => {
    if (user) {
      router.replace('/(tabs)');
    }
  }, [user]);

  const handleLanguageSelect = (code: string) => {
    setSelectedLanguage(code);
  };

  const handleContinue = async () => {
    try {
      await setLanguage(selectedLanguage);
      router.replace('/auth/login');
    } catch (error) {
      console.error('Error setting language:', error);
    }
  };

  const renderLanguageOption = (lang: Language) => {
    const isSelected = selectedLanguage === lang.code;
    return (
      <TouchableOpacity
        key={lang.code}
        style={[styles.languageOption, isSelected && styles.languageOptionSelected]}
        onPress={() => handleLanguageSelect(lang.code)}
      >
        <Text style={[styles.languageText, isSelected && styles.languageTextSelected]}>
          {lang.nativeName}
        </Text>
        <Text style={[styles.languageSubtext, isSelected && styles.languageSubtextSelected]}>
          {lang.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoEmoji}>🧘‍♀️</Text>
          <Text style={styles.logoText}>CoParent Zen</Text>
        </View>
        <Text style={styles.welcomeText}>{t.languageSelection.title}</Text>
        <Text style={styles.subtitle}>{t.languageSelection.subtitle}</Text>
      </View>

      <ScrollView style={styles.languagesContainer} showsVerticalScrollIndicator={false}>
        {availableLanguages.map(renderLanguageOption)}
      </ScrollView>

      <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
        <Text style={styles.continueButtonText}>{t.languageSelection.continue}</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
  },
  languagesContainer: {
    flex: 1,
    paddingHorizontal: 20,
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
  moreLanguagesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  moreLanguagesText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  continueButton: {
    backgroundColor: Colors.primary,
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  continueButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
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
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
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
});
