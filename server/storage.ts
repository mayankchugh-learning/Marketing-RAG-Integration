import { db } from "./db";
import {
  leads, contacts, comms, appointments, auditLogs,
  type Lead, type InsertLead, type Contact, type InsertContact,
  type Comm, type InsertComm, type Appointment, type InsertAppointment, type AuditLog
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getLeads(search?: string, needsFollowup?: boolean): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  
  getContacts(leadId: number): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  
  getComms(leadId: number): Promise<Comm[]>;
  createComm(comm: InsertComm): Promise<Comm>;
  
  getAppointments(): Promise<(Appointment & { lead?: Lead })[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  
  getAuditLogs(): Promise<AuditLog[]>;
  createAuditLog(action: string, details: string): Promise<AuditLog>;
}

export class DatabaseStorage implements IStorage {
  async getLeads(search?: string, needsFollowup?: boolean): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.updtDt));
  }
  
  async getLead(id: number): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }
  
  async createLead(lead: InsertLead): Promise<Lead> {
    const [newLead] = await db.insert(leads).values(lead).returning();
    return newLead;
  }
  
  async getContacts(leadId: number): Promise<Contact[]> {
    return await db.select().from(contacts).where(eq(contacts.leadId, leadId)).orderBy(desc(contacts.updtDt));
  }
  
  async createContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await db.insert(contacts).values(contact).returning();
    return newContact;
  }
  
  async getComms(leadId: number): Promise<Comm[]> {
    return await db.select().from(comms).where(eq(comms.leadId, leadId)).orderBy(desc(comms.dt));
  }
  
  async createComm(comm: InsertComm): Promise<Comm> {
    const [newComm] = await db.insert(comms).values(comm).returning();
    return newComm;
  }
  
  async getAppointments(): Promise<(Appointment & { lead?: Lead })[]> {
    const results = await db.select().from(appointments).orderBy(appointments.dt);
    return results;
  }
  
  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppt] = await db.insert(appointments).values(appointment).returning();
    return newAppt;
  }

  async getAuditLogs(): Promise<AuditLog[]> {
    return await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(100);
  }

  async createAuditLog(action: string, details: string): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values({ action, details }).returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
