import React from 'react';
import { MovingBorderButton } from './ui/Buttons';
import { FlipWords } from './ui/flip-words';
import { Spotlight } from './ui/spotlight-new';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';

interface FooterProps {
    onOpenModal: () => void;
    onOpenAuth: () => void; // Deprecated but kept for type compatibility if needed
}

const FooterCTA: React.FC<FooterProps> = ({ onOpenModal }) => {
  const navigate = useNavigate();

  return (
    <section className="relative py-32 overflow-hidden bg-black flex items-center justify-center">
      <Spotlight 
        gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(263, 100%, 85%, .08) 0, hsla(263, 100%, 55%, .02) 50%, hsla(263, 100%, 45%, 0) 80%)"
        gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(263, 100%, 85%, .06) 0, hsla(263, 100%, 55%, .02) 80%, transparent 100%)"
        gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(263, 100%, 85%, .04) 0, hsla(263, 100%, 45%, .02) 80%, transparent 100%)"
      />

      <div className="container mx-auto px-4 relative z-10 text-center">
        <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 font-display">
          ¿Quieres que tu web <br />
          <div className="inline-flex flex-wrap justify-center items-center gap-2">
            <FlipWords 
                words={["venda", "funcione", "crezca", "brille"]} 
                className="text-brand !p-0"
            />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand to-blue-500">
                por ti?
            </span>
          </div>
        </h2>
        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
          Deja de perder clientes por tener una web lenta o confusa. Agenda una auditoría gratuita de 15 minutos.
        </p>
        
        <div className="flex justify-center">
            <MovingBorderButton onClick={onOpenModal} className="scale-125">
                Reservar Auditoría Gratuita
            </MovingBorderButton>
        </div>

        <div className="mt-20 pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-sm text-gray-600 gap-4 relative">
            <div className="flex items-center gap-1">
                <span>© 2024 Más que webs. Todos los derechos reservados.</span>
            </div>
            
            <div className="flex items-center gap-6 relative z-20">
                <a href="#" className="hover:text-white transition-colors">Privacidad</a>
                <a href="#" className="hover:text-white transition-colors">Términos</a>
                <a href="#" className="hover:text-white transition-colors">Twitter</a>
                
                {/* Botón de Acceso Staff Visible */}
                <button 
                    onClick={() => navigate('/lh/login')}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand/10 border border-brand/20 text-brand hover:bg-brand hover:text-white transition-all text-xs font-bold uppercase tracking-wider ml-4"
                >
                    <Lock size={10} />
                    Acceso Staff
                </button>
            </div>
        </div>
      </div>
    </section>
  );
};

export default FooterCTA;