"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../../lib/utils";

export const LayoutTextFlip = ({
  words = ["Landing Pages", "Component Blocks", "Page Sections", "3D Shaders"],
  duration = 3000,
  className,
}: {
  words: string[];
  duration?: number;
  className?: string;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!words || words.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, duration);

    return () => clearInterval(interval);
  }, [duration, words.length]);

  if (!words || words.length === 0) return null;

  return (
    <motion.div
      layout
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-xl border px-4 py-2 font-display font-bold tracking-tight shadow-lg transition-all duration-300 align-middle",
        "bg-brand/10 border-brand/30 text-white shadow-[0_0_30px_-10px_rgba(124,58,237,0.5)] backdrop-blur-md",
        className
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[currentIndex]}
          initial={{ y: "120%", opacity: 0, filter: "blur(8px)" }}
          animate={{
            y: "0%",
            opacity: 1,
            filter: "blur(0px)",
          }}
          exit={{ y: "-120%", opacity: 0, filter: "blur(8px)" }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            mass: 0.8
          }}
          className="inline-block whitespace-nowrap"
        >
          {words[currentIndex]}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
};