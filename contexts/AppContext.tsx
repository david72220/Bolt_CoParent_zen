import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { StorageService } from '@/utils/storage';
import { AuthService } from '@/services/auth';
import { PartnershipService } from '@/services/partnership';
import { Profile, Partnership, supabase } from '@/services/supabase';

interface AppContextType {
  language: string;
  setLanguage: (lang: string) => Promise<void>;
  user: Profile | null;
  setUser: (user: Profile | null) => void;
  partnership: Partnership | null;
  partnerProfile: Profile | null;
  refreshPartnership: () => Promise<void>;
  disconnectPartnership: () => Promise<void>;
  isPremium: boolean;
  setPremium: (status: boolean) => Promise<void>;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<string>('en');
  const [user, setUserState] = useState<Profile | null>(null);
  const [partnership, setPartnership] = useState<Partnership | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<Profile | null>(null);
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadInitialData();

    const authSubscription = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.id);

      if (event === 'SIGNED_IN' && session?.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select()
          .eq('id', session.user.id)
          .maybeSingle();

        if (!profile && !profileError) {
          const displayName = session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User';
          const { data: newProfile } = await supabase
            .from('profiles')
            .insert({
              id: session.user.id,
              email: session.user.email || '',
              name: displayName,
              language,
              avatar_url: session.user.user_metadata?.avatar_url,
            })
            .select()
            .single();

          if (newProfile) {
            setUserState(newProfile);
          }
        } else if (profile) {
          setUserState(profile);
        }
      }
    });

    return () => {
      authSubscription.data.subscription.unsubscribe();
    };
  }, [language]);

  useEffect(() => {
    if (user) {
      loadPartnership();
    }
  }, [user]);

  const loadInitialData = async () => {
    try {
      const savedLanguage = await StorageService.getLanguage();
      if (savedLanguage) setLanguageState(savedLanguage);

      const currentUser = await AuthService.getCurrentUser();
      if (currentUser?.profile) {
        setUserState(currentUser.profile);
        setIsPremium(currentUser.profile.is_premium);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPartnership = useCallback(async () => {
    if (!user) {
      console.log('loadPartnership: No user found');
      return;
    }

    console.log('loadPartnership: Loading partnership for user', user.id);

    try {
      const userPartnership = await PartnershipService.getUserPartnership(user.id);
      console.log('loadPartnership: Partnership found:', userPartnership);
      setPartnership(userPartnership);

      if (userPartnership) {
        const partner = await PartnershipService.getPartnerProfile(user.id, userPartnership.id);
        console.log('loadPartnership: Partner profile found:', partner);
        setPartnerProfile(partner);
      } else {
        console.log('loadPartnership: No partnership found');
        setPartnerProfile(null);
      }
    } catch (error) {
      console.error('Error loading partnership:', error);
      setPartnership(null);
      setPartnerProfile(null);
    }
  }, [user]);

  const refreshPartnership = useCallback(async () => {
    await loadPartnership();
  }, [loadPartnership]);

  const disconnectPartnership = async () => {
    if (!user) return;

    try {
      await PartnershipService.disconnectPartnership(user.id);
      setPartnership(null);
      setPartnerProfile(null);
    } catch (error) {
      console.error('Error disconnecting partnership:', error);
      throw error;
    }
  };

  const setLanguage = async (lang: string) => {
    await StorageService.setLanguage(lang);
    setLanguageState(lang);

    if (user) {
      try {
        await AuthService.updateProfile(user.id, { language: lang });
      } catch (error) {
        console.error('Error updating language in profile:', error);
      }
    }
  };

  const setUser = (newUser: Profile | null) => {
    setUserState(newUser);
    if (newUser) {
      setIsPremium(newUser.is_premium);
    }
  };

  const setPremium = async (status: boolean) => {
    setIsPremium(status);
    if (user) {
      try {
        await AuthService.updateProfile(user.id, { is_premium: status });
      } catch (error) {
        console.error('Error updating premium status:', error);
      }
    }
  };

  const signOut = async () => {
    await AuthService.signOut();
    setUserState(null);
    setPartnership(null);
    setPartnerProfile(null);
    setIsPremium(false);
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        user,
        setUser,
        partnership,
        partnerProfile,
        refreshPartnership,
        disconnectPartnership,
        isPremium,
        setPremium,
        isLoading,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
