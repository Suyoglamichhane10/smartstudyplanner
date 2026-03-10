import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  await setupAuth(app);
  registerAuthRoutes(app);

  // Profile routes
  app.get(api.profile.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    let profile = await storage.getUserProfile(userId);
    if (!profile) {
      profile = await storage.updateUserProfile(userId, { role: "student" });
    }
    res.json(profile);
  });

  app.put(api.profile.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.profile.update.input!.parse(req.body);
      const profile = await storage.updateUserProfile(userId, input);
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Subjects routes
  app.get(api.subjects.list.path, isAuthenticated, async (req, res) => {
    const items = await storage.getSubjects();
    res.json(items);
  });

  app.get(api.subjects.get.path, isAuthenticated, async (req, res) => {
    const subject = await storage.getSubject(Number(req.params.id));
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    res.json(subject);
  });

  app.post(api.subjects.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.subjects.create.input.parse(req.body);
      const subject = await storage.createSubject(input);
      res.status(201).json(subject);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Study Plans routes
  app.get(api.studyPlans.list.path, isAuthenticated, async (req, res) => {
    const plans = await storage.getStudyPlans();
    res.json(plans);
  });

  app.post(api.studyPlans.create.path, isAuthenticated, async (req, res) => {
    try {
      // Coerce numeric foreign keys/date strings properly
      const bodySchema = api.studyPlans.create.input.extend({
        date: z.coerce.date(),
        subjectId: z.coerce.number(),
        durationMinutes: z.coerce.number(),
      });
      const input = bodySchema.parse(req.body);
      const plan = await storage.createStudyPlan(input);
      res.status(201).json(plan);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.studyPlans.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.studyPlans.update.input!.parse(req.body);
      const plan = await storage.updateStudyPlan(id, input);
      if (!plan) {
         return res.status(404).json({ message: 'Study plan not found' });
      }
      res.json(plan);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.studyPlans.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteStudyPlan(Number(req.params.id));
    res.status(204).end();
  });

  // Resources routes
  app.get(api.resources.list.path, isAuthenticated, async (req, res) => {
    const subjectId = req.query.subjectId as string;
    const items = await storage.getResources(subjectId);
    res.json(items);
  });

  app.post(api.resources.create.path, isAuthenticated, async (req, res) => {
    try {
      const bodySchema = api.resources.create.input.extend({
        subjectId: z.coerce.number(),
      });
      const input = bodySchema.parse(req.body);
      const resource = await storage.createResource(input);
      res.status(201).json(resource);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Study Sessions routes
  app.get(api.studySessions.list.path, isAuthenticated, async (req, res) => {
    const sessions = await storage.getStudySessions();
    res.json(sessions);
  });

  app.post(api.studySessions.create.path, isAuthenticated, async (req, res) => {
    try {
      const bodySchema = api.studySessions.create.input.extend({
        startTime: z.coerce.date(),
        endTime: z.coerce.date().optional(),
        studyPlanId: z.coerce.number().optional(),
        durationMinutes: z.coerce.number().optional(),
        focusRating: z.coerce.number().optional()
      });
      const input = bodySchema.parse(req.body);
      const session = await storage.createStudySession(input);
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
