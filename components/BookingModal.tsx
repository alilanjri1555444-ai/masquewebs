import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Loader2 } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
        setIsLoading(false);
        setIsSuccess(true);
        setTimeout(() => {
            setIsSuccess(false);
            onClose();
        }, 2000);
    }, 1500);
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
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-dark-card border border-white/10 rounded-2xl shadow-2xl p-8 overflow-hidden"
          >
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
                <X size={20} />
            </button>

            {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                    <h3 className="text-2xl font-bold text-white mb-2">¡Recibido!</h3>
                    <p className="text-gray-400">Te contactaremos en menos de 24h para agendar tu auditoría.</p>
                </div>
            ) : (
                <>
                    <h3 className="text-2xl font-bold text-white mb-2">Reserva tu auditoría</h3>
                    <p className="text-gray-400 mb-6 text-sm">Analizaremos tu web actual o tu idea de proyecto y te daremos una hoja de ruta clara.</p>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-300 mb-1">Nombre</label>
                            <input required type="text" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all" placeholder="Tu nombre" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-300 mb-1">Email</label>
                            <input required type="email" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all" placeholder="tu@email.com" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-300 mb-1">Sitio web actual (opcional)</label>
                            <input type="text" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all" placeholder="www.tuempresa.com" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-300 mb-1">¿Qué necesitas?</label>
                            <select className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all">
                                <option>Web desde cero</option>
                                <option>Rediseño web</option>
                                <option>Landing Page</option>
                                <option>Auditoría SEO/UX</option>
                            </select>
                        </div>
                        
                        <button 
                            disabled={isLoading}
                            type="submit" 
                            className="w-full bg-brand hover:bg-brand-dark text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2 mt-4"
                        >
                            {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Solicitar Auditoría'}
                        </button>
                    </form>
                </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;