import { useRoute } from "wouter";
import { useLead, useCreateContact, useCreateComm, useCreateAppointment } from "@/hooks/use-crm";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Mail, Phone, MapPin, Plus, UserCircle, Calendar, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactSchema, insertCommSchema, insertAppointmentSchema, type InsertContact, type InsertComm, type InsertAppointment } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { z } from "zod";

export function LeadDetail() {
  const [, params] = useRoute("/leads/:id");
  const leadId = Number(params?.id);
  const { data: lead, isLoading } = useLead(leadId);

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading lead details...</div>;
  if (!lead) return <div className="p-8 text-center text-destructive font-semibold">Lead not found.</div>;

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Profile */}
      <div className="glass-panel p-8 rounded-2xl flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-3xl rounded-full pointer-events-none"></div>
        
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
          <Building2 className="w-10 h-10 text-white" />
        </div>
        
        <div className="flex-1 space-y-4 z-10">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-display font-bold text-foreground">{lead.company}</h1>
              <span className="px-2.5 py-1 rounded-md bg-secondary border border-border/50 text-xs font-mono font-medium">{lead.code}</span>
            </div>
            <p className="text-muted-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4" /> {lead.add1 ? `${lead.add1}, ${lead.country}` : lead.country || "Location not specified"}
            </p>
          </div>
          
          <div className="flex flex-wrap gap-6 text-sm">
            {lead.email && <div className="flex items-center gap-2 text-foreground/80"><Mail className="w-4 h-4 text-primary" /> {lead.email}</div>}
            {lead.tel && <div className="flex items-center gap-2 text-foreground/80"><Phone className="w-4 h-4 text-primary" /> {lead.tel}</div>}
            {lead.zone && <div className="flex items-center gap-2 text-foreground/80"><span className="w-2 h-2 rounded-full bg-accent"></span> Zone: {lead.zone}</div>}
          </div>
        </div>
      </div>

      <Tabs defaultValue="contacts" className="w-full">
        <TabsList className="bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="contacts" className="rounded-lg px-6"><UserCircle className="w-4 h-4 mr-2" /> Contacts</TabsTrigger>
          <TabsTrigger value="comms" className="rounded-lg px-6"><MessageSquare className="w-4 h-4 mr-2" /> Communications</TabsTrigger>
          <TabsTrigger value="appointments" className="rounded-lg px-6"><Calendar className="w-4 h-4 mr-2" /> Appointments</TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="contacts"><ContactsTab leadId={leadId} contacts={lead.contacts || []} /></TabsContent>
          <TabsContent value="comms"><CommsTab leadId={leadId} comms={lead.comms || []} /></TabsContent>
          <TabsContent value="appointments"><AppointmentsTab leadId={leadId} /></TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

// Sub-components for Tabs to keep file clean
function ContactsTab({ leadId, contacts }: { leadId: number, contacts: any[] }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createMutation = useCreateContact();
  const form = useForm<InsertContact>({ resolver: zodResolver(insertContactSchema.omit({ leadId: true })), defaultValues: { name: "", email: "", phone: "" } });

  const onSubmit = (data: any) => {
    createMutation.mutate({ leadId, data }, {
      onSuccess: () => { toast({ title: "Contact added" }); setOpen(false); form.reset(); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    });
  };

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/10 pb-4">
        <CardTitle className="text-lg font-display">Key Contacts</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-1" /> Add Contact</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Contact</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>Save</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="p-0">
        {contacts.length === 0 ? <div className="p-8 text-center text-muted-foreground">No contacts yet.</div> : 
          <div className="divide-y divide-border/50">
            {contacts.map(c => (
              <div key={c.id} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">{c.name[0]}</div>
                  <div><p className="font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.email || 'No email'}</p></div>
                </div>
                <div className="text-sm text-muted-foreground">{c.phone}</div>
              </div>
            ))}
          </div>
        }
      </CardContent>
    </Card>
  );
}

function CommsTab({ leadId, comms }: { leadId: number, comms: any[] }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createMutation = useCreateComm();
  const form = useForm<InsertComm>({ resolver: zodResolver(insertCommSchema.omit({ leadId: true })), defaultValues: { type: "email", subject: "", notes: "" } });

  const onSubmit = (data: any) => {
    createMutation.mutate({ leadId, data }, {
      onSuccess: () => { toast({ title: "Log added" }); setOpen(false); form.reset(); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    });
  };

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/10 pb-4">
        <CardTitle className="text-lg font-display">Communication Log</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-1" /> Log Activity</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Log Activity</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="type" render={({ field }) => (
                  <FormItem><FormLabel>Type</FormLabel><FormControl><Input placeholder="email, call, meeting" {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="subject" render={({ field }) => (
                  <FormItem><FormLabel>Subject</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="notes" render={({ field }) => (
                  <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>Save</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="p-0">
        {comms.length === 0 ? <div className="p-8 text-center text-muted-foreground">No comms logged.</div> : 
          <div className="divide-y divide-border/50">
            {comms.map(c => (
              <div key={c.id} className="p-4 flex gap-4 hover:bg-muted/20 transition-colors">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent-foreground shrink-0"><MessageSquare className="w-4 h-4" /></div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">{c.type}</span>
                    <span className="text-xs text-muted-foreground">{c.dt ? format(new Date(c.dt), 'MMM d, yyyy') : ''}</span>
                  </div>
                  <p className="font-medium text-foreground">{c.subject}</p>
                  {c.notes && <p className="text-sm text-muted-foreground mt-1">{c.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        }
      </CardContent>
    </Card>
  );
}

function AppointmentsTab({ leadId }: { leadId: number }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createMutation = useCreateAppointment();
  
  // Zod coercion for dates
  const apptSchema = insertAppointmentSchema.omit({ leadId: true }).extend({
    dt: z.coerce.date()
  });
  
  const form = useForm({ resolver: zodResolver(apptSchema), defaultValues: { dt: new Date(), description: "" } });

  const onSubmit = (data: any) => {
    createMutation.mutate({ leadId, data }, {
      onSuccess: () => { toast({ title: "Appointment scheduled" }); setOpen(false); form.reset(); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    });
  };

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/10 pb-4">
        <CardTitle className="text-lg font-display">Appointments</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-1" /> Schedule</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Schedule Appointment</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="dt" render={({ field }) => (
                  <FormItem><FormLabel>Date & Time</FormLabel><FormControl><Input type="datetime-local" {...field} value={field.value ? new Date(field.value).toISOString().slice(0,16) : ''} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>Save</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <p className="p-8 text-center text-muted-foreground">List of upcoming appts for this lead will appear here.</p>
      </CardContent>
    </Card>
  );
}
