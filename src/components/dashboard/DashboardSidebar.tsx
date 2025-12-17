import { NavLink } from "@/components/NavLink";
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  Network, 
  Music,
  BarChart3,
  X,
  Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { 
    title: "Overview", 
    url: "/", 
    icon: LayoutDashboard,
    description: "Ringkasan statistik"
  },
  { 
    title: "Preferensi Pengguna", 
    url: "/preferences", 
    icon: Users,
    description: "Analisis genre & mood"
  },
  { 
    title: "Tren Waktu", 
    url: "/trends", 
    icon: Clock,
    description: "Konsumsi berdasarkan waktu"
  },
  { 
    title: "Association Rules", 
    url: "/rules", 
    icon: Network,
    description: "Analisis Apriori"
  },
  { 
    title: "Rekomendasi", 
    url: "/recommendations", 
    icon: Music,
    description: "Sistem rekomendasi lagu"
  },
];

export function DashboardSidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-card border border-border"
      >
        {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out",
          "bg-sidebar border-r border-sidebar-border flex flex-col",
          isOpen ? "w-64" : "w-20",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center glow-green">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            {isOpen && (
              <div className="animate-fade-in">
                <h1 className="font-bold text-foreground text-lg">Spotify</h1>
                <p className="text-xs text-muted-foreground">Analytics</p>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border items-center justify-center hover:bg-secondary transition-colors"
        >
          <svg
            className={cn("h-4 w-4 transition-transform", !isOpen && "rotate-180")}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.url}
              to={item.url}
              end={item.url === "/"}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                "group"
              )}
              activeClassName="bg-primary/10 text-primary border border-primary/20 glow-green"
              onClick={() => setIsMobileOpen(false)}
            >
              <item.icon className={cn(
                "h-5 w-5 flex-shrink-0 transition-colors",
                "group-hover:text-primary"
              )} />
              {isOpen && (
                <div className="animate-fade-in min-w-0">
                  <span className="font-medium block truncate">{item.title}</span>
                  <span className="text-xs text-muted-foreground block truncate">
                    {item.description}
                  </span>
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {isOpen && (
          <div className="p-4 border-t border-sidebar-border animate-fade-in">
            <div className="glass-card rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-2">
                Algoritma Apriori
              </p>
              <p className="text-sm font-medium text-foreground">
                Association Rules Mining
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
