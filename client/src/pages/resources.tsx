import { useResources } from "@/hooks/use-resources";
import { useSubjects } from "@/hooks/use-subjects";
import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui/card";
import { FileText, Download } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function ResourcesPage() {
  const { data: resources, isLoading: resLoading } = useResources();
  const { data: subjects, isLoading: subLoading } = useSubjects();

  const isLoading = resLoading || subLoading;

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Study Materials</h1>
          <p className="text-muted-foreground mt-1">Access notes, syllabi, and resources</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources?.length === 0 ? (
              <div className="col-span-full py-12 text-center text-muted-foreground bg-card/50 border border-dashed rounded-3xl">
                No resources available yet.
              </div>
            ) : (
              resources?.map((resource) => {
                const subjectName = subjects?.find(s => s.id === resource.subjectId)?.name;
                return (
                  <a href={resource.fileUrl} target="_blank" rel="noreferrer" key={resource.id} className="block group">
                    <Card className="glass-card p-5 rounded-2xl flex items-center justify-between group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-blue-500/10 transition-all duration-300">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{resource.title}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <span className="bg-secondary px-2 py-0.5 rounded-md font-medium text-foreground truncate max-w-[120px]">
                              {subjectName || "General"}
                            </span>
                            <span>•</span>
                            <span>{format(new Date(resource.uploadDate || new Date()), 'MMM d')}</span>
                          </div>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 ml-4" />
                    </Card>
                  </a>
                );
              })
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
