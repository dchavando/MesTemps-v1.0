import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Save, Stethoscope, Activity, Search } from "lucide-react";

// Catálogo CIE-10 simplificado para búsqueda rápida
const CIE10_CATALOG = [
  { code: "J06.9", desc: "Infección aguda de las vías respiratorias superiores, no especificada" },
  { code: "J00", desc: "Rinofaringitis aguda (resfriado común)" },
  { code: "J02.9", desc: "Faringitis aguda, no especificada" },
  { code: "J03.9", desc: "Amigdalitis aguda, no especificada" },
  { code: "J18.9", desc: "Neumonía, no especificada" },
  { code: "J20.9", desc: "Bronquitis aguda, no especificada" },
  { code: "K21.0", desc: "Enfermedad por reflujo gastroesofágico con esofagitis" },
  { code: "K29.7", desc: "Gastritis, no especificada" },
  { code: "K59.0", desc: "Estreñimiento" },
  { code: "K52.9", desc: "Gastroenteritis y colitis no infecciosas, no especificadas" },
  { code: "E11.9", desc: "Diabetes mellitus tipo 2, sin complicaciones" },
  { code: "E10.9", desc: "Diabetes mellitus tipo 1, sin complicaciones" },
  { code: "E78.5", desc: "Hiperlipidemia, no especificada" },
  { code: "E66.9", desc: "Obesidad, no especificada" },
  { code: "I10", desc: "Hipertensión esencial (primaria)" },
  { code: "I25.9", desc: "Enfermedad isquémica crónica del corazón, no especificada" },
  { code: "I50.9", desc: "Insuficiencia cardíaca, no especificada" },
  { code: "M54.5", desc: "Lumbago no especificado" },
  { code: "M79.3", desc: "Paniculitis, no especificada" },
  { code: "M25.5", desc: "Dolor en articulación" },
  { code: "N39.0", desc: "Infección de vías urinarias, sitio no especificado" },
  { code: "N18.9", desc: "Enfermedad renal crónica, no especificada" },
  { code: "F32.9", desc: "Episodio depresivo, no especificado" },
  { code: "F41.1", desc: "Trastorno de ansiedad generalizada" },
  { code: "G43.9", desc: "Migraña, no especificada" },
  { code: "G47.0", desc: "Trastornos del inicio y del mantenimiento del sueño (insomnio)" },
  { code: "L20.9", desc: "Dermatitis atópica, no especificada" },
  { code: "L50.9", desc: "Urticaria, no especificada" },
  { code: "Z00.0", desc: "Examen médico general" },
  { code: "Z30.0", desc: "Consulta para anticoncepción" },
];

export default function NewConsultation() {
  const params = useParams<{ id: string }>();
  const patientId = parseInt(params.id ?? "0");
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const [cie10Search, setCie10Search] = useState("");
  const [showCie10, setShowCie10] = useState(false);
  const [form, setForm] = useState({
    reason: "",
    cie10Code: "",
    cie10Description: "",
    clinicalNotes: "",
    treatment: "",
    consultationDate: new Date().toISOString().slice(0, 16),
  });
  const [vitals, setVitals] = useState({
    bloodPressureSystolic: "",
    bloodPressureDiastolic: "",
    heartRate: "",
    respiratoryRate: "",
    temperature: "",
    oxygenSaturation: "",
    weight: "",
    height: "",
    glucose: "",
  });

  const { data: patient } = trpc.patients.getById.useQuery({ id: patientId });

  const createConsultation = trpc.consultations.create.useMutation({
    onSuccess: async (consultation) => {
      if (consultation && hasVitals()) {
        await createVitals.mutateAsync({
          consultationId: consultation.id,
          patientId,
          bloodPressureSystolic: vitals.bloodPressureSystolic ? parseInt(vitals.bloodPressureSystolic) : undefined,
          bloodPressureDiastolic: vitals.bloodPressureDiastolic ? parseInt(vitals.bloodPressureDiastolic) : undefined,
          heartRate: vitals.heartRate ? parseInt(vitals.heartRate) : undefined,
          respiratoryRate: vitals.respiratoryRate ? parseInt(vitals.respiratoryRate) : undefined,
          temperature: vitals.temperature || undefined,
          oxygenSaturation: vitals.oxygenSaturation ? parseInt(vitals.oxygenSaturation) : undefined,
          weight: vitals.weight || undefined,
          height: vitals.height || undefined,
          glucose: vitals.glucose ? parseInt(vitals.glucose) : undefined,
        });
      }
      utils.consultations.listByPatient.invalidate({ patientId });
      utils.dashboard.stats.invalidate();
      toast.success("Consulta registrada correctamente");
      setLocation(`/patients/${patientId}`);
    },
    onError: () => toast.error("Error al registrar la consulta"),
  });

  const createVitals = trpc.vitalSigns.create.useMutation();

  const hasVitals = () => Object.values(vitals).some((v) => v !== "");

  const set = (field: string, val: string) => setForm((f) => ({ ...f, [field]: val }));
  const setV = (field: string, val: string) => setVitals((v) => ({ ...v, [field]: val }));

  const filteredCie10 = CIE10_CATALOG.filter(
    (item) =>
      item.code.toLowerCase().includes(cie10Search.toLowerCase()) ||
      item.desc.toLowerCase().includes(cie10Search.toLowerCase())
  ).slice(0, 8);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createConsultation.mutate({ ...form, patientId });
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setLocation(`/patients/${patientId}`)} className="rounded-full">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Nueva Consulta
            </h1>
            {patient && <p className="text-muted-foreground text-sm mt-0.5">Paciente: {patient.fullName}</p>}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Datos de la consulta */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[oklch(0.93_0.04_240)] flex items-center justify-center">
                  <Stethoscope className="w-4 h-4 text-[oklch(0.36_0.13_240)]" />
                </div>
                Datos de la Consulta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="consultationDate">Fecha y Hora *</Label>
                <Input id="consultationDate" type="datetime-local" required value={form.consultationDate} onChange={(e) => set("consultationDate", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reason">Motivo de Consulta *</Label>
                <Textarea id="reason" required rows={2} value={form.reason} onChange={(e) => set("reason", e.target.value)} placeholder="Describe el motivo principal de la consulta..." />
              </div>

              {/* CIE-10 */}
              <div className="space-y-1.5">
                <Label>Diagnóstico CIE-10</Label>
                <div className="relative">
                  <div className="flex gap-2">
                    <Input
                      value={form.cie10Code}
                      onChange={(e) => set("cie10Code", e.target.value.toUpperCase())}
                      placeholder="Código (ej: J06.9)"
                      className="w-32 font-mono"
                    />
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        value={cie10Search || form.cie10Description}
                        onChange={(e) => {
                          setCie10Search(e.target.value);
                          set("cie10Description", e.target.value);
                          setShowCie10(true);
                        }}
                        onFocus={() => setShowCie10(true)}
                        placeholder="Buscar diagnóstico CIE-10..."
                        className="pl-9"
                      />
                      {showCie10 && filteredCie10.length > 0 && (
                        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-border rounded-lg shadow-lg max-h-56 overflow-y-auto">
                          {filteredCie10.map((item) => (
                            <button
                              key={item.code}
                              type="button"
                              className="w-full text-left px-3 py-2.5 hover:bg-muted/60 transition-colors border-b border-border/40 last:border-0"
                              onClick={() => {
                                set("cie10Code", item.code);
                                set("cie10Description", item.desc);
                                setCie10Search("");
                                setShowCie10(false);
                              }}
                            >
                              <span className="font-mono text-xs font-semibold text-[oklch(0.36_0.13_240)]">{item.code}</span>
                              <span className="text-xs text-foreground ml-2">{item.desc}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="clinicalNotes">Notas Clínicas</Label>
                <Textarea id="clinicalNotes" rows={3} value={form.clinicalNotes} onChange={(e) => set("clinicalNotes", e.target.value)} placeholder="Observaciones, hallazgos físicos, evolución..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="treatment">Tratamiento Indicado</Label>
                <Textarea id="treatment" rows={2} value={form.treatment} onChange={(e) => set("treatment", e.target.value)} placeholder="Indicaciones de tratamiento..." />
              </div>
            </CardContent>
          </Card>

          {/* Signos vitales */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[oklch(0.92_0.08_145)] flex items-center justify-center">
                  <Activity className="w-4 h-4 text-[oklch(0.35_0.12_145)]" />
                </div>
                Signos Vitales
                <span className="text-xs font-normal text-muted-foreground ml-1">(opcional)</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Presión Sistólica (mmHg)</Label>
                  <Input type="number" value={vitals.bloodPressureSystolic} onChange={(e) => setV("bloodPressureSystolic", e.target.value)} placeholder="120" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Presión Diastólica (mmHg)</Label>
                  <Input type="number" value={vitals.bloodPressureDiastolic} onChange={(e) => setV("bloodPressureDiastolic", e.target.value)} placeholder="80" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Frec. Cardíaca (lpm)</Label>
                  <Input type="number" value={vitals.heartRate} onChange={(e) => setV("heartRate", e.target.value)} placeholder="72" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Frec. Respiratoria (rpm)</Label>
                  <Input type="number" value={vitals.respiratoryRate} onChange={(e) => setV("respiratoryRate", e.target.value)} placeholder="16" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Temperatura (°C)</Label>
                  <Input type="number" step="0.1" value={vitals.temperature} onChange={(e) => setV("temperature", e.target.value)} placeholder="36.5" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Saturación O₂ (%)</Label>
                  <Input type="number" value={vitals.oxygenSaturation} onChange={(e) => setV("oxygenSaturation", e.target.value)} placeholder="98" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Peso (kg)</Label>
                  <Input type="number" step="0.1" value={vitals.weight} onChange={(e) => setV("weight", e.target.value)} placeholder="70.0" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Talla (cm)</Label>
                  <Input type="number" step="0.1" value={vitals.height} onChange={(e) => setV("height", e.target.value)} placeholder="170.0" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Glucosa (mg/dL)</Label>
                  <Input type="number" value={vitals.glucose} onChange={(e) => setV("glucose", e.target.value)} placeholder="100" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3 justify-end pb-6">
            <Button type="button" variant="outline" onClick={() => setLocation(`/patients/${patientId}`)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createConsultation.isPending} className="gap-2">
              <Save className="w-4 h-4" />
              {createConsultation.isPending ? "Guardando..." : "Registrar Consulta"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
