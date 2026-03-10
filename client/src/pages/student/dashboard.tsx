import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStudyPlans, useUpdateStudyPlan } from "@/hooks/use-study-plans";
import { useStudySessions } from "@/hooks/use-study-sessions";
import { useSubjects } from "@/hooks/use-subjects";
import { format, isToday, startOfWeek, addDays } from "date-fns";
import { Play, CheckCircle2, Clock, Calendar, BarChart3, ChevronRight } from "lucide-react";
import { FocusTimer } from "./focus-timer";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export default function StudentDashboard() {
  const { data: plans, isLoading: plansLoading } = useStudyPlans();
  const { data: sessions, isLoading: sessionsLoading } = useStudySessions();
  const { data: subjects, isLoading: subjectsLoading } = useSubjects();
  const updatePlan = useUpdateStudyPlan();

  const [activeTimerPlan, setActiveTimerPlan] = useState<any>(null);

  if (plansLoading || sessionsLoading || subjectsLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  const todayPlans = plans?.filter(p => isToday(new Date(p.date))) || [];
  const completedToday = todayPlans.filter(p => p.status === "completed").length;
  
  // Prepare chart data (last 7 days focus minutes)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), i);
    const daySessions = sessions?.filter(s => isToday(new Date(s.startTime)) === isToday(d)) || [];
    const totalMinutes = daySessions.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
    return {
      name: format(d, 'EEE'),
      minutes: totalMinutes
    };
  });

  const handleMarkComplete = (id: number) => {
    updatePlan.mutate({ id, status: "completed" });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-1">Here's your study progress for today.</p>
        </div>
        <div className="flex items-center gap-2 bg-card border border-border/50 px-4 py-2 rounded-full shadow-sm text-sm font-medium">
          <Calendar className="w-4 h-4 text-primary" />
          {format(new Date(), "EEEE, MMMM do")}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-muted-foreground">Today's Tasks</h3>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-display font-bold">{completedToday}</span>
            <span className="text-muted-foreground font-medium">/ {todayPlans.length} done</span>
          </div>
        </Card>

        <Card className="glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-muted-foreground">Focus Time</h3>
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-display font-bold">
              {chartData.find(d => d.name === format(new Date(), 'EEE'))?.minutes || 0}
            </span>
            <span className="text-muted-foreground font-medium">mins today</span>
          </div>
        </Card>

        <Card className="glass-card p-6 rounded-3xl sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-muted-foreground">Avg Focus Score</h3>
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600">
              <BarChart3 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-display font-bold">
              {(sessions?.reduce((acc, s) => acc + (s.focusRating || 0), 0) || 0) / (sessions?.length || 1) | 0 || '-'}
            </span>
            <span className="text-muted-foreground font-medium">/ 5</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Plan */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-display font-bold flex items-center gap-2">
            Study Schedule
            <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">{todayPlans.length} tasks</span>
          </h2>
          
          {todayPlans.length === 0 ? (
            <Card className="glass-card p-12 rounded-3xl text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold">You're all caught up!</h3>
              <p className="text-muted-foreground mt-2">No more tasks scheduled for today.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {todayPlans.map((plan) => {
                const subject = subjects?.find(s => s.id === plan.subjectId);
                const isCompleted = plan.status === "completed";
                return (
                  <Card 
                    key={plan.id} 
                    className={`
                      p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-300
                      ${isCompleted ? 'bg-secondary/50 border-transparent opacity-60' : 'glass-card hover:shadow-lg hover:-translate-y-0.5'}
                    `}
                  >
                    <div className="flex items-start gap-4">
                      <button 
                        onClick={() => handleMarkComplete(plan.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 transition-colors
                          ${isCompleted ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground/30 hover:border-primary text-transparent hover:text-primary/20'}
                        `}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                            {subject?.name || "Subject"}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-border"></span>
                          <span className="text-xs text-muted-foreground font-medium flex items-center">
                            <Clock className="w-3 h-3 mr-1" /> {plan.durationMinutes}m
                          </span>
                        </div>
                        <h4 className={`font-semibold text-lg ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                          {plan.topic}
                        </h4>
                      </div>
                    </div>
                    
                    {!isCompleted && (
                      <Button 
                        onClick={() => setActiveTimerPlan(plan)}
                        className="w-full sm:w-auto rounded-xl shadow-md hover:shadow-lg transition-all"
                      >
                        <Play className="w-4 h-4 mr-2" /> Start Focus
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Analytics Chart */}
        <div className="space-y-6">
          <h2 className="text-xl font-display font-bold">This Week</h2>
          <Card className="glass-card p-6 rounded-3xl h-[340px] flex flex-col">
            <h3 className="font-semibold text-muted-foreground mb-6">Study Minutes</h3>
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--secondary))' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  />
                  <Bar 
                    dataKey="minutes" 
                    fill="hsl(var(--primary))" 
                    radius={[6, 6, 6, 6]}
                    barSize={30}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      <FocusTimer 
        isOpen={!!activeTimerPlan}
        onClose={() => setActiveTimerPlan(null)}
        planId={activeTimerPlan?.id}
        topic={activeTimerPlan?.topic || ""}
        durationMinutes={activeTimerPlan?.durationMinutes || 25}
        onComplete={() => activeTimerPlan && handleMarkComplete(activeTimerPlan.id)}
      />
    </div>
  );
}
