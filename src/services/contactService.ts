import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Contact, ContactCategory } from '../types';
import { initialContacts } from '../data/initialContacts';

const LOCAL_STORAGE_KEY = 'contacts_app_data_v1';

// Helper to get local data
function getLocalContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialContacts));
      return initialContacts;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Erro ao ler LocalStorage:', e);
    return initialContacts;
  }
}

// Helper to save local data
function saveLocalContacts(contacts: Contact[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(contacts));
  } catch (e) {
    console.error('Erro ao salvar LocalStorage:', e);
  }
}

export const contactService = {
  isUsingSupabase(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  async getContacts(): Promise<{ data: Contact[]; isSupabase: boolean; error?: string }> {
    if (this.isUsingSupabase() && supabase) {
      try {
        const { data, error } = await supabase
          .from('contacts')
          .select('*')
          .order('name', { ascending: true });

        if (error) {
          console.warn('Erro ao buscar no Supabase, usando LocalStorage fallback:', error.message);
          return {
            data: getLocalContacts(),
            isSupabase: false,
            error: `Supabase: ${error.message}. Certifique-se de ter criado a tabela 'contacts'.`
          };
        }

        return { data: (data as Contact[]) || [], isSupabase: true };
      } catch (err: any) {
        console.error('Exceção Supabase:', err);
        return {
          data: getLocalContacts(),
          isSupabase: false,
          error: 'Falha de conexão com o Supabase. Exibindo dados locais.'
        };
      }
    }

    return { data: getLocalContacts(), isSupabase: false };
  },

  async createContact(contactData: Omit<Contact, 'id' | 'created_at'>): Promise<{ data: Contact | null; error?: string }> {
    const newContact: Contact = {
      ...contactData,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      created_at: new Date().toISOString(),
    };

    if (this.isUsingSupabase() && supabase) {
      try {
        const { data, error } = await supabase
          .from('contacts')
          .insert([{
            name: newContact.name,
            phone: newContact.phone,
            email: newContact.email || null,
            category: newContact.category,
            company: newContact.company || null,
            role: newContact.role || null,
            notes: newContact.notes || null,
            is_favorite: newContact.is_favorite || false,
            avatar_url: newContact.avatar_url || null,
            address: newContact.address || null,
          }])
          .select()
          .single();

        if (error) {
          console.error('Erro ao criar no Supabase:', error);
          // Fallback to local
          const local = getLocalContacts();
          const updated = [newContact, ...local];
          saveLocalContacts(updated);
          return { data: newContact, error: `Supabase: ${error.message} (Salvo em modo local)` };
        }

        return { data: data as Contact };
      } catch (err: any) {
        console.error('Erro de rede Supabase:', err);
        const local = getLocalContacts();
        const updated = [newContact, ...local];
        saveLocalContacts(updated);
        return { data: newContact, error: 'Erro de conexão com Supabase. Salvo localmente.' };
      }
    }

    // Local mode
    const local = getLocalContacts();
    const updated = [newContact, ...local];
    saveLocalContacts(updated);
    return { data: newContact };
  },

  async updateContact(id: string, contactData: Partial<Contact>): Promise<{ data: Contact | null; error?: string }> {
    if (this.isUsingSupabase() && supabase) {
      try {
        const { data, error } = await supabase
          .from('contacts')
          .update({
            name: contactData.name,
            phone: contactData.phone,
            email: contactData.email || null,
            category: contactData.category,
            company: contactData.company || null,
            role: contactData.role || null,
            notes: contactData.notes || null,
            is_favorite: contactData.is_favorite,
            avatar_url: contactData.avatar_url || null,
            address: contactData.address || null,
          })
          .eq('id', id)
          .select()
          .single();

        if (error) {
          console.error('Erro ao atualizar no Supabase:', error);
          // Fallback to local update
          const local = getLocalContacts();
          const updated = local.map(c => c.id === id ? { ...c, ...contactData } : c);
          saveLocalContacts(updated);
          return { data: updated.find(c => c.id === id) || null, error: error.message };
        }

        return { data: data as Contact };
      } catch (err: any) {
        console.error('Erro Supabase:', err);
        const local = getLocalContacts();
        const updated = local.map(c => c.id === id ? { ...c, ...contactData } : c);
        saveLocalContacts(updated);
        return { data: updated.find(c => c.id === id) || null };
      }
    }

    // Local Mode
    const local = getLocalContacts();
    const updated = local.map(c => c.id === id ? { ...c, ...contactData } : c);
    saveLocalContacts(updated);
    return { data: updated.find(c => c.id === id) || null };
  },

  async deleteContact(id: string): Promise<{ success: boolean; error?: string }> {
    if (this.isUsingSupabase() && supabase) {
      try {
        const { error } = await supabase
          .from('contacts')
          .delete()
          .eq('id', id);

        if (error) {
          console.error('Erro ao deletar no Supabase:', error);
          // Delete locally as fallback
          const local = getLocalContacts().filter(c => c.id !== id);
          saveLocalContacts(local);
          return { success: true, error: error.message };
        }

        return { success: true };
      } catch (err: any) {
        const local = getLocalContacts().filter(c => c.id !== id);
        saveLocalContacts(local);
        return { success: true };
      }
    }

    // Local Mode
    const local = getLocalContacts().filter(c => c.id !== id);
    saveLocalContacts(local);
    return { success: true };
  },

  async toggleFavorite(id: string, currentFav: boolean): Promise<boolean> {
    const res = await this.updateContact(id, { is_favorite: !currentFav });
    return res.data?.is_favorite ?? !currentFav;
  },

  resetToDefaultData(): Contact[] {
    saveLocalContacts(initialContacts);
    return initialContacts;
  }
};
