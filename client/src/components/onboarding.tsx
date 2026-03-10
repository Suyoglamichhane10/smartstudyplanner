import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useUpdateProfile } from "@/hooks/use-profile";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, GraduationCap } from "lucide-react";
import { Loader2 } from "lucide-react";

export function Onboarding() {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const [selectedRole, setSelectedRole] = useState<"student" | "teacher" | null>(null);

  const handleComplete = () => {
    if (!selectedRole) return;
    updateProfile.mutate({
      role: selectedRole,
      studyPreferences: {}
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Decorative background blurs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-[120px] -z-10" />

      <div className="w-full max-w-2xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="space-y-3">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground">
            Welcome to Lumina, {user?.firstName || "there"}
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Before we get started, tell us how you'll be using the platform.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <Card 
            className={`
              p-8 cursor-pointer transition-all duration-300 rounded-3xl border-2
              hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1
              ${selectedRole === "student" 
                ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-lg shadow-primary/10" 
                : "border-border/50 bg-card/60 backdrop-blur-sm"}
            `}
            onClick={() => setSelectedRole("student")}
          >
            <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-6">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">I am a Student</h3>
            <p className="text-muted-foreground text-sm">
              I want to plan my studies, track my progress, and access materials.
            </p>
          </Card>

          <Card 
            className={`
              p-8 cursor-pointer transition-all duration-300 rounded-3xl border-2
              hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1
              ${selectedRole === "teacher" 
                ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-lg shadow-primary/10" 
                : "border-border/50 bg-card/60 backdrop-blur-sm"}
            `}
            onClick={() => setSelectedRole("teacher")}
          >
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">I am a Teacher</h3>
            <p className="text-muted-foreground text-sm">
              I want to manage subjects, upload resources, and guide students.
            </p>
          </Card>
        </div>

        <div className="pt-8">
          <Button 
            size="lg" 
            className="w-full max-w-md h-14 rounded-2xl text-lg font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
            disabled={!selectedRole || updateProfile.isPending}
            onClick={handleComplete}
          >
            {updateProfile.isPending ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Configuring...</>
            ) : (
              "Get Started"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
