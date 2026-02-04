"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "../../lib/utils";

export const CustomCursor = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  // Coordenadas crudas del ratón
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Física del muelle optimizada para 60fps
  const springConfig = { damping: 20, stiffness: 150, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Verificar soporte de puntero fino
    const isPointerFine = window.matchMedia("(pointer: fine)").matches;
    if (!isPointerFine) return;

    const moveMouse = (e: MouseEvent) => {
      // Usar set() de MotionValue no provoca re-renders de React, es directo al DOM
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const checkHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // OPTIMIZACIÓN: Eliminada la llamada a window.getComputedStyle()
      // Es muy lenta y causa "Layout Thrashing". Nos basamos en etiquetas y selectores simples.
      const isInteractive = 
        target.matches("button, a, input, textarea, select, [role='button']") ||
        target.closest("button, a, [role='button']") !== null ||
        target.classList.contains("cursor-pointer");

      setIsHovered(!!isInteractive);
    };

    const handleMouseDown = () => setIsClicked(true);
    const handleMouseUp = () => setIsClicked(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener("mousemove", moveMouse, { passive: true });
    window.addEventListener("mouseover", checkHover, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", moveMouse);
      window.removeEventListener("mouseover", checkHover);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [mouseX, mouseY, isVisible]);

  if (!isVisible) return null;

  return (
    <>
      {/* PUNTERO PRINCIPAL (DOT) - will-change para optimización GPU */}
      <motion.div
        className="fixed top-0 left-0 z-[9999] pointer-events-none rounded-full bg-white mix-blend-difference will-change-transform"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
            width: isHovered ? 0 : 8,
            height: isHovered ? 0 : 8,
            opacity: isHovered ? 0 : 1
        }}
        transition={{ duration: 0.2 }}
      />

      {/* CÍRCULO SEGUIDOR (TRAIL) - will-change para optimización GPU */}
      <motion.div
        className={cn(
            "fixed top-0 left-0 z-[9998] pointer-events-none rounded-full flex items-center justify-center transition-colors duration-300 will-change-transform",
             !isHovered && "border border-brand bg-transparent",
             isHovered && "border-0 bg-brand/30 backdrop-blur-[2px]"
        )}
        style={{
          x: smoothX,
          y: smoothY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: isHovered ? 80 : 24,
          height: isHovered ? 80 : 24,
          scale: isClicked ? 0.9 : 1,
        }}
        transition={{
            type: "tween",
            ease: "backOut",
            duration: 0.3
        }}
      />
    </>
  );
};