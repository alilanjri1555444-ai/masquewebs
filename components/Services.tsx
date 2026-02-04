import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Button } from './ui/Buttons';
import { CardContainer, CardBody, CardItem } from './ui/3d-card';
import { TextGenerateEffect } from './ui/text-generate-effect';
import { BackgroundBeams } from './ui/background-beams';

const packages = [
  {
    name: "Landing Page",
    price: "Desde 900€",
    description: "Perfecto para campañas de anuncios o lanzamiento de productos específicos.",
    features: ["Diseño One-Page Alta Conversión", "Copywriting persuasivo incluido", "Integración con Email Marketing", "Entrega en 10 días", "Optimización móvil extrema"],
    highlight: false
  },
  {
    name: "Web Corporativa",
    price: "Desde 2.500€",
    description: "La solución completa para empresas que quieren posicionarse como líderes.",
    features: ["Hasta 8 páginas internas", "Estrategia de marca visual", "CMS autogestionable", "SEO Técnico Avanzado", "Integración CRM + Analytics", "Entrega en 4 semanas"],
    highlight: true
  },
  {
    name: "E-commerce / App",
    price: "Personalizado",
    description: "Para negocios con necesidades complejas o tiendas online.",
    features: ["Diseño de sistema complejo", "Pasarelas de pago", "Panel de usuarios", "Automatizaciones", "Soporte prioritario 24/7"],
    highlight: false
  }
];

const Services: React.FC<{ onOpenModal: () => void }> = ({ onOpenModal }) => {
  return (
    <section id="servicios" className="py-24 bg-dark-bg relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <TextGenerateEffect 
            words="Planes transparentes" 
            className="text-3xl md:text-5xl font-bold text-white mb-4 font-display"
          />
          <p className="text-gray-400 max-w-2xl mx-auto">
            Sin sorpresas. Inversión clara para un retorno claro.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {packages.map((pkg, i) => (
            <React.Fragment key={i}>
              <CardContainer className="inter-var w-full" containerClassName="py-2">
                <CardBody className={`bg-black relative group/card dark:hover:shadow-2xl dark:hover:shadow-brand/[0.2] dark:bg-black dark:border-white/[0.1] border-black/[0.1] w-full h-auto min-h-[450px] rounded-xl p-8 border flex flex-col ${pkg.highlight ? 'border-brand shadow-[0_0_20px_-5px_rgba(124,58,237,0.2)]' : ''}`}>
                  
                  {pkg.highlight && (
                    <CardItem
                      translateZ="30"
                      className="absolute top-0 right-8 -translate-y-1/2"
                    >
                      <div className="bg-brand text-white px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider shadow-lg">
                          Más Popular
                      </div>
                    </CardItem>
                  )}
                  
                  <CardItem translateZ="30" className="w-full mt-2">
                      <h3 className="text-lg font-bold text-white mb-2">{pkg.name}</h3>
                  </CardItem>

                  <CardItem translateZ="40" className="w-full">
                      <div className="text-2xl font-bold text-white mb-2 font-display">{pkg.price}</div>
                  </CardItem>
                  
                  <CardItem translateZ="25" className="w-full">
                      <p className="text-gray-400 text-sm leading-relaxed mb-6">{pkg.description}</p>
                  </CardItem>

                  <CardItem translateZ="20" className="w-full flex-1">
                      <ul className="space-y-3 mb-8">
                          {pkg.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-xs text-gray-300">
                              <Check className="w-4 h-4 text-brand shrink-0" />
                              <span>{feature}</span>
                          </li>
                          ))}
                      </ul>
                  </CardItem>

                  <CardItem translateZ="50" className="w-full mt-auto">
                      <Button 
                          variant={pkg.highlight ? 'primary' : 'secondary'} 
                          className="w-full text-sm"
                          onClick={onOpenModal}
                      >
                          Empezar Proyecto
                      </Button>
                  </CardItem>
                </CardBody>
              </CardContainer>
            </React.Fragment>
          ))}
        </div>
      </div>
      <BackgroundBeams className="absolute top-0 left-0 w-full h-full z-0" />
    </section>
  );
};

export default Services;