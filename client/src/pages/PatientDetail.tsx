import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation, useParams } from "wouter";
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  FileText,
  Heart,
  Plus,
  ClipboardList,
  Pill,
  CalendarClock,
  Activity,
  Thermometer,
  Droplets,
} from "lucide-react";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    activo: { label: "Activo", cls: "status-activo" },
    "en tratamiento": { label: "En tratamiento", cls: "status-tratamiento" },
    alta: { label: "Alta", cls: "status-alta" },
  };
  const s = map[status] ?? { label: status, cls: "bg-gray-100 text-gray-700" };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

export default function PatientDetail() {
  const params = useParams<{ id: string }>();
  const patientId = parseInt(params.id ?? "0");
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const { data: patient, isLoading } = trpc.patients.getById.useQuery({ id: patientId });
  const { data: consultations } = trpc.consultations.listByPatient.useQuery({ patientId });
  const { data: prescriptions } = trpc.prescriptions.listByPatient.useQuery({ patientId });
  const { data: appointments } = trpc.appointments.listByPatient.useQuery({ patientId });

  const updateStatus = trpc.patients.updateStatus.useMutation({
    onSuccess: () => {
      utils.patients.getById.invalidate({ id: patientId });
      toast.success("Estado actualizado");
    },
  });

  const deactivatePrescription = trpc.prescriptions.deactivate.useMutation({
    onSuccess: () => {
      utils.prescriptions.listByPatient.invalidate({ patientId });
      toast.success("Prescripción desactivada");
    },
  });

  const updateApptStatus = trpc.appointments.updateStatus.useMutation({
    onSuccess: () => {
      utils.appointments.listByPatient.invalidate({ patientId });
      toast.success("Estado de cita actualizado");
    },
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="h-40 bg-muted animate-pulse rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!patient) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground">Paciente no encontrado</p>
          <Button className="mt-4" onClick={() => setLocation("/patients")}>Volver</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/patients")} className="rounded-full">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                {patient.fullName}
              </h1>
              <StatusBadge status={patient.status} />
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">
              Expediente: <span className="font-mono font-medium">{patient.expedientNumber}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={patient.status}
              onValueChange={(v) => updateStatus.mutate({ id: patientId, status: v as any })}
            >
              <SelectTrigger className="w-44 h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="activo">Activo</SelectItem>
                <SelectItem value="en tratamiento">En tratamiento</SelectItem>
                <SelectItem value="alta">Alta</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Patient info card */}
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Edad:</span>
                  <span className="font-medium">{patient.age} años · {patient.sex}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">CURP:</span>
                  <span className="font-mono font-medium text-xs">{patient.curp}</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="text-foreground">{patient.address}</span>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Contacto de Emergencia</p>
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{patient.emergencyContactName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span>{patient.emergencyContactPhone}</span>
                </div>
                <div className="text-xs text-muted-foreground">Parentesco: {patient.emergencyContactRelation}</div>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Antecedentes</p>
                <p className="text-sm text-foreground leading-relaxed">{patient.medicalBackground}</p>
                {patient.allergies && (
                  <div>
                    <span className="text-xs font-semibold text-red-600">Alergias: </span>
                    <span className="text-xs text-foreground">{patient.allergies}</span>
                  </div>
                )}
                {patient.chronicDiseases && (
                  <div>
                    <span className="text-xs font-semibold text-orange-600">Crónicas: </span>
                    <span className="text-xs text-foreground">{patient.chronicDiseases}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="consultations">
          <TabsList className="bg-muted/60">
            <TabsTrigger value="consultations" className="gap-2">
              <ClipboardList className="w-4 h-4" />
              Consultas ({consultations?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="prescriptions" className="gap-2">
              <Pill className="w-4 h-4" />
              Prescripciones ({prescriptions?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="appointments" className="gap-2">
              <CalendarClock className="w-4 h-4" />
              Citas ({appointments?.length ?? 0})
            </TabsTrigger>
          </TabsList>

          {/* Consultas */}
          <TabsContent value="consultations" className="mt-4">
            <div className="flex justify-end mb-3">
              <Button size="sm" onClick={() => setLocation(`/patients/${patientId}/consultations/new`)} className="gap-2">
                <Plus className="w-4 h-4" />
                Nueva Consulta
              </Button>
            </div>
            {!consultations || consultations.length === 0 ? (
              <Card className="border-dashed border-2 border-border/60">
                <CardContent className="flex flex-col items-center py-10">
                  <ClipboardList className="w-10 h-10 text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground text-sm">Sin consultas registradas</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {consultations.map((c) => (
                  <Card key={c.id} className="border-border/60 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-sm">{c.reason}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {new Date(c.consultationDate).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                        {c.cie10Code && (
                          <Badge variant="outline" className="font-mono text-xs">
                            CIE-10: {c.cie10Code}
                          </Badge>
                        )}
                      </div>
                      {c.cie10Description && <p className="text-xs text-[oklch(0.36_0.13_240)] font-medium mb-2">{c.cie10Description}</p>}
                      {c.clinicalNotes && (
                        <div className="bg-muted/40 rounded-lg p-3 mt-2">
                          <p className="text-xs font-semibold text-muted-foreground mb-1">Notas clínicas</p>
                          <p className="text-sm text-foreground">{c.clinicalNotes}</p>
                        </div>
                      )}
                      {c.treatment && (
                        <div className="bg-[oklch(0.93_0.04_195)]/60 rounded-lg p-3 mt-2">
                          <p className="text-xs font-semibold text-[oklch(0.28_0.09_195)] mb-1">Tratamiento</p>
                          <p className="text-sm text-foreground">{c.treatment}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Prescripciones */}
          <TabsContent value="prescriptions" className="mt-4">
            <div className="flex justify-end mb-3">
              <Button size="sm" onClick={() => setLocation(`/prescriptions?patientId=${patientId}`)} className="gap-2">
                <Plus className="w-4 h-4" />
                Nueva Prescripción
              </Button>
            </div>
            {!prescriptions || prescriptions.length === 0 ? (
              <Card className="border-dashed border-2 border-border/60">
                <CardContent className="flex flex-col items-center py-10">
                  <Pill className="w-10 h-10 text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground text-sm">Sin prescripciones registradas</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {prescriptions.map((p) => (
                  <Card key={p.id} className={`border-border/60 shadow-sm ${!p.isActive ? "opacity-60" : ""}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-sm">{p.medication}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                              {p.isActive ? "Activa" : "Inactiva"}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground mt-2">
                            <div><span className="font-medium">Dosis:</span> {p.dose}</div>
                            <div><span className="font-medium">Frecuencia:</span> {p.frequency}</div>
                            <div><span className="font-medium">Duración:</span> {p.duration}</div>
                          </div>
                          {p.observations && <p className="text-xs text-muted-foreground mt-2 italic">{p.observations}</p>}
                        </div>
                        {p.isActive === 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-destructive hover:text-destructive ml-2"
                            onClick={() => deactivatePrescription.mutate({ id: p.id })}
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
          </TabsContent>

          {/* Citas */}
          <TabsContent value="appointments" className="mt-4">
            <div className="flex justify-end mb-3">
              <Button size="sm" onClick={() => setLocation(`/appointments?patientId=${patientId}`)} className="gap-2">
                <Plus className="w-4 h-4" />
                Nueva Cita
              </Button>
            </div>
            {!appointments || appointments.length === 0 ? (
              <Card className="border-dashed border-2 border-border/60">
                <CardContent className="flex flex-col items-center py-10">
                  <CalendarClock className="w-10 h-10 text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground text-sm">Sin citas registradas</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {appointments.map((a) => (
                  <Card key={a.id} className="border-border/60 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-sm">{a.reason}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {new Date(a.scheduledAt).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </p>
                          {a.notes && <p className="text-xs text-muted-foreground mt-1 italic">{a.notes}</p>}
                        </div>
                        <div className="flex items-center gap-2">
                          <Select
                            value={a.status}
                            onValueChange={(v) => updateApptStatus.mutate({ id: a.id, status: v as any })}
                          >
                            <SelectTrigger className="w-36 h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="programada">Programada</SelectItem>
                              <SelectItem value="completada">Completada</SelectItem>
                              <SelectItem value="cancelada">Cancelada</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
