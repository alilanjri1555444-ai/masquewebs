import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { ShieldCheck, Mail, KeyRound, Loader2, AlertCircle, UserPlus, LogIn, User, ArrowRight } from 'lucide-react';
import { AuroraBackground } from '../ui/aurora-background';
import { CustomCursor } from '../ui/CustomCursor';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // Only for registration
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) navigate('/lh/dashboard');
    });
    return () => unsub();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isRegistering) {
        // REGISTER FLOW
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create Admin Profile in Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            name: name || "Admin",
            role: "admin", // Auto-assign admin for this registration form
            createdAt: Date.now(),
            authType: 'email_password'
        });

        // Navigate will happen automatically via onAuthStateChanged
      } else {
        // LOGIN FLOW
        await signInWithEmailAndPassword(auth, email, password);
        // Navigate happens via effect
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Credenciales incorrectas.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Este email ya está registrado.');
      } else if (err.code === 'auth/weak-password') {
        setError('La contraseña debe tener al menos 6 caracteres.');
      } else {
        setError('Error: ' + err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-black overflow-hidden">
        <CustomCursor />
        
        {/* Background Effect */}
        <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
            <AuroraBackground showRadialGradient={true}>
                <></>
            </AuroraBackground>
        </div>

        <div className="relative z-10 w-full max-w-sm px-4">
            <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8 flex flex-col items-center transition-all duration-300">
                
                {/* Logo / Icon */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand to-brand-dark border border-white/20 flex items-center justify-center mb-6 text-white shadow-[0_0_20px_rgba(124,58,237,0.4)]">
                    <ShieldCheck size={32} />
                </div>

                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-white font-display tracking-tight">Lead<span className="text-brand">Hunter</span> Pro</h1>
                    <p className="text-xs text-gray-400 mt-2 uppercase tracking-widest font-medium">
                        {isRegistering ? "Crear Cuenta de Admin" : "Acceso al Sistema"}
                    </p>
                </div>

                {error && (
                    <div className="w-full bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                        <span className="text-xs text-red-400 font-medium">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="w-full space-y-4">
                    
                    {isRegistering && (
                        <div className="space-y-1 animate-in slide-in-from-top-2 fade-in duration-300">
                            <label className="text-[10px] font-mono uppercase text-gray-500 ml-1">Nombre Completo</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                                <input 
                                    type="text" 
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all placeholder:text-gray-700"
                                    placeholder="Tu Nombre"
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-gray-500 ml-1">Email Corporativo</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input 
                                type="email" 
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all placeholder:text-gray-700"
                                placeholder={isRegistering ? "tu@email.com" : "admin@agencia.com"}
                            />
                        </div>
                    </div>
                    
                    <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-gray-500 ml-1">Contraseña</label>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input 
                                type="password" 
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all placeholder:text-gray-700"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full mt-2 bg-white text-black hover:bg-gray-200 font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95"
                    >
                        {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                            isRegistering ? (
                                <>Completar Registro <ArrowRight size={16} /></>
                            ) : (
                                "Iniciar Sesión"
                            )
                        )}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-white/10 w-full flex flex-col items-center gap-3">
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">
                        {isRegistering ? "¿Ya tienes acceso?" : "¿Necesitas acceso?"}
                    </p>
                    
                    <button 
                        onClick={() => {
                            setIsRegistering(!isRegistering);
                            setError('');
                        }}
                        className={`w-full py-3.5 rounded-xl border-2 text-sm font-bold transition-all flex items-center justify-center gap-2 uppercase tracking-wide ${
                            isRegistering 
                            ? "border-white/10 text-gray-400 hover:text-white bg-transparent"
                            : "border-brand text-brand hover:bg-brand hover:text-white shadow-[0_0_20px_rgba(124,58,237,0.3)] bg-transparent"
                        }`}
                    >
                        {isRegistering ? (
                            <><LogIn size={16} /> Volver a Login</>
                        ) : (
                            <><UserPlus size={16} /> CREAR CUENTA ADMIN</>
                        )}
                    </button>
                </div>
            </div>
            
            <div className="mt-6 text-center">
                <p className="text-[10px] text-gray-600 flex items-center justify-center gap-2">
                    <ShieldCheck size={10} /> Sistema protegido por SSL & Firebase Auth
                </p>
            </div>
        </div>
    </div>
  );
};

export default LoginPage;