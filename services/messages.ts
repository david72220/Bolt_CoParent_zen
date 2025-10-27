import { supabase } from './supabase';

export interface Message {
  id: string;
  partnership_id: string;
  sender_id: string;
  original_text: string;
  reformulated_text: string | null;
  sent: boolean;
  created_at: string;
  sender_name?: string;
}

export const MessagesService = {
  async sendMessage(
    partnershipId: string,
    senderId: string,
    originalText: string,
    reformulatedText: string | null = null
  ): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        partnership_id: partnershipId,
        sender_id: senderId,
        original_text: originalText,
        reformulated_text: reformulatedText,
        sent: true,
      })
      .select()
      .single();

    if (error) throw error;

    try {
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl) {
        await fetch(`${supabaseUrl}/functions/v1/send-message-notification`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            messageId: data.id,
            partnershipId,
            senderId,
          }),
        });
      }
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
    }

    return data;
  },

  async getMessages(partnershipId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!sender_id(name)
      `)
      .eq('partnership_id', partnershipId)
      .eq('sent', true)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return (data || []).map((msg: any) => ({
      ...msg,
      sender_name: msg.sender?.name || 'Unknown',
    }));
  },

  subscribeToMessages(
    partnershipId: string,
    callback: (message: Message) => void
  ) {
    return supabase
      .channel(`messages:${partnershipId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `partnership_id=eq.${partnershipId}`,
        },
        async (payload) => {
          const { data: sender } = await supabase
            .from('profiles')
            .select('name')
            .eq('id', payload.new.sender_id)
            .single();

          callback({
            ...payload.new,
            sender_name: sender?.name || 'Unknown',
          } as Message);
        }
      )
      .subscribe();
  },
};
