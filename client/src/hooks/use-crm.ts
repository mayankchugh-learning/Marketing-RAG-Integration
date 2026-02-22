import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type LeadInput, type ContactInput, type CommInput, type AppointmentInput } from "@shared/routes";

// --- LEADS ---
export function useLeads(search?: string) {
  return useQuery({
    queryKey: [api.leads.list.path, search],
    queryFn: async () => {
      const url = new URL(api.leads.list.path, window.location.origin);
      if (search) url.searchParams.set("search", search);
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leads");
      return res.json(); // Fallback relying on standard JSON shape
    },
  });
}

export function useLead(id: number) {
  return useQuery({
    queryKey: [api.leads.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.leads.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch lead details");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: LeadInput) => {
      const res = await fetch(api.leads.create.path, {
        method: api.leads.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create lead");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.leads.list.path] }),
  });
}

// --- CONTACTS ---
export function useContacts(leadId: number) {
  return useQuery({
    queryKey: [api.contacts.list.path, leadId],
    queryFn: async () => {
      const url = buildUrl(api.contacts.list.path, { leadId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch contacts");
      return res.json();
    },
    enabled: !!leadId,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ leadId, data }: { leadId: number; data: Omit<ContactInput, 'leadId'> }) => {
      const url = buildUrl(api.contacts.create.path, { leadId });
      const res = await fetch(url, {
        method: api.contacts.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add contact");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.contacts.list.path, variables.leadId] });
      queryClient.invalidateQueries({ queryKey: [api.leads.get.path, variables.leadId] });
    },
  });
}

// --- COMMS ---
export function useCreateComm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ leadId, data }: { leadId: number; data: Omit<CommInput, 'leadId'> }) => {
      const url = buildUrl(api.comms.create.path, { leadId });
      const res = await fetch(url, {
        method: api.comms.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add communication");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.comms.list.path, variables.leadId] });
      queryClient.invalidateQueries({ queryKey: [api.leads.get.path, variables.leadId] });
    },
  });
}

// --- APPOINTMENTS ---
export function useAppointments() {
  return useQuery({
    queryKey: [api.appointments.list.path],
    queryFn: async () => {
      const res = await fetch(api.appointments.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch appointments");
      return res.json();
    },
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ leadId, data }: { leadId: number; data: Omit<AppointmentInput, 'leadId'> }) => {
      const url = buildUrl(api.appointments.create.path, { leadId });
      const res = await fetch(url, {
        method: api.appointments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add appointment");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.appointments.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.leads.get.path, variables.leadId] });
    },
  });
}

// --- AUDIT LOGS ---
export function useAuditLogs() {
  return useQuery({
    queryKey: [api.audit.list.path],
    queryFn: async () => {
      const res = await fetch(api.audit.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch audit logs");
      return res.json();
    },
  });
}
