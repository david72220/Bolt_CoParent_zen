import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { Colors } from '@/constants/colors';
import { useTranslation } from '@/hooks/useTranslation';

export default function PartnershipCheckScreen() {
  const { user, partnership, refreshPartnership, isLoading } = useApp();
  const { t } = useTranslation();

  useEffect(() => {
    checkPartnership();
  }, [user, partnership]);

  const checkPartnership = async () => {
    if (!user) {
      router.replace('/auth/login');
      return;
    }

    if (isLoading) {
      return;
    }

    await refreshPartnership();

    if (!partnership) {
      router.replace('/auth/invite-partner');
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.text}>{t.partnershipCheck.checking}</Text>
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
  text: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.text.secondary,
  },
});
