import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { useLocation } from "wouter";
import {
  Users,
  Search,
  Plus,
  ChevronRight,
  User,
  FileText,
  Phone,
} from "lucide-react";

function PatientStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    activo: { label: "Activo", cls: "status-activo" },
    "en tratamiento": { label: "En tratamiento", cls: "status-tratamiento" },
    alta: { label: "Alta", cls: "status-alta" },
  };
  const s = map[status] ?? { label: status, cls: "bg-gray-100 text-gray-700" };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.cls}`}>
      {s.label}
    </span>
  );
}

export default function Patients() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const handleSearch = (val: string) => {
    setSearch(val);
    clearTimeout((window as any)._searchTimeout);
    (window as any)._searchTimeout = setTimeout(() => setDebouncedSearch(val), 350);
  };

  const { data: patients, isLoading } = trpc.patients.list.useQuery(
    { search: debouncedSearch || undefined },
    { keepPreviousData: true } as any
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Pacientes
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {patients?.length ?? 0} paciente{(patients?.length ?? 0) !== 1 ? "s" : ""} registrado{(patients?.length ?? 0) !== 1 ? "s" : ""}
            </p>
          </div>
          <Button onClick={() => setLocation("/patients/new")} className="gap-2">
            <Plus className="w-4 h-4" />
            Nuevo Paciente
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, CURP o número de expediente..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-white border-border/60"
          />
        </div>

        {/* Patient list */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 rounded-xl bg-muted/50 animate-pulse" />
            ))}
          </div>
        ) : !patients || patients.length === 0 ? (
          <Card className="border-dashed border-2 border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Users className="w-14 h-14 text-muted-foreground/30 mb-4" />
              <p className="text-lg font-semibold text-muted-foreground">
                {debouncedSearch ? "Sin resultados" : "No hay pacientes registrados"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {debouncedSearch ? "Intenta con otro término de búsqueda" : "Registra el primer paciente para comenzar"}
              </p>
              {!debouncedSearch && (
                <Button className="mt-6 gap-2" onClick={() => setLocation("/patients/new")}>
                  <Plus className="w-4 h-4" />
                  Registrar paciente
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {patients.map((patient) => (
              <Card
                key={patient.id}
                className="card-hover cursor-pointer border-border/60 shadow-sm"
                onClick={() => setLocation(`/patients/${patient.id}`)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[oklch(0.93_0.04_240)] flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-[oklch(0.36_0.13_240)]" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{patient.fullName}</p>
                        <p className="text-xs text-muted-foreground">{patient.age} años · {patient.sex}</p>
                      </div>
                    </div>
                    <PatientStatusBadge status={patient.status} />
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono">{patient.expedientNumber}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>CURP: {patient.curp}</span>
                    </div>
                    {patient.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{patient.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end mt-3 pt-3 border-t border-border/40">
                    <span className="text-xs text-[oklch(0.36_0.13_240)] font-medium flex items-center gap-1">
                      Ver expediente <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
