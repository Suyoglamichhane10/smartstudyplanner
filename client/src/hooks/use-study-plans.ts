import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useStudyPlans() {
  return useQuery({
    queryKey: [api.studyPlans.list.path],
    queryFn: async () => {
      const res = await fetch(api.studyPlans.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch study plans");
      const data = await res.json();
      
      // Handle Date coercion from strings in JSON
      const schema = api.studyPlans.list.responses[200];
      return parseWithLogging(schema, data, "studyPlans.list");
    },
  });
}

export function useCreateStudyPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.studyPlans.create.input>) => {
      const validated = api.studyPlans.create.input.parse(data);
      const res = await fetch(api.studyPlans.create.path, {
        method: api.studyPlans.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create study plan");
      return parseWithLogging(api.studyPlans.create.responses[201], await res.json(), "studyPlans.create");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.studyPlans.list.path] }),
  });
}

export function useUpdateStudyPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & z.infer<typeof api.studyPlans.update.input>) => {
      const validated = api.studyPlans.update.input.parse(updates);
      const url = buildUrl(api.studyPlans.update.path, { id });
      const res = await fetch(url, {
        method: api.studyPlans.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update study plan");
      return parseWithLogging(api.studyPlans.update.responses[200], await res.json(), "studyPlans.update");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.studyPlans.list.path] }),
  });
}

export function useDeleteStudyPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.studyPlans.delete.path, { id });
      const res = await fetch(url, {
        method: api.studyPlans.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete study plan");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.studyPlans.list.path] }),
  });
}
