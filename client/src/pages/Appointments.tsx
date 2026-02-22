import { useAppointments } from "@/hooks/use-crm";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, Building2 } from "lucide-react";
import { Link } from "wouter";

export function Appointments() {
  const { data: appointments, isLoading } = useAppointments();

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-3xl font-display font-bold tracking-tight">Schedule</h1>
        <p className="text-muted-foreground">View and manage all upcoming appointments across leads.</p>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <div className="text-muted-foreground">Loading schedule...</div>
        ) : appointments?.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-border/50 rounded-2xl bg-muted/10">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No upcoming appointments</h3>
            <p className="text-muted-foreground">Schedule new appointments from the Lead details page.</p>
          </div>
        ) : (
          appointments?.map((appt: any) => (
            <Card key={appt.id} className="card-hover border-border/50 overflow-hidden">
              <div className="flex flex-col sm:flex-row">
                {/* Date column */}
                <div className="bg-primary/5 sm:w-48 p-6 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-border/50">
                  <span className="text-sm font-semibold uppercase tracking-widest text-primary mb-1">
                    {format(new Date(appt.dt), 'MMM')}
                  </span>
                  <span className="text-4xl font-display font-bold text-foreground">
                    {format(new Date(appt.dt), 'dd')}
                  </span>
                  <span className="text-sm text-muted-foreground flex items-center mt-2">
                    <Clock className="w-3 h-3 mr-1" /> {format(new Date(appt.dt), 'h:mm a')}
                  </span>
                </div>
                
                {/* Content column */}
                <CardContent className="flex-1 p-6 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <Link href={`/leads/${appt.leadId}`} className="font-medium text-primary hover:underline">
                      {appt.lead?.company || `Lead #${appt.leadId}`}
                    </Link>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Meeting Scheduled</h3>
                  {appt.description && <p className="text-muted-foreground text-sm">{appt.description}</p>}
                </CardContent>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
