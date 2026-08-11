import React, { useState } from 'react';
import { X, Copy, Check, Database, Key, Server, ExternalLink, Code, Save, Trash2 } from 'lucide-react';
import { updateCustomSupabaseCredentials, supabaseUrl, supabaseAnonKey, isSupabaseConfigured } from '../lib/supabase';

interface SupabaseGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseGuideModal: React.FC<SupabaseGuideModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [urlInput, setUrlInput] = useState(supabaseUrl);
  const [keyInput, setKeyInput] = useState(supabaseAnonKey);

  if (!isOpen) return null;

  const sqlCode = `create table if not exists contacts (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  phone text not null,
  email text,
  category text not null default 'Pessoal',
  company text,
  role text,
  notes text,
  is_favorite boolean default false,
  avatar_url text,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar RLS (Row Level Security)
alter table contacts enable row level security;

-- Criar política de acesso público para leitura/escrita
create policy "Acesso livre a contatos" 
  on contacts for all 
  using (true) 
  with check (true);`;

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomSupabaseCredentials(urlInput, keyInput);
  };

  const handleClearCredentials = () => {
    updateCustomSupabaseCredentials('', '');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div 
        id="modal-supabase-guide"
        className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl max-w-2xl w-full p-6 shadow-2xl my-8 relative"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          id="btn-close-supabase-guide"
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Configuração do Supabase</h2>
            <p className="text-xs text-slate-400">Instruções e conexão com o seu banco de dados PostgreSQL Supabase</p>
          </div>
        </div>

        {/* Connection Status Badge */}
        <div className={`p-4 rounded-xl border mb-6 ${
          isSupabaseConfigured 
            ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
            : 'bg-amber-950/40 border-amber-800/60 text-amber-200'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-medium text-sm">
              <span className={`w-2.5 h-2.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>Status: {isSupabaseConfigured ? 'Conectado ao Supabase' : 'Modo Demonstrativo (LocalStorage)'}</span>
            </div>
            {isSupabaseConfigured && (
              <span className="text-xs bg-emerald-900/60 border border-emerald-700/60 px-2 py-0.5 rounded text-emerald-300 font-mono">
                API Pronta
              </span>
            )}
          </div>
          <p className="text-xs mt-2 text-slate-300">
            {isSupabaseConfigured
              ? 'Seu aplicativo está configurado para realizar operações diretamente na sua tabela "contacts" no Supabase.'
              : 'Atualmente o app está operando em modo local. Para conectar com seu Supabase real, insira suas credenciais abaixo ou no arquivo .env.'}
          </p>
        </div>

        {/* Step 1: SQL Schema */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Code className="w-4 h-4 text-indigo-400" />
              <span>1. Tabela de Contatos (SQL Editor)</span>
            </h3>
            <button
              onClick={handleCopy}
              id="btn-copy-sql"
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded border border-slate-700 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado!' : 'Copiar SQL'}</span>
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-2">
            No painel do seu Supabase, abra o <strong>SQL Editor</strong> e execute o script abaixo para criar a tabela de contatos e configurar as permissões:
          </p>
          <pre className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-indigo-200 font-mono overflow-x-auto max-h-44 scrollbar-thin">
            <code>{sqlCode}</code>
          </pre>
        </div>

        {/* Step 2: Live Credentials Form */}
        <form onSubmit={handleSaveCredentials} className="mb-6 space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Server className="w-4 h-4 text-sky-400" />
            <span>2. Credenciais do Projeto (Supabase)</span>
          </h3>

          <div>
            <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1">
              <ExternalLink className="w-3 h-3" />
              <span>Project URL (Ex: https://xyz.supabase.co)</span>
            </label>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://sua-url-projeto.supabase.co"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1">
              <Key className="w-3 h-3" />
              <span>Anon Public Key</span>
            </label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {supabaseUrl && (
              <button
                type="button"
                onClick={handleClearCredentials}
                id="btn-clear-supabase"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded border border-rose-900/60 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar Credenciais</span>
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button
                type="submit"
                id="btn-save-supabase"
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Salvar & Conectar</span>
              </button>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            id="btn-close-supabase-modal-bottom"
            className="px-4 py-2 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
