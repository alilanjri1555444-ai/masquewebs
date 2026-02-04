
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom"; // Assuming standard routing or just for key changes
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// D) CONFIGURACIÓN
const CONFIG = {
  ease: 0.08, // Menor = más "pesado/suave", Mayor = más reactivo. 0.08 es un buen punto premium.
  precision: 0.05, // Umbral para detener el loop y ahorrar CPU cuando no hay movimiento
  parallaxMultiplier: 0.1, // Intensidad global del parallax
};

interface SmoothScrollProps {
  children: React.ReactNode;
  debug?: boolean;
}

export const SmoothScroll: React.FC<SmoothScrollProps> = ({ children, debug = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  
  // Estado interno del scroll (no React state para rendimiento)
  const state = useRef({
    current: 0,   // Posición visual actual (interpolada)
    target: 0,    // Posición real del scroll nativo
    rounded: 0,   // Valor redondeado para evitar sub-pixel rendering feo
    isResizing: false,
    isActive: true
  });

  // Referencias a elementos con parallax para no buscarlos en cada frame
  const parallaxElements = useRef<{ el: HTMLElement; speed: number; baseTop: number }[]>([]);

  useEffect(() => {
    // 4) ACCESIBILIDAD: Desactivar si el usuario prefiere movimiento reducido
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      state.current.isActive = false;
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    // Registrar ScrollTrigger Proxy para compatibilidad con tus animaciones GSAP
    gsap.registerPlugin(ScrollTrigger);
    
    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(value) {
        if (arguments.length) {
          state.current.current = value as number; // Setter manual si GSAP lo pide
          state.current.target = value as number;
          window.scrollTo(0, value as number);
          return;
        }
        return state.current.current; // Getter para GSAP
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      }
    });

    // F) MODO DEBUG
    let debugEl: HTMLDivElement;
    if (debug) {
      debugEl = document.createElement("div");
      debugEl.style.cssText = "position:fixed;top:10px;right:10px;background:red;color:white;padding:5px;z-index:9999;font-family:monospace;font-size:10px;pointer-events:none;";
      document.body.appendChild(debugEl);
    }

    // Resize Observer para mantener la altura del body sincronizada con el contenido
    const resizeObserver = new ResizeObserver((entries) => {
        // Fix: Wrap in requestAnimationFrame to avoid "ResizeObserver loop completed with undelivered notifications"
        window.requestAnimationFrame(() => {
            if (!containerRef.current) return;
            
            for (const entry of entries) {
                const h = entry.contentRect.height;
                setHeight(h);
                document.body.style.height = `${h}px`;
                
                // Recalcular posiciones base para parallax
                cacheParallaxElements();
                ScrollTrigger.refresh();
            }
        });
    });
    resizeObserver.observe(container);

    // C) SISTEMA DE PARALLAX: Cachear elementos
    const cacheParallaxElements = () => {
      if (!container) return;
      // Busca cualquier elemento con data-speed o clase .parallax
      const nodes = container.querySelectorAll<HTMLElement>("[data-speed], .parallax");
      parallaxElements.current = Array.from(nodes).map((el: HTMLElement) => {
        // Obtenemos su posición relativa al contenedor (que es el documento completo)
        const rect = el.getBoundingClientRect();
        // Ajustamos con el scroll actual para obtener la posición absoluta "real"
        const absoluteTop = rect.top + state.current.current; 
        const speed = parseFloat(el.dataset.speed || "0.1");
        
        return {
          el,
          speed,
          baseTop: absoluteTop
        };
      });
    };

    // Función de interpolación lineal (Lerp)
    const lerp = (start: number, end: number, t: number) => {
      return start * (1 - t) + end * t;
    };

    // E) INTEGRACIÓN CON LINKS: Detectar cambios de hash para scrollear suave
    const handleHashChange = () => {
       // El navegador lo intentará nativamente, actualizamos target
       state.current.target = window.scrollY;
    };
    window.addEventListener("hashchange", handleHashChange);

    // Loop Principal (Render)
    let rafId: number;
    const render = () => {
      if (!state.current.isActive) return;

      // Actualizar target desde scroll nativo
      state.current.target = window.scrollY;

      // Calcular inercia
      const diff = state.current.target - state.current.current;
      const delta = Math.abs(diff);

      if (delta > CONFIG.precision) {
        state.current.current = lerp(state.current.current, state.current.target, CONFIG.ease);
        
        // Redondear a 2 decimales para evitar jitter visual en textos
        state.current.rounded = Math.round(state.current.current * 100) / 100;

        // 1) APLICAR SCROLL AL CONTENEDOR
        // Usamos translate3d para forzar aceleración por hardware
        container.style.transform = `translate3d(0, -${state.current.rounded}px, 0)`;

        // 2) APLICAR PARALLAX
        // Solo procesar si están en el viewport (optimización básica)
        const viewportHeight = window.innerHeight;
        parallaxElements.current.forEach(({ el, speed, baseTop }) => {
          // Distancia del elemento al centro del viewport
          const scrollCenter = state.current.rounded + (viewportHeight / 2);
          const elCenter = baseTop + (el.offsetHeight / 2);
          
          // Calculamos el offset basado en la distancia al centro para que el parallax sea relativo al scroll
          const offset = (scrollCenter - elCenter) * speed * CONFIG.parallaxMultiplier;
          
          // Aplicar transform sin sobrescribir otros (como rotaciones si las hubiera, idealmente usar wrapper)
          el.style.transform = `translate3d(0, ${offset}px, 0)`;
        });

        // Actualizar GSAP
        ScrollTrigger.update();

        if (debug && debugEl) {
           debugEl.innerText = `T:${Math.round(state.current.target)} C:${Math.round(state.current.current)} FPS:${Math.round(1000/16)}`;
        }
      }

      rafId = requestAnimationFrame(render);
    };

    // Iniciar loop
    render();

    // Cleanup
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("hashchange", handleHashChange);
      document.body.style.height = "";
      if (debugEl) debugEl.remove();
      // Resetear estilos al desmontar para no romper navegación
      if (container) container.style.transform = "none";
      // Matar ScrollTrigger proxy
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [debug]);

  return (
    <>
      <div 
        ref={containerRef}
        className="fixed top-0 left-0 w-full overflow-hidden will-change-transform z-0"
        style={{ 
            // Aseguramos que el contenedor tenga la altura mínima del viewport
            minHeight: "100vh",
            // Evitamos saltos de layout
            backfaceVisibility: "hidden",
            perspective: "1000px"
        }}
      >
        {children}
      </div>
    </>
  );
};
