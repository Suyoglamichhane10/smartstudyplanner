import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { User, Shield, Bell, Moon } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const { data: profile } = useProfile();

  return (
    <AppLayout>
      <div className="max-w-3xl space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account preferences</p>
        </div>

        <div className="space-y-6">
          <Card className="glass-card p-6 rounded-3xl">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-6">
              <User className="w-5 h-5 text-primary" /> Profile Information
            </h3>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                  <div className="mt-1 font-semibold text-lg">{user?.firstName} {user?.lastName}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <div className="mt-1 font-semibold">{user?.email}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Role</label>
                  <div className="mt-1 font-semibold capitalize bg-primary/10 text-primary w-max px-3 py-1 rounded-full text-sm">
                    {profile?.role}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6 rounded-3xl opacity-60">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-2">
              <Bell className="w-5 h-5 text-orange-500" /> Notifications
            </h3>
            <p className="text-sm text-muted-foreground mb-4">Notification preferences are currently managed via browser settings.</p>
          </Card>

          <Card className="glass-card p-6 rounded-3xl opacity-60">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-green-500" /> Security
            </h3>
            <p className="text-sm text-muted-foreground mb-4">Your account security is managed securely through Replit Auth.</p>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
