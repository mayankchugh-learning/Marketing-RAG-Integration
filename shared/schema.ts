import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
export * from "./models/chat";

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 10 }).notNull(),
  company: varchar("company", { length: 50 }).notNull(),
  add1: varchar("add1", { length: 50 }),
  add2: varchar("add2", { length: 50 }),
  add3: varchar("add3", { length: 50 }),
  zone: varchar("zone", { length: 10 }),
  country: varchar("country", { length: 10 }),
  tel: varchar("tel", { length: 20 }),
  email: varchar("email", { length: 50 }),
  updtBy: varchar("updt_by", { length: 10 }),
  updtDt: timestamp("updt_dt").defaultNow(),
});

export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  updtDt: timestamp("updt_dt").defaultNow(),
});

export const comms = pgTable("comms", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 20 }).notNull(), // email, call, task, meeting
  dt: timestamp("dt").defaultNow(),
  meetdt: timestamp("meetdt"),
  subject: varchar("subject", { length: 255 }),
  donedt: timestamp("donedt"),
  notes: text("notes"),
  updtDt: timestamp("updt_dt").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id, { onDelete: "cascade" }),
  dt: timestamp("dt").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  action: varchar("action", { length: 255 }).notNull(),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const leadsRelations = relations(leads, ({ many }) => ({
  contacts: many(contacts),
  comms: many(comms),
  appointments: many(appointments),
}));

export const contactsRelations = relations(contacts, ({ one }) => ({
  lead: one(leads, {
    fields: [contacts.leadId],
    references: [leads.id],
  }),
}));

export const commsRelations = relations(comms, ({ one }) => ({
  lead: one(leads, {
    fields: [comms.leadId],
    references: [leads.id],
  }),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  lead: one(leads, {
    fields: [appointments.leadId],
    references: [leads.id],
  }),
}));

// Schemas
export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, updtDt: true });
export const insertContactSchema = createInsertSchema(contacts).omit({ id: true, updtDt: true });
export const insertCommSchema = createInsertSchema(comms).omit({ id: true, updtDt: true });
export const insertAppointmentSchema = createInsertSchema(appointments).omit({ id: true, createdAt: true });

// Types
export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type Comm = typeof comms.$inferSelect;
export type InsertComm = z.infer<typeof insertCommSchema>;

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;

export type AuditLog = typeof auditLogs.$inferSelect;
