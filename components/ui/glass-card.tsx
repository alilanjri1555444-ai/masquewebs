
import React from "react";
import { cn } from "../../lib/utils";
import { GlassSurface } from "./glass-surface";
import { FluidGlass } from "./fluid-glass";
import { motion } from "framer-motion";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "active" | "subtle" | "fluid";
  interactive?: boolean; // Enable hover effects/transform
  fluidConfig?: {
    primary?: string;
    secondary?: string;
  };
}

/**
 * GLOBAL VISUAL COMPONENT: GlassCard
 * 
 * Use this for ALL cards in the application (Bento, Services, Process, Pricing).
 * 
 * API:
 * - variant="default": Standard translucent glass (Bento grids, inactive steps)
 * - variant="active": High opacity, solid backing (Active Process step, Hovered items)
 * - variant="fluid": Premium animated background (Pricing Highlight, CTA)
 */
export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ 
    children, 
    className, 
    variant = "default", 
    interactive = false,
    fluidConfig,
    ...props 
  }, ref) => {

    const isFluid = variant === "fluid";
    const isActive = variant === "active";
    const isSubtle = variant === "subtle";

    // Base wrapper for layout and hover animations
    const Wrapper = interactive ? motion.div : "div";
    const interactionProps = interactive ? {
        whileHover: { y: -5, scale: 1.01 },
        transition: { duration: 0.3, ease: "easeOut" }
    } : {};

    if (isFluid) {
        return (
            <Wrapper 
                // @ts-ignore
                ref={ref} 
                className={cn("rounded-2xl h-full", className)}
                {...interactionProps}
                {...props}
            >
                <FluidGlass 
                    className="h-full w-full rounded-2xl" 
                    primaryColor={fluidConfig?.primary} 
                    secondaryColor={fluidConfig?.secondary}
                    active={false} // Fluid usually wants transparency to show blobs, unless specifically handled
                >
                    {children}
                </FluidGlass>
            </Wrapper>
        );
    }

    return (
      <Wrapper
        // @ts-ignore
        ref={ref}
        className={cn("rounded-2xl h-full", className)}
        {...interactionProps}
        {...props}
      >
        <GlassSurface
          className="h-full w-full rounded-2xl"
          active={isActive} // CRITICAL: This kills transparency for the "Active" state
          transparency={isSubtle ? "high" : "medium"}
          blur={isSubtle ? "md" : "xl"}
        >
          {children}
        </GlassSurface>
      </Wrapper>
    );
  }
);

GlassCard.displayName = "GlassCard";
