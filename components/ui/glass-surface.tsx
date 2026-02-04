
import React from "react";
import { cn } from "../../lib/utils";

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  transparency?: "low" | "medium" | "high"; // Controls how see-through it is
  blur?: "sm" | "md" | "lg" | "xl"; // Controls backdrop-filter strength
  border?: boolean; // Toggle border
  noise?: boolean; // Toggle subtle noise texture for premium feel
  active?: boolean; // FORCE OPAQUE MODE (Critical for stacking)
}

/**
 * React Bits - Glass Surface Adapter
 * 
 * A foundational component for consistent glassmorphism.
 * Handles the logic of "Translucent vs Opaque" automatically via the `active` prop.
 */
export const GlassSurface = React.forwardRef<HTMLDivElement, GlassSurfaceProps>(
  ({ 
    children, 
    className, 
    transparency = "medium", 
    blur = "md", 
    border = true,
    noise = true,
    active = false,
    style,
    ...props 
  }, ref) => {

    // 1. Noise Pattern (Data URI for performance, no external assets needed)
    const noiseOverlay = noise ? (
      <div 
        className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none z-0 mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundSize: '128px 128px'
        }}
      />
    ) : null;

    // 2. Dynamic Styles based on Active State
    // If ACTIVE: We ignore transparency props and force high opacity to prevent bleed-through.
    const backgroundStyles = active 
      ? "bg-[#0a0a0a]/[0.96] border-white/10" // Active: Almost solid black, clear border
      : {
          low: "bg-[#0a0a0a]/80 border-white/10",
          medium: "bg-[#0a0a0a]/50 border-white/[0.08]",
          high: "bg-[#0a0a0a]/20 border-white/[0.05]",
        }[transparency];

    // 3. Blur Map
    const blurStyles = {
      sm: "backdrop-blur-sm",
      md: "backdrop-blur-md",
      lg: "backdrop-blur-lg",
      xl: "backdrop-blur-xl",
    }[blur];

    return (
      <div
        ref={ref}
        className={cn(
          "relative overflow-hidden transition-all duration-500 ease-in-out",
          // Base Glass Styles
          blurStyles,
          backgroundStyles,
          // Border Handling
          border ? "border" : "border-0",
          // Fallback for browsers without backdrop-filter
          "supports-[backdrop-filter]:bg-opacity-wait", 
          className
        )}
        style={{
          // Fallback logic could go here if needed, but Tailwind supports-[] handles most
          ...style
        }}
        {...props}
      >
        {noiseOverlay}
        <div className="relative z-10">
          {children}
        </div>
        
        {/* Optional: Subtle Inner Glow for Active State */}
        {active && (
            <div className="absolute inset-0 pointer-events-none rounded-[inherit] border border-white/5" style={{ boxShadow: 'inset 0 0 20px rgba(255,255,255,0.03)' }} />
        )}
      </div>
    );
  }
);

GlassSurface.displayName = "GlassSurface";
