import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  FileUp,
  Settings,
} from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/listings", label: "All Listings", icon: Building2 },
    { href: "/listings/new", label: "Add Listing", icon: PlusCircle },
    { href: "/import", label: "Import Excel", icon: FileUp },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <aside className="w-64 flex-shrink-0 border-r bg-sidebar text-sidebar-foreground hidden md:flex flex-col">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded bg-sidebar-primary flex items-center justify-center">
              <Building2 className="text-sidebar-primary-foreground h-5 w-5" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Oasis Estates</h1>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <item.icon className="h-5 w-5 opacity-80" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border">
          <button className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
            <Settings className="h-5 w-5 opacity-80" />
            Settings
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center px-8 border-b bg-card md:hidden">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded bg-primary flex items-center justify-center">
              <Building2 className="text-primary-foreground h-5 w-5" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Oasis Estates</h1>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto bg-gray-50/30 p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
