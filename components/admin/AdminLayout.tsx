import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, BarChart3, Settings, LogOut, Map, Briefcase } from 'lucide-react';
import DashboardView from './DashboardView';
import MapScraperView from './MapScraperView';
import CRMView from './CRMView';
import TeamView from './TeamView';
import ReportsView from './ReportsView';
import { auth, db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

type ViewState = 'dashboard' | 'scraper' | 'crm' | 'team' | 'reports' | 'settings';

const SUPER_ADMIN_EMAIL = "agmersus@gmail.com";

const AdminLayout: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewState>('dashboard');
  const [userRole, setUserRole] = useState<'admin' | 'caller' | null>(null);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    const fetchUserRole = async () => {
        if (auth.currentUser) {
            // 1. Check Super Admin hardcoded
            if (auth.currentUser.email === SUPER_ADMIN_EMAIL) {
                setUserRole('admin');
                setUserData({ 
                    name: auth.currentUser.displayName || 'Super Admin', 
                    photoURL: auth.currentUser.photoURL 
                });
                return;
            }

            // 2. Check Database Role
            try {
                const docRef = doc(db, "users", auth.currentUser.uid);
                const docSnap = await getDoc(docRef);
                
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setUserRole(data.role); // 'admin' or 'caller'
                    setUserData(data);
                } else {
                    // Fallback if user exists in Auth but not in DB yet (race condition)
                    setUserRole('caller'); 
                }
            } catch (e) {
                console.error("Error fetching user profile", e);
            }
        }
    };
    fetchUserRole();
  }, []);

  const handleLogout = () => {
    auth.signOut();
    sessionStorage.removeItem('is_admin_unlocked');
    window.location.href = "/"; 
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'scraper':
        // Double protection: Only render if admin
        return userRole === 'admin' ? <MapScraperView /> : <div className="p-10 text-center text-gray-500">Acceso restringido.</div>;
      case 'crm':
        return <CRMView currentUser={auth.currentUser} role={userRole} />;
      case 'team':
        return userRole === 'admin' ? <TeamView /> : <div className="p-10 text-center text-gray-500">Acceso restringido.</div>;
      case 'reports':
        return <ReportsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="admin-mode h-screen bg-[#0a0a0a] text-white font-sans flex overflow-hidden">
      <style>{`
        .admin-mode, .admin-mode * { cursor: auto !important; }
        .admin-mode button, .admin-mode a, .admin-mode [role="button"], .admin-mode .cursor-pointer, .admin-mode select, .admin-mode input[type="checkbox"] { cursor: pointer !important; }
        .admin-mode input[type="text"], .admin-mode input[type="email"], .admin-mode input[type="password"], .admin-mode textarea { cursor: text !important; }
      `}</style>

      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-black p-6 flex flex-col shrink-0 z-20">
        <div className="mb-10">
          <h1 className="text-2xl font-bold font-display tracking-tight text-white cursor-default">
            Lead<span className="text-brand">Hunter</span> Pro
          </h1>
          <div className="mt-3 flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full animate-pulse ${userRole === 'admin' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
              <span className="text-xs font-mono text-gray-400 uppercase">
                  {userRole === 'admin' ? 'ADMINISTRADOR' : 'CLOSER / VENTAS'}
              </span>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <NavItem 
            icon={<LayoutDashboard size={18} />} 
            label="Dashboard" 
            active={activeView === 'dashboard'} 
            onClick={() => setActiveView('dashboard')}
          />
          
          {/* ONLY ADMIN sees Map Scraper (Source of leads) */}
          {userRole === 'admin' && (
            <NavItem 
                icon={<Map size={18} />} 
                label="Rastreador Mapa" 
                active={activeView === 'scraper'} 
                onClick={() => setActiveView('scraper')}
            />
          )}
          
          {/* EVERYONE sees CRM */}
          <NavItem 
            icon={<Users size={18} />} 
            label="CRM Leads" 
            active={activeView === 'crm'} 
            onClick={() => setActiveView('crm')}
          />

          {/* EVERYONE sees Reports (To close sales) */}
          <NavItem 
            icon={<BarChart3 size={18} />} 
            label="Auditoría IA" 
            active={activeView === 'reports'} 
            onClick={() => setActiveView('reports')}
          />

          {/* ONLY ADMIN sees Team Management */}
          {userRole === 'admin' && (
              <NavItem 
                icon={<Briefcase size={18} />} 
                label="Equipo & Accesos" 
                active={activeView === 'team'} 
                onClick={() => setActiveView('team')}
              />
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/10">
            <div className="flex items-center gap-3 mb-4 px-2">
                <img src={userData?.photoURL || "https://ui-avatars.com/api/?name=User&background=random"} alt="User" className="w-8 h-8 rounded-full border border-white/20" />
                <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate">{userData?.name || 'Usuario'}</p>
                    <p className="text-[10px] text-gray-500 truncate">{auth.currentUser?.email}</p>
                </div>
            </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 text-gray-400 hover:text-red-400 transition-colors w-full text-sm font-medium px-4 py-2 hover:bg-white/5 rounded-lg"
          >
            <LogOut size={18} />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto relative z-10 bg-[#0a0a0a]">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-medium text-white capitalize flex items-center gap-2">
              {activeView === 'dashboard' && <LayoutDashboard size={20} className="text-brand" />}
              {activeView === 'scraper' && <Map size={20} className="text-brand" />}
              {activeView === 'crm' && <Users size={20} className="text-brand" />}
              {activeView === 'team' && <Briefcase size={20} className="text-brand" />}
              {activeView === 'reports' && <BarChart3 size={20} className="text-brand" />}
              
              {activeView === 'dashboard' ? 'Panel Principal' : 
               activeView === 'scraper' ? 'Rastreador de Mapa' :
               activeView === 'crm' ? 'Gestión de Leads' :
               activeView === 'team' ? 'Gestión de Equipo' :
               activeView === 'reports' ? 'Generador de Auditorías IA' : 'Configuración'}
            </h2>
          </div>
          <div className="flex gap-4 items-center">
             <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-mono text-gray-400">
                ROL: <span className="text-white font-bold uppercase">{userRole === 'admin' ? 'Admin' : 'Closer'}</span>
             </div>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {renderContent()}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
        active 
        ? 'bg-brand/10 text-brand-glow border border-brand/20 shadow-[0_0_15px_-5px_rgba(124,58,237,0.3)] translate-x-1' 
        : 'text-gray-400 hover:bg-white/5 hover:text-white hover:translate-x-1'
    }`}
  >
    {icon}
    {label}
  </button>
);

export default AdminLayout;