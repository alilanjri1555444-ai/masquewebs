import React from 'react';
import { TextGenerateEffect } from './ui/text-generate-effect';

const testimonials = [
  {
    quote: "La mejor inversión del año. Nuestra tasa de conversión subió un 40% el primer mes.",
    name: "Carlos Rivera",
    title: "CEO, Legal Tech",
  },
  {
    quote: "Entendieron perfectamente que no queríamos una web típica. El resultado es brutal.",
    name: "María Gonzalez",
    title: "Fundadora, EcoStore",
  },
  {
    quote: "La velocidad de carga es impresionante. Google nos está amando.",
    name: "Javier M.",
    title: "Marketing Manager",
  },
  {
    quote: "Profesionales, rápidos y con un gusto estético impecable. 10/10.",
    name: "Ana S.",
    title: "Directora Clínica",
  },
  {
    quote: "No es solo diseño, es estrategia pura. Nos ayudaron a definir nuestra oferta.",
    name: "Roberto F.",
    title: "Consultor Senior",
  },
];

const Testimonials: React.FC = () => {
  return (
    <section id="opiniones" className="py-24 bg-dark-bg relative overflow-hidden flex flex-col items-center justify-center antialiased">
      <div className="container mx-auto px-4 mb-12 text-center">
        <TextGenerateEffect 
          words="Lo que dicen los clientes" 
          className="text-3xl md:text-5xl font-bold text-white mb-4 font-display"
        />
        <p className="text-gray-400">Resultados reales para negocios reales.</p>
      </div>

      <div className="scroller relative z-20 max-w-7xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)]">
        <div className="flex min-w-full shrink-0 gap-4 py-4 w-max flex-nowrap animate-scroll hover:[animation-play-state:paused]">
          {[...testimonials, ...testimonials].map((item, idx) => (
            <div
              key={idx}
              className="w-[350px] max-w-full relative rounded-2xl border border-b-0 flex-shrink-0 border-slate-700 px-8 py-6 md:w-[450px] bg-gradient-to-b from-slate-900 to-slate-950"
            >
              <blockquote>
                <div
                  aria-hidden="true"
                  className="user-select-none -z-1 pointer-events-none absolute -left-0.5 -top-0.5 h-[calc(100%_+_4px)] w-[calc(100%_+_4px)]"
                ></div>
                <span className=" relative z-20 text-sm leading-[1.6] text-gray-100 font-normal">
                  "{item.quote}"
                </span>
                <div className="relative z-20 mt-6 flex flex-row items-center">
                  <span className="flex flex-col gap-1">
                    <span className=" text-sm leading-[1.6] text-gray-400 font-medium">
                      {item.name}
                    </span>
                    <span className=" text-sm leading-[1.6] text-gray-500 font-normal">
                      {item.title}
                    </span>
                  </span>
                </div>
              </blockquote>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;