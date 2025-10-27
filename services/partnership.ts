import { supabase, Invitation, Partnership, Profile } from './supabase';

export const PartnershipService = {
  async createInvitation(senderEmail: string, recipientEmail: string, senderName?: string) {
    const { data: sender } = await supabase
      .from('profiles')
      .select('id, name, email')
      .eq('email', senderEmail)
      .single();

    if (!sender) throw new Error('Sender not found');

    const token = `${Math.random().toString(36).substring(2)}-${Date.now()}`;

    const { data, error } = await supabase
      .from('invitations')
      .insert({
        sender_id: sender.id,
        recipient_email: recipientEmail,
        token,
      })
      .select()
      .single();

    if (error) throw error;

    const webUrl = process.env.EXPO_PUBLIC_WEB_URL || 'https://coparent-zen.eu';
    const webInviteLink = `${webUrl}/invite/${token}`;
    const appInviteLink = `coparentzen://auth/login?invite=${token}`;

    try {
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      console.log('=== Email sending attempt ===');
      console.log('Supabase URL:', supabaseUrl);
      console.log('Has Anon Key:', !!supabaseAnonKey);

      if (!supabaseUrl) {
        console.warn('Supabase URL not found, skipping email');
        return data;
      }

      if (!supabaseAnonKey) {
        console.warn('Supabase Anon Key not found, skipping email');
        return data;
      }

      const emailFunctionUrl = `${supabaseUrl}/functions/v1/send-invitation-email`;
      console.log('Calling email function:', emailFunctionUrl);

      const payload = {
        senderName: senderName || sender.name || sender.email,
        senderEmail: sender.email,
        recipientEmail,
        inviteLink: webInviteLink,
        appInviteLink,
        token,
      };
      console.log('Email payload:', JSON.stringify(payload, null, 2));

      const response = await fetch(emailFunctionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify(payload),
      });

      console.log('Email function response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to send invitation email:', errorText);
        console.error('Response status:', response.status);
      } else {
        const result = await response.json();
        console.log('Invitation email sent successfully:', result);
      }
    } catch (emailError) {
      console.error('=== Error sending invitation email ===');
      console.error('Error details:', emailError);
      console.error('Error message:', emailError instanceof Error ? emailError.message : String(emailError));
      console.error('Error stack:', emailError instanceof Error ? emailError.stack : 'No stack trace');
    }

    return data;
  },

  async getInvitationByToken(token: string): Promise<Invitation | null> {
    const { data, error } = await supabase
      .from('invitations')
      .select()
      .eq('token', token)
      .eq('status', 'pending')
      .single();

    if (error || !data) return null;

    const now = new Date();
    const expiresAt = new Date(data.expires_at);

    if (now > expiresAt) {
      await supabase
        .from('invitations')
        .update({ status: 'expired' })
        .eq('id', data.id);

      return null;
    }

    return data;
  },

  async acceptInvitation(token: string, recipientId: string) {
    const invitation = await this.getInvitationByToken(token);

    if (!invitation) {
      throw new Error('Invalid or expired invitation');
    }

    if (invitation.sender_id === recipientId) {
      throw new Error('You cannot accept your own invitation. Please use the invitation link sent to your partner.');
    }

    const { data: existingPartnerships, error: checkError } = await supabase
      .from('partnerships')
      .select('*')
      .or(`and(parent1_id.eq.${invitation.sender_id},parent2_id.eq.${recipientId}),and(parent1_id.eq.${recipientId},parent2_id.eq.${invitation.sender_id})`);

    if (checkError) throw checkError;

    let partnership;

    if (existingPartnerships && existingPartnerships.length > 0) {
      const { data: updated, error: updatePartnershipError } = await supabase
        .from('partnerships')
        .update({
          status: 'active',
          updated_at: new Date().toISOString()
        })
        .eq('id', existingPartnerships[0].id)
        .select()
        .single();

      if (updatePartnershipError) throw updatePartnershipError;
      partnership = updated;
    } else {
      const { data: created, error: createError } = await supabase
        .from('partnerships')
        .insert({
          parent1_id: invitation.sender_id,
          parent2_id: recipientId,
          status: 'active',
        })
        .select()
        .single();

      if (createError) throw createError;
      partnership = created;
    }

    const { error: updateError } = await supabase
      .from('invitations')
      .update({ status: 'accepted' })
      .eq('id', invitation.id);

    if (updateError) throw updateError;

    return partnership;
  },

  async getUserPartnership(userId: string): Promise<Partnership | null> {
    const { data, error } = await supabase
      .from('partnerships')
      .select()
      .or(`parent1_id.eq.${userId},parent2_id.eq.${userId}`)
      .eq('status', 'active')
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getPartnerProfile(userId: string, partnershipId: string): Promise<Profile | null> {
    console.log('getPartnerProfile called with:', { userId, partnershipId });

    try {
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseAnonKey) {
        console.error('Missing Supabase configuration');
        return null;
      }

      // Get current session token
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.access_token) {
        console.error('No active session');
        return null;
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/get-partner-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch partner profile:', errorText);
        return null;
      }

      const result = await response.json();
      console.log('Partner profile result:', result);

      return result.data;
    } catch (error) {
      console.error('Error fetching partner profile:', error);
      return null;
    }
  },

  async disconnectPartnership(userId: string) {
    const partnership = await this.getUserPartnership(userId);

    if (!partnership) {
      throw new Error('No active partnership found');
    }

    const { error } = await supabase
      .from('partnerships')
      .update({ status: 'disconnected' })
      .eq('id', partnership.id);

    if (error) throw error;

    return true;
  },

  async getSentInvitations(userId: string) {
    const { data, error } = await supabase
      .from('invitations')
      .select()
      .eq('sender_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async deleteInvitation(invitationId: string, userId: string) {
    console.log('Deleting invitation:', { invitationId, userId });

    const { data, error } = await supabase
      .from('invitations')
      .delete()
      .eq('id', invitationId)
      .eq('sender_id', userId)
      .select();

    if (error) {
      console.error('Delete invitation error:', error);
      throw error;
    }

    console.log('Invitation deleted successfully:', data);
    return true;
  },
};
