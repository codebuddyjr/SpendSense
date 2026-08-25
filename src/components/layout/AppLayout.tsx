import React, { useState } from "react";
import { LayoutDashboard, Receipt, CheckSquare, Lightbulb, FileUp, Settings, Menu, X, Zap } from "lucide-react";
import { cn } from "../../lib/utils";

export type Tab = "dashboard" | "transactions" | "review" | "insights" | "import" | "settings";

interface AppLayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  reviewCount: number;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children, activeTab, setActiveTab, reviewCount }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: Tab; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>>; badge?: number }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "transactions", label: "Transactions", icon: Receipt },
    { id: "review", label: "Review Queue", icon: CheckSquare, badge: reviewCount },
    { id: "insights", label: "Insights", icon: Lightbulb },
    { id: "import", label: "Import Data", icon: FileUp },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const NavLinks = () => (
    <>
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => {
            setActiveTab(item.id);
            setMobileMenuOpen(false);
          }}
          className={cn(
            "w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl mb-1 transition-all duration-200 group",
            activeTab === item.id 
              ? "gradient-primary text-white shadow-lg shadow-emerald-500/20" 
              : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
          )}
        >
          <div className="flex items-center gap-3">
            <item.icon className={cn(
              "w-[18px] h-[18px] transition-transform duration-200",
              activeTab !== item.id && "group-hover:scale-110"
            )} />
            {item.label}
          </div>
          {item.badge !== undefined && item.badge > 0 && (
            <span className={cn(
              "text-xs font-bold px-2 py-0.5 rounded-full",
              activeTab === item.id
                ? "bg-white/20 text-white"
                : "bg-amber-500/20 text-amber-400"
            )}>
              {item.badge}
            </span>
          )}
        </button>
      ))}
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between glass-surface px-4 h-16 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg text-foreground tracking-tight">SpendSense</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors">
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute inset-y-0 right-0 w-72 bg-card/95 backdrop-blur-xl p-5 shadow-2xl animate-slide-in-right border-l border-border/30" onClick={e => e.stopPropagation()}>
            <div className="mt-16 flex flex-col">
              <NavLinks />
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[260px] border-r border-border/40 h-screen sticky top-0 p-5 bg-card/40 backdrop-blur-xl">
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 mb-10 mt-2">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-emerald-500/25 glow-emerald">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-xl text-foreground tracking-tight">SpendSense</span>
            <p className="text-[10px] text-muted-foreground font-medium tracking-widest uppercase">Finance Tracker</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5">
          <NavLinks />
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto pt-4 border-t border-border/30">
          <div className="px-3 py-2">
            <p className="text-[10px] text-muted-foreground/60 font-medium tracking-wider uppercase">
              100% Local • No Cloud
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full">
        <div className="container">
          {children}
        </div>
      </main>
    </div>
  );
};
