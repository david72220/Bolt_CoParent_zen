import { supabase } from './supabase';

export type Child = {
  id: string;
  partnership_id: string;
  name: string;
  birth_date: string | null;
  created_at: string;
  created_by: string;
};

export type ChildInput = {
  name: string;
  birth_date?: string;
};

export const ChildrenService = {
  async getChildren(partnershipId: string): Promise<Child[]> {
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('partnership_id', partnershipId)
      .order('name', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async addChild(
    partnershipId: string,
    userId: string,
    childData: ChildInput
  ): Promise<Child> {
    const { data, error } = await supabase
      .from('children')
      .insert({
        partnership_id: partnershipId,
        created_by: userId,
        name: childData.name,
        birth_date: childData.birth_date || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateChild(childId: string, childData: ChildInput): Promise<Child> {
    const { data, error } = await supabase
      .from('children')
      .update({
        name: childData.name,
        birth_date: childData.birth_date || null,
      })
      .eq('id', childId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteChild(childId: string): Promise<void> {
    const { error } = await supabase
      .from('children')
      .delete()
      .eq('id', childId);

    if (error) throw error;
  },

  subscribeToChildren(partnershipId: string, callback: (child: any) => void) {
    return supabase
      .channel(`children:${partnershipId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'children',
          filter: `partnership_id=eq.${partnershipId}`,
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  },
};
