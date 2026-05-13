import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import {
  Activity,
  CalendarClock,
  ClipboardList,
  Pill,
  Users,
  ArrowRight,
  Clock,
  TrendingUp,
} from "lucide-react";
import { useLocation } from "wouter";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    programada: "bg-blue-100 text-blue-700",
    completada: "bg-green-100 text-green-700",
    cancelada: "bg-red-100 text-red-700",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${map[status] ?? "bg-gray-100 text-gray-700"}`}>
      {status}
    </span>
  );
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: todayAppts } = trpc.dashboard.todayAppointments.useQuery();

  const statCards = [
    {
      title: "Total Pacientes",
      value: stats?.totalPatients ?? 0,
      icon: Users,
      color: "text-[oklch(0.36_0.13_240)]",
      bg: "bg-[oklch(0.93_0.04_240)]",
      link: "/patients",
    },
    {
      title: "Consultas Hoy",
      value: stats?.todayConsultations ?? 0,
      icon: ClipboardList,
      color: "text-[oklch(0.48_0.14_195)]",
      bg: "bg-[oklch(0.93_0.04_195)]",
      link: "/patients",
    },
    {
      title: "Prescripciones Activas",
      value: stats?.activePrescriptions ?? 0,
      icon: Pill,
      color: "text-[oklch(0.55_0.15_145)]",
      bg: "bg-[oklch(0.92_0.08_145)]",
      link: "/prescriptions",
    },
    {
      title: "Seguimientos Pendientes",
      value: stats?.pendingFollowups ?? 0,
      icon: CalendarClock,
      color: "text-[oklch(0.58_0.15_55)]",
      bg: "bg-[oklch(0.94_0.08_55)]",
      link: "/appointments",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Resumen del consultorio — {new Date().toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          <Button onClick={() => setLocation("/patients/new")} className="gap-2">
            <Users className="w-4 h-4" />
            Nuevo Paciente
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <Card
              key={card.title}
              className="card-hover cursor-pointer border-border/60 shadow-sm"
              onClick={() => setLocation(card.link)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {card.title}
                    </p>
                    <p className="text-3xl font-bold mt-2 text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                      {statsLoading ? "—" : card.value}
                    </p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3">
                  <TrendingUp className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Ver detalles</span>
                  <ArrowRight className="w-3 h-3 text-muted-foreground ml-auto" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Today's appointments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[oklch(0.48_0.14_195)]" />
                  Citas de Hoy
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setLocation("/appointments")} className="text-xs gap-1">
                  Ver todas <ArrowRight className="w-3 h-3" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {!todayAppts || todayAppts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <CalendarClock className="w-10 h-10 text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground">No hay citas programadas para hoy</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayAppts.slice(0, 5).map((appt) => (
                    <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[oklch(0.93_0.04_195)] flex items-center justify-center">
                          <Activity className="w-4 h-4 text-[oklch(0.48_0.14_195)]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Paciente #{appt.patientId}</p>
                          <p className="text-xs text-muted-foreground">{appt.reason}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <StatusBadge status={appt.status} />
                        <span className="text-xs text-muted-foreground">
                          {new Date(appt.scheduledAt).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 text-[oklch(0.55_0.15_145)]" />
                Acciones Rápidas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: "Registrar nuevo paciente", icon: Users, path: "/patients/new", color: "text-[oklch(0.36_0.13_240)]", bg: "bg-[oklch(0.93_0.04_240)]" },
                { label: "Ver lista de pacientes", icon: ClipboardList, path: "/patients", color: "text-[oklch(0.48_0.14_195)]", bg: "bg-[oklch(0.93_0.04_195)]" },
                { label: "Gestionar prescripciones", icon: Pill, path: "/prescriptions", color: "text-[oklch(0.55_0.15_145)]", bg: "bg-[oklch(0.92_0.08_145)]" },
                { label: "Programar seguimiento", icon: CalendarClock, path: "/appointments", color: "text-[oklch(0.58_0.15_55)]", bg: "bg-[oklch(0.94_0.08_55)]" },
              ].map((action) => (
                <button
                  key={action.path}
                  onClick={() => setLocation(action.path)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted/60 transition-colors text-left group"
                >
                  <div className={`w-8 h-8 rounded-lg ${action.bg} flex items-center justify-center shrink-0`}>
                    <action.icon className={`w-4 h-4 ${action.color}`} />
                  </div>
                  <span className="text-sm font-medium text-foreground">{action.label}</span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
