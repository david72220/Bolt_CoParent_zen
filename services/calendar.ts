import { supabase } from './supabase';

export interface CalendarEvent {
  id: string;
  partnership_id: string;
  title: string;
  description: string | null;
  event_date: string;
  event_time: string;
  parent_id: string;
  child_name: string;
  status: 'confirmed' | 'pending' | 'declined';
  created_by: string;
  created_at: string;
  updated_at: string;
  decline_comment?: string | null;
  decline_comment_reformulated?: string | null;
  parent_name?: string;
  is_mine?: boolean;
}

export const CalendarService = {
  async getEvents(partnershipId: string): Promise<CalendarEvent[]> {
    const { data, error } = await supabase
      .from('calendar_events')
      .select(`
        *,
        parent:profiles!parent_id(name)
      `)
      .eq('partnership_id', partnershipId)
      .order('event_date', { ascending: true })
      .order('event_time', { ascending: true });

    if (error) throw error;

    return (data || []).map((event: any) => ({
      ...event,
      parent_name: event.parent?.name || 'Unknown',
    }));
  },

  async createEvent(
    partnershipId: string,
    userId: string,
    event: {
      title: string;
      description?: string;
      event_date: string;
      event_time: string;
      parent_id: string;
      child_name: string;
    }
  ): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from('calendar_events')
      .insert({
        partnership_id: partnershipId,
        created_by: userId,
        ...event,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateEventStatus(
    eventId: string,
    status: 'confirmed' | 'pending' | 'declined',
    declineComment?: string,
    declineCommentReformulated?: string
  ): Promise<CalendarEvent> {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString()
    };

    if (status === 'declined' && declineComment) {
      updateData.decline_comment = declineComment;
      updateData.decline_comment_reformulated = declineCommentReformulated;
    }

    const { data, error } = await supabase
      .from('calendar_events')
      .update(updateData)
      .eq('id', eventId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateEvent(
    eventId: string,
    updates: {
      title?: string;
      description?: string;
      event_date?: string;
      event_time?: string;
      parent_id?: string;
      child_name?: string;
    }
  ): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from('calendar_events')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', eventId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteEvent(eventId: string): Promise<void> {
    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', eventId);

    if (error) throw error;
  },

  subscribeToEvents(
    partnershipId: string,
    callback: (event: CalendarEvent) => void
  ) {
    return supabase
      .channel(`calendar:${partnershipId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'calendar_events',
          filter: `partnership_id=eq.${partnershipId}`,
        },
        async (payload) => {
          if (payload.eventType === 'DELETE') {
            callback({ ...payload.old, _deleted: true } as any);
          } else {
            const { data: parent } = await supabase
              .from('profiles')
              .select('name')
              .eq('id', payload.new.parent_id)
              .single();

            callback({
              ...payload.new,
              parent_name: parent?.name || 'Unknown',
            } as CalendarEvent);
          }
        }
      )
      .subscribe();
  },
};
