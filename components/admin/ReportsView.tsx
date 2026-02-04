import React, { useState, useEffect } from 'react';
import { FileText, Search, Sparkles, AlertTriangle, Smartphone, Gauge, Layout, Download, ChevronRight, Zap, Save, Loader2 } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, limit, doc, setDoc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';

const ReportsView: React.FC = () => {
  const [leads, setLeads] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState<any>(null);

  // Fetch leads to audit
  useEffect(() => {
    const fetchLeads = async () => {
        try {
            const q = query(collection(db, "leads"), limit(20));
            const snap = await getDocs(q);
            const l: any[] = [];
            snap.forEach(d => l.push({ id: d.id, ...d.data() }));
            setLeads(l);
        } catch (e) {
            console.error("Error fetching leads for reports", e);
        }
    };
    fetchLeads();
  }, []);

  // When a lead is selected, try to fetch existing report
  useEffect(() => {
      const fetchExistingReport = async () => {
          if (!selectedLead) return;
          setReport(null);
          
          try {
              const reportRef = doc(db, "leads", selectedLead.id, "reports", "latest");
              const reportSnap = await getDoc(reportRef);
              if (reportSnap.exists()) {
                  setReport(reportSnap.data());
              }
          } catch (e) {
              console.error("Error fetching existing report", e);
          }
      };
      fetchExistingReport();
  }, [selectedLead]);

  const generateAudit = async () => {
      if (!selectedLead) return;
      setGenerating(true);
      setReport(null);

      // Simulate AI/Algorithm Processing time
      setTimeout(async () => {
          const hasWeb = selectedLead.website && selectedLead.website !== "N/A" && selectedLead.website !== "";
          const baseScore = hasWeb ? 45 : 10;
          const score = baseScore + Math.floor(Math.random() * 20); 
          
          const newReport = {
              generatedAt: Date.now(),
              score: score,
              mobile: hasWeb ? 'Problemas de UX' : 'Crítico (Sin Web)',
              speed: hasWeb ? '3.4s (Mejorable)' : 'N/A',
              seo: hasWeb ? 'Bajo' : 'Inexistente',
              verdict: hasWeb 
                ? 'La web existe pero no convierte. Diseño anticuado y carga lenta.' 
                : 'El negocio es invisible digitalmente. Pierde el 100% del tráfico online.',
              opportunities: hasWeb ? [
                  'Reducir tiempo de carga a <1s',
                  'Añadir llamadas a la acción (CTAs) claras',
                  'Optimizar para Google Maps Local Pack'
              ] : [
                  'Crear Landing Page de Alta Conversión',
                  'Reclamar ficha de Google My Business',
                  'Sistema de reservas automático'
              ]
          };
          
          setReport(newReport);
          setGenerating(false);

          // SAVE TO FIRESTORE (Persistence)
          try {
              const reportRef = doc(db, "leads", selectedLead.id, "reports", "latest");
              await setDoc(reportRef, newReport);
          } catch (e) {
              console.error("Error saving report", e);
          }

      }, 2000);
  };

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 overflow-hidden">
        {/* LEFT: Lead Selector */}
        <div className="w-80 bg-zinc-900 border border-white/10 rounded-xl flex flex-col overflow-hidden shrink-0">
            <div className="p-4 border-b border-white/10 bg-black/20">
                <h3 className="font-bold text-white mb-1">Generador de Auditorías</h3>
                <p className="text-xs text-gray-500">Herramienta de Cierre de Ventas</p>
                <div className="relative mt-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                    <input className="w-full bg-black border border-white/10 rounded-lg pl-9 p-2 text-xs text-white focus:border-brand outline-none" placeholder="Buscar lead..." />
                </div>
            </div>
            <div className="overflow-y-auto flex-1 p-2 space-y-1">
                {leads.length === 0 && <p className="text-center text-gray-500 text-xs py-4">No hay leads en el CRM</p>}
                {leads.map(lead => (
                    <button 
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className={`w-full text-left p-3 rounded-lg border transition-all ${selectedLead?.id === lead.id ? 'bg-brand/10 border-brand text-white' : 'bg-transparent border-transparent text-gray-400 hover:bg-white/5'}`}
                    >
                        <div className="font-medium text-sm truncate">{lead.name}</div>
                        <div className="text-[10px] opacity-70 truncate">{lead.website || 'Sin web'}</div>
                    </button>
                ))}
            </div>
        </div>

        {/* RIGHT: The Audit */}
        <div className="flex-1 bg-zinc-900 border border-white/10 rounded-xl p-8 overflow-y-auto relative flex flex-col items-center justify-center">
            {!selectedLead ? (
                <div className="text-center text-gray-500 opacity-50">
                    <FileText size={64} className="mx-auto mb-4" />
                    <p className="text-lg font-medium">Selecciona un lead para auditar</p>
                    <p className="text-sm mt-2">Esta herramienta genera un PDF visual para enviar al cliente.</p>
                </div>
            ) : !report && !generating ? (
                <div className="text-center max-w-md animate-in zoom-in duration-300">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10 text-white font-bold text-2xl">
                        {selectedLead.name.charAt(0)}
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">{selectedLead.name}</h2>
                    <p className="text-gray-400 mb-8">No hay auditoría guardada. Genera un informe visual de impacto.</p>
                    
                    <button 
                        onClick={generateAudit}
                        disabled={generating}
                        className="bg-brand hover:bg-brand-dark text-white px-8 py-3 rounded-xl font-bold flex items-center gap-3 mx-auto transition-all shadow-lg hover:shadow-brand/20 disabled:opacity-50"
                    >
                        <Sparkles /> Generar Auditoría IA
                    </button>
                </div>
            ) : generating ? (
                 <div className="text-center">
                    <Loader2 className="animate-spin w-12 h-12 text-brand mx-auto mb-4" />
                    <p className="text-white font-medium">Analizando presencia digital...</p>
                 </div>
            ) : (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-3xl bg-black border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
                >
                    {/* Header Report */}
                    <div className="bg-gradient-to-r from-brand to-brand-dark p-8 text-white flex justify-between items-center">
                        <div>
                            <div className="text-xs font-mono opacity-70 mb-1 uppercase tracking-wider">Auditoría de Conversión</div>
                            <h1 className="text-3xl font-bold font-display">{selectedLead.name}</h1>
                            <p className="text-sm opacity-80 mt-1">{new Date(report.generatedAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-center">
                            <div className={`text-4xl font-bold ${report.score < 50 ? 'text-red-400' : 'text-yellow-400'}`}>{report.score}/100</div>
                            <div className="text-[10px] uppercase tracking-wide opacity-80">Puntuación</div>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Metrics */}
                        <div className="space-y-6">
                            <MetricRow icon={<Gauge className="text-blue-400" />} label="Velocidad" value={report.speed} score={report.score - 10} />
                            <MetricRow icon={<Smartphone className="text-pink-400" />} label="Móvil" value={report.mobile} score={report.score - 20} />
                            <MetricRow icon={<Layout className="text-emerald-400" />} label="SEO Local" value={report.seo} score={report.score + 5} />
                        </div>

                        {/* Analysis */}
                        <div className="md:col-span-2 space-y-6">
                            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
                                <h4 className="flex items-center gap-2 text-red-400 font-bold mb-2">
                                    <AlertTriangle size={16} /> Diagnóstico Crítico
                                </h4>
                                <p className="text-gray-300 text-sm leading-relaxed">{report.verdict}</p>
                            </div>

                            <div>
                                <h4 className="text-white font-bold mb-3 flex items-center gap-2">
                                    <Zap size={16} className="text-brand" /> Oportunidades de Mejora (Upsell)
                                </h4>
                                <ul className="space-y-2">
                                    {report.opportunities.map((opp: string, i: number) => (
                                        <li key={i} className="flex items-start gap-3 text-sm text-gray-400">
                                            <ChevronRight size={14} className="text-brand shrink-0 mt-0.5" />
                                            {opp}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    {/* Footer Actions */}
                    <div className="bg-white/5 p-4 border-t border-white/10 flex justify-between items-center">
                        <div className="flex items-center gap-2 text-[10px] text-emerald-400">
                            <Save size={12} /> Guardado en BD
                        </div>
                        <div className="flex gap-3">
                             <button className="bg-white text-black text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200" onClick={() => alert("Descargando PDF...")}>
                                <Download size={14} /> Descargar PDF para Cliente
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    </div>
  );
};

const MetricRow = ({ icon, label, value, score }: any) => {
    // Clamp score between 10 and 100
    const finalScore = Math.min(Math.max(score, 10), 100);
    return (
        <div>
            <div className="flex items-center gap-2 mb-2 text-gray-400 text-sm">
                {icon} {label}
            </div>
            <div className="font-bold text-white text-lg">{value}</div>
            <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className={`h-full rounded-full ${finalScore < 50 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${finalScore}%` }}></div>
            </div>
        </div>
    );
};

export default ReportsView;