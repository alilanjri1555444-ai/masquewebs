import React, { useState, useEffect, useRef } from 'react';
import { Mail, Plus, Trash2, Search, User, ChevronDown, Folder, Phone, Mic, StopCircle, Play, MoreVertical, Calendar, Tag, CheckSquare, Sparkles, MessageSquare, Copy, RefreshCw, X, FolderPlus, ChevronRight, Map as MapIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db, storage } from '../../lib/firebase';
import { collection, query, onSnapshot, setDoc, doc, deleteDoc, getDocs, where, orderBy, addDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// --- INTERFACES ---
interface CrmFolder {
  id: string;
  name: string;
  count?: number;
}

interface CrmLead {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  status: 'NUEVO' | 'LLAMAR_HOY' | 'NO_CONTESTA' | 'NUMERO_INCORRECTO' | 'INTERESADO' | 'PIDE_INFO' | 'CITA_AGENDADA' | 'NO_INTERESADO' | 'CERRADO' | 'DESCARTADO';
  value: string;
  assignedTo?: string;
  folderId?: string;
  website?: string;
  websiteStatus?: string;
  rating?: number;
  city?: string;
  nextActionAt?: any;
  notes?: string;
  scriptCurrent?: string;
  address?: string;
  mapsUrl?: string;
  tags?: string[];
}

interface TimelineEvent {
  id: string;
  type: string;
  createdAt: any;
  payload: any;
  userId: string;
}

interface CallRecord {
  id: string;
  url: string;
  duration: number;
  createdAt: any;
  note?: string;
}

const STATUS_CONFIG: Record<string, { label: string, color: string }> = {
  'NUEVO': { label: 'Nuevo', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  'LLAMAR_HOY': { label: 'Llamar Hoy', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  'NO_CONTESTA': { label: 'No Contesta', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  'NUMERO_INCORRECTO': { label: 'Num. Mal', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
  'INTERESADO': { label: 'Interesado', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  'PIDE_INFO': { label: 'Pide Info', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
  'CITA_AGENDADA': { label: 'Cita Agendada', color: 'bg-green-600/20 text-green-400 border-green-600/30' },
  'NO_INTERESADO': { label: 'No Interesado', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  'CERRADO': { label: 'Cerrado', color: 'bg-brand/20 text-brand-glow border-brand/30' },
  'DESCARTADO': { label: 'Descartado', color: 'bg-zinc-700/50 text-zinc-500 border-zinc-600/30' },
};

const CRMView: React.FC<{ currentUser?: any; role?: 'admin' | 'caller' | null }> = ({ currentUser: propUser, role }) => {
  // State
  const [folders, setFolders] = useState<CrmFolder[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string>('general');
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [selectedLead, setSelectedLead] = useState<CrmLead | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewFolderModalOpen, setIsNewFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showMyLeadsOnly, setShowMyLeadsOnly] = useState(role === 'caller');

  // Lead Detail State
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const currentUser = propUser || { uid: 'system', displayName: 'System' };

  // --- 1. INITIAL LOAD & FOLDERS ---
  useEffect(() => {
    // Fetch Folders
    const unsubFolders = onSnapshot(collection(db, "crm_folders"), (snap) => {
      const f: CrmFolder[] = [];
      snap.forEach(d => f.push({ id: d.id, ...d.data() } as CrmFolder));
      // Ensure "General" exists visually
      if (!f.find(x => x.id === 'general')) f.unshift({ id: 'general', name: 'General / Bandeja' });
      setFolders(f);
    });
    return () => unsubFolders();
  }, []);

  // --- 2. LEADS FETCHING ---
  useEffect(() => {
    let q = query(collection(db, "crm_leads"), where("folderId", "==", activeFolderId));
    
    if (showMyLeadsOnly) {
        q = query(q, where("ownerUserId", "==", currentUser.uid));
    }

    const unsub = onSnapshot(q, (snap) => {
      const l: CrmLead[] = [];
      snap.forEach(d => l.push({ id: d.id, ...d.data() } as CrmLead));
      setLeads(l);
    });
    return () => unsub();
  }, [activeFolderId, showMyLeadsOnly, currentUser.uid]);

  // --- 3. LEAD DETAIL FETCHING ---
  useEffect(() => {
    if (!selectedLead) return;
    
    // Timeline
    const unsubTimeline = onSnapshot(
        query(collection(db, "crm_leads", selectedLead.id, "timeline"), orderBy("createdAt", "desc")),
        (snap) => {
            const t: TimelineEvent[] = [];
            snap.forEach(d => t.push({ id: d.id, ...d.data() } as TimelineEvent));
            setTimeline(t);
        }
    );

    // Calls (Often inside timeline, but sometimes separate. Let's assume separate subcollection for simplicity)
    const unsubCalls = onSnapshot(
        query(collection(db, "crm_leads", selectedLead.id, "calls"), orderBy("createdAt", "desc")),
        (snap) => {
            const c: CallRecord[] = [];
            snap.forEach(d => c.push({ id: d.id, ...d.data() } as CallRecord));
            setCalls(c);
        }
    );

    return () => { unsubTimeline(); unsubCalls(); };
  }, [selectedLead]);


  // --- ACTIONS ---

  const handleCreateFolder = async () => {
      if (!newFolderName.trim()) return;
      const id = newFolderName.toLowerCase().replace(/\s+/g, '_');
      await setDoc(doc(db, "crm_folders", id), { name: newFolderName, createdBy: currentUser.uid });
      setIsNewFolderModalOpen(false);
      setNewFolderName('');
  };

  const handleStatusChange = async (lead: CrmLead, newStatus: CrmLead['status']) => {
      await setDoc(doc(db, "crm_leads", lead.id), { status: newStatus }, { merge: true });
      await addDoc(collection(db, "crm_leads", lead.id, "timeline"), {
          type: "STATUS_CHANGED",
          userId: currentUser.uid,
          createdAt: serverTimestamp(),
          payload: { from: lead.status, to: newStatus }
      });
      if (selectedLead && selectedLead.id === lead.id) {
          setSelectedLead({ ...selectedLead, status: newStatus });
      }
  };

  // --- RECORDING LOGIC ---
  const startRecording = async () => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorderRef.current = new MediaRecorder(stream);
          audioChunksRef.current = [];

          mediaRecorderRef.current.ondataavailable = (e) => {
              if (e.data.size > 0) audioChunksRef.current.push(e.data);
          };

          mediaRecorderRef.current.start();
          setIsRecording(true);
          setRecordingDuration(0);
          
          timerIntervalRef.current = setInterval(() => {
              setRecordingDuration(p => p + 1);
          }, 1000);

      } catch (err) {
          alert("Error al acceder al micrófono. Verifica los permisos.");
          console.error(err);
      }
  };

  const stopRecording = async () => {
      if (!mediaRecorderRef.current || !selectedLead) return;

      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerIntervalRef.current);
      
      mediaRecorderRef.current.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const callId = `call_${Date.now()}`;
          const storageRef = ref(storage, `call_recordings/${selectedLead.id}/${callId}.webm`);
          
          // 1. Upload
          try {
              await uploadBytes(storageRef, audioBlob);
              const downloadUrl = await getDownloadURL(storageRef);
              
              // 2. Save Metadata
              await setDoc(doc(db, "crm_leads", selectedLead.id, "calls", callId), {
                  id: callId,
                  url: downloadUrl,
                  duration: recordingDuration,
                  createdAt: serverTimestamp(),
                  userId: currentUser.uid
              });

              // 3. Add to Timeline
              await addDoc(collection(db, "crm_leads", selectedLead.id, "timeline"), {
                  type: "CALL_RECORDED",
                  userId: currentUser.uid,
                  createdAt: serverTimestamp(),
                  payload: { duration: recordingDuration }
              });

          } catch (e) {
              console.error("Upload failed", e);
              alert("Error guardando la grabación.");
          }
          
          // Stop all tracks
          mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
      };
  };

  const formatDuration = (sec: number) => {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // --- SCRIPT GENERATOR ---
  const generateScript = () => {
      if (!selectedLead) return;
      
      const isNoWeb = selectedLead.websiteStatus === "NO_WEB";
      const niche = selectedLead.tags?.find(t => t !== 'importado_mapa') || 'su sector';
      const city = selectedLead.city || 'su ciudad';

      let script = `Hola, buenos días. ¿Hablo con el encargado de ${selectedLead.name}?\n\n`;
      script += `(Esperar respuesta)\n\n`;
      script += `Mire, le llamo muy brevemente. Soy ${currentUser.displayName || 'Asesor'} de LeadHunter. `;
      
      if (isNoWeb) {
          script += `He visto que son un referente en ${city} pero no he logrado encontrar su página web, y hoy en día eso es perder clientes.\n\n`;
          script += `¿Tienen pensado digitalizarse este año o prefieren seguir solo con el boca a boca?`;
      } else {
          script += `He estado analizando su web y veo que tienen un buen servicio, pero su página no está posicionando bien en Google para ${niche}.\n\n`;
          script += `¿Les interesaría recibir una auditoría gratuita de 15 minutos para ver cómo captar más clientes?`;
      }

      // Save script
      setDoc(doc(db, "crm_leads", selectedLead.id), { scriptCurrent: script }, { merge: true });
      addDoc(collection(db, "crm_leads", selectedLead.id, "timeline"), {
          type: "SCRIPT_GENERATED",
          userId: currentUser.uid,
          createdAt: serverTimestamp(),
          payload: {}
      });
      
      setSelectedLead({ ...selectedLead, scriptCurrent: script });
  };

  // Filter Logic
  const filteredLeads = leads.filter(l => 
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (l.phone && l.phone.includes(searchTerm))
  );

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 overflow-hidden">
        {/* --- LEFT: FOLDERS --- */}
        <div className="w-64 bg-zinc-900 border border-white/10 rounded-xl flex flex-col shrink-0">
            <div className="p-4 border-b border-white/10 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Carpetas</span>
                <button onClick={() => setIsNewFolderModalOpen(true)} className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors">
                    <FolderPlus size={16} />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {folders.map(f => (
                    <button 
                        key={f.id}
                        onClick={() => setActiveFolderId(f.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between group transition-all ${activeFolderId === f.id ? 'bg-brand/10 text-brand border border-brand/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                    >
                        <div className="flex items-center gap-2 truncate">
                            <Folder size={14} className={activeFolderId === f.id ? 'fill-brand/20' : ''} />
                            {f.name}
                        </div>
                    </button>
                ))}
            </div>
            
            {/* Filter Toggle */}
            <div className="p-3 border-t border-white/10">
                <button 
                    onClick={() => setShowMyLeadsOnly(!showMyLeadsOnly)}
                    className={`w-full text-xs font-bold py-2 rounded-lg border transition-all ${showMyLeadsOnly ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-transparent border-white/10 text-gray-500'}`}
                >
                    {showMyLeadsOnly ? '👤 Mis Leads' : '👥 Todos los Leads'}
                </button>
            </div>
        </div>

        {/* --- CENTER: LEAD LIST --- */}
        <div className="flex-1 bg-zinc-900 border border-white/10 rounded-xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/20">
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                    <input 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Buscar..." 
                        className="w-full bg-black border border-white/10 rounded-lg pl-9 p-2 text-sm text-white focus:border-brand outline-none"
                    />
                </div>
                <div className="text-xs text-gray-500">
                    {filteredLeads.length} leads
                </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-black/40 text-gray-500 text-[10px] uppercase font-mono sticky top-0 z-10 backdrop-blur-md">
                        <tr>
                            <th className="p-3 font-medium border-b border-white/5">Estado</th>
                            <th className="p-3 font-medium border-b border-white/5">Nombre</th>
                            <th className="p-3 font-medium border-b border-white/5">Teléfono</th>
                            <th className="p-3 font-medium border-b border-white/5 text-right">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredLeads.map(lead => (
                            <tr 
                                key={lead.id} 
                                onClick={() => setSelectedLead(lead)}
                                className={`cursor-pointer transition-colors ${selectedLead?.id === lead.id ? 'bg-brand/5' : 'hover:bg-white/5'}`}
                            >
                                <td className="p-3">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${STATUS_CONFIG[lead.status]?.color || 'bg-gray-800 text-gray-400'}`}>
                                        {STATUS_CONFIG[lead.status]?.label || lead.status}
                                    </span>
                                </td>
                                <td className="p-3">
                                    <div className="text-sm font-medium text-white">{lead.name}</div>
                                    <div className="text-[10px] text-gray-500">{lead.city}</div>
                                </td>
                                <td className="p-3 text-sm text-gray-300 font-mono">
                                    {lead.phone || '-'}
                                </td>
                                <td className="p-3 text-right">
                                    <button className="text-gray-500 hover:text-white p-1">
                                        <ChevronRight size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredLeads.length === 0 && (
                    <div className="text-center py-10 text-gray-500 text-sm">
                        No hay leads en esta carpeta.
                    </div>
                )}
            </div>
        </div>

        {/* --- RIGHT: LEAD DETAIL SLIDE-OVER --- */}
        <AnimatePresence>
            {selectedLead && (
                <motion.div 
                    initial={{ x: '100%', opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: '100%', opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="w-[450px] bg-black border-l border-white/10 shadow-2xl flex flex-col overflow-hidden absolute right-0 top-0 bottom-0 z-20 h-full"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 bg-zinc-900/50">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-xl font-bold text-white font-display leading-tight">{selectedLead.name}</h2>
                            <button onClick={() => setSelectedLead(null)} className="text-gray-500 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>
                        
                        {/* Quick Status Pipeline */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {['NUEVO', 'LLAMAR_HOY', 'INTERESADO', 'NO_INTERESADO'].map((st) => (
                                <button
                                    key={st}
                                    onClick={() => handleStatusChange(selectedLead, st as any)}
                                    className={`px-2 py-1 rounded text-[10px] font-bold border transition-all ${
                                        selectedLead.status === st 
                                        ? STATUS_CONFIG[st].color 
                                        : 'bg-transparent border-white/10 text-gray-500 hover:border-white/30'
                                    }`}
                                >
                                    {STATUS_CONFIG[st].label}
                                </button>
                            ))}
                        </div>

                        {/* Call Button */}
                        <div className="flex gap-2">
                            {selectedLead.phone && (
                                <a 
                                    href={`tel:${selectedLead.phone}`}
                                    className="flex-1 bg-white text-black font-bold py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                                >
                                    <Phone size={16} /> Llamar
                                </a>
                            )}
                            <a href={selectedLead.mapsUrl} target="_blank" className="p-2 border border-white/10 rounded-lg text-gray-400 hover:text-white hover:bg-white/5">
                                <MapIcon size={20} />
                            </a>
                        </div>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-8">
                        
                        {/* 1. SCRIPT SECTION */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                    <MessageSquare size={14} /> Guión de Ventas
                                </h3>
                                <button onClick={generateScript} className="text-brand hover:text-brand-glow text-xs flex items-center gap-1">
                                    <RefreshCw size={12} /> {selectedLead.scriptCurrent ? 'Regenerar' : 'Generar IA'}
                                </button>
                            </div>
                            
                            <div className="bg-zinc-900 border border-white/10 p-4 rounded-lg relative group">
                                {selectedLead.scriptCurrent ? (
                                    <>
                                        <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                                            {selectedLead.scriptCurrent}
                                        </p>
                                        <button 
                                            onClick={() => navigator.clipboard.writeText(selectedLead.scriptCurrent || '')}
                                            className="absolute top-2 right-2 p-1.5 bg-black/50 rounded text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Copy size={14} />
                                        </button>
                                    </>
                                ) : (
                                    <div className="text-center py-6 text-gray-500 text-xs">
                                        Genera un guión personalizado para empezar.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 2. RECORDER SECTION */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                <Mic size={14} /> Grabación de Llamada
                            </h3>
                            
                            <div className={`border rounded-xl p-4 flex items-center justify-between transition-colors ${isRecording ? 'bg-red-500/10 border-red-500/30' : 'bg-zinc-900 border-white/10'}`}>
                                {isRecording ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                                        <span className="font-mono text-red-400 font-bold">{formatDuration(recordingDuration)}</span>
                                        <span className="text-xs text-red-400/70">Grabando...</span>
                                    </div>
                                ) : (
                                    <span className="text-xs text-gray-500">Listo para grabar (PC Mic)</span>
                                )}

                                {isRecording ? (
                                    <button onClick={stopRecording} className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2">
                                        <StopCircle size={14} /> Detener
                                    </button>
                                ) : (
                                    <button onClick={startRecording} className="bg-white/10 hover:bg-white/20 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 border border-white/10">
                                        <div className="w-2 h-2 rounded-full bg-red-500" /> REC
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* 3. TIMELINE & CALLS */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                <Calendar size={14} /> Historial
                            </h3>
                            
                            <div className="relative border-l border-white/10 ml-2 space-y-6 pb-4">
                                {timeline.length === 0 && <p className="text-xs text-gray-600 pl-4">Sin actividad reciente.</p>}
                                {timeline.map(event => (
                                    <div key={event.id} className="pl-4 relative">
                                        <div className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-600" />
                                        
                                        {/* RENDER EVENT TYPES */}
                                        {event.type === 'CALL_RECORDED' && (
                                            <div className="bg-zinc-900 border border-white/5 p-3 rounded-lg">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <Phone size={12} className="text-brand" />
                                                    <span className="text-xs font-bold text-white">Llamada Grabada</span>
                                                    <span className="text-[10px] text-gray-500 ml-auto">{new Date(event.createdAt?.toDate()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                </div>
                                                <div className="text-xs text-gray-400 mb-2">Duración: {formatDuration(event.payload.duration)}</div>
                                                
                                                {/* Find matching call record */}
                                                {(() => {
                                                    // Simple match logic, robust app would link IDs better
                                                    const call = calls.find(c => Math.abs(c.createdAt?.toMillis() - event.createdAt?.toMillis()) < 5000); 
                                                    if (call) return (
                                                        <audio controls src={call.url} className="w-full h-8 mt-1" />
                                                    );
                                                    return null;
                                                })()}
                                            </div>
                                        )}

                                        {event.type === 'STATUS_CHANGED' && (
                                            <div>
                                                <div className="text-xs text-gray-400">
                                                    Cambio de estado a <span className="text-white font-bold">{STATUS_CONFIG[event.payload.to]?.label}</span>
                                                </div>
                                                <span className="text-[10px] text-gray-600">{new Date(event.createdAt?.toDate()).toLocaleDateString()}</span>
                                            </div>
                                        )}

                                        {event.type === 'CREATED' && (
                                            <div>
                                                <div className="text-xs text-gray-400">Lead creado desde {event.payload.source}</div>
                                                <span className="text-[10px] text-gray-600">{new Date(event.createdAt?.toDate()).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                        
                                        {event.type === 'SCRIPT_GENERATED' && (
                                            <div>
                                                <div className="text-xs text-gray-400 flex items-center gap-1"><Sparkles size={10} className="text-yellow-500"/> Guión generado por IA</div>
                                                <span className="text-[10px] text-gray-600">{new Date(event.createdAt?.toDate()).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* MODAL: New Folder */}
        <AnimatePresence>
            {isNewFolderModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-zinc-900 border border-white/10 p-6 rounded-xl w-80 shadow-2xl">
                        <h3 className="text-white font-bold mb-4">Nueva Carpeta</h3>
                        <input 
                            value={newFolderName}
                            onChange={e => setNewFolderName(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded p-2 text-white text-sm focus:border-brand outline-none mb-4"
                            placeholder="Ej. Campaña Dentistas"
                            autoFocus
                        />
                        <div className="flex gap-2">
                            <button onClick={() => setIsNewFolderModalOpen(false)} className="flex-1 py-2 text-xs text-gray-400 hover:text-white">Cancelar</button>
                            <button onClick={handleCreateFolder} className="flex-1 py-2 bg-brand text-white text-xs font-bold rounded hover:bg-brand-dark">Crear</button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    </div>
  );
};

export default CRMView;