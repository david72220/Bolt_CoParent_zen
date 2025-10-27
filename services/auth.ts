import { supabase, Profile } from './supabase';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

async function sendWelcomeEmail(email: string, displayName: string) {
  try {
    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

    const response = await fetch(`${supabaseUrl}/functions/v1/send-welcome-email`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        displayName,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Failed to send welcome email:', error);
    } else {
      console.log('Welcome email sent successfully to:', email);
    }
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
}

export const AuthService = {
  async signInWithGoogle(language: string = 'en') {
    try {
      const redirectTo = makeRedirectUri();

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: false,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) {
        console.error('Google sign-in error:', error);
        throw new Error(error.message || 'Failed to sign in with Google');
      }

      return data;
    } catch (err: any) {
      console.error('Google OAuth error:', err);
      throw err;
    }
  },

  async signUp(email: string, password: string, name: string, language: string = 'en') {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: undefined,
      },
    });

    if (authError) {
      console.error('SignUp error:', authError);
      throw new Error(authError.message || 'Failed to create account');
    }

    if (authData.user) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email,
          name,
          language,
        })
        .select()
        .single();

      if (profileError) {
        console.error('Profile creation error:', profileError);
        throw new Error('Failed to create profile');
      }

      sendWelcomeEmail(email, name);

      return { user: authData.user, profile };
    }

    throw new Error('Failed to create user');
  },

  async signIn(email: string, password: string) {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      console.error('SignIn error:', authError);
      throw new Error(authError.message || 'Invalid email or password');
    }

    if (authData.user) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select()
        .eq('id', authData.user.id)
        .maybeSingle();

      if (profileError) {
        console.error('Profile fetch error:', profileError);
        throw new Error('Failed to fetch profile');
      }

      if (!profile) {
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email: authData.user.email || email,
            name: email.split('@')[0],
            language: 'en',
          })
          .select()
          .single();

        if (createError) {
          console.error('Profile creation error:', createError);
          throw new Error('Failed to create profile');
        }

        return { user: authData.user, profile: newProfile };
      }

      return { user: authData.user, profile };
    }

    throw new Error('Failed to sign in');
  },

  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: undefined,
    });

    if (error) {
      console.error('Reset password error:', error);
      throw new Error(error.message || 'Failed to send reset email');
    }
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select()
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        console.error('Get profile error:', profileError);
        return null;
      }

      if (!profile) {
        const { data: newProfile } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            email: user.email || '',
            name: user.email?.split('@')[0] || 'User',
            language: 'en',
          })
          .select()
          .maybeSingle();

        return { user, profile: newProfile };
      }

      return { user, profile };
    }

    return null;
  },

  async updateProfile(userId: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
