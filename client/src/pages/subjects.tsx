import { useSubjects } from "@/hooks/use-subjects";
import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function SubjectsPage() {
  const { data: subjects, isLoading } = useSubjects();

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">All Subjects</h1>
          <p className="text-muted-foreground mt-1">Browse course catalog</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-40 rounded-3xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects?.length === 0 ? (
              <div className="col-span-full py-12 text-center text-muted-foreground bg-card/50 border border-dashed rounded-3xl">
                No subjects available yet.
              </div>
            ) : (
              subjects?.map((subject) => (
                <Card key={subject.id} className="glass-card p-6 rounded-3xl hover-elevate border-t-4 border-t-primary">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{subject.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {subject.description || "No description provided."}
                  </p>
                  {subject.examDate && (
                    <div className="text-xs font-semibold px-3 py-1.5 bg-secondary rounded-lg inline-block text-foreground">
                      Exam: {format(new Date(subject.examDate), 'MMMM do, yyyy')}
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
