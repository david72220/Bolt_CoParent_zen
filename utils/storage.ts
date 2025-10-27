import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  LANGUAGE: '@coparent_zen_language',
  USER: '@coparent_zen_user',
  PREMIUM_STATUS: '@coparent_zen_premium',
};

export const StorageService = {
  async setLanguage(languageCode: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.LANGUAGE, languageCode);
  },

  async getLanguage(): Promise<string | null> {
    return await AsyncStorage.getItem(KEYS.LANGUAGE);
  },

  async setUser(user: any): Promise<void> {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
  },

  async getUser(): Promise<any | null> {
    const user = await AsyncStorage.getItem(KEYS.USER);
    return user ? JSON.parse(user) : null;
  },

  async removeUser(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.USER);
  },

  async setPremiumStatus(isPremium: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.PREMIUM_STATUS, JSON.stringify(isPremium));
  },

  async getPremiumStatus(): Promise<boolean> {
    const status = await AsyncStorage.getItem(KEYS.PREMIUM_STATUS);
    return status ? JSON.parse(status) : false;
  },
};
