import React from 'react';
import { Zap, ShieldCheck, Search, PenTool, Smartphone } from 'lucide-react';
import { TextGenerateEffect } from './ui/text-generate-effect';
import { WobbleCard } from './ui/wobble-card';

const BentoGrid: React.FC = () => {
  return (
    <section id="proceso" className="relative w-full py-24 bg-dark-bg min-h-screen flex flex-col items-center justify-center antialiased overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <TextGenerateEffect 
              words="Eliminamos las excusas" 
              className="text-3xl md:text-5xl font-bold text-white mb-4 font-display"
            />
            <p className="text-gray-400 max-w-2xl mx-auto">
              La mayoría de webs fallan en lo básico. Nosotros lo convertimos en tu ventaja competitiva.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-7xl mx-auto w-full">
            
            {/* CARD 1: Claridad Absoluta (Grande Top Izq) */}
            <WobbleCard
                containerClassName="col-span-1 lg:col-span-2 h-full bg-brand/10 min-h-[300px] lg:min-h-[300px]"
                className=""
            >
                <div className="max-w-md">
                    <div className="mb-4 w-10 h-10 rounded-lg bg-brand/20 flex items-center justify-center border border-brand/30">
                        <Zap className="w-5 h-5 text-brand-glow" />
                    </div>
                    <h2 className="text-left text-balance text-base md:text-xl lg:text-3xl font-semibold tracking-[-0.015em] text-white">
                        Claridad Absoluta
                    </h2>
                    <p className="mt-4 text-left text-base/6 text-gray-300">
                        Mensaje directo. El usuario sabrá qué haces en los primeros 3 segundos. Sin rodeos, directo a la conversión.
                    </p>
                </div>
            </WobbleCard>

            {/* CARD 2: Velocidad (Pequeña Top Der) */}
            <WobbleCard containerClassName="col-span-1 min-h-[300px] bg-black/40">
                <div className="max-w-xs">
                    <div className="mb-4 w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                        <Search className="w-5 h-5 text-gray-200" />
                    </div>
                    <h2 className="text-left text-balance text-base md:text-xl lg:text-3xl font-semibold tracking-[-0.015em] text-white">
                        Velocidad Extrema
                    </h2>
                    <p className="mt-4 text-left text-base/6 text-gray-400">
                        Optimizamos cada byte. Si carga lento, pierdes ventas.
                    </p>
                </div>
            </WobbleCard>

            {/* CARD 3: Confianza + Responsive (Grande Bottom Izq) */}
            <WobbleCard containerClassName="col-span-1 lg:col-span-3 bg-gradient-to-br from-purple-900/20 to-black/50 min-h-[400px] lg:min-h-[400px] xl:min-h-[300px]">
                <div className="flex flex-col md:flex-row gap-8 h-full items-start md:items-center">
                    <div className="max-w-sm flex-1">
                         <div className="mb-4 w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                            <ShieldCheck className="w-5 h-5 text-blue-300" />
                        </div>
                        <h2 className="max-w-sm md:max-w-lg text-left text-balance text-base md:text-xl lg:text-3xl font-semibold tracking-[-0.015em] text-white">
                            Confianza Premium
                        </h2>
                        <p className="mt-4 max-w-[26rem] text-left text-base/6 text-gray-300">
                            Diseño que elimina el 'amateurismo'. Tu marca se verá como líder del sector, no como una opción más.
                        </p>
                    </div>
                    
                    {/* Visual separation logic or layout for secondary content inside big card */}
                    <div className="max-w-sm flex-1 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
                        <div className="mb-4 w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center border border-pink-500/30">
                            <Smartphone className="w-5 h-5 text-pink-300" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Responsive Real</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                             No solo 'se ve' en móvil, se usa perfecto. Menús, botones y textos adaptados al pulgar.
                        </p>
                    </div>
                     <div className="max-w-sm flex-1 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
                        <div className="mb-4 w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                            <PenTool className="w-5 h-5 text-emerald-300" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Copy Persuasivo</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                             Palabras que venden. Escribimos para convencer, no para rellenar espacios vacíos.
                        </p>
                    </div>
                </div>
            </WobbleCard>
          </div>
        </div>
    </section>
  );
};

export default BentoGrid;