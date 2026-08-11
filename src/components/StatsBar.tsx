import React from 'react';
import { Users, Star, Briefcase, UserCheck } from 'lucide-react';
import { Contact } from '../types';

interface StatsBarProps {
  contacts: Contact[];
}

export const StatsBar: React.FC<StatsBarProps> = ({ contacts }) => {
  const total = contacts.length;
  const favorites = contacts.filter((c) => c.is_favorite).length;
  const work = contacts.filter((c) => c.category === 'Trabalho').length;
  const personal = contacts.filter((c) => c.category === 'Pessoal').length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
      
      {/* Card Total */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-sm">
        <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Total de Contatos</p>
          <p className="text-lg font-bold text-slate-100">{total}</p>
        </div>
      </div>

      {/* Card Favorites */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-sm">
        <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
          <Star className="w-5 h-5 fill-amber-400/30" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Favoritos</p>
          <p className="text-lg font-bold text-slate-100">{favorites}</p>
        </div>
      </div>

      {/* Card Work */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-sm">
        <div className="w-9 h-9 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
          <Briefcase className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Trabalho</p>
          <p className="text-lg font-bold text-slate-100">{work}</p>
        </div>
      </div>

      {/* Card Personal */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-sm">
        <div className="w-9 h-9 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20 flex items-center justify-center shrink-0">
          <UserCheck className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Pessoal</p>
          <p className="text-lg font-bold text-slate-100">{personal}</p>
        </div>
      </div>

    </div>
  );
};
