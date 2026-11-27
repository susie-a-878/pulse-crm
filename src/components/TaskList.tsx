import { Check, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCrm } from "@/lib/crm-store";
import { cn, formatDate, todayISO } from "@/lib/utils";
import { Button, Input, Select } from "./ui";

/** Task list with inline add form. `compact` shows only open tasks (dashboard widget). */
export function TaskList({ compact = false }: { compact?: boolean }) {
  const { tasks, deals, addTask, editTask, removeTask } = useCrm();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(todayISO());
  const [dealId, setDealId] = useState("");

  const today = todayISO();
  const visible = [...tasks]
    .filter((t) => (compact ? !t.done : true))
    .sort((a, b) => Number(a.done) - Number(b.done) || (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"))
    .slice(0, compact ? 5 : undefined);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await addTask({ title: title.trim(), due_date: due || null, done: false, deal_id: dealId || null });
    setTitle("");
  }

  const dealTitle = (id: string | null) => deals.find((d) => d.id === id)?.title;

  return (
    <div>
      <form onSubmit={submit} className={cn("mb-4 flex flex-wrap gap-2", compact && "flex-nowrap")}>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task…" className="min-w-0 flex-1" aria-label="New task" />
        {!compact && (
          <>
            <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="w-40" aria-label="Due date" />
            <Select value={dealId} onChange={(e) => setDealId(e.target.value)} className="w-52" aria-label="Linked deal">
              <option value="">No deal</option>
              {deals.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </Select>
          </>
        )}
        <Button type="submit" aria-label="Add task" className="px-3">
          <Plus className="h-4 w-4" />
        </Button>
      </form>

      <ul className="space-y-2">
        {visible.map((t) => {
          const overdue = !t.done && t.due_date !== null && t.due_date < today;
          return (
            <li key={t.id} className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5">
              <button
                onClick={() => editTask(t.id, { done: !t.done })}
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition",
                  t.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 hover:border-violet-500",
                )}
                aria-label={t.done ? "Mark as not done" : "Mark as done"}
              >
                {t.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </button>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate text-sm font-semibold", t.done ? "text-slate-400 line-through" : "text-slate-700")}>
                  {t.title}
                </span>
                {dealTitle(t.deal_id) && <span className="block truncate text-xs text-slate-400">{dealTitle(t.deal_id)}</span>}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold",
                  overdue ? "bg-rose-50 text-rose-600" : t.due_date === today ? "bg-amber-50 text-amber-700" : "text-slate-400",
                )}
              >
                {t.due_date === today ? "Today" : formatDate(t.due_date).replace(/, \d{4}$/, "")}
              </span>
              {!compact && (
                <button
                  onClick={() => removeTask(t.id)}
                  className="rounded-md p-1 text-slate-300 opacity-0 transition hover:text-rose-500 group-hover:opacity-100"
                  aria-label="Delete task"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          );
        })}
        {visible.length === 0 && <li className="py-6 text-center text-sm text-slate-400">All caught up. Nothing due.</li>}
      </ul>
    </div>
  );
}
