import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Layout, type Route } from "@/components/Layout";
import { AuthProvider, useAuth } from "@/lib/auth";
import { CrmProvider, useCrm } from "@/lib/crm-store";
import { localRepository, supabaseRepository } from "@/lib/repository";
import { supabase } from "@/lib/supabase";
import { Contacts } from "@/pages/Contacts";
import { Dashboard } from "@/pages/Dashboard";
import { Deals } from "@/pages/Deals";
import { Login } from "@/pages/Login";
import { Pipeline } from "@/pages/Pipeline";
import { Settings } from "@/pages/Settings";
import { Tasks } from "@/pages/Tasks";

const ROUTES: Route[] = ["dashboard", "pipeline", "deals", "contacts", "tasks", "settings"];
const routeFromHash = (): Route => {
  const r = window.location.hash.replace("#/", "") as Route;
  return ROUTES.includes(r) ? r : "dashboard";
};

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}

function Gate() {
  const { ready, session } = useAuth();
  const repo = useMemo(() => (supabase ? supabaseRepository(supabase) : localRepository()), []);

  if (!ready) return <Splash />;
  if (supabase && !session) return <Login />;
  return (
    <CrmProvider key={session?.user.id ?? "demo"} repo={repo}>
      <Shell />
    </CrmProvider>
  );
}

function Shell() {
  const [route, setRoute] = useState<Route>(routeFromHash);
  const { loading, error, clearError } = useCrm();

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (r: Route) => {
    window.location.hash = `/${r}`;
    setRoute(r);
  };

  const page = {
    dashboard: <Dashboard onOpenPipeline={() => navigate("pipeline")} />,
    pipeline: <Pipeline />,
    deals: <Deals />,
    contacts: <Contacts />,
    tasks: <Tasks />,
    settings: <Settings />,
  }[route];

  return (
    <Layout route={route} onNavigate={navigate}>
      {loading ? <Splash inline /> : page}
      {error && (
        <div role="alert" className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
          <span className="flex-1">{error}</span>
          <button onClick={clearError} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </Layout>
  );
}

function Splash({ inline = false }: { inline?: boolean }) {
  return (
    <div className={inline ? "flex h-64 items-center justify-center" : "flex min-h-screen items-center justify-center"}>
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" aria-label="Loading" />
    </div>
  );
}
