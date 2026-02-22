import { useAuditLogs } from "@/hooks/use-crm";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ShieldCheck } from "lucide-react";

export function AuditLogs() {
  const { data: logs, isLoading } = useAuditLogs();

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="space-y-1 mb-8">
        <h1 className="text-3xl font-display font-bold tracking-tight flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-primary" /> Security Audit Trail
        </h1>
        <p className="text-muted-foreground">Immutable record of system actions and modifications.</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[200px]">Timestamp</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               <TableRow><TableCell colSpan={3} className="text-center py-10 text-muted-foreground">Loading logs...</TableCell></TableRow>
            ) : logs?.length === 0 ? (
               <TableRow><TableCell colSpan={3} className="text-center py-10 text-muted-foreground">No audit logs found.</TableCell></TableRow>
            ) : (
              logs?.map((log: any) => (
                <TableRow key={log.id} className="font-mono text-sm">
                  <TableCell className="text-muted-foreground">
                    {log.createdAt ? format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss') : '-'}
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">
                    {log.action}
                  </TableCell>
                  <TableCell className="text-muted-foreground truncate max-w-md">
                    {log.details || '-'}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
