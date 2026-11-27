import { Contact, KanbanSquare, LayoutDashboard, ListChecks, LogOut, Menu, Settings, Handshake } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Avatar } from "./ui";

export type Route = "dashboard" | "pipeline" | "deals" | "contacts" | "tasks" | "settings";

const NAV: { route: Route; label: string; icon: typeof LayoutDashboard }[] = [
  { route: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { route: "pipeline", label: "Pipeline", icon: KanbanSquare },
  { route: "deals", label: "Deals", icon: Handshake },
  { route: "contacts", label: "Contacts", icon: Contact },
  { route: "tasks", label: "Tasks", icon: ListChecks },
  { route: "settings", label: "Settings", icon: Settings },
];

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-pink-500 shadow-md shadow-violet-500/30">
        <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden>
          <path d="M8 34h12l6-14 11 26 7-16h12" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-lg font-extrabold tracking-tight text-slate-900">
        Pulse<span className="text-violet-600">CRM</span>
      </span>
    </div>
  );
}

export function Layout({ route, onNavigate, children }: { route: Route; onNavigate(r: Route): void; children: ReactNode }) {
  const { email, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const user = email ?? "demo@pulsecrm.app";

  const nav = (
    <nav className="space-y-1">
      {NAV.map(({ route: r, label, icon: Icon }) => (
        <button
          key={r}
          onClick={() => {
            onNavigate(r);
            setOpen(false);
          }}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
            route === r
              ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-md shadow-violet-500/25"
              : "text-slate-500 hover:bg-white hover:text-slate-800",
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
          {label}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fbf7ff] via-[#f6f7fd] to-[#eef6ff]">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200/70 bg-white/50 p-5 backdrop-blur lg:flex">
        <Logo />
        <div className="mt-8 flex-1">{nav}</div>
        <UserBox user={user} onSignOut={isDemoMode ? undefined : signOut} />
      </aside>

      {/* Top bar (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>
      {open && <div className="border-b border-slate-200 bg-white p-4 lg:hidden">{nav}</div>}

      <main className="px-4 py-6 sm:px-8 lg:ml-64 lg:py-8">
        {isDemoMode && (
          <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm text-violet-800">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
            <b>Demo mode</b> · data is stored in this browser. Add your Supabase keys to <code>.env.local</code> to go live.
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

function UserBox({ user, onSignOut }: { user: string; onSignOut?: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
      <Avatar name={user.split("@")[0]!.replace(/[._-]/g, " ")} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-slate-800">{user}</p>
        <p className="text-[11px] font-medium text-slate-400">{onSignOut ? "Signed in" : "Demo workspace"}</p>
      </div>
      {onSignOut && (
        <button onClick={onSignOut} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Sign out">
          <LogOut className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
