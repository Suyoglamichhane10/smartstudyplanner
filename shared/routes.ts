import { z } from "zod";
import { 
  insertSubjectSchema, 
  insertStudyPlanSchema, 
  insertResourceSchema, 
  insertStudySessionSchema, 
  insertUserProfileSchema,
  subjects, studyPlans, resources, studySessions, userProfiles
} from "./schema";

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  profile: {
    get: {
      method: "GET" as const,
      path: "/api/profile" as const,
      responses: {
        200: z.custom<typeof userProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/profile" as const,
      input: insertUserProfileSchema.partial(),
      responses: {
        200: z.custom<typeof userProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  subjects: {
    list: {
      method: "GET" as const,
      path: "/api/subjects" as const,
      responses: {
        200: z.array(z.custom<typeof subjects.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/subjects/:id" as const,
      responses: {
        200: z.custom<typeof subjects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/subjects" as const,
      input: insertSubjectSchema,
      responses: {
        201: z.custom<typeof subjects.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  studyPlans: {
    list: {
      method: "GET" as const,
      path: "/api/study-plans" as const,
      responses: {
        200: z.array(z.custom<typeof studyPlans.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/study-plans" as const,
      input: insertStudyPlanSchema,
      responses: {
        201: z.custom<typeof studyPlans.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/study-plans/:id" as const,
      input: insertStudyPlanSchema.partial(),
      responses: {
        200: z.custom<typeof studyPlans.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/study-plans/:id" as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  resources: {
    list: {
      method: "GET" as const,
      path: "/api/resources" as const,
      input: z.object({ subjectId: z.string().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof resources.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/resources" as const,
      input: insertResourceSchema,
      responses: {
        201: z.custom<typeof resources.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  studySessions: {
    list: {
      method: "GET" as const,
      path: "/api/study-sessions" as const,
      responses: {
        200: z.array(z.custom<typeof studySessions.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/study-sessions" as const,
      input: insertStudySessionSchema,
      responses: {
        201: z.custom<typeof studySessions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
