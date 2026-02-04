
import React, { useEffect, useRef, useState } from 'react';
import { Search, PenTool, Code, Rocket, Check } from 'lucide-react';
import LightPillar from './ui/LightPillar';

const steps = [
  {
    number: "01",
    label: "Fase de Inicio",
    title: "Descubrimiento & Auditoría",
    description: "No adivinamos. Analizamos. Antes de tirar una sola línea de código, diseccionamos tu modelo de negocio, tu competencia y tus métricas actuales para encontrar las oportunidades ocultas.",
    bullets: [
      "Auditoría de rendimiento actual",
      "Definición de KPIs y Objetivos",
      "Workshop de estrategia digital"
    ],
    icon: <Search className="w-8 h-8 text-white" />,
    gradient: "from-blue-500/20 to-blue-600/5",
    accent: "text-blue-400"
  },
  {
    number: "02",
    label: "Arquitectura",
    title: "Diseño UI/UX & Prototipado",
    description: "Creamos interfaces que no solo son bellas, sino funcionalmente adictivas. Diseñamos pensando en la psicología del usuario para maximizar la retención y guiar la venta.",
    bullets: [
      "Wireframing de alta fidelidad",
      "Sistemas de diseño escalables",
      "Pruebas de usabilidad"
    ],
    icon: <PenTool className="w-8 h-8 text-white" />,
    gradient: "from-purple-500/20 to-purple-600/5",
    accent: "text-purple-400"
  },
  {
    number: "03",
    label: "Construcción",
    title: "Desarrollo & Implementación",
    description: "Código limpio, semántico y optimizado para SEO. Usamos stacks modernos (React, Next.js) para garantizar que tu web vuele y Google la ame desde el día uno.",
    bullets: [
      "Integración CMS Headless",
      "Optimización Core Web Vitals",
      "Animaciones fluidas (60fps)"
    ],
    icon: <Code className="w-8 h-8 text-white" />,
    gradient: "from-pink-500/20 to-pink-600/5",
    accent: "text-pink-400"
  },
  {
    number: "04",
    label: "Entrega",
    title: "Lanzamiento & Optimización",
    description: "No termina con el deploy. Configuramos analíticas avanzadas, hacemos QA exhaustivo y te entregamos las llaves de tu nuevo motor de ventas listo para escalar.",
    bullets: [
      "Setup de Analytics & Heatmaps",
      "Formación al equipo",
      "Soporte post-lanzamiento"
    ],
    icon: <Rocket className="w-8 h-8 text-white" />,
    gradient: "from-emerald-500/20 to-emerald-600/5",
    accent: "text-emerald-400",
    cta: true
  }
];

const Process: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  
  // Debug State (opcional, útil para verificar límites)
  const [debug, setDebug] = useState({ p: 0, activeStep: 0 });
  const showDebug = false; // Cambiar a true si necesitas ver métricas en pantalla

  useEffect(() => {
    // Detectar preferencia de movimiento reducido
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let rafId: number;

    const animate = () => {
      if (!trackRef.current || !viewportRef.current) return;

      // 1. CÁLCULO DE GEOMETRÍA
      const trackRect = trackRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const trackHeight = trackRect.height;
      
      const scrolled = -trackRect.top;
      const maxScroll = trackHeight - viewportHeight;

      // 2. PINNING MANUAL
      let pinY = 0;
      if (scrolled > 0) {
        if (scrolled < maxScroll) {
            pinY = scrolled;
        } else {
            pinY = maxScroll; 
        }
      }
      viewportRef.current.style.transform = `translate3d(0, ${pinY}px, 0)`;

      // 3. CÁLCULO DE PROGRESO DE ANIMACIÓN
      let progress = 0;
      if (maxScroll > 0) {
          progress = scrolled / maxScroll;
      }
      progress = Math.max(0, Math.min(1, progress));

      if (showDebug) setDebug({ p: Math.round(progress * 100) / 100, activeStep: Math.floor(progress * (steps.length - 1)) });

      // 4. ANIMACIÓN DE TARJETAS (Stacking + Opacity Logic)
      const totalTransitions = steps.length - 1; 
      const segmentSize = 1 / totalTransitions;

      cardsRef.current.forEach((cardWrapper, index) => {
        if (!cardWrapper) return;
        
        // Obtenemos el div interno visual (la tarjeta real) para manipular su fondo
        const visualCard = cardWrapper.firstElementChild as HTMLElement;

        // --- CARD 0 (BASE) ---
        if (index === 0) {
            const scale = 1 - (progress * 0.05);
            const brightness = 1 - (progress * 0.4); 
            
            cardWrapper.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
            cardWrapper.style.filter = `brightness(${brightness})`;
            
            // La tarjeta base siempre es sólida/semi-sólida
            if (visualCard) visualCard.style.backgroundColor = `rgba(10, 10, 10, 0.95)`;
            return;
        }

        // --- CARDS > 0 (DINÁMICAS) ---
        const start = (index - 1) * segmentSize;
        const end = index * segmentSize;

        let localProgress = 0;
        if (progress < start) localProgress = 0;
        else if (progress > end) localProgress = 1;
        else localProgress = (progress - start) / segmentSize;

        // Posición
        const translateY = (1 - localProgress) * 100;
        
        // Efecto Profundidad (Exit animation)
        let exitScale = 1;
        let exitBrightness = 1;

        if (progress > end && index < steps.length - 1) {
             const nextProgress = (progress - end) / segmentSize;
             exitScale = 1 - (Math.min(1, nextProgress) * 0.05);
             exitBrightness = 1 - (Math.min(1, nextProgress) * 0.4);
        }

        cardWrapper.style.transform = `translate3d(0, ${translateY}%, 0) scale(${exitScale})`;
        cardWrapper.style.filter = `brightness(${exitBrightness})`;
        cardWrapper.style.opacity = '1';

        // --- LÓGICA DE OPACIDAD DINÁMICA ---
        // Cuando entra (localProgress 0) -> Glass (0.4)
        // Cuando termina (localProgress 1) -> Sólido (0.98)
        // Esto evita que se lea el texto de la tarjeta inferior
        if (visualCard) {
            // Interpolación lineal de opacidad: de 0.4 a 0.98
            const alpha = 0.4 + (0.58 * localProgress); 
            visualCard.style.backgroundColor = `rgba(10, 10, 10, ${alpha})`;
        }
      });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div 
        ref={trackRef} 
        id="proceso"
        className="relative w-full bg-black"
        style={{ height: `${steps.length * 100}vh` }} 
    >
      <div 
        ref={viewportRef}
        className="absolute top-0 left-0 w-full h-screen overflow-hidden flex flex-col items-center justify-center will-change-transform"
      >
        <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
            <div className="absolute inset-0 w-full h-full opacity-60">
                <LightPillar
                    topColor="#7C3AED"
                    bottomColor="#4C1D95"
                    intensity={0.6}
                    rotationSpeed={0.15}
                    glowAmount={0.01}
                    pillarWidth={4}
                    pillarHeight={0.6}
                    noiseIntensity={0.15}
                    pillarRotation={15}
                    interactive={false}
                    mixBlendMode="screen"
                    quality="medium"
                />
            </div>
            
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black to-transparent z-[1]" />
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent z-[1]" />
        </div>

        <div className="relative z-10 w-full h-full max-w-6xl mx-auto px-4 md:px-8">
            {steps.map((step, index) => (
                <div
                    key={index}
                    ref={(el) => { cardsRef.current[index] = el; }}
                    className="absolute inset-0 w-full h-full flex items-center justify-center will-change-transform"
                    style={{ 
                        zIndex: index + 10,
                        transform: index === 0 ? 'translate3d(0,0,0)' : 'translate3d(0, 100%, 0)'
                    }}
                >
                    {/* 
                      TARJETA VISUAL REAL:
                      Eliminamos bg-[#0a0a0a]/80 fijo para controlarlo con JS.
                      Añadimos un background inicial en style para evitar flash en SSR.
                    */}
                    <div 
                        className="relative w-full h-[85vh] md:h-[80vh] backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 md:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center shadow-2xl overflow-hidden transition-colors duration-75"
                        style={{ backgroundColor: 'rgba(10,10,10,0.4)' }}
                    >
                        
                        <div className={`absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-b ${step.gradient} rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-15 pointer-events-none`}></div>

                        <div className="relative z-20 flex flex-col justify-center h-full">
                            <div className="absolute -top-6 -left-6 md:-top-10 md:-left-10 text-[6rem] md:text-[10rem] font-bold text-white/[0.03] font-display select-none pointer-events-none leading-none">
                                {step.number}
                            </div>
                            
                            <div className="mb-6 md:mb-8 relative">
                                <span className={`inline-block px-4 py-1.5 mb-5 text-[10px] md:text-xs font-bold tracking-widest uppercase bg-white/5 border border-white/10 rounded-full ${step.accent}`}>
                                    {step.label}
                                </span>
                                <h3 className="text-3xl md:text-5xl font-bold text-white font-display leading-[1.1] mb-5">
                                    {step.title}
                                </h3>
                                <p className="text-gray-400 text-base md:text-lg leading-relaxed mb-8 max-w-xl">
                                    {step.description}
                                </p>
                            </div>

                            <ul className="space-y-4 mb-8">
                                {step.bullets.map((bullet, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-gray-300 text-sm md:text-base">
                                        <div className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center bg-white/5 border border-white/10 shrink-0`}>
                                            <Check size={10} className="text-white" />
                                        </div>
                                        {bullet}
                                    </li>
                                ))}
                            </ul>

                            {step.cta && (
                                <button onClick={() => document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' })} className="w-fit bg-brand hover:bg-brand-dark text-white px-8 py-4 rounded-full font-bold transition-all shadow-[0_0_20px_-5px_rgba(124,58,237,0.5)] hover:shadow-[0_0_30px_-5px_rgba(124,58,237,0.7)] flex items-center gap-2 group-hover:scale-105 active:scale-95">
                                    Empezar Proyecto <span className="text-xl">→</span>
                                </button>
                            )}
                        </div>

                        <div className="relative h-full w-full rounded-2xl overflow-hidden bg-black/40 border border-white/5 hidden lg:flex items-center justify-center group">
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                            
                            <div className="relative z-10 w-56 h-56 rounded-full border border-white/10 flex items-center justify-center bg-black/60 backdrop-blur-md shadow-2xl transition-transform duration-700 ease-out group-hover:scale-105">
                                <div className={`absolute inset-0 rounded-full bg-gradient-to-tr ${step.gradient} opacity-30 animate-[pulse_4s_ease-in-out_infinite]`}></div>
                                <div className="scale-[2.5] relative z-20 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                                    {step.icon}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {showDebug && (
            <div className="absolute top-20 left-4 bg-red-600/90 text-white text-xs p-2 rounded z-[100] font-mono pointer-events-none">
                P: {debug.p} | Step: {debug.activeStep}
            </div>
        )}

      </div>
    </div>
  );
};

export default Process;
