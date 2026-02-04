
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button, MovingBorderButton } from './ui/Buttons';
import { TextGenerateEffect } from './ui/text-generate-effect';
import { LayoutTextFlip } from './ui/layout-text-flip';

const Hero: React.FC<{ onOpenModal: () => void }> = ({ onOpenModal }) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-dark-bg">
      {/* Background Effects - Parallax Speed negativo para efecto de profundidad */}
      <div className="absolute inset-0 w-full h-full bg-dark-bg" data-speed="-0.1">
        {/* Dotted Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:linear-gradient(to_bottom,black_60%,transparent_100%)] [transform:translateZ(0)]"></div>
        
        {/* Center Spotlight Glow - Slower movement */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand/20 blur-[120px] rounded-full pointer-events-none opacity-50 will-change-transform [transform:translateZ(0)]" data-speed="0.2"></div>
        
        {/* Bottom Fade */}
        <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-dark-bg via-dark-bg/80 to-transparent pointer-events-none z-10"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">
        
        {/* Badge - Faster movement (foreground) */}
        <motion.div 
          data-speed="0.1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-brand-glow mb-8 backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-glow opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand"></span>
          </span>
          Disponible para nuevos proyectos
        </motion.div>

        {/* H1 */}
        <motion.h1 
          data-speed="0.05"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white mb-6 max-w-6xl font-display leading-[1.1]"
        >
          Webs que convierten y <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 mr-3">eliminan dudas para</span>
          <span className="inline-block align-middle mt-2 md:mt-0">
            <LayoutTextFlip 
              words={["psicólogos.", "clínicas.", "abogados.", "startups.", "consultores."]} 
              className="text-4xl md:text-6xl lg:text-7xl !py-1 md:!py-2"
            />
          </span>
        </motion.h1>

        {/* Subtitle with Effect */}
        <div className="mb-10 max-w-2xl mx-auto" data-speed="0.02">
          <TextGenerateEffect 
            words="Diseño premium + UX + rendimiento. Para negocios que quieren más clientes, no solo una web bonita." 
            className="text-lg md:text-xl text-gray-400 font-normal"
          />
        </div>

        {/* CTAs */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 items-center mb-20 relative z-20"
        >
          <MovingBorderButton onClick={onOpenModal}>
            Reservar auditoría
          </MovingBorderButton>
          
          <Button variant="secondary" onClick={() => document.getElementById('trabajos')?.scrollIntoView({ behavior: 'smooth' })}>
            Ver trabajos
            <ArrowRight className="w-4 h-4" />
          </Button>
        </motion.div>

      </div>
    </section>
  );
};

export default Hero;
