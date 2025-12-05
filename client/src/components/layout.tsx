import { Link, useLocation } from "wouter";
import { Home, Edit3, User, Search, LogOut, Hash, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, isAuthenticated, logout, loading } = useAuth();

  useEffect(() => {
    if (!isAuthenticated && !loading && location !== "/auth") {
      setLocation("/auth");
    }
  }, [isAuthenticated, loading, location, setLocation]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="text-muted-foreground">Loading...</div></div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  const NavItem = ({ href, icon: Icon, label, active }: { href: string; icon: any; label: string; active?: boolean }) => (
    <Link href={href}>
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors cursor-pointer ${
        active 
          ? "bg-primary text-primary-foreground font-medium" 
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      }`} data-testid={`nav-${label.toLowerCase().replace(/\s/g, '-')}`}>
        <Icon className="w-5 h-5" />
        <span className="text-sm">{label}</span>
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="hidden md:flex flex-col w-64 border-r border-border h-screen sticky top-0 p-6">
        <div className="mb-8 px-4">
          <h1 className="text-2xl font-bold tracking-tight text-primary">Quora</h1>
        </div>
        
        <nav className="space-y-1 flex-1">
          <NavItem href="/" icon={Home} label="Home" active={location === "/"} />
          <NavItem href="/search" icon={Search} label="Search" active={location.startsWith("/search")} />
          <NavItem href="/spaces" icon={Users} label="Spaces" active={location.startsWith("/space")} />
          <NavItem href="/topics" icon={Hash} label="Topics" active={location.startsWith("/topic")} />
          <NavItem href="/ask" icon={Edit3} label="Ask" active={location === "/ask"} />
          <NavItem href="/profile" icon={User} label="Profile" active={location.startsWith("/profile")} />
        </nav>

        <div className="mt-auto pt-6 border-t border-border px-4 space-y-2">
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9">
              <AvatarImage src={user?.avatarUrl || undefined} />
              <AvatarFallback>{user?.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col flex-1">
              <span className="text-sm font-medium">{user?.displayName}</span>
              <span className="text-xs text-muted-foreground">@{user?.username}</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={logout} className="w-full justify-start text-muted-foreground" data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      <header className="md:hidden sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border px-4 h-14 flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary">Quora</h1>
        <div className="flex items-center gap-2">
          <Link href="/ask">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-ask-mobile">
              <Edit3 className="w-5 h-5" />
            </Button>
          </Link>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-menu">
                <Avatar className="w-7 h-7">
                  <AvatarImage src={user?.avatarUrl || undefined} />
                  <AvatarFallback>{user?.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <VisuallyHidden>
                <SheetTitle>Navigation Menu</SheetTitle>
              </VisuallyHidden>
              <div className="flex flex-col h-full pt-10">
                <nav className="space-y-4">
                  <Link href="/"><span className="text-lg font-medium block py-2">Home</span></Link>
                  <Link href="/spaces"><span className="text-lg font-medium block py-2">Spaces</span></Link>
                  <Link href="/topics"><span className="text-lg font-medium block py-2">Topics</span></Link>
                  <Link href="/profile"><span className="text-lg font-medium block py-2">Profile</span></Link>
                  <Button variant="ghost" onClick={logout} className="text-lg font-medium block py-2 w-full justify-start px-0">
                    Logout
                  </Button>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1 w-full pb-20 md:pb-10">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border h-16 flex items-center justify-around px-4 z-50 pb-safe">
        <Link href="/">
          <div className={`p-2 rounded-full ${location === "/" ? "text-primary" : "text-muted-foreground"}`}>
            <Home className="w-6 h-6" />
          </div>
        </Link>
        <Link href="/search">
          <div className={`p-2 rounded-full ${location.startsWith("/search") ? "text-primary" : "text-muted-foreground"}`}>
            <Search className="w-6 h-6" />
          </div>
        </Link>
        <Link href="/spaces">
          <div className={`p-2 rounded-full ${location.startsWith("/space") ? "text-primary" : "text-muted-foreground"}`}>
            <Users className="w-6 h-6" />
          </div>
        </Link>
        <Link href="/profile">
          <div className={`p-2 rounded-full ${location.startsWith("/profile") ? "text-primary" : "text-muted-foreground"}`}>
            <User className="w-6 h-6" />
          </div>
        </Link>
      </nav>
    </div>
  );
}
