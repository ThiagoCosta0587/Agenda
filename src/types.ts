export type ContactCategory = 'Pessoal' | 'Trabalho' | 'Família' | 'Serviços' | 'Outro';

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  category: ContactCategory;
  company?: string;
  role?: string;
  notes?: string;
  is_favorite: boolean;
  avatar_url?: string;
  address?: string;
  created_at: string;
}

export type ViewMode = 'grid' | 'list';

export type SortOption = 'name_asc' | 'name_desc' | 'created_desc' | 'created_asc';

export interface FilterState {
  search: string;
  category: string;
  onlyFavorites: boolean;
  sortBy: SortOption;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}
