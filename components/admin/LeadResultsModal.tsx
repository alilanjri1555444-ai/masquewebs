import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Smartphone, MessageSquare, Check, Plus, Loader2, Star, Globe } from 'lucide-react';

interface Lead {
  id: string; 
  name: string;
  address: string;
  rating: number;
  reviews: number;
  lat: number;
  lng: number;
  mapsUrl: string;
  website?: string;
  photoUrl?: string;
  websiteStatus: "WEB_REAL" | "SOCIAL_DIRECTORY" | "NO_WEB";
  addedToCrm?: boolean;
}

interface LeadResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  leads: Lead[];
  onAddToCrm: (lead: Lead) => void;
  processingLeads: Record<string, boolean>;
}

const LeadResultsModal: React.FC<LeadResultsModalProps> = ({ 
  isOpen, 
  onClose, 
  leads, 
  onAddToCrm, 
  processingLeads 
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-5xl bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/40">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  Resultados del Rastreo
                  <span className="bg-brand/20 text-brand px-2 py-0.5 rounded text-xs border border-brand/20">{leads.length} Leads</span>
                </h2>
                <p className="text-sm text-gray-400">Oportunidades de alta calidad detectadas en la zona.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-[#0a0a0a]">
              {leads.length === 0 ? (
                <div className="col-span-full text-center py-20 text-gray-500">
                  No hay resultados para mostrar.
                </div>
              ) : (
                leads.map((lead) => (
                  <div key={lead.id} className="bg-zinc-900 border border-white/5 hover:border-brand/30 rounded-xl p-4 transition-all group shadow-sm flex flex-col">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-white text-sm truncate flex-1 pr-2">{lead.name}</h3>
                      <div className="flex items-center gap-1 bg-black/40 px-1.5 py-0.5 rounded text-[10px] text-yellow-500 border border-white/5">
                        <Star size={10} fill="currentColor" /> {lead.rating}
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-500 mb-3 truncate">{lead.address}</p>
                    
                    <div className="flex items-center gap-2 mb-4">
                        {lead.websiteStatus === "SOCIAL_DIRECTORY" ? (
                          <span className="text-[9px] font-bold text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded border border-yellow-500/20 flex items-center gap-1.5 w-fit">
                            <Smartphone size={10} /> DIRECTORIO/RRSS
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded border border-red-500/20 flex items-center gap-1.5 w-fit">
                            <MessageSquare size={10} /> SIN WEB
                          </span>
                        )}
                        {lead.website && (
                            <a href={lead.website} target="_blank" rel="noopener" className="text-gray-500 hover:text-white">
                                <Globe size={12} />
                            </a>
                        )}
                    </div>

                    <div className="mt-auto flex gap-2">
                      <a 
                        href={lead.mapsUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-2 bg-white/5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        <ExternalLink size={16} />
                      </a>
                      <button 
                        onClick={() => onAddToCrm(lead)}
                        disabled={lead.addedToCrm || processingLeads[lead.id]}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                          lead.addedToCrm 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default' 
                            : 'bg-brand hover:bg-brand-dark text-white shadow-lg shadow-brand/10'
                        }`}
                      >
                        {processingLeads[lead.id] ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : lead.addedToCrm ? (
                          <>
                            <Check size={14} /> Añadido
                          </>
                        ) : (
                          <>
                            <Plus size={14} /> Añadir al CRM
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LeadResultsModal;