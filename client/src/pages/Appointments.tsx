import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Plus, CalendarClock, ArrowLeft, Clock, CheckCircle, XCircle, Calendar } from "lucide-react";

function StatusIcon({ status }: { status: string }) {
  if (status === "completada") return <CheckCircle className="w-4 h-4 text-green-600" />;
  if (status === "cancelada") return <XCircle className="w-4 h-4 text-red-500" />;
  return <Clock className="w-4 h-4 text-blue-500" />;
}

function NewAppointmentForm({ patientId, onSuccess }: { patientId?: number; onSuccess: () => void }) {
  const [form, setForm] = useState({
    patientId: patientId ? String(patientId) : "",
    scheduledAt: "",
    reason: "",
    notes: "",
  });
  const utils = trpc.useUtils();

  const createAppointment = trpc.appointments.create.useMutation({
    onSuccess: () => {
      utils.appointments.listAll.invalidate();
      utils.appointments.listByPatient.invalidate();
      utils.dashboard.stats.invalidate();
      utils.dashboard.todayAppointments.invalidate();
      toast.success("Cita programada correctamente");
      onSuccess();
    },
    onError: () => toast.error("Error al programar la cita"),
  });

  const set = (f: string, v: string) => setForm((prev) => ({ ...prev, [f]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientId) { toast.error("Ingresa el ID del paciente"); return; }
    createAppointment.mutate({
      patientId: parseInt(form.patientId),
      scheduledAt: form.scheduledAt,
      reason: form.reason,
      notes: form.notes || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!patientId && (
        <div className="space-y-1.5">
          <Label>ID del Paciente *</Label>
          <Input type="number" required value={form.patientId} onChange={(e) => set("patientId", e.target.value)} placeholder="Número de ID del paciente" />
        </div>
      )}
      <div className="space-y-1.5">
        <Label>Fecha y Hora *</Label>
        <Input type="datetime-local" required value={form.scheduledAt} onChange={(e) => set("scheduledAt", e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label>Motivo de la Cita *</Label>
        <Input required value={form.reason} onChange={(e) => set("reason", e.target.value)} placeholder="Ej: Control mensual, Revisión de resultados..." />
      </div>
      <div className="space-y-1.5">
        <Label>Notas adicionales</Label>
        <Textarea rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Indicaciones previas, preparación..." />
      </div>
      <Button type="submit" disabled={createAppointment.isPending} className="w-full gap-2">
        <CalendarClock className="w-4 h-4" />
        {createAppointment.isPending ? "Guardando..." : "Programar Cita"}
      </Button>
    </form>
  );
}

export default function Appointments() {
  const [, setLocation] = useLocation();
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const patientIdParam = params.get("patientId");
  const patientId = patientIdParam ? parseInt(patientIdParam) : undefined;

  const [open, setOpen] = useState(!!patientId);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const { data: patient } = trpc.patients.getById.useQuery(
    { id: patientId! },
    { enabled: !!patientId }
  );
  const { data: allAppointments, isLoading } = trpc.appointments.listAll.useQuery(
    undefined,
    { enabled: !patientId }
  );
  const { data: patientAppointments, isLoading: patientLoading } = trpc.appointments.listByPatient.useQuery(
    { patientId: patientId! },
    { enabled: !!patientId }
  );

  const appointments = patientId ? patientAppointments : allAppointments;
  const loading = patientId ? patientLoading : isLoading;

  const utils = trpc.useUtils();
  const updateStatus = trpc.appointments.updateStatus.useMutation({
    onSuccess: () => {
      utils.appointments.listAll.invalidate();
      utils.appointments.listByPatient.invalidate();
      utils.dashboard.stats.invalidate();
      utils.dashboard.todayAppointments.invalidate();
      toast.success("Estado actualizado");
    },
  });

  const filtered = appointments?.filter((a) => filterStatus === "all" || a.status === filterStatus);

  const statusMap: Record<string, { label: string; cls: string }> = {
    programada: { label: "Programada", cls: "bg-blue-100 text-blue-700" },
    completada: { label: "Completada", cls: "bg-green-100 text-green-700" },
    cancelada: { label: "Cancelada", cls: "bg-red-100 text-red-700" },
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          {patientId && (
            <Button variant="ghost" size="icon" onClick={() => setLocation(`/patients/${patientId}`)} className="rounded-full">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Seguimientos y Citas
            </h1>
            {patient && <p className="text-muted-foreground text-sm mt-0.5">Paciente: {patient.fullName}</p>}
            {!patientId && <p className="text-muted-foreground text-sm mt-0.5">Todas las citas del consultorio</p>}
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Nueva Cita
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Programar Cita</DialogTitle>
              </DialogHeader>
              <NewAppointmentForm patientId={patientId} onSuccess={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filtros */}
        <div className="flex items-center gap-2 flex-wrap">
          {["all", "programada", "completada", "cancelada"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filterStatus === s
                  ? "bg-[oklch(0.36_0.13_240)] text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {s === "all" ? "Todas" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted/50 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : !filtered || filtered.length === 0 ? (
          <Card className="border-dashed border-2 border-border/60">
            <CardContent className="flex flex-col items-center py-12">
              <CalendarClock className="w-12 h-12 text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground text-sm">Sin citas registradas</p>
              <Button className="mt-4 gap-2" size="sm" onClick={() => setOpen(true)}>
                <Plus className="w-4 h-4" /> Programar cita
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((a) => {
              const s = statusMap[a.status] ?? { label: a.status, cls: "bg-gray-100 text-gray-700" };
              const isPast = new Date(a.scheduledAt) < new Date();
              return (
                <Card key={a.id} className={`border-border/60 shadow-sm ${a.status === "cancelada" ? "opacity-60" : ""}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          a.status === "completada" ? "bg-green-100" : a.status === "cancelada" ? "bg-red-100" : "bg-blue-100"
                        }`}>
                          <StatusIcon status={a.status} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <p className="font-semibold text-sm">{a.reason}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.cls}`}>{s.label}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>
                              {new Date(a.scheduledAt).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}
                              {" · "}
                              {new Date(a.scheduledAt).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            {isPast && a.status === "programada" && (
                              <span className="text-orange-600 font-medium">· Vencida</span>
                            )}
                          </div>
                          {a.notes && <p className="text-xs text-muted-foreground mt-1 italic">{a.notes}</p>}
                          {!patientId && (
                            <button
                              className="text-xs text-[oklch(0.36_0.13_240)] hover:underline mt-1"
                              onClick={() => setLocation(`/patients/${a.patientId}`)}
                            >
                              Ver paciente #{a.patientId}
                            </button>
                          )}
                        </div>
                      </div>
                      <Select
                        value={a.status}
                        onValueChange={(v) => updateStatus.mutate({ id: a.id, status: v as any })}
                      >
                        <SelectTrigger className="w-36 h-8 text-xs shrink-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="programada">Programada</SelectItem>
                          <SelectItem value="completada">Completada</SelectItem>
                          <SelectItem value="cancelada">Cancelada</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
