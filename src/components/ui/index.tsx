import React from "react";
import { cn } from "../../lib/utils";

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn(
    "rounded-xl glass-card hover-lift shine-top transition-all duration-300",
    className
  )} {...props} />
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h3 className={cn("text-lg font-semibold leading-none tracking-tight text-foreground", className)} {...props} />
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn("p-6 pt-0", className)} {...props} />
);

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "secondary" | "outline" | "ghost" | "destructive", size?: "default" | "sm" | "lg" | "icon" }> = ({ 
  className, variant = "default", size = "default", ...props 
}) => {
  const variants = {
    default: "gradient-primary text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:brightness-110 active:scale-[0.98]",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:scale-[0.98]",
    outline: "border border-border/60 bg-transparent text-foreground hover:bg-muted/50 hover:border-primary/30 active:scale-[0.98]",
    ghost: "bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground active:scale-[0.98]",
    destructive: "bg-red-600/90 text-white hover:bg-red-600 shadow-lg shadow-red-500/15 active:scale-[0.98]"
  };

  const sizes = {
    default: "h-10 px-5 py-2 rounded-xl",
    sm: "h-9 rounded-lg px-3 text-sm",
    lg: "h-12 rounded-xl px-8 text-base",
    icon: "h-10 w-10 rounded-xl"
  };
  
  return (
    <button 
      className={cn(
        "inline-flex items-center justify-center font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        variants[variant], 
        sizes[size], 
        className
      )}
      {...props} 
    />
  );
};

export const Badge: React.FC<React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = ({ 
  className, variant = "default", ...props 
}) => {
  const variants = {
    default: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    secondary: "bg-slate-500/15 text-slate-400 border-slate-500/20",
    destructive: "bg-red-500/15 text-red-400 border-red-500/20",
    outline: "text-muted-foreground border-border/60 bg-transparent",
    success: "bg-green-500/15 text-green-400 border-green-500/20",
    warning: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  };

  return (
    <div className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      variants[variant], 
      className
    )} {...props} />
  );
};
