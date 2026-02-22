import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import OpenAI from "openai";

const openaiClient = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

async function seedDatabase() {
  try {
    const leads = await storage.getLeads();
    if (leads.length === 0) {
      const lead1 = await storage.createLead({
        code: "L-001",
        company: "Acme Corp",
        email: "contact@acme.com",
        tel: "555-0100",
        zone: "North",
        country: "US"
      });
      
      const lead2 = await storage.createLead({
        code: "L-002",
        company: "Globex Inc",
        email: "info@globex.com",
        tel: "555-0200",
        zone: "South",
        country: "US"
      });

      await storage.createContact({ leadId: lead1.id, name: "Alice Smith", email: "alice@acme.com", phone: "555-0101" });
      await storage.createComm({ leadId: lead1.id, type: "email", subject: "Initial Outreach", notes: "Sent intro email." });
      await storage.createAppointment({ leadId: lead1.id, dt: new Date(Date.now() + 86400000), description: "Product Demo" });

      await storage.createAuditLog("SYSTEM_SEED", "Database seeded with initial leads and contacts.");
    }
  } catch (e) {
    console.error("Seeding database failed:", e);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get(api.leads.list.path, isAuthenticated, async (req, res) => {
    try {
      const search = req.query.search as string | undefined;
      const needsFollowup = req.query.needsFollowup === 'true';
      const results = await storage.getLeads(search, needsFollowup);
      res.status(200).json(results);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.leads.get.path, isAuthenticated, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const lead = await storage.getLead(id);
      if (!lead) return res.status(404).json({ message: "Lead not found" });
      const contacts = await storage.getContacts(id);
      const comms = await storage.getComms(id);
      res.status(200).json({ ...lead, contacts, comms });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.leads.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.leads.create.input.parse(req.body);
      const newLead = await storage.createLead(input);
      await storage.createAuditLog("CREATE_LEAD", `Created lead: ${newLead.code}`);
      res.status(201).json(newLead);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.contacts.list.path, isAuthenticated, async (req, res) => {
    try {
      const leadId = Number(req.params.leadId);
      const contacts = await storage.getContacts(leadId);
      res.status(200).json(contacts);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.contacts.create.path, isAuthenticated, async (req, res) => {
    try {
      const leadId = Number(req.params.leadId);
      const input = api.contacts.create.input.parse(req.body);
      const newContact = await storage.createContact({ ...input, leadId });
      await storage.createAuditLog("CREATE_CONTACT", `Added contact ${newContact.name} to lead ${leadId}`);
      res.status(201).json(newContact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.comms.list.path, isAuthenticated, async (req, res) => {
    try {
      const leadId = Number(req.params.leadId);
      const communications = await storage.getComms(leadId);
      res.status(200).json(communications);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.comms.create.path, isAuthenticated, async (req, res) => {
    try {
      const leadId = Number(req.params.leadId);
      
      const bodySchema = api.comms.create.input.extend({
        dt: z.coerce.date().optional(),
        meetdt: z.coerce.date().optional(),
        donedt: z.coerce.date().optional(),
      });
      const input = bodySchema.parse(req.body);
      
      const newComm = await storage.createComm({ ...input, leadId });
      await storage.createAuditLog("CREATE_COMM", `Logged ${newComm.type} for lead ${leadId}`);
      res.status(201).json(newComm);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.appointments.list.path, isAuthenticated, async (req, res) => {
    try {
      const appointments = await storage.getAppointments();
      res.status(200).json(appointments);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.appointments.create.path, isAuthenticated, async (req, res) => {
    try {
      const leadId = Number(req.params.leadId);
      const bodySchema = api.appointments.create.input.extend({
        dt: z.coerce.date(),
      });
      const input = bodySchema.parse(req.body);
      const newAppt = await storage.createAppointment({ ...input, leadId });
      await storage.createAuditLog("CREATE_APPOINTMENT", `Scheduled appointment for lead ${leadId}`);
      res.status(201).json(newAppt);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.rag.query.path, isAuthenticated, async (req, res) => {
    try {
      const { query } = api.rag.query.input.parse(req.body);
      
      const response = await openaiClient.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are an enterprise CRM AI assistant. Help the user by answering queries regarding leads, appointments, and marketing." },
          { role: "user", content: query }
        ],
      });
      
      const reply = response.choices[0]?.message?.content || "I couldn't process that query.";
      await storage.createAuditLog("RAG_QUERY", `User asked: ${query.substring(0, 50)}...`);
      res.status(200).json({ response: reply, sources: [] });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.audit.list.path, isAuthenticated, async (req, res) => {
    try {
      const logs = await storage.getAuditLogs();
      res.status(200).json(logs);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Seed DB after routes are setup
  seedDatabase().catch(console.error);

  return httpServer;
}
