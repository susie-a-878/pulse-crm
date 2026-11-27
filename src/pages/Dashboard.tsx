import { ArrowUpRight, CircleDollarSign, Plus, Target, Trophy, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { RevenueChart, StageBars } from "@/components/charts";
import { DealForm } from "@/components/forms";
import { TaskList } from "@/components/TaskList";
import { Avatar, Button, Card, CardHeader, Modal, PageHeader, StageBadge } from "@/components/ui";
import { useCrm } from "@/lib/crm-store";
import { computeMetrics } from "@/lib/metrics";
import { cn, formatMoney } from "@/lib/utils";

export function Dashboard({ onOpenPipeline }: { onOpenPipeline(): void }) {
  const { deals, contacts, tasks } = useCrm();
  const m = useMemo(() => computeMetrics(deals), [deals]);
  const [creating, setCreating] = useState(false);
  const contactName = (id: string | null) => contacts.find((c) => c.id === id)?.name ?? "No contact";

  const recent = [...deals].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);
  const openTasks = tasks.filter((t) => !t.done).length;

  const stats = [
    {
      label: "Pipeline value",
      value: formatMoney(m.pipelineValue),
      hint: `${m.openCount} open deals`,
      icon: Wallet,
      tone: "from-violet-600 to-indigo-500",
    },
    {
      label: "Revenue won",
      value: formatMoney(m.wonRevenue),
      hint: `${formatMoney(m.wonThisMonth)} this month`,
      icon: CircleDollarSign,
      tone: "from-pink-500 to-rose-400",
    },
    {
      label: "Win rate",
      value: `${Math.round(m.winRate * 100)}%`,
      hint: `${m.wonCount} deals won`,
      icon: Trophy,
      tone: "from-amber-500 to-orange-400",
    },
    {
      label: "Avg. deal size",
      value: formatMoney(m.avgDeal),
      hint: `${openTasks} open tasks`,
      icon: Target,
      tone: "from-emerald-500 to-teal-400",
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Your sales at a glance, updated live as deals move."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> New deal
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className={cn("relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg", tone)}>
            <Icon className="absolute -right-3 -top-3 h-20 w-20 opacity-15" />
            <p className="text-sm font-semibold text-white/85">{label}</p>
            <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
            <p className="mt-2 inline-flex rounded-lg bg-white/20 px-2 py-0.5 text-xs font-semibold">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Revenue" subtitle="Won deals · last 6 months" />
          <RevenueChart data={m.months} />
        </Card>
        <Card>
          <CardHeader
            title="Pipeline"
            subtitle="Deals per stage"
            action={
              <Button variant="ghost" size="sm" onClick={onOpenPipeline}>
                Open board <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <StageBars rows={m.byStage} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Recent deals" subtitle="Latest opportunities added" />
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">No deals yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((d) => (
                <li key={d.id} className="flex items-center gap-3 py-3">
                  <Avatar name={contactName(d.contact_id)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-800">{d.title}</p>
                    <p className="truncate text-xs text-slate-400">{contactName(d.contact_id)}</p>
                  </div>
                  <StageBadge stage={d.stage} />
                  <span className="w-24 text-right font-bold text-slate-900">{formatMoney(d.value)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title="Up next" subtitle="Your open tasks" />
          <TaskList compact />
        </Card>
      </div>

      <Modal open={creating} title="New deal" onClose={() => setCreating(false)}>
        <DealForm onDone={() => setCreating(false)} />
      </Modal>
    </>
  );
}
