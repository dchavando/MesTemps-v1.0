import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Plus, Pill, Search, ArrowLeft } from "lucide-react";

function NewPrescriptionForm({ patientId, onSuccess }: { patientId?: number; onSuccess: () => void }) {
  const [form, setForm] = useState({
    patientId: patientId ? String(patientId) : "",
    medication: "",
    dose: "",
    frequency: "",
    duration: "",
    observations: "",
  });
  const utils = trpc.useUtils();

  const createPrescription = trpc.prescriptions.create.useMutation({
    onSuccess: () => {
      utils.prescriptions.listByPatient.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Prescripción registrada");
      onSuccess();
    },
    onError: () => toast.error("Error al registrar prescripción"),
  });

  const set = (f: string, v: string) => setForm((prev) => ({ ...prev, [f]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientId) { toast.error("Ingresa el ID del paciente"); return; }
    createPrescription.mutate({
      patientId: parseInt(form.patientId),
      medication: form.medication,
      dose: form.dose,
      frequency: form.frequency,
      duration: form.duration,
      observations: form.observations || undefined,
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
        <Label>Medicamento *</Label>
        <Input required value={form.medication} onChange={(e) => set("medication", e.target.value)} placeholder="Nombre del medicamento" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Dosis *</Label>
          <Input required value={form.dose} onChange={(e) => set("dose", e.target.value)} placeholder="Ej: 500mg" />
        </div>
        <div className="space-y-1.5">
          <Label>Frecuencia *</Label>
          <Input required value={form.frequency} onChange={(e) => set("frequency", e.target.value)} placeholder="Ej: Cada 8 horas" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Duración del Tratamiento *</Label>
        <Input required value={form.duration} onChange={(e) => set("duration", e.target.value)} placeholder="Ej: 7 días" />
      </div>
      <div className="space-y-1.5">
        <Label>Observaciones</Label>
        <Textarea rows={2} value={form.observations} onChange={(e) => set("observations", e.target.value)} placeholder="Indicaciones adicionales..." />
      </div>
      <Button type="submit" disabled={createPrescription.isPending} className="w-full gap-2">
        <Pill className="w-4 h-4" />
        {createPrescription.isPending ? "Guardando..." : "Registrar Prescripción"}
      </Button>
    </form>
  );
}

export default function Prescriptions() {
  const [, setLocation] = useLocation();
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const patientIdParam = params.get("patientId");
  const patientId = patientIdParam ? parseInt(patientIdParam) : undefined;

  const [open, setOpen] = useState(!!patientId);
  const [search, setSearch] = useState("");

  const { data: patient } = trpc.patients.getById.useQuery(
    { id: patientId! },
    { enabled: !!patientId }
  );
  const { data: prescriptions, isLoading } = trpc.prescriptions.listByPatient.useQuery(
    { patientId: patientId! },
    { enabled: !!patientId }
  );

  const utils = trpc.useUtils();
  const deactivate = trpc.prescriptions.deactivate.useMutation({
    onSuccess: () => {
      utils.prescriptions.listByPatient.invalidate();
      toast.success("Prescripción desactivada");
    },
  });

  const filtered = prescriptions?.filter((p) =>
    p.medication.toLowerCase().includes(search.toLowerCase())
  );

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
              Prescripciones
            </h1>
            {patient && (
              <p className="text-muted-foreground text-sm mt-0.5">Paciente: {patient.fullName}</p>
            )}
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Nueva Prescripción
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Nueva Prescripción</DialogTitle>
              </DialogHeader>
              <NewPrescriptionForm patientId={patientId} onSuccess={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {patientId && (
          <>
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar medicamento..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-white border-border/60"
              />
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 bg-muted/50 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : !filtered || filtered.length === 0 ? (
              <Card className="border-dashed border-2 border-border/60">
                <CardContent className="flex flex-col items-center py-12">
                  <Pill className="w-12 h-12 text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground text-sm">Sin prescripciones registradas</p>
                  <Button className="mt-4 gap-2" size="sm" onClick={() => setOpen(true)}>
                    <Plus className="w-4 h-4" /> Agregar prescripción
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filtered.map((p) => (
                  <Card key={p.id} className={`border-border/60 shadow-sm ${!p.isActive ? "opacity-60" : ""}`}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-[oklch(0.92_0.08_145)] flex items-center justify-center">
                              <Pill className="w-4 h-4 text-[oklch(0.35_0.12_145)]" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{p.medication}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                                {p.isActive ? "Activa" : "Inactiva"}
                              </span>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3 text-xs text-muted-foreground mt-2 pl-10">
                            <div>
                              <span className="font-semibold text-foreground block">Dosis</span>
                              {p.dose}
                            </div>
                            <div>
                              <span className="font-semibold text-foreground block">Frecuencia</span>
                              {p.frequency}
                            </div>
                            <div>
                              <span className="font-semibold text-foreground block">Duración</span>
                              {p.duration}
                            </div>
                          </div>
                          {p.observations && (
                            <p className="text-xs text-muted-foreground mt-2 pl-10 italic">{p.observations}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2 pl-10">
                            Desde: {new Date(p.startDate).toLocaleDateString("es-MX")}
                          </p>
                        </div>
                        {p.isActive === 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-destructive hover:text-destructive"
                            onClick={() => deactivate.mutate({ id: p.id })}
                          >
                            Desactivar
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {!patientId && (
          <Card className="border-dashed border-2 border-border/60">
            <CardContent className="flex flex-col items-center py-16">
              <Pill className="w-14 h-14 text-muted-foreground/30 mb-4" />
              <p className="text-lg font-semibold text-muted-foreground">Gestión de Prescripciones</p>
              <p className="text-sm text-muted-foreground mt-1 text-center max-w-sm">
                Accede a las prescripciones desde el expediente de cada paciente, o crea una nueva prescripción aquí.
              </p>
              <Button className="mt-6 gap-2" onClick={() => setLocation("/patients")}>
                Ver Pacientes
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
