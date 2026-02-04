
import React, { useState, useEffect } from 'react';
import { UserPlus, Mail, Shield, Check, AlertCircle, Loader2, RefreshCw, Lock, Info } from 'lucide-react';
import { db, firebaseConfig } from '../../lib/firebase';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'caller';
  status: 'active' | 'pending';
  lastLogin?: number;
}

const TeamView: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newMember, setNewMember] = useState<{ name: string; email: string; password: string; role: 'admin' | 'caller' }>({ name: '', email: '', password: '', role: 'caller' });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
        const userSnap = await getDocs(collection(db, "users"));
        const fetchedMembers: TeamMember[] = [];
        
        userSnap.forEach((doc) => {
            const data = doc.data();
            fetchedMembers.push({
                id: doc.id,
                name: data.name,
                email: data.email,
                role: data.role,
                status: 'active',
                lastLogin: data.lastLogin
            });
        });
        
        // Also check legacy permissions
        const permSnap = await getDocs(collection(db, "permissions"));
        permSnap.forEach((doc) => {
            const data = doc.data();
            if (!fetchedMembers.some(m => m.email === data.email)) {
                fetchedMembers.push({
                    id: doc.id,
                    name: data.name,
                    email: data.email,
                    role: data.role,
                    status: 'pending'
                });
            }
        });

        setMembers(fetchedMembers);
    } catch (error) {
        console.error("Error fetching users:", error);
    } finally {
        setLoading(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.email || !newMember.name || !newMember.password) {
        alert("Rellena todos los campos.");
        return;
    }

    if (newMember.password.length < 6) {
        alert("La contraseña debe tener al menos 6 caracteres.");
        return;
    }

    setIsSaving(true);
    
    // TRICK: Use a random app name to ensure a fresh, clean auth instance every time.
    // This solves issues with stale auth states or 'operation-not-allowed' caching.
    const appName = `SecondaryApp-${Date.now()}-${Math.random()}`;
    const secondaryApp = initializeApp(firebaseConfig, appName);
    const secondaryAuth = getAuth(secondaryApp);

    try {
        // 1. Create User in Auth
        const userCredential = await createUserWithEmailAndPassword(
            secondaryAuth, 
            newMember.email, 
            newMember.password
        );
        
        const uid = userCredential.user.uid;

        // 2. Create User Profile in Firestore
        await setDoc(doc(db, "users", uid), {
            uid: uid,
            email: newMember.email.toLowerCase().trim(),
            name: newMember.name,
            role: newMember.role,
            createdAt: Date.now(),
            authType: 'email_password'
        });

        // 3. UI Update
        const newMemberObj: TeamMember = {
            id: uid,
            name: newMember.name,
            email: newMember.email,
            role: newMember.role,
            status: 'active',
            lastLogin: undefined
        };
        
        setMembers(prev => [...prev, newMemberObj]);
        setIsAdding(false);
        setNewMember({ name: '', email: '', password: '', role: 'caller' });
        alert(`Usuario creado con éxito.\nEmail: ${newMember.email}\nContraseña: ${newMember.password}`);

    } catch (error: any) {
        console.error("Error creating user:", error);
        
        let msg = `Error: ${error.message}`;
        if (error.code === 'auth/email-already-in-use') {
            msg = "Este correo ya está registrado en el sistema.";
        } else if (error.code === 'auth/weak-password') {
            msg = "La contraseña es muy débil. Usa al menos 6 caracteres.";
        } else if (error.code === 'auth/operation-not-allowed') {
            msg = `Error de Configuración: El inicio de sesión con Email/Contraseña no está habilitado en el proyecto "${firebaseConfig.projectId}".`;
        } else if (error.code === 'auth/invalid-email') {
            msg = "El formato del correo electrónico no es válido.";
        }
        
        alert(msg);
    } finally {
        // 4. Cleanup to prevent memory leaks
        await deleteApp(secondaryApp).catch(console.error);
        setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
            <h3 className="text-lg font-bold text-white">Gestión de Equipo</h3>
            <p className="text-gray-400 text-sm">Administra quién tiene acceso al CRM y asigna roles.</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={fetchUsers} 
                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 transition-colors"
                title="Recargar lista"
            >
                <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
            <button 
                onClick={() => setIsAdding(!isAdding)}
                className="bg-brand hover:bg-brand-dark text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-brand/20"
            >
                <UserPlus size={18} /> Añadir Miembro
            </button>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
            <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
            >
                <form 
                    onSubmit={handleAddMember}
                    className="bg-zinc-900 border border-brand/30 rounded-xl p-6 mb-6 shadow-xl relative"
                >
                    <div className="absolute top-0 left-0 w-1 h-full bg-brand"></div>
                    <div className="flex justify-between items-start mb-4">
                        <h4 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2">
                            <Shield size={14} className="text-brand" /> Crear Credenciales
                        </h4>
                        <span className="text-[10px] text-gray-500 bg-white/5 px-2 py-1 rounded">El usuario podrá entrar con este correo y contraseña</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-gray-500 mb-1 font-mono uppercase">Nombre</label>
                            <input 
                                required
                                type="text" 
                                value={newMember.name}
                                onChange={e => setNewMember({...newMember, name: e.target.value})}
                                className="w-full bg-black border border-white/10 rounded-lg p-3 text-white text-sm focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all"
                                placeholder="Ej. Juan Pérez"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-500 mb-1 font-mono uppercase">Rol</label>
                            <div className="relative">
                                <select 
                                    value={newMember.role}
                                    onChange={e => setNewMember({...newMember, role: e.target.value as 'admin' | 'caller'})}
                                    className="w-full bg-black border border-white/10 rounded-lg p-3 text-white text-sm focus:border-brand focus:ring-1 focus:ring-brand outline-none appearance-none transition-all"
                                >
                                    <option value="caller">Cold Caller (Solo sus leads)</option>
                                    <option value="admin">Administrador (Acceso Total)</option>
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">▼</div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs text-gray-500 mb-1 font-mono uppercase">Email Acceso</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                                <input 
                                    required
                                    type="email" 
                                    value={newMember.email}
                                    onChange={e => setNewMember({...newMember, email: e.target.value})}
                                    className="w-full bg-black border border-white/10 rounded-lg p-3 pl-9 text-white text-sm focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all"
                                    placeholder="usuario@empresa.com"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs text-brand mb-1 font-mono uppercase font-bold">Establecer Contraseña</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-brand" size={14} />
                                <input 
                                    required
                                    type="text" 
                                    value={newMember.password}
                                    onChange={e => setNewMember({...newMember, password: e.target.value})}
                                    className="w-full bg-black border border-brand/50 rounded-lg p-3 pl-9 text-white text-sm focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all placeholder-gray-600"
                                    placeholder="Mínimo 6 caracteres"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
                        <button 
                            type="button" 
                            onClick={() => setIsAdding(false)} 
                            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            disabled={isSaving}
                            className="px-6 py-2 text-sm bg-brand text-white font-bold rounded-lg hover:bg-brand-dark flex items-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-brand/20"
                        >
                            {isSaving ? <Loader2 className="animate-spin w-4 h-4" /> : <Check size={16} />}
                            {isSaving ? 'Creando Usuario...' : 'Crear Cuenta'}
                        </button>
                    </div>
                </form>
            </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-zinc-900 border border-white/10 rounded-xl overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
            <thead>
                <tr className="bg-black/40 border-b border-white/10 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="p-4 font-medium">Usuario</th>
                    <th className="p-4 font-medium">Rol</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium">Último Acceso</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
                {members.map((member) => (
                    <tr key={member.id} className="hover:bg-white/5 transition-colors group">
                        <td className="p-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border ${member.status === 'active' ? 'bg-brand/20 border-brand/30 text-brand-glow' : 'bg-gray-800 border-white/10 text-gray-400'}`}>
                                    {member.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="font-bold text-sm text-white group-hover:text-brand-glow transition-colors">{member.name}</div>
                                    <div className="text-xs text-gray-500 flex items-center gap-1"><Mail size={10} /> {member.email}</div>
                                </div>
                            </div>
                        </td>
                        <td className="p-4">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${member.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                {member.role === 'admin' ? 'Admin' : 'Caller'}
                            </span>
                        </td>
                        <td className="p-4">
                             {member.status === 'active' ? (
                                 <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded w-fit border border-emerald-500/10">
                                     <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Activo
                                 </span>
                             ) : (
                                 <span className="flex items-center gap-1.5 text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded w-fit border border-yellow-500/10">
                                     <AlertCircle size={12} /> Pendiente
                                 </span>
                             )}
                        </td>
                        <td className="p-4 text-xs text-gray-500 font-mono">
                            {member.lastLogin ? new Date(member.lastLogin).toLocaleDateString() : 'Nunca'}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
        
        {/* Debug Info Footer */}
        <div className="p-3 border-t border-white/10 bg-black/40 flex justify-end">
            <div className="flex items-center gap-2 text-[10px] text-gray-600 font-mono">
                <Info size={12} />
                <span>Project ID: {firebaseConfig.projectId}</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TeamView;
