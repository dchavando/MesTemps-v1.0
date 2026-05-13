import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Save, User, Phone, FileText, Heart } from "lucide-react";

export default function NewPatient() {
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const [form, setForm] = useState({
    fullName: "",
    age: "",
    sex: "" as "Masculino" | "Femenino" | "Otro" | "",
    curp: "",
    address: "",
    phone: "",
    email: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelation: "",
    medicalBackground: "",
    allergies: "",
    chronicDiseases: "",
  });

  const createPatient = trpc.patients.create.useMutation({
    onSuccess: (data) => {
      utils.patients.list.invalidate();
      toast.success("Paciente registrado correctamente");
      setLocation(`/patients/${data?.id}`);
    },
    onError: (err) => {
      toast.error(err.message.includes("curp") ? "Ya existe un paciente con esa CURP" : "Error al registrar paciente");
    },
  });

  const set = (field: string, val: string) => setForm((f) => ({ ...f, [field]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.sex) { toast.error("Selecciona el sexo del paciente"); return; }
    if (form.curp.length !== 18) { toast.error("La CURP debe tener exactamente 18 caracteres"); return; }
    createPatient.mutate({
      ...form,
      age: parseInt(form.age),
      sex: form.sex as "Masculino" | "Femenino" | "Otro",
      email: form.email || undefined,
    });
  };

  const Section = ({ icon: Icon, title }: { icon: any; title: string }) => (
    <div className="flex items-center gap-2 mb-4">
      <div className="w-7 h-7 rounded-lg bg-[oklch(0.93_0.04_240)] flex items-center justify-center">
        <Icon className="w-4 h-4 text-[oklch(0.36_0.13_240)]" />
      </div>
      <h3 className="font-semibold text-foreground">{title}</h3>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/patients")} className="rounded-full">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Nuevo Paciente
            </h1>
            <p className="text-muted-foreground text-sm">Todos los campos marcados son obligatorios</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Datos personales */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <Section icon={User} title="Datos Personales" />
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <Label htmlFor="fullName">Nombre Completo *</Label>
                <Input id="fullName" required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Nombre completo del paciente" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="age">Edad *</Label>
                <Input id="age" type="number" required min={0} max={150} value={form.age} onChange={(e) => set("age", e.target.value)} placeholder="Edad en años" />
              </div>
              <div className="space-y-1.5">
                <Label>Sexo *</Label>
                <Select value={form.sex} onValueChange={(v) => set("sex", v)} required>
                  <SelectTrigger><SelectValue placeholder="Seleccionar sexo" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Masculino">Masculino</SelectItem>
                    <SelectItem value="Femenino">Femenino</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="curp">CURP *</Label>
                <Input id="curp" required maxLength={18} minLength={18} value={form.curp} onChange={(e) => set("curp", e.target.value.toUpperCase())} placeholder="18 caracteres" className="font-mono uppercase" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Teléfono</Label>
                <Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="Número de teléfono" />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <Label htmlFor="address">Dirección *</Label>
                <Input id="address" required value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Dirección completa" />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="correo@ejemplo.com" />
              </div>
            </CardContent>
          </Card>

          {/* Contacto de emergencia */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <Section icon={Phone} title="Contacto de Emergencia" />
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <Label htmlFor="emergencyContactName">Nombre del Contacto *</Label>
                <Input id="emergencyContactName" required value={form.emergencyContactName} onChange={(e) => set("emergencyContactName", e.target.value)} placeholder="Nombre completo" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emergencyContactPhone">Teléfono de Emergencia *</Label>
                <Input id="emergencyContactPhone" required value={form.emergencyContactPhone} onChange={(e) => set("emergencyContactPhone", e.target.value)} placeholder="Número de teléfono" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emergencyContactRelation">Parentesco *</Label>
                <Input id="emergencyContactRelation" required value={form.emergencyContactRelation} onChange={(e) => set("emergencyContactRelation", e.target.value)} placeholder="Ej: Madre, Esposo, Hijo" />
              </div>
            </CardContent>
          </Card>

          {/* Antecedentes médicos */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <Section icon={Heart} title="Antecedentes Médicos" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="medicalBackground">Antecedentes Médicos *</Label>
                <Textarea id="medicalBackground" required rows={3} value={form.medicalBackground} onChange={(e) => set("medicalBackground", e.target.value)} placeholder="Describe los antecedentes médicos relevantes del paciente..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="allergies">Alergias</Label>
                <Textarea id="allergies" rows={2} value={form.allergies} onChange={(e) => set("allergies", e.target.value)} placeholder="Alergias conocidas (medicamentos, alimentos, etc.)" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chronicDiseases">Enfermedades Crónicas</Label>
                <Textarea id="chronicDiseases" rows={2} value={form.chronicDiseases} onChange={(e) => set("chronicDiseases", e.target.value)} placeholder="Enfermedades crónicas diagnosticadas" />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3 justify-end pb-6">
            <Button type="button" variant="outline" onClick={() => setLocation("/patients")}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createPatient.isPending} className="gap-2">
              <Save className="w-4 h-4" />
              {createPatient.isPending ? "Guardando..." : "Registrar Paciente"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
