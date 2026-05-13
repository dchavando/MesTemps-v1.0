import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Stethoscope, Shield, Activity } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Login() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && user) setLocation("/");
  }, [user, loading, setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[oklch(0.18_0.04_240)] via-[oklch(0.21_0.045_240)] to-[oklch(0.15_0.03_240)]">
      <div className="flex flex-col items-center gap-8 p-10 max-w-md w-full mx-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-[oklch(0.48_0.14_195)] flex items-center justify-center shadow-lg shadow-[oklch(0.48_0.14_195)]/30">
            <Stethoscope className="w-10 h-10 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Sistema Clínico
            </h1>
            <p className="text-white/60 text-sm mt-2">
              Gestión de expedientes médicos
            </p>
          </div>
        </div>

        <div className="w-full space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
            <Shield className="w-5 h-5 text-[oklch(0.48_0.14_195)] shrink-0" />
            <p className="text-white/70 text-xs">Acceso seguro con autenticación Manus OAuth</p>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
            <Activity className="w-5 h-5 text-[oklch(0.55_0.15_145)] shrink-0" />
            <p className="text-white/70 text-xs">Disponible para Médico Familiar y Enfermera</p>
          </div>
        </div>

        <Button
          onClick={() => { window.location.href = getLoginUrl(); }}
          size="lg"
          className="w-full bg-[oklch(0.48_0.14_195)] hover:bg-[oklch(0.42_0.14_195)] text-white shadow-lg h-12 text-base font-semibold"
        >
          Iniciar sesión
        </Button>
      </div>
    </div>
  );
}
