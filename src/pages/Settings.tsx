import { Database, Download, RotateCcw, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button, Card, CardHeader, Modal, PageHeader } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useCrm } from "@/lib/crm-store";
import { isDemoMode } from "@/lib/supabase";

export function Settings() {
  const { contacts, deals, tasks, canReset, resetDemo } = useCrm();
  const { email } = useAuth();
  const [confirmReset, setConfirmReset] = useState(false);

  function exportCsv() {
    const header = ["title", "value", "stage", "contact", "company", "expected_close", "closed_at"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = deals.map((d) => {
      const c = contacts.find((x) => x.id === d.contact_id);
      return [d.title, d.value, d.stage, c?.name, c?.company, d.expected_close, d.closed_at].map(esc).join(",");
    });
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `pulse-crm-deals-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Workspace, data and backend configuration." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Backend" subtitle={isDemoMode ? "Local demo mode" : "Connected to Supabase"} />
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
            {isDemoMode ? (
              <p>
                Data lives in this browser's local storage. To use a real database, create a Supabase project, run{" "}
                <code className="rounded bg-white px-1">supabase/migrations/001_init.sql</code>, and set{" "}
                <code className="rounded bg-white px-1">VITE_SUPABASE_URL</code> and <code className="rounded bg-white px-1">VITE_SUPABASE_ANON_KEY</code>.
              </p>
            ) : (
              <p>
                Signed in as <b>{email}</b>. Row Level Security ensures you only ever see your own contacts, deals and tasks.
              </p>
            )}
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" /> Per-user data isolation with Postgres RLS policies
          </div>
        </Card>

        <Card>
          <CardHeader title="Your data" subtitle={`${deals.length} deals · ${contacts.length} contacts · ${tasks.length} tasks`} />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Export deals (CSV)
            </Button>
            {canReset && (
              <Button variant="danger" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="h-4 w-4" /> Reset demo data
              </Button>
            )}
          </div>
        </Card>
      </div>

      <Modal open={confirmReset} title="Reset demo data?" onClose={() => setConfirmReset(false)}>
        <p className="text-sm text-slate-600">This replaces everything in the demo workspace with the original sample data.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              await resetDemo();
              setConfirmReset(false);
            }}
          >
            Reset
          </Button>
        </div>
      </Modal>
    </>
  );
}
