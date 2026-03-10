import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader } from "@/components/ui/sidebar";
import { Home, BookOpen, FileText, Settings, LogOut, CheckCircle2, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface LayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const { data: profile } = useProfile();
  const [location] = useLocation();

  const isStudent = profile?.role === "student";
  const isTeacher = profile?.role === "teacher";

  const navItems = [
    { title: "Dashboard", url: "/", icon: LayoutDashboard, show: true },
    { title: "Subjects", url: "/subjects", icon: BookOpen, show: true },
    { title: "Study Plans", url: "/plans", icon: CheckCircle2, show: isStudent },
    { title: "Resources", url: "/resources", icon: FileText, show: true },
    { title: "Settings", url: "/settings", icon: Settings, show: true },
  ].filter((item) => item.show);

  const style = {
    "--sidebar-width": "18rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <Sidebar className="border-r border-border/50 bg-sidebar-background">
          <SidebarHeader className="h-16 flex items-center px-6 border-b border-border/50">
            <div className="flex items-center gap-2 font-display font-bold text-xl text-foreground">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground">
                <BookOpen className="w-5 h-5" />
              </div>
              Lumina
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-4 pt-6">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="gap-2">
                  {navItems.map((item) => {
                    const isActive = location === item.url;
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          isActive={isActive}
                          className={`
                            h-11 px-4 rounded-xl transition-all duration-200
                            ${isActive 
                              ? "bg-primary text-primary-foreground font-medium shadow-md shadow-primary/20 hover:bg-primary/90 hover:text-primary-foreground" 
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                            }
                          `}
                        >
                          <Link href={item.url} className="flex items-center gap-3">
                            <item.icon className={`w-5 h-5 ${isActive ? "opacity-100" : "opacity-70"}`} />
                            <span className="text-[15px]">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <div className="mt-auto p-4 border-t border-border/50">
            <div className="flex items-center gap-3 px-2 py-3 rounded-xl bg-secondary/50 mb-3">
              <Avatar className="h-9 w-9 border-2 border-background shadow-sm">
                <AvatarImage src={user?.profileImageUrl || ""} />
                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                  {user?.firstName?.[0] || user?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-sm font-semibold truncate">
                  {user?.firstName} {user?.lastName}
                </span>
                <span className="text-xs text-muted-foreground capitalize">
                  {profile?.role || "User"}
                </span>
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl h-11 px-4" 
              onClick={() => logout()}
            >
              <LogOut className="w-5 h-5 mr-3 opacity-70" />
              <span className="text-[15px] font-medium">Log out</span>
            </Button>
          </div>
        </Sidebar>

        <div className="flex flex-col flex-1 w-full min-w-0">
          <header className="h-16 flex items-center justify-between px-6 glass z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden" />
              <h2 className="text-lg font-display font-semibold text-foreground hidden sm:block">
                {navItems.find(i => i.url === location)?.title || "Dashboard"}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              {/* Optional: Add search or notifications here */}
            </div>
          </header>
          
          <main className="flex-1 overflow-auto p-4 md:p-8 z-0">
            <div className="max-w-6xl mx-auto w-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
