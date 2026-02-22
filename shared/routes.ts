import { z } from 'zod';
import { 
  insertLeadSchema, insertContactSchema, insertCommSchema, insertAppointmentSchema,
  leads, contacts, comms, appointments, auditLogs
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  leads: {
    list: {
      method: 'GET' as const,
      path: '/api/leads' as const,
      input: z.object({ search: z.string().optional(), needsFollowup: z.string().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof leads.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/leads/:id' as const,
      responses: {
        200: z.custom<typeof leads.$inferSelect & { contacts: typeof contacts.$inferSelect[], comms: typeof comms.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/leads' as const,
      input: insertLeadSchema,
      responses: {
        201: z.custom<typeof leads.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  contacts: {
    list: {
      method: 'GET' as const,
      path: '/api/leads/:leadId/contacts' as const,
      responses: {
        200: z.array(z.custom<typeof contacts.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/leads/:leadId/contacts' as const,
      input: insertContactSchema.omit({ leadId: true }),
      responses: {
        201: z.custom<typeof contacts.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  comms: {
    list: {
      method: 'GET' as const,
      path: '/api/leads/:leadId/comms' as const,
      responses: {
        200: z.array(z.custom<typeof comms.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/leads/:leadId/comms' as const,
      input: insertCommSchema.omit({ leadId: true }),
      responses: {
        201: z.custom<typeof comms.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  appointments: {
    list: {
      method: 'GET' as const,
      path: '/api/appointments' as const,
      responses: {
        200: z.array(z.custom<typeof appointments.$inferSelect & { lead?: typeof leads.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/leads/:leadId/appointments' as const,
      input: insertAppointmentSchema.omit({ leadId: true }),
      responses: {
        201: z.custom<typeof appointments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  rag: {
    query: {
      method: 'POST' as const,
      path: '/api/rag/query' as const,
      input: z.object({ query: z.string() }),
      responses: {
        200: z.object({ response: z.string(), sources: z.array(z.any()).optional() }),
        400: errorSchemas.validation,
      },
    },
  },
  audit: {
    list: {
      method: 'GET' as const,
      path: '/api/audit' as const,
      responses: {
        200: z.array(z.custom<typeof auditLogs.$inferSelect>()),
      },
    }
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

export type LeadInput = z.infer<typeof api.leads.create.input>;
export type ContactInput = z.infer<typeof api.contacts.create.input>;
export type CommInput = z.infer<typeof api.comms.create.input>;
export type AppointmentInput = z.infer<typeof api.appointments.create.input>;
export type RagQueryInput = z.infer<typeof api.rag.query.input>;
