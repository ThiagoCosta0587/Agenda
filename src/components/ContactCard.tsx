import React from 'react';
import { Phone, Mail, Star, Building2, MapPin, Edit3, Trash2, MessageCircle, ExternalLink } from 'lucide-react';
import { Contact, ViewMode, ContactCategory } from '../types';

interface ContactCardProps {
  contact: Contact;
  viewMode: ViewMode;
  onToggleFavorite: (id: string, current: boolean) => void;
  onViewDetails: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
}

// Category Badge Color Mapping
const CATEGORY_STYLES: Record<ContactCategory, { bg: string; text: string; border: string }> = {
  Pessoal: { bg: 'bg-violet-950/60', text: 'text-violet-300', border: 'border-violet-800/50' },
  Trabalho: { bg: 'bg-sky-950/60', text: 'text-sky-300', border: 'border-sky-800/50' },
  Família: { bg: 'bg-emerald-950/60', text: 'text-emerald-300', border: 'border-emerald-800/50' },
  Serviços: { bg: 'bg-amber-950/60', text: 'text-amber-300', border: 'border-amber-800/50' },
  Outro: { bg: 'bg-slate-800/60', text: 'text-slate-300', border: 'border-slate-700/50' },
};

// Avatar Initials & Gradient Generator
function getInitials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(name: string): string {
  const colors = [
    'from-indigo-600 to-violet-600',
    'from-blue-600 to-cyan-600',
    'from-emerald-600 to-teal-600',
    'from-amber-600 to-orange-600',
    'from-rose-600 to-pink-600',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  viewMode,
  onToggleFavorite,
  onViewDetails,
  onEdit,
  onDelete,
}) => {
  const categoryStyle = CATEGORY_STYLES[contact.category] || CATEGORY_STYLES.Outro;
  
  // Format phone number for WhatsApp link (removes non-digits)
  const cleanPhone = contact.phone.replace(/\D/g, '');
  const whatsappUrl = cleanPhone ? `https://wa.me/55${cleanPhone}` : null;

  if (viewMode === 'list') {
    return (
      <div 
        id={`contact-item-${contact.id}`}
        className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all hover:bg-slate-800/40 group"
      >
        {/* Left: Avatar + Basic Info */}
        <div className="flex items-center space-x-3 min-w-0 cursor-pointer" onClick={() => onViewDetails(contact)}>
          <div className="relative shrink-0">
            {contact.avatar_url ? (
              <img
                src={contact.avatar_url}
                alt={contact.name}
                className="w-11 h-11 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <div className={`w-11 h-11 rounded-full bg-gradient-to-tr ${getAvatarColor(contact.name)} flex items-center justify-center text-white text-sm font-bold shadow-sm ring-1 ring-white/10`}>
                {getInitials(contact.name)}
              </div>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(contact.id, contact.is_favorite);
              }}
              className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-slate-900 text-amber-400 hover:scale-110 transition-transform"
            >
              <Star className={`w-3.5 h-3.5 ${contact.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-500 hover:text-amber-400'}`} />
            </button>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-100 truncate group-hover:text-indigo-300 transition-colors">
                {contact.name}
              </h3>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border} font-medium shrink-0`}>
                {contact.category}
              </span>
            </div>
            
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400 mt-0.5">
              <span className="flex items-center gap-1 font-mono">
                <Phone className="w-3 h-3 text-slate-500" />
                {contact.phone}
              </span>
              {contact.email && (
                <span className="flex items-center gap-1 truncate max-w-[180px] sm:max-w-[220px]">
                  <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                  <span className="truncate">{contact.email}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Quick Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80 w-full sm:w-auto justify-end">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-emerald-400 hover:bg-emerald-950/50 rounded-lg border border-transparent hover:border-emerald-800/50 transition-colors"
              title="Abrir WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          )}

          {contact.phone && (
            <a
              href={`tel:${cleanPhone}`}
              className="p-1.5 text-sky-400 hover:bg-sky-950/50 rounded-lg border border-transparent hover:border-sky-800/50 transition-colors"
              title="Ligar"
            >
              <Phone className="w-4 h-4" />
            </a>
          )}

          <button
            onClick={() => onEdit(contact)}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            title="Editar contato"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDelete(contact)}
            className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded-lg transition-colors"
            title="Excluir contato"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div 
      id={`contact-card-${contact.id}`}
      className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/5 hover:-translate-y-0.5 group relative"
    >
      {/* Top Header: Category & Favorite */}
      <div className="flex items-center justify-between mb-4">
        <span className={`text-xs px-2.5 py-0.5 rounded-full border ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border} font-medium`}>
          {contact.category}
        </span>

        <button
          type="button"
          onClick={() => onToggleFavorite(contact.id, contact.is_favorite)}
          className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors text-amber-400"
          title={contact.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <Star className={`w-4 h-4 ${contact.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-600 hover:text-amber-400'}`} />
        </button>
      </div>

      {/* Center: Avatar & Info */}
      <div className="flex flex-col items-center text-center mb-4 cursor-pointer" onClick={() => onViewDetails(contact)}>
        {contact.avatar_url ? (
          <img
            src={contact.avatar_url}
            alt={contact.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-slate-700 shadow-md mb-3"
          />
        ) : (
          <div className={`w-16 h-16 rounded-full bg-gradient-to-tr ${getAvatarColor(contact.name)} flex items-center justify-center text-white text-lg font-bold shadow-md ring-2 ring-slate-800 mb-3`}>
            {getInitials(contact.name)}
          </div>
        )}

        <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
          {contact.name}
        </h3>

        {(contact.company || contact.role) && (
          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1 justify-center line-clamp-1">
            <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
            <span>{[contact.role, contact.company].filter(Boolean).join(' • ')}</span>
          </p>
        )}
      </div>

      {/* Contact Details List */}
      <div className="space-y-2 border-t border-slate-800/80 pt-3 text-xs text-slate-300">
        <a 
          href={`tel:${cleanPhone}`}
          className="flex items-center gap-2 hover:text-indigo-400 transition-colors font-mono"
        >
          <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">{contact.phone}</span>
        </a>

        {contact.email && (
          <a 
            href={`mailto:${contact.email}`}
            className="flex items-center gap-2 hover:text-indigo-400 transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{contact.email}</span>
          </a>
        )}

        {contact.address && (
          <div className="flex items-center gap-2 text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{contact.address}</span>
          </div>
        )}
      </div>

      {/* Card Footer Quick Actions */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-1">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-emerald-400 hover:bg-emerald-950/50 rounded-lg transition-colors"
              title="WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          )}
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="p-2 text-sky-400 hover:bg-sky-950/50 rounded-lg transition-colors"
              title="Enviar E-mail"
            >
              <Mail className="w-4 h-4" />
            </a>
          )}
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => onEdit(contact)}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            title="Editar"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(contact)}
            className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded-lg transition-colors"
            title="Excluir"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};
