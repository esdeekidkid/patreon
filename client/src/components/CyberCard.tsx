import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface CyberCardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  delay?: number;
}

export function CyberCard({ children, className, title, delay = 0 }: CyberCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={cn(
        "relative border border-primary/30 bg-black/80 backdrop-blur-sm p-6 overflow-hidden",
        "before:absolute before:top-0 before:left-0 before:w-2 before:h-2 before:border-t-2 before:border-l-2 before:border-primary",
        "after:absolute after:bottom-0 after:right-0 after:w-2 after:h-2 after:border-b-2 after:border-r-2 after:border-primary",
        className
      )}
    >
      {/* Corner decorations */}
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-primary" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-primary" />
      
      {title && (
        <div className="mb-4 flex items-center gap-2">
          <div className="h-4 w-1 bg-primary animate-pulse" />
          <h3 className="text-xl font-display font-bold uppercase tracking-widest text-primary text-shadow-neon">
            {title}
          </h3>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-primary/50 to-transparent" />
        </div>
      )}
      
      {children}
    </motion.div>
  );
}
