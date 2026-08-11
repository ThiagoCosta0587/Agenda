import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FilterBar } from './components/FilterBar';
import { ContactCard } from './components/ContactCard';
import { ContactModal } from './components/ContactModal';
import { ContactDetailModal } from './components/ContactDetailModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { SupabaseGuideModal } from './components/SupabaseGuideModal';
import { contactService } from './services/contactService';
import { Contact, FilterState, ViewMode } from './types';
import { Users, UserPlus, RefreshCw, AlertCircle, CheckCircle, Database } from 'lucide-react';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSupabase, setIsSupabase] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // View & Filter States
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterState, setFilterState] = useState<FilterState>({
    search: '',
    category: '',
    onlyFavorites: false,
    sortBy: 'name_asc',
  });

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedContactForEdit, setSelectedContactForEdit] = useState<Contact | null>(null);

  const [selectedContactForDetail, setSelectedContactForDetail] = useState<Contact | null>(null);

  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [isSupabaseGuideOpen, setIsSupabaseGuideOpen] = useState(false);

  // Show Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load Contacts
  const loadContacts = async () => {
    setLoading(true);
    setErrorMessage(null);
    const result = await contactService.getContacts();
    setContacts(result.data);
    setIsSupabase(result.isSupabase);
    if (result.error) {
      setErrorMessage(result.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadContacts();
  }, []);

  // Filter & Sort Logic
  const filteredContacts = useMemo(() => {
    return contacts
      .filter((contact) => {
        // Search term matching
        if (filterState.search.trim()) {
          const q = filterState.search.toLowerCase().trim();
          const matchName = contact.name.toLowerCase().includes(q);
          const matchPhone = contact.phone.toLowerCase().includes(q);
          const matchEmail = contact.email?.toLowerCase().includes(q);
          const matchCompany = contact.company?.toLowerCase().includes(q);
          const matchAddress = contact.address?.toLowerCase().includes(q);
          if (!matchName && !matchPhone && !matchEmail && !matchCompany && !matchAddress) {
            return false;
          }
        }

        // Favorites filter
        if (filterState.onlyFavorites && !contact.is_favorite) {
          return false;
        }

        // Category filter
        if (!filterState.onlyFavorites && filterState.category) {
          if (contact.category !== filterState.category) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (filterState.sortBy === 'name_asc') {
          return a.name.localeCompare(b.name, 'pt-BR');
        }
        if (filterState.sortBy === 'name_desc') {
          return b.name.localeCompare(a.name, 'pt-BR');
        }
        if (filterState.sortBy === 'created_desc') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        if (filterState.sortBy === 'created_asc') {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        return 0;
      });
  }, [contacts, filterState]);

  // Handlers
  const handleSaveContact = async (data: Omit<Contact, 'id' | 'created_at'> | Partial<Contact>) => {
    if (selectedContactForEdit) {
      // Update
      const res = await contactService.updateContact(selectedContactForEdit.id, data);
      if (res.error) showToast(res.error);
      else showToast('Contato atualizado com sucesso!');
    } else {
      // Create
      const res = await contactService.createContact(data as any);
      if (res.error) showToast(res.error);
      else showToast('Novo contato cadastrado com sucesso!');
    }
    await loadContacts();
  };

  const handleToggleFavorite = async (id: string, current: boolean) => {
    const updatedFav = await contactService.toggleFavorite(id, current);
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_favorite: updatedFav } : c))
    );
    showToast(updatedFav ? 'Adicionado aos favoritos' : 'Removido dos favoritos');
  };

  const handleConfirmDelete = async () => {
    if (!contactToDelete) return;
    const res = await contactService.deleteContact(contactToDelete.id);
    if (res.error) showToast(res.error);
    else showToast('Contato excluído com sucesso.');
    setIsDeleteModalOpen(false);
    setContactToDelete(null);
    await loadContacts();
  };

  const handleResetDemoData = async () => {
    if (window.confirm('Deseja restaurar os contatos de demonstração iniciais?')) {
      contactService.resetToDefaultData();
      await loadContacts();
      showToast('Dados de demonstração restaurados.');
    }
  };

  // CSV Export Helper
  const handleExportCSV = () => {
    if (contacts.length === 0) {
      showToast('Nenhum contato disponível para exportar.');
      return;
    }

    const headers = ['Nome', 'Telefone', 'Email', 'Categoria', 'Empresa', 'Cargo', 'Enderco', 'Favorito', 'Data Criacao'];
    const rows = contacts.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      `"${c.email || ''}"`,
      `"${c.category}"`,
      `"${c.company || ''}"`,
      `"${c.role || ''}"`,
      `"${c.address || ''}"`,
      c.is_favorite ? 'Sim' : 'Nao',
      `"${new Date(c.created_at).toLocaleDateString('pt-BR')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `contatos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exportação concluída em formato CSV!');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-indigo-500/50 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce text-xs font-medium">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <Header
        isSupabase={isSupabase}
        onOpenNewModal={() => {
          setSelectedContactForEdit(null);
          setIsFormModalOpen(true);
        }}
        onOpenSupabaseGuide={() => setIsSupabaseGuideOpen(true)}
        onExportCSV={handleExportCSV}
        onResetDemoData={handleResetDemoData}
        totalCount={contacts.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Banner Alert if Supabase Error or Fallback */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-950/40 border border-amber-800/60 text-amber-200 text-xs flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setIsSupabaseGuideOpen(true)}
              className="px-3 py-1 bg-amber-900/80 hover:bg-amber-800 border border-amber-700/80 text-amber-100 rounded-lg shrink-0 font-medium transition-colors"
            >
              Ver Instruções
            </button>
          </div>
        )}

        {/* Quick Metrics Bar */}
        <StatsBar contacts={contacts} />

        {/* Filter & Search Bar */}
        <FilterBar
          filterState={filterState}
          onFilterChange={(updates) => setFilterState((prev) => ({ ...prev, ...updates }))}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Content Section */}
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
            <p className="text-sm text-slate-400">Carregando seus contatos...</p>
          </div>
        ) : filteredContacts.length > 0 ? (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                : 'space-y-3'
            }
          >
            {filteredContacts.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                viewMode={viewMode}
                onToggleFavorite={handleToggleFavorite}
                onViewDetails={(c) => setSelectedContactForDetail(c)}
                onEdit={(c) => {
                  setSelectedContactForEdit(c);
                  setIsFormModalOpen(true);
                }}
                onDelete={(c) => {
                  setContactToDelete(c);
                  setIsDeleteModalOpen(true);
                }}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl py-16 px-4 text-center max-w-md mx-auto my-8">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-4 border border-slate-700">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-200 mb-1">
              {contacts.length === 0 ? 'Nenhum contato cadastrado' : 'Nenhum resultado encontrado'}
            </h3>
            <p className="text-xs text-slate-400 mb-6 max-w-xs mx-auto">
              {contacts.length === 0
                ? 'Comece adicionando seu primeiro contato para organizar sua agenda.'
                : 'Tente ajustar os termos da pesquisa ou limpar os filtros de categoria.'}
            </p>
            {contacts.length === 0 ? (
              <button
                onClick={() => {
                  setSelectedContactForEdit(null);
                  setIsFormModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Adicionar Primeiro Contato</span>
              </button>
            ) : (
              <button
                onClick={() =>
                  setFilterState({ search: '', category: '', onlyFavorites: false, sortBy: 'name_asc' })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl transition-colors"
              >
                Limpar Filtros
              </button>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-xs text-center mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="flex items-center gap-1.5">
            <Database className="w-4 h-4 text-indigo-400" />
            <span>Sistema de Cadastro de Contatos com Suporte Supabase</span>
          </p>
          <div className="flex items-center gap-4 text-slate-500">
            <button onClick={() => setIsSupabaseGuideOpen(true)} className="hover:text-slate-300 transition-colors">
              Instruções SQL
            </button>
            <span>•</span>
            <button onClick={handleExportCSV} className="hover:text-slate-300 transition-colors">
              Exportar CSV
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ContactModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setSelectedContactForEdit(null);
        }}
        onSave={handleSaveContact}
        initialContact={selectedContactForEdit}
      />

      <ContactDetailModal
        contact={selectedContactForDetail}
        onClose={() => setSelectedContactForDetail(null)}
        onEdit={(c) => {
          setSelectedContactForEdit(c);
          setIsFormModalOpen(true);
        }}
        onDelete={(c) => {
          setContactToDelete(c);
          setIsDeleteModalOpen(true);
        }}
        onToggleFavorite={handleToggleFavorite}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        contact={contactToDelete}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setContactToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      <SupabaseGuideModal
        isOpen={isSupabaseGuideOpen}
        onClose={() => setIsSupabaseGuideOpen(false)}
      />

    </div>
  );
}
