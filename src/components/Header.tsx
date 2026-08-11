import React from 'react';
import { UserPlus, Database, CheckCircle2, AlertTriangle, Download, RefreshCw } from 'lucide-react';

interface HeaderProps {
  isSupabase: boolean;
  onOpenNewModal: () => void;
  onOpenSupabaseGuide: () => void;
  onExportCSV: () => void;
  onResetDemoData: () => void;
  totalCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  isSupabase,
  onOpenNewModal,
  onOpenSupabaseGuide,
  onExportCSV,
  onResetDemoData,
  totalCount,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* App Title & Subtitle */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Cadastro de Contatos
                </h1>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                  {totalCount} {totalCount === 1 ? 'contato' : 'contatos'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Organização eficiente com suporte a banco de dados Supabase
              </p>
            </div>
          </div>

          {/* Action Controls & Supabase Status */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Supabase Status Button */}
            <button
              onClick={onOpenSupabaseGuide}
              id="btn-supabase-status"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150 ${
                isSupabase
                  ? 'bg-emerald-950/80 border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/80 shadow-sm'
                  : 'bg-amber-950/80 border-amber-700/60 text-amber-300 hover:bg-amber-900/80 shadow-sm'
              }`}
              title="Clique para ver instruções de configuração do Supabase"
            >
              {isSupabase ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="hidden sm:inline">Conectado ao</span> Supabase
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>Modo Local (Configurar Supabase)</span>
                </>
              )}
            </button>

            {/* Reset Demo Data Button */}
            <button
              onClick={onResetDemoData}
              id="btn-reset-data"
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg border border-slate-800 transition-colors"
              title="Restaurar dados de demonstração"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Export CSV Button */}
            <button
              onClick={onExportCSV}
              id="btn-export-csv"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors"
              title="Exportar contatos para CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar</span>
            </button>

            {/* New Contact Button */}
            <button
              onClick={onOpenNewModal}
              id="btn-add-contact"
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Contato</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
