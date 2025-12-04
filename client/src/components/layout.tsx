import { Link, useLocation } from "wouter";
import { Home, Edit3, User, Bell, Search, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import avatarImage from "@assets/generated_images/professional_writer_portrait.png";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const NavItem = ({ href, icon: Icon, label, active }: { href: string; icon: any; label: string; active?: boolean }) => (
    <Link href={href}>
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors cursor-pointer ${
        active 
          ? "bg-primary text-primary-foreground font-medium" 
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      }`}>
        <Icon className="w-5 h-5" />
        <span className="text-sm">{label}</span>
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border h-screen sticky top-0 p-6">
        <div className="mb-8 px-4">
          <h1 className="font-serif text-2xl font-bold tracking-tight">Lumina.</h1>
        </div>
        
        <nav className="space-y-1 flex-1">
          <NavItem href="/" icon={Home} label="Home" active={location === "/"} />
          <NavItem href="/search" icon={Search} label="Explore" active={location === "/search"} />
          <NavItem href="/notifications" icon={Bell} label="Notifications" active={location === "/notifications"} />
          <NavItem href="/editor" icon={Edit3} label="Write" active={location === "/editor"} />
          <NavItem href="/profile" icon={User} label="Profile" active={location === "/profile"} />
        </nav>

        <div className="mt-auto pt-6 border-t border-border px-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9">
              <AvatarImage src={avatarImage} />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium">Jane Doe</span>
              <span className="text-xs text-muted-foreground">@janedoe</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border px-4 h-14 flex items-center justify-between">
        <h1 className="font-serif text-xl font-bold">Lumina.</h1>
        <div className="flex items-center gap-2">
            <Link href="/editor">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Edit3 className="w-5 h-5" />
              </Button>
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="w-7 h-7">
                    <AvatarImage src={avatarImage} />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                </Button>
              </SheetTrigger>
              <SheetContent>
                 <div className="flex flex-col h-full pt-10">
                    <nav className="space-y-4">
                      <Link href="/"><span className="text-lg font-medium block py-2">Home</span></Link>
                      <Link href="/profile"><span className="text-lg font-medium block py-2">Profile</span></Link>
                      <Link href="/settings"><span className="text-lg font-medium block py-2">Settings</span></Link>
                    </nav>
                 </div>
              </SheetContent>
            </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto pb-20 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border h-16 flex items-center justify-around px-4 z-50 pb-safe">
        <Link href="/">
          <div className={`p-2 rounded-full ${location === "/" ? "text-primary" : "text-muted-foreground"}`}>
            <Home className="w-6 h-6" />
          </div>
        </Link>
        <Link href="/search">
          <div className={`p-2 rounded-full ${location === "/search" ? "text-primary" : "text-muted-foreground"}`}>
            <Search className="w-6 h-6" />
          </div>
        </Link>
        <Link href="/notifications">
          <div className={`p-2 rounded-full ${location === "/notifications" ? "text-primary" : "text-muted-foreground"}`}>
            <Bell className="w-6 h-6" />
          </div>
        </Link>
        <Link href="/profile">
          <div className={`p-2 rounded-full ${location === "/profile" ? "text-primary" : "text-muted-foreground"}`}>
            <User className="w-6 h-6" />
          </div>
        </Link>
      </nav>
    </div>
  );
}
