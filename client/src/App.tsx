import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import PatientDetail from "./pages/PatientDetail";
import NewPatient from "./pages/NewPatient";
import Consultations from "./pages/Consultations";
import NewConsultation from "./pages/NewConsultation";
import Prescriptions from "./pages/Prescriptions";
import Appointments from "./pages/Appointments";
import Profile from "./pages/Profile";
import Login from "./pages/Login";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/login" component={Login} />
      <Route path="/patients" component={Patients} />
      <Route path="/patients/new" component={NewPatient} />
      <Route path="/patients/:id" component={PatientDetail} />
      <Route path="/patients/:id/consultations/new" component={NewConsultation} />
      <Route path="/consultations/:id" component={Consultations} />
      <Route path="/prescriptions" component={Prescriptions} />
      <Route path="/appointments" component={Appointments} />
      <Route path="/profile" component={Profile} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
