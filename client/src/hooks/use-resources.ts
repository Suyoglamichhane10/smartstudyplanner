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

export function useResources(subjectId?: string) {
  return useQuery({
    queryKey: [api.resources.list.path, subjectId],
    queryFn: async () => {
      const url = subjectId 
        ? `${api.resources.list.path}?subjectId=${subjectId}` 
        : api.resources.list.path;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch resources");
      const data = await res.json();
      return parseWithLogging(api.resources.list.responses[200], data, "resources.list");
    },
  });
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.resources.create.input>) => {
      const validated = api.resources.create.input.parse(data);
      const res = await fetch(api.resources.create.path, {
        method: api.resources.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create resource");
      return parseWithLogging(api.resources.create.responses[201], await res.json(), "resources.create");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.resources.list.path] }),
  });
}
