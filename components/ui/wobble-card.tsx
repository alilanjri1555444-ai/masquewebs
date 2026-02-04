"use client";
import React, { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "../../lib/utils";

export const WobbleCard = ({
  children,
  containerClassName,
  className,
}: {
  children?: React.ReactNode;
  containerClassName?: string;
  className?: string;
}) => {
  // OPTIMIZACIÓN: Usamos MotionValues en lugar de useState.
  // useState fuerza un re-render de React en cada frame. MotionValue actualiza directamente el estilo.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const { clientX, clientY } = event;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (clientX - (rect.left + rect.width / 2)) / 20;
    const y = (clientY - (rect.top + rect.height / 2)) / 20;
    
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    // Reset suave usando animación si quisiéramos, aquí reseteamos valor
    mouseX.set(0);
    mouseY.set(0);
  };

  // Transformaciones para el contenedor exterior
  const transformOuter = useTransform(
    [mouseX, mouseY],
    ([x, y]) => `translate3d(${isHovering ? x : 0}px, ${isHovering ? y : 0}px, 0) scale3d(1, 1, 1)`
  );

  // Transformaciones para el contenido interior (efecto paralaje inverso)
  const transformInner = useTransform(
    [mouseX, mouseY],
    ([x, y]) => `translate3d(${isHovering ? -x : 0}px, ${isHovering ? -y : 0}px, 0) scale3d(${isHovering ? 1.03 : 1}, ${isHovering ? 1.03 : 1}, 1)`
  );

  return (
    <motion.section
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transformOuter,
      }}
      className={cn(
        "mx-auto w-full bg-brand/10 relative rounded-2xl overflow-hidden border border-white/10 will-change-transform", // will-change añadido
        containerClassName
      )}
    >
      <div
        className="relative h-full [background-image:radial-gradient(88%_100%_at_top,rgba(255,255,255,0.1),rgba(255,255,255,0))] sm:mx-0 sm:rounded-2xl overflow-hidden"
        style={{
          boxShadow:
            "0 10px 32px rgba(34, 42, 53, 0.12), 0 1px 1px rgba(0, 0, 0, 0.05), 0 0 0 1px rgba(34, 42, 53, 0.05), 0 4px 6px rgba(34, 42, 53, 0.08), 0 24px 108px rgba(47, 48, 55, 0.10)",
        }}
      >
        <motion.div
          style={{
            transform: transformInner,
          }}
          className={cn("h-full px-4 py-20 sm:px-10 will-change-transform", className)}
        >
          <Noise />
          {children}
        </motion.div>
      </div>
    </motion.section>
  );
};

const Noise = () => {
  return (
    <div
      className="absolute inset-0 w-full h-full scale-[1.2] transform opacity-5 [mask-image:radial-gradient(#fff,transparent,75%)] pointer-events-none"
      style={{
        backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22 opacity=%221%22/%3E%3C/svg%3E')",
        backgroundSize: "30%",
      }}
    ></div>
  );
};