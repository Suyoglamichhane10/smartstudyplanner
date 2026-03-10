import { Button } from "@/components/ui/button";
import { BookOpen, Sparkles, Target, TrendingUp } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Left Panel - Branding & Value Prop */}
      <div className="w-full md:w-[55%] relative flex flex-col justify-between p-8 md:p-16 lg:p-24 overflow-hidden border-r border-border/50">
        {/* Dynamic Abstract Background */}
        <div className="absolute inset-0 z-0 opacity-40 dark:opacity-20 pointer-events-none">
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-primary/20 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 w-[800px] h-[800px] rounded-full bg-blue-400/20 blur-[120px]" />
        </div>

        <div className="relative z-10 flex items-center gap-3 font-display font-bold text-2xl text-foreground">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/25">
            <BookOpen className="w-6 h-6" />
          </div>
          Lumina
        </div>

        <div className="relative z-10 mt-20 mb-20 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold leading-[1.1] tracking-tight mb-8">
            Master your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">
              study routine.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-lg font-light leading-relaxed">
            A minimalist, intelligent planner that helps you focus on what matters. Organize subjects, track deep work, and achieve academic excellence.
          </p>
          
          <div className="grid sm:grid-cols-2 gap-6 mt-12">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">Deep Focus</h4>
                <p className="text-sm text-muted-foreground">Built-in timer for distraction-free sessions.</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">Track Progress</h4>
                <p className="text-sm text-muted-foreground">Visual analytics of your study habits.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm font-medium text-muted-foreground">
          © {new Date().getFullYear()} Lumina. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Auth Action */}
      <div className="w-full md:w-[45%] bg-card flex items-center justify-center p-8 lg:p-16 relative">
        <div className="w-full max-w-md space-y-10 text-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-both">
          
          <div className="mx-auto w-20 h-20 bg-primary/5 rounded-3xl flex items-center justify-center mb-8 border border-primary/10">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-display font-bold text-foreground">Welcome Back</h2>
            <p className="text-muted-foreground">
              Continue your learning journey today.
            </p>
          </div>

          <div className="pt-6">
            <Button 
              size="lg" 
              className="w-full h-14 rounded-2xl text-lg font-semibold bg-foreground text-background hover:bg-foreground/90 hover:scale-[1.02] transition-all duration-300 shadow-xl shadow-black/10 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
              onClick={() => window.location.href = "/api/login"}
            >
              Continue with Replit
            </Button>
            <p className="text-xs text-muted-foreground mt-6 text-center">
              By logging in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
