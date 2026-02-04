import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, BarChart3, Map, Briefcase, LogOut } from 'lucide-react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

const SUPER_ADMIN_EMAIL = "agmersus@gmail.com";

const AdminLayout: React.FC = () => {
  const [userRole, setUserRole] = useState<'admin' | 'caller' | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchUserRole = async () => {
        if (auth.currentUser) {
            // 1. Check Super Admin hardcoded for safety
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
                    setUserRole(data.role);
                    setUserData(data);
                } else {
                    // Fallback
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
    auth.signOut().then(() => {
        navigate('/lh/login');
    });
  };

  const getPageTitle = (pathname: string) => {
      if (pathname.includes('dashboard')) return { title: 'Panel Principal', icon: <LayoutDashboard className="text-brand" size={20} /> };
      if (pathname.includes('mapa')) return { title: 'Rastreador de Mapa', icon: <Map className="text-brand" size={20} /> };
      if (pathname.includes('crm')) return { title: 'Gestión de Leads', icon: <Users className="text-brand" size={20} /> };
      if (pathname.includes('auditoria')) return { title: 'Auditoría IA', icon: <BarChart3 className="text-brand" size={20} /> };
      if (pathname.includes('equipo')) return { title: 'Equipo & Accesos', icon: <Briefcase className="text-brand" size={20} /> };
      return { title: 'Panel', icon: null };
  };

  const { title, icon } = getPageTitle(location.pathname);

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
          <h1 className="text-2xl font-bold font-display tracking-tight text-white cursor-default select-none">
            Lead<span className="text-brand">Hunter</span> Pro
          </h1>
          <div className="mt-3 flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full animate-pulse ${userRole === 'admin' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
              <span className="text-xs font-mono text-gray-400 uppercase tracking-wide">
                  {userRole === 'admin' ? 'Administrador' : 'Ventas'}
              </span>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <SidebarItem to="/lh/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
          
          {userRole === 'admin' && (
            <SidebarItem to="/lh/mapa" icon={<Map size={18} />} label="Rastreador Mapa" />
          )}
          
          <SidebarItem to="/lh/crm" icon={<Users size={18} />} label="CRM Leads" />
          <SidebarItem to="/lh/auditoria" icon={<BarChart3 size={18} />} label="Auditoría IA" />

          {userRole === 'admin' && (
              <SidebarItem to="/lh/equipo" icon={<Briefcase size={18} />} label="Equipo & Accesos" />
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/10">
            <div className="flex items-center gap-3 mb-4 px-2">
                <div className="w-8 h-8 rounded-full bg-brand/20 border border-brand/40 flex items-center justify-center text-brand font-bold text-xs">
                    {userData?.name?.charAt(0) || 'U'}
                </div>
                <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate text-white">{userData?.name || 'Usuario'}</p>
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
              {icon}
              {title}
            </h2>
          </div>
          <div className="flex gap-4 items-center">
             <div className="px-3 py-1.5 bg-brand/10 border border-brand/20 rounded-full text-xs font-mono text-brand-glow">
                ROL: <span className="font-bold uppercase">{userRole === 'admin' ? 'ADMIN' : 'USER'}</span>
             </div>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Outlet />
        </div>
      </main>
    </div>
  );
};

const SidebarItem = ({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) => (
  <NavLink 
    to={to}
    className={({ isActive }) => `flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
        isActive 
        ? 'bg-brand/10 text-brand-glow border border-brand/20 shadow-[0_0_15px_-5px_rgba(124,58,237,0.3)] translate-x-1' 
        : 'text-gray-400 hover:bg-white/5 hover:text-white hover:translate-x-1'
    }`}
  >
    {icon}
    {label}
  </NavLink>
);

export default AdminLayout;