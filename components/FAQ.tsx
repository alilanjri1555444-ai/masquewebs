
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { TextGenerateEffect } from './ui/text-generate-effect';

const faqs = [
  {
    question: "¿Cuánto cuesta una web?",
    answer: "Depende del alcance. Una landing page de alta conversión parte desde 900€. Webs corporativas completas desde 2500€. Ofrecemos transparencia total en el presupuesto tras la auditoría inicial."
  },
  {
    question: "¿Cuánto tardan en entregar?",
    answer: "Valoramos tu tiempo. Una landing page suele estar lista en 10-15 días. Proyectos más grandes entre 4 y 6 semanas. Siempre establecemos un cronograma fijo."
  },
  {
    question: "¿Incluye SEO?",
    answer: "Absolutamente. Todas nuestras webs nacen con una estructura SEO técnica perfecta (H1, meta tags, sitemap, velocidad, schema markup). Es la base para que Google te encuentre."
  },
  {
    question: "¿Tengo que pagar mantenimiento mensual?",
    answer: "No es obligatorio, pero sí recomendable para mantener la web segura y actualizada. Ofrecemos planes desde 50€/mes, o te enseñamos a gestionarla tú mismo."
  }
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 bg-black relative overflow-hidden">
      <div className="container mx-auto px-4 max-w-3xl relative z-10">
        <div className="text-center mb-12">
            <TextGenerateEffect 
                words="Preguntas Frecuentes" 
                className="text-3xl md:text-5xl font-bold text-white font-display"
            />
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border border-white/10 rounded-lg bg-black/40 backdrop-blur-sm overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="text-lg font-medium text-white">{faq.question}</span>
                {openIndex === index ? (
                  <Minus className="w-5 h-5 text-brand" />
                ) : (
                  <Plus className="w-5 h-5 text-gray-400" />
                )}
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-gray-400 leading-relaxed border-t border-white/5 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
