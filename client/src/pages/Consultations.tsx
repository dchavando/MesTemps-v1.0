import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, ClipboardList, Activity } from "lucide-react";

export default function Consultations() {
  const params = useParams<{ id: string }>();
  const consultationId = parseInt(params.id ?? "0");
  const [, setLocation] = useLocation();

  const { data: consultation, isLoading } = trpc.consultations.getById.useQuery(
    { id: consultationId },
    { enabled: consultationId > 0 }
  );
  const { data: vitals } = trpc.vitalSigns.listByConsultation.useQuery(
    { consultationId },
    { enabled: consultationId > 0 }
  );

  if (consultationId === 0) {
    return (
      <DashboardLayout>
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Expedientes Clínicos
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Accede al expediente de un paciente desde la sección de Pacientes.
            </p>
          </div>
          <Card className="border-dashed border-2 border-border/60">
            <CardContent className="flex flex-col items-center py-16">
              <ClipboardList className="w-14 h-14 text-muted-foreground/30 mb-4" />
              <p className="text-lg font-semibold text-muted-foreground">Selecciona un paciente</p>
              <p className="text-sm text-muted-foreground mt-1">Ve a la lista de pacientes para acceder a sus expedientes</p>
              <Button className="mt-6 gap-2" onClick={() => setLocation("/patients")}>
                Ver Pacientes
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto">
          <div className="h-40 bg-muted animate-pulse rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!consultation) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center py-20">
          <p className="text-muted-foreground">Consulta no encontrada</p>
          <Button className="mt-4" onClick={() => setLocation("/patients")}>Volver</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setLocation(`/patients/${consultation.patientId}`)} className="rounded-full">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Detalle de Consulta
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {new Date(consultation.consultationDate).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>

        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Motivo de Consulta</p>
              <p className="text-foreground">{consultation.reason}</p>
            </div>
            {consultation.cie10Code && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Diagnóstico CIE-10</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">{consultation.cie10Code}</Badge>
                  <span className="text-sm text-foreground">{consultation.cie10Description}</span>
                </div>
              </div>
            )}
            {consultation.clinicalNotes && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Notas Clínicas</p>
                <p className="text-foreground text-sm leading-relaxed">{consultation.clinicalNotes}</p>
              </div>
            )}
            {consultation.treatment && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Tratamiento</p>
                <p className="text-foreground text-sm leading-relaxed">{consultation.treatment}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {vitals && vitals.length > 0 && (
          <Card className="border-border/60 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-[oklch(0.35_0.12_145)]" />
                <p className="font-semibold text-sm">Signos Vitales</p>
              </div>
              {vitals.map((v) => (
                <div key={v.id} className="grid grid-cols-3 md:grid-cols-5 gap-3">
                  {v.bloodPressureSystolic && (
                    <div className="bg-muted/40 rounded-lg p-3 text-center">
                      <p className="text-xs text-muted-foreground">Presión</p>
                      <p className="font-bold text-sm">{v.bloodPressureSystolic}/{v.bloodPressureDiastolic}</p>
                      <p className="text-xs text-muted-foreground">mmHg</p>
                    </div>
                  )}
                  {v.heartRate && (
                    <div className="bg-muted/40 rounded-lg p-3 text-center">
                      <p className="text-xs text-muted-foreground">F. Cardíaca</p>
                      <p className="font-bold text-sm">{v.heartRate}</p>
                      <p className="text-xs text-muted-foreground">lpm</p>
                    </div>
                  )}
                  {v.temperature && (
                    <div className="bg-muted/40 rounded-lg p-3 text-center">
                      <p className="text-xs text-muted-foreground">Temperatura</p>
                      <p className="font-bold text-sm">{String(v.temperature)}</p>
                      <p className="text-xs text-muted-foreground">°C</p>
                    </div>
                  )}
                  {v.oxygenSaturation && (
                    <div className="bg-muted/40 rounded-lg p-3 text-center">
                      <p className="text-xs text-muted-foreground">SpO₂</p>
                      <p className="font-bold text-sm">{v.oxygenSaturation}%</p>
                    </div>
                  )}
                  {v.glucose && (
                    <div className="bg-muted/40 rounded-lg p-3 text-center">
                      <p className="text-xs text-muted-foreground">Glucosa</p>
                      <p className="font-bold text-sm">{v.glucose}</p>
                      <p className="text-xs text-muted-foreground">mg/dL</p>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
