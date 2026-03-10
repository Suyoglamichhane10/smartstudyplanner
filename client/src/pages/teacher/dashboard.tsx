import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSubjects, useCreateSubject } from "@/hooks/use-subjects";
import { useResources, useCreateResource } from "@/hooks/use-resources";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { BookOpen, FileText, Plus, Users, Layout, Upload } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

const createSubjectSchema = z.object({
  name: z.string().min(2, "Name required"),
  description: z.string().optional(),
  teacherId: z.string(),
});

const createResourceSchema = z.object({
  title: z.string().min(2, "Title required"),
  fileUrl: z.string().url("Must be a valid URL"),
  subjectId: z.coerce.number(),
  teacherId: z.string(),
});

export default function TeacherDashboard() {
  const { data: subjects, isLoading: subjectsLoading } = useSubjects();
  const { data: resources, isLoading: resourcesLoading } = useResources();
  const createSubject = useCreateSubject();
  const createResource = useCreateResource();
  
  const [isSubjectOpen, setIsSubjectOpen] = useState(false);
  const [isResourceOpen, setIsResourceOpen] = useState(false);

  const subjectForm = useForm({
    resolver: zodResolver(createSubjectSchema),
    defaultValues: { name: "", description: "", teacherId: "me" } // teacherId handled backend usually, but schema requires it
  });

  const resourceForm = useForm({
    resolver: zodResolver(createResourceSchema),
    defaultValues: { title: "", fileUrl: "", subjectId: undefined, teacherId: "me" }
  });

  const onSubjectSubmit = (data: any) => {
    createSubject.mutate(data, {
      onSuccess: () => {
        setIsSubjectOpen(false);
        subjectForm.reset();
      }
    });
  };

  const onResourceSubmit = (data: any) => {
    createResource.mutate(data, {
      onSuccess: () => {
        setIsResourceOpen(false);
        resourceForm.reset();
      }
    });
  };

  if (subjectsLoading || resourcesLoading) {
    return <div className="space-y-8"><Skeleton className="h-40 rounded-3xl" /><Skeleton className="h-96 rounded-3xl" /></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Teacher Portal</h1>
          <p className="text-muted-foreground mt-1">Manage your classes and course materials.</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-card p-6 rounded-3xl flex items-center justify-between bg-primary text-primary-foreground border-none">
          <div>
            <p className="text-primary-foreground/80 font-medium mb-1">Active Classes</p>
            <h2 className="text-4xl font-display font-bold">{subjects?.length || 0}</h2>
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <Layout className="w-8 h-8" />
          </div>
        </Card>

        <Card className="glass-card p-6 rounded-3xl flex items-center justify-between">
          <div>
            <p className="text-muted-foreground font-medium mb-1">Materials Shared</p>
            <h2 className="text-4xl font-display font-bold">{resources?.length || 0}</h2>
          </div>
          <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600">
            <FileText className="w-8 h-8" />
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Subjects Column */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" /> Classes
            </h2>
            <Dialog open={isSubjectOpen} onOpenChange={setIsSubjectOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="rounded-xl shadow-md"><Plus className="w-4 h-4 mr-1"/> New Class</Button>
              </DialogTrigger>
              <DialogContent className="rounded-3xl p-6 sm:max-w-md">
                <DialogHeader className="mb-4">
                  <DialogTitle className="text-2xl font-display">Create Class</DialogTitle>
                </DialogHeader>
                <Form {...subjectForm}>
                  <form onSubmit={subjectForm.handleSubmit(onSubjectSubmit)} className="space-y-4">
                    <FormField control={subjectForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Advanced Calculus" className="rounded-xl h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={subjectForm.control} name="description" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Brief overview of the course" className="rounded-xl h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <Button type="submit" className="w-full h-12 rounded-xl text-lg font-semibold mt-4 shadow-lg shadow-primary/20" disabled={createSubject.isPending}>
                      {createSubject.isPending ? "Creating..." : "Create Class"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {subjects?.length === 0 ? (
              <Card className="glass-card p-8 rounded-3xl text-center border-dashed border-2">
                <p className="text-muted-foreground">No classes created yet.</p>
              </Card>
            ) : (
              subjects?.map((sub) => (
                <Card key={sub.id} className="glass-card p-5 rounded-2xl hover:shadow-lg transition-shadow">
                  <h3 className="font-bold text-lg">{sub.name}</h3>
                  {sub.description && <p className="text-sm text-muted-foreground mt-1">{sub.description}</p>}
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Resources Column */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-500" /> Resources
            </h2>
            <Dialog open={isResourceOpen} onOpenChange={setIsResourceOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="secondary" className="rounded-xl shadow-sm"><Upload className="w-4 h-4 mr-1"/> Upload</Button>
              </DialogTrigger>
              <DialogContent className="rounded-3xl p-6 sm:max-w-md">
                <DialogHeader className="mb-4">
                  <DialogTitle className="text-2xl font-display">Share Resource</DialogTitle>
                </DialogHeader>
                <Form {...resourceForm}>
                  <form onSubmit={resourceForm.handleSubmit(onResourceSubmit)} className="space-y-4">
                    <FormField control={resourceForm.control} name="title" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Chapter 1 Notes" className="rounded-xl h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={resourceForm.control} name="fileUrl" render={({ field }) => (
                      <FormItem>
                        <FormLabel>File URL</FormLabel>
                        <FormControl>
                          <Input placeholder="https://..." className="rounded-xl h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={resourceForm.control} name="subjectId" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Related Subject</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl h-12">
                              <SelectValue placeholder="Select a class" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {subjects?.map(s => (
                              <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <Button type="submit" className="w-full h-12 rounded-xl text-lg font-semibold mt-4 shadow-lg shadow-primary/20" disabled={createResource.isPending}>
                      {createResource.isPending ? "Sharing..." : "Share Resource"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {resources?.length === 0 ? (
              <Card className="glass-card p-8 rounded-3xl text-center border-dashed border-2">
                <p className="text-muted-foreground">No resources shared yet.</p>
              </Card>
            ) : (
              resources?.map((res) => {
                const subject = subjects?.find(s => s.id === res.subjectId);
                return (
                  <a href={res.fileUrl} target="_blank" rel="noreferrer" key={res.id} className="block group">
                    <Card className="glass-card p-4 rounded-2xl group-hover:shadow-lg group-hover:-translate-y-0.5 transition-all flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold group-hover:text-primary transition-colors">{res.title}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {subject?.name} • {format(new Date(res.uploadDate || new Date()), 'MMM d')}
                        </p>
                      </div>
                    </Card>
                  </a>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
