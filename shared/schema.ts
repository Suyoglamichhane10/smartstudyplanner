import { pgTable, text, serial, integer, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export * from "./models/auth";

export const userProfiles = pgTable("user_profiles", {
  userId: varchar("user_id").primaryKey(), // references auth users.id
  role: text("role", { enum: ["student", "teacher", "admin"] }).notNull().default("student"),
  studyPreferences: jsonb("study_preferences"),
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  teacherId: varchar("teacher_id").notNull(),
  examDate: timestamp("exam_date"),
});

export const studyPlans = pgTable("study_plans", {
  id: serial("id").primaryKey(),
  studentId: varchar("student_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  date: timestamp("date").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  status: text("status", { enum: ["pending", "completed", "missed"] }).default("pending"),
  topic: text("topic").notNull(),
  difficulty: text("difficulty", { enum: ["easy", "medium", "hard"] }).default("medium"),
});

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  fileUrl: text("file_url").notNull(),
  subjectId: integer("subject_id").notNull(),
  teacherId: varchar("teacher_id").notNull(),
  uploadDate: timestamp("uploaded_at").defaultNow(),
});

export const studySessions = pgTable("study_sessions", {
  id: serial("id").primaryKey(),
  studentId: varchar("student_id").notNull(),
  studyPlanId: integer("study_plan_id"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  durationMinutes: integer("duration_minutes"),
  focusRating: integer("focus_rating"),
});

export const insertUserProfileSchema = createInsertSchema(userProfiles);
export const insertSubjectSchema = createInsertSchema(subjects).omit({ id: true });
export const insertStudyPlanSchema = createInsertSchema(studyPlans).omit({ id: true });
export const insertResourceSchema = createInsertSchema(resources).omit({ id: true, uploadDate: true });
export const insertStudySessionSchema = createInsertSchema(studySessions).omit({ id: true });

export type UserProfile = typeof userProfiles.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type StudyPlan = typeof studyPlans.$inferSelect;
export type Resource = typeof resources.$inferSelect;
export type StudySession = typeof studySessions.$inferSelect;
