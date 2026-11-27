import { TaskList } from "@/components/TaskList";
import { Card, PageHeader } from "@/components/ui";
import { useCrm } from "@/lib/crm-store";
import { todayISO } from "@/lib/utils";

export function Tasks() {
  const { tasks } = useCrm();
  const today = todayISO();
  const open = tasks.filter((t) => !t.done);
  const overdue = open.filter((t) => t.due_date && t.due_date < today).length;
  const dueToday = open.filter((t) => t.due_date === today).length;

  return (
    <>
      <PageHeader title="Tasks" subtitle="Follow-ups, calls and to-dos linked to your deals." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Open" value={open.length} tone="text-violet-600" />
        <Stat label="Due today" value={dueToday} tone="text-amber-600" />
        <Stat label="Overdue" value={overdue} tone="text-rose-600" />
      </div>
      <Card>
        <TaskList />
      </Card>
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <Card className="py-4">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${tone}`}>{value}</p>
    </Card>
  );
}
