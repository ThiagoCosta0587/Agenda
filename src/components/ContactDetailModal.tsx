import React, { useState } from 'react';
import { X, Phone, Mail, Building2, MapPin, Calendar, Star, MessageCircle, Copy, Check, Edit3, Trash2 } from 'lucide-react';
import { Contact } from '../types';

interface ContactDetailModalProps {
  contact: Contact | null;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onToggleFavorite: (id: string, current: boolean) => void;
}

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  contact,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!contact) return null;

  const cleanPhone = contact.phone.replace(/\D/g, '');
  const whatsappUrl = cleanPhone ? `https://wa.me/55${cleanPhone}` : null;

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const formattedDate = new Date(contact.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div 
        id="modal-contact-details"
        className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8 relative overflow-hidden"
      >
        {/* Top Decorative Banner */}
        <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-r from-indigo-900 via-indigo-600 to-sky-600 opacity-30" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-slate-300 hover:text-white p-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 backdrop-blur transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Contact Main Info Header */}
        <div className="relative pt-6 flex flex-col items-center text-center mb-6">
          
          <div className="relative mb-3">
            {contact.avatar_url ? (
              <img
                src={contact.avatar_url}
                alt={contact.name}
                className="w-20 h-20 rounded-full object-cover ring-4 ring-slate-900 shadow-xl"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white text-2xl font-bold ring-4 ring-slate-900 shadow-xl">
                {contact.name.substring(0, 2).toUpperCase()}
              </div>
            )}
            
            <button
              onClick={() => onToggleFavorite(contact.id, contact.is_favorite)}
              className="absolute bottom-0 right-0 p-1.5 rounded-full bg-slate-900 border border-slate-700 text-amber-400 hover:scale-110 transition-transform"
            >
              <Star className={`w-4 h-4 ${contact.is_favorite ? 'fill-amber-400' : 'text-slate-500'}`} />
            </button>
          </div>

          <h2 className="text-xl font-bold text-white mb-1">{contact.name}</h2>
          
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 font-medium mb-1">
            {contact.category}
          </span>

          {(contact.role || contact.company) && (
            <p className="text-xs text-slate-400">
              {[contact.role, contact.company].filter(Boolean).join(' na ')}
            </p>
          )}

        </div>

        {/* Quick Contact Actions Bar */}
        <div className="grid grid-cols-3 gap-2 mb-6 p-2 rounded-xl bg-slate-950/60 border border-slate-800">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1 p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/60 transition-colors text-xs font-medium"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp</span>
            </a>
          )}

          <a
            href={`tel:${cleanPhone}`}
            className="flex flex-col items-center gap-1 p-2 rounded-lg bg-sky-950/40 border border-sky-800/40 text-sky-300 hover:bg-sky-900/60 transition-colors text-xs font-medium"
          >
            <Phone className="w-4 h-4 text-sky-400" />
            <span>Ligar</span>
          </a>

          {contact.email ? (
            <a
              href={`mailto:${contact.email}`}
              className="flex flex-col items-center gap-1 p-2 rounded-lg bg-indigo-950/40 border border-indigo-800/40 text-indigo-300 hover:bg-indigo-900/60 transition-colors text-xs font-medium"
            >
              <Mail className="w-4 h-4 text-indigo-400" />
              <span>E-mail</span>
            </a>
          ) : (
            <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-slate-900/40 text-slate-600 text-xs font-medium">
              <Mail className="w-4 h-4" />
              <span>Sem E-mail</span>
            </div>
          )}
        </div>

        {/* Detailed Fields */}
        <div className="space-y-3 mb-6 text-xs text-slate-300">
          
          {/* Phone */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-medium">Telefone</p>
                <p className="font-mono text-sm text-slate-100">{contact.phone}</p>
              </div>
            </div>
            <button
              onClick={() => handleCopy(contact.phone, 'phone')}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              title="Copiar telefone"
            >
              {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {/* Email */}
          {contact.email && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400 uppercase font-medium">E-mail</p>
                  <p className="text-sm text-slate-100 truncate">{contact.email}</p>
                </div>
              </div>
              <button
                onClick={() => handleCopy(contact.email!, 'email')}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                title="Copiar e-mail"
              >
                {copiedField === 'email' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}

          {/* Address */}
          {contact.address && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-medium">Endereço</p>
                <p className="text-xs text-slate-200">{contact.address}</p>
              </div>
            </div>
          )}

          {/* Notes */}
          {contact.notes && (
            <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
              <p className="text-[10px] text-slate-400 uppercase font-medium mb-1">Observações</p>
              <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">{contact.notes}</p>
            </div>
          )}

          {/* Created At */}
          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1 px-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Cadastrado em {formattedDate}</span>
          </div>

        </div>

        {/* Modal Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            onClick={() => {
              onClose();
              onDelete(contact);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-rose-400 hover:bg-rose-950/50 rounded-xl text-xs font-medium transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Excluir</span>
          </button>

          <div className="flex gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(contact);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Editar Contato</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
