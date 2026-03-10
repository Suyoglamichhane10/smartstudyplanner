import { useProfile } from "@/hooks/use-profile";
import { Onboarding } from "@/components/onboarding";
import { AppLayout } from "@/components/layout";
import StudentDashboard from "./student/dashboard";
import TeacherDashboard from "./teacher/dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardRouter() {
  const { data: profile, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="space-y-4 w-full max-w-sm px-4">
          <Skeleton className="h-12 rounded-xl w-3/4 mx-auto" />
          <Skeleton className="h-4 rounded-full w-1/2 mx-auto" />
        </div>
      </div>
    );
  }

  // If user is authenticated but hasn't completed profile onboarding
  if (!profile) {
    return <Onboarding />;
  }

  return (
    <AppLayout>
      {profile.role === "student" ? (
        <StudentDashboard />
      ) : profile.role === "teacher" ? (
        <TeacherDashboard />
      ) : (
        <div className="p-8 text-center text-muted-foreground font-display text-xl">
          Admin dashboard placeholder
        </div>
      )}
    </AppLayout>
  );
}
