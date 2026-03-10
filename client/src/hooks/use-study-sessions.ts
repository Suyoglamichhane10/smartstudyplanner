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

export function useStudySessions() {
  return useQuery({
    queryKey: [api.studySessions.list.path],
    queryFn: async () => {
      const res = await fetch(api.studySessions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch study sessions");
      const data = await res.json();
      return parseWithLogging(api.studySessions.list.responses[200], data, "studySessions.list");
    },
  });
}

export function useCreateStudySession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.studySessions.create.input>) => {
      const validated = api.studySessions.create.input.parse(data);
      const res = await fetch(api.studySessions.create.path, {
        method: api.studySessions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to log study session");
      return parseWithLogging(api.studySessions.create.responses[201], await res.json(), "studySessions.create");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.studySessions.list.path] }),
  });
}
