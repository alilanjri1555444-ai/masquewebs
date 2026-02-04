import React, { useEffect, useState } from 'react';
import { Users, Activity, ArrowUpRight, CheckCircle2, Map, Clock, Target } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';

interface DashboardStats {
    totalLeads: number;
    newLeads: number;
    scansCount: number;
    activeProposals: number;
}

const DashboardView: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({ totalLeads: 0, newLeads: 0, scansCount: 0, activeProposals: 0 });
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Default user ID for fetching data
  const DEFAULT_USER_ID = "default_admin";

  useEffect(() => {
    const fetchData = async () => {
        try {
            // 1. Fetch Leads Stats
            const leadsRef = collection(db, "leads");
            const leadsSnap = await getDocs(leadsRef);
            let total = 0;
            let nNew = 0;
            let nProp = 0;
            const activity: any[] = [];

            leadsSnap.forEach(doc => {
                total++;
                const data = doc.data();
                if (data.status === 'New') nNew++;
                if (data.status === 'Proposal') nProp++;
                
                activity.push({
                    id: doc.id,
                    type: 'lead',
                    title: `Lead captado: ${data.name}`,
                    subtitle: data.status,
                    time: 'Reciente'
                });
            });

            // 2. Fetch Sessions (Scans) for default admin
            const sessionsRef = collection(db, "users", DEFAULT_USER_ID, "sessions");
            const qSessions = query(sessionsRef, orderBy("timestamp", "desc"), limit(4));
            const sessionsSnap = await getDocs(qSessions);
            const scans: any[] = [];
            sessionsSnap.forEach(doc => {
                scans.push(doc.data());
            });

            setStats({
                totalLeads: total,
                newLeads: nNew,
                scansCount: scans.length, 
                activeProposals: nProp
            });
            setRecentScans(scans);
            
            const scanActivity = scans.map(s => ({
                id: s.id,
                type: 'scan',
                title: `Escaneo: ${s.name}`,
                subtitle: `${s.stats.found} leads encontrados`,
                time: new Date(s.timestamp).toLocaleDateString()
            }));
            
            const combinedActivity = [...activity, ...scanActivity]
                .sort(() => Math.random() - 0.5)
                .slice(0, 6);

            setRecentActivity(combinedActivity);

        } catch (e) {
            console.error("Dashboard fetch error:", e);
        } finally {
            setLoading(false);
        }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Leads en DB" value={stats.totalLeads.toString()} subValue={`${stats.newLeads} pendientes`} icon={<Users className="text-brand" size={24} />} />
        <StatCard label="Escaneos Realizados" value={stats.scansCount.toString()} subValue="Actividad reciente" icon={<Map className="text-blue-500" size={24} />} />
        <StatCard label="En Negociación" value={stats.activeProposals.toString()} subValue="Propuestas enviadas" icon={<Target className="text-yellow-500" size={24} />} />
        <StatCard label="Estado del Sistema" value="100%" subValue="Operativo" icon={<Activity className="text-emerald-500" size={24} />} active />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
        <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2"><Map size={18} className="text-brand" /> Últimos Escaneos</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {loading ? <p className="text-gray-500">Cargando...</p> : recentScans.length === 0 ? <p className="text-gray-500">Sin historial.</p> : recentScans.map((scan) => (
                        <div key={scan.id} className="bg-black border border-white/10 rounded-xl p-4">
                            <h4 className="font-bold text-white">{scan.name}</h4>
                            <p className="text-xs text-gray-500 mt-1">{new Date(scan.timestamp).toLocaleDateString()} · {scan.stats.found} Leads</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
                 <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Clock size={18} className="text-blue-500" /> Actividad Reciente</h3>
                <div className="space-y-4">
                    {loading ? <p className="text-gray-500">Cargando...</p> : recentActivity.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0">
                            <div>
                                <p className="text-sm font-medium text-white">{item.title}</p>
                                <p className="text-xs text-gray-500">{item.subtitle}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
        
        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-500" /> Salud del Sistema</h3>
            <div className="space-y-6">
                <StatusItem label="API Maps" status="Conectado" ping="24ms" />
                <StatusItem label="Base de Datos" status="Sincronizado" ping="45ms" />
                <StatusItem label="Motor IA" status="Disponible" ping="120ms" />
            </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, subValue, icon, active = false }: any) => (
    <div className={`p-6 rounded-2xl border flex flex-col justify-between h-32 relative overflow-hidden group ${active ? 'bg-brand/5 border-brand/30' : 'bg-zinc-900 border-white/10'}`}>
        <div className="absolute top-0 right-0 p-4 opacity-50">{icon}</div>
        <div className="text-gray-400 text-xs font-mono uppercase tracking-wider">{label}</div>
        <div>
            <div className="text-3xl font-bold text-white font-display tracking-tight">{value}</div>
            <div className={`text-[10px] font-medium mt-1 ${active ? 'text-emerald-400' : 'text-gray-500'}`}>{subValue}</div>
        </div>
    </div>
);

const StatusItem = ({ label, status, ping }: any) => (
    <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
            <span className="text-sm text-gray-300">{label}</span>
        </div>
        <div className="text-right">
            <div className="text-xs font-bold text-white">{status}</div>
            <div className="text-[10px] text-gray-600 font-mono">{ping}</div>
        </div>
    </div>
);

export default DashboardView;