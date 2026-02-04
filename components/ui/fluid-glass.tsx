
import React from "react";
import { cn } from "../../lib/utils";
import { GlassSurface } from "./glass-surface";

interface FluidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: "subtle" | "vibrant";
  primaryColor?: string; // Hex or tailwind color class
  secondaryColor?: string;
  active?: boolean;
}

/**
 * React Bits - Fluid Glass Adapter
 * 
 * Uses CSS keyframe animations on absolute blobs to create a "lava lamp" 
 * effect behind the glass. Perfect for Pricing "Recommended" cards or Call to Actions.
 */
export const FluidGlass = React.forwardRef<HTMLDivElement, FluidGlassProps>(
  ({ 
    children, 
    className, 
    intensity = "subtle",
    primaryColor = "#7C3AED", // Brand Purple
    secondaryColor = "#3B82F6", // Blue
    active = false,
    ...props 
  }, ref) => {
    
    return (
      <div className={cn("relative group", className)} ref={ref} {...props}>
        {/* FLUID BACKGROUND LAYER */}
        <div className="absolute inset-0 overflow-hidden rounded-[inherit] z-0 pointer-events-none">
          {/* Blob 1 */}
          <div 
            className={cn(
                "absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full mix-blend-screen filter blur-[60px] opacity-40 animate-blob",
                intensity === "vibrant" ? "opacity-60" : "opacity-30"
            )}
            style={{ backgroundColor: primaryColor }}
          />
          {/* Blob 2 */}
          <div 
            className={cn(
                "absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full mix-blend-screen filter blur-[60px] opacity-40 animate-blob animation-delay-2000",
                intensity === "vibrant" ? "opacity-60" : "opacity-30"
            )}
            style={{ backgroundColor: secondaryColor }}
          />
          {/* Blob 3 */}
          <div 
            className={cn(
                "absolute top-[30%] left-[30%] w-[50%] h-[50%] rounded-full mix-blend-screen filter blur-[50px] opacity-30 animate-blob animation-delay-4000",
                intensity === "vibrant" ? "opacity-50" : "opacity-20"
            )}
            style={{ backgroundColor: primaryColor }}
          />
        </div>

        {/* GLASS SURFACE LAYER */}
        <GlassSurface 
            transparency={active ? undefined : "high"} 
            blur="xl" 
            active={active}
            className="h-full w-full"
            style={{
                background: active 
                    ? `linear-gradient(145deg, rgba(10,10,10,0.95) 0%, rgba(20,20,25,0.90) 100%)` 
                    : undefined
            }}
        >
            {children}
        </GlassSurface>

        {/* Highlight Border Overlay */}
        <div className="absolute inset-0 rounded-[inherit] border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      </div>
    );
  }
);

FluidGlass.displayName = "FluidGlass";
