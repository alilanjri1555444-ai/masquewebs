import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, AlertCircle, ShieldCheck, Mail, KeyRound, HelpCircle } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const [email, setEmail] = useState('agmersus@gmail.com');
  const [password, setPassword] = useState('121212');

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');
      setSuccessMsg('');

      const cleanEmail = email.trim();
      const cleanPass = password.trim();

      try {
          // 1. Intentar iniciar sesión normalmente
          const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
          await checkAndCreateUserProfile(userCredential.user);
          onSuccess();
          onClose();

      } catch (err: any) {
          // Log only unexpected errors to avoid console noise for common auth failures
          const commonErrors = ['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password', 'auth/missing-password'];
          if (!commonErrors.includes(err.code)) {
             console.error("Login Error:", err.code);
          }

          // 2. AUTO-REGISTRO ADMIN: Si falla el login (porque no existe o contraseña mal), intentamos crear.
          // auth/invalid-credential es el error genérico moderno para user-not-found O wrong-password
          if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
              if (cleanEmail.toLowerCase() === 'agmersus@gmail.com') {
                  try {
                      // Intentamos crear el usuario. Si ya existe, fallará con email-already-in-use.
                      const newUser = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPass);
                      await checkAndCreateUserProfile(newUser.user);
                      onSuccess();
                      onClose();
                      return;
                  } catch (createErr: any) {
                       // Si falla la creación porque ya existe, significa que el fallo original del login 
                       // fue por CONTRASEÑA INCORRECTA (ya que el usuario sí existía).
                       if (createErr.code === 'auth/email-already-in-use') {
                           setError("Contraseña incorrecta. El usuario ya existe.");
                       } else {
                           // Podría ser password débil u otro error de creación
                           setError("Error al crear cuenta admin: " + createErr.message);
                       }
                  }
              } else {
                  setError("Credenciales incorrectas.");
              }
          } else if (err.code === 'auth/wrong-password') {
              setError("Contraseña incorrecta.");
          } else if (err.code === 'auth/too-many-requests') {
              setError("Demasiados intentos. Restablece tu contraseña si la olvidaste.");
          } else if (err.code === 'auth/network-request-failed') {
              setError("Error de conexión. Verifica tu internet.");
          } else {
              setError("Error de acceso: " + err.message);
          }
      } finally {
          setIsLoading(false);
      }
  };

  const handleResetPassword = async () => {
      if (!email) {
          setError("Introduce tu correo para restablecer la contraseña.");
          return;
      }
      setIsLoading(true);
      setError('');
      setSuccessMsg('');
      try {
          await sendPasswordResetEmail(auth, email.trim());
          setSuccessMsg("Correo enviado. Revisa tu bandeja de entrada para cambiar la contraseña.");
      } catch (err: any) {
          setError("Error al enviar correo: " + err.message);
      } finally {
          setIsLoading(false);
      }
  };

  const checkAndCreateUserProfile = async (user: any) => {
      if (!user) return;
      try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);

          // Si no existe perfil en DB, crearlo (Bootstrap)
          if (!userDoc.exists()) {
              const isAdmin = user.email === 'agmersus@gmail.com';
              await setDoc(userDocRef, {
                  uid: user.uid,
                  name: isAdmin ? "Super Admin" : "Usuario",
                  email: user.email,
                  role: isAdmin ? "admin" : "caller",
                  createdAt: Date.now(),
                  lastLogin: Date.now(),
                  authType: 'email_password'
              });
          } else {
              // Ensure admin role is set if email matches (auto-fix role)
              if (user.email === 'agmersus@gmail.com') {
                  await setDoc(userDocRef, { 
                      role: 'admin',
                      lastLogin: Date.now() 
                  }, { merge: true });
              } else {
                  await setDoc(userDocRef, { lastLogin: Date.now() }, { merge: true });
              }
          }
      } catch (e) {
          console.error("Error creating profile stats:", e);
          // Non-blocking error
      }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-sm bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white z-20"><X size={20} /></button>

            <div className="p-8 relative z-10 flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand to-brand-dark border border-white/20 flex items-center justify-center mb-6 text-white shadow-[0_0_20px_rgba(124,58,237,0.4)]">
                    <ShieldCheck size={32} />
                </div>
                
                <h2 className="text-2xl font-bold text-white font-display text-center mb-1">Acceso CRM</h2>
                <p className="text-xs text-gray-500 mb-6">Solo personal autorizado</p>

                {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full bg-red-500/10 p-3 rounded-lg border border-red-500/20 mb-4 text-left">
                        <div className="flex items-start gap-2 text-red-400 text-xs font-medium">
                            <AlertCircle size={14} className="shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    </motion.div>
                )}

                {successMsg && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20 mb-4 text-left">
                        <div className="flex items-start gap-2 text-emerald-400 text-xs font-medium">
                            <ShieldCheck size={14} className="shrink-0 mt-0.5" />
                            <span>{successMsg}</span>
                        </div>
                    </motion.div>
                )}

                <form onSubmit={handleLogin} className="w-full space-y-3">
                    <div className="space-y-1">
                        <label className="text-[10px] text-gray-500 font-mono uppercase ml-1">Correo</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input 
                                type="email" 
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-sm text-white focus:border-brand outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="flex justify-between items-center px-1">
                            <label className="text-[10px] text-gray-500 font-mono uppercase">Contraseña</label>
                            <button type="button" onClick={handleResetPassword} className="text-[10px] text-brand hover:text-brand-glow transition-colors flex items-center gap-1">
                                ¿Olvidaste tu contraseña?
                            </button>
                        </div>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input 
                                type="password" 
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-sm text-white focus:border-brand outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-3 shadow-lg active:scale-95 mt-4"
                    >
                        {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : "Iniciar Sesión"}
                    </button>
                </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AdminLoginModal;