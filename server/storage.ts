import { db } from "./db";
import { 
  userProfiles, subjects, studyPlans, resources, studySessions,
  type UserProfile, type Subject, type StudyPlan, type Resource, type StudySession
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  updateUserProfile(userId: string, profile: Partial<UserProfile>): Promise<UserProfile>;
  
  getSubjects(): Promise<Subject[]>;
  getSubject(id: number): Promise<Subject | undefined>;
  createSubject(subject: Omit<Subject, "id">): Promise<Subject>;
  
  getStudyPlans(): Promise<StudyPlan[]>;
  createStudyPlan(plan: Omit<StudyPlan, "id">): Promise<StudyPlan>;
  updateStudyPlan(id: number, updates: Partial<StudyPlan>): Promise<StudyPlan | undefined>;
  deleteStudyPlan(id: number): Promise<void>;
  
  getResources(subjectId?: string): Promise<Resource[]>;
  createResource(resource: Omit<Resource, "id" | "uploadDate">): Promise<Resource>;
  
  getStudySessions(): Promise<StudySession[]>;
  createStudySession(session: Omit<StudySession, "id">): Promise<StudySession>;
}

export class DatabaseStorage implements IStorage {
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }
  
  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const existing = await this.getUserProfile(userId);
    if (!existing) {
      const [newProfile] = await db.insert(userProfiles).values({
        userId,
        ...updates
      }).returning();
      return newProfile;
    }
    
    const [updated] = await db.update(userProfiles)
      .set(updates)
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }

  async getSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects);
  }

  async getSubject(id: number): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject;
  }

  async createSubject(subject: Omit<Subject, "id">): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  async getStudyPlans(): Promise<StudyPlan[]> {
    return await db.select().from(studyPlans);
  }

  async createStudyPlan(plan: Omit<StudyPlan, "id">): Promise<StudyPlan> {
    const [newPlan] = await db.insert(studyPlans).values(plan).returning();
    return newPlan;
  }

  async updateStudyPlan(id: number, updates: Partial<StudyPlan>): Promise<StudyPlan | undefined> {
    const [updated] = await db.update(studyPlans)
      .set(updates)
      .where(eq(studyPlans.id, id))
      .returning();
    return updated;
  }

  async deleteStudyPlan(id: number): Promise<void> {
    await db.delete(studyPlans).where(eq(studyPlans.id, id));
  }

  async getResources(subjectId?: string): Promise<Resource[]> {
    if (subjectId) {
      return await db.select().from(resources).where(eq(resources.subjectId, parseInt(subjectId)));
    }
    return await db.select().from(resources);
  }

  async createResource(resource: Omit<Resource, "id" | "uploadDate">): Promise<Resource> {
    const [newResource] = await db.insert(resources).values(resource).returning();
    return newResource;
  }

  async getStudySessions(): Promise<StudySession[]> {
    return await db.select().from(studySessions);
  }

  async createStudySession(session: Omit<StudySession, "id">): Promise<StudySession> {
    const [newSession] = await db.insert(studySessions).values(session).returning();
    return newSession;
  }
}

export const storage = new DatabaseStorage();
