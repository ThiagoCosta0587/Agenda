import React from 'react';
import { Search, X, Star, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import { FilterState, ViewMode, ContactCategory } from '../types';

interface FilterBarProps {
  filterState: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

const CATEGORIES: { label: string; value: string; color?: string }[] = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Favoritos', value: 'FAVORITES' },
  { label: 'Pessoal', value: 'Pessoal' },
  { label: 'Trabalho', value: 'Trabalho' },
  { label: 'Família', value: 'Família' },
  { label: 'Serviços', value: 'Serviços' },
  { label: 'Outro', value: 'Outro' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  filterState,
  onFilterChange,
  viewMode,
  onViewModeChange,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 shadow-sm space-y-4">
      
      {/* Search Input & Controls Row */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            id="input-search-contacts"
            value={filterState.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            placeholder="Buscar por nome, e-mail, telefone..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
          {filterState.search && (
            <button
              onClick={() => onFilterChange({ search: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & View Mode Switches */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          
          {/* Sorting Dropdown */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              id="select-sort-order"
              value={filterState.sortBy}
              onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
              className="bg-transparent text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="name_asc" className="bg-slate-900 text-slate-200">Nome (A - Z)</option>
              <option value="name_desc" className="bg-slate-900 text-slate-200">Nome (Z - A)</option>
              <option value="created_desc" className="bg-slate-900 text-slate-200">Mais Recentes</option>
              <option value="created_asc" className="bg-slate-900 text-slate-200">Mais Antigos</option>
            </select>
          </div>

          {/* View Mode Toggle (Grid / List) */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 shrink-0">
            <button
              onClick={() => onViewModeChange('grid')}
              id="btn-view-grid"
              className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Visualização em Grade"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              id="btn-view-list"
              className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Visualização em Lista"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

      {/* Category Pills Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        {CATEGORIES.map((cat) => {
          const isFavoritesPill = cat.value === 'FAVORITES';
          const isActive = isFavoritesPill 
            ? filterState.onlyFavorites 
            : !filterState.onlyFavorites && (cat.value === 'ALL' ? !filterState.category : filterState.category === cat.value);

          return (
            <button
              key={cat.value}
              onClick={() => {
                if (isFavoritesPill) {
                  onFilterChange({ onlyFavorites: !filterState.onlyFavorites });
                } else {
                  onFilterChange({
                    onlyFavorites: false,
                    category: cat.value === 'ALL' ? '' : cat.value,
                  });
                }
              }}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all whitespace-nowrap flex items-center gap-1.5 border ${
                isActive
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {isFavoritesPill && <Star className={`w-3.5 h-3.5 ${isActive ? 'fill-white' : 'text-amber-400'}`} />}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

    </div>
  );
};
