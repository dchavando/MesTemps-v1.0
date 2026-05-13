import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { useState } from "react";
import { User, Stethoscope, Shield, Mail, Calendar } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const { data: meData, refetch } = trpc.auth.me.useQuery();
  const clinicalRole = (meData as any)?.clinicalRole ?? "Médico Familiar";
  const [selectedRole, setSelectedRole] = useState<string>(clinicalRole);

  const updateRole = trpc.auth.updateClinicalRole.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Rol actualizado correctamente");
    },
    onError: () => toast.error("Error al actualizar el rol"),
  });

  const handleSave = () => {
    updateRole.mutate({ clinicalRole: selectedRole as "Médico Familiar" | "Enfermera" });
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Mi Perfil
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Información de tu cuenta y configuración de rol</p>
        </div>

        {/* Profile card */}
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="h-16 w-16 ring-4 ring-[oklch(0.48_0.14_195)]/20">
                <AvatarFallback className="text-xl font-bold bg-[oklch(0.48_0.14_195)] text-white">
                  {user?.name?.charAt(0).toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {user?.name ?? "Usuario"}
                </h2>
                <Badge variant="secondary" className="mt-1">{clinicalRole}</Badge>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Correo electrónico</p>
                  <p className="text-sm font-medium">{user?.email ?? "—"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                <Stethoscope className="w-4 h-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Rol clínico actual</p>
                  <p className="text-sm font-medium">{clinicalRole}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                <Shield className="w-4 h-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Proveedor de autenticación</p>
                  <p className="text-sm font-medium">Manus OAuth</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Role configuration */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[oklch(0.93_0.04_240)] flex items-center justify-center">
                <User className="w-4 h-4 text-[oklch(0.36_0.13_240)]" />
              </div>
              Configurar Rol Clínico
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Selecciona tu rol dentro del consultorio. Este rol determina cómo apareces en el sistema.
            </p>
            <div className="space-y-2">
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Médico Familiar">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4" />
                      Médico Familiar
                    </div>
                  </SelectItem>
                  <SelectItem value="Enfermera">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Enfermera
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleSave}
              disabled={updateRole.isPending || selectedRole === clinicalRole}
              className="gap-2"
            >
              {updateRole.isPending ? "Guardando..." : "Guardar cambios"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
