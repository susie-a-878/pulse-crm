import { CalendarDays, GripVertical, Plus } from "lucide-react";
import { useState, type DragEvent } from "react";
import { DealForm } from "@/components/forms";
import { Avatar, Button, Modal, PageHeader } from "@/components/ui";
import { useCrm } from "@/lib/crm-store";
import { STAGES, STAGE_META, type Deal, type Stage } from "@/lib/types";
import { cn, formatCompactMoney, formatDate, formatMoney } from "@/lib/utils";

export function Pipeline() {
  const { deals, contacts, editDeal } = useCrm();
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<Stage | null>(null);
  const [editing, setEditing] = useState<Deal | null>(null);
  const [creatingIn, setCreatingIn] = useState<Stage | null>(null);

  const contact = (id: string | null) => contacts.find((c) => c.id === id);

  function onDrop(e: DragEvent, stage: Stage) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain") || dragId;
    setOverStage(null);
    setDragId(null);
    const deal = deals.find((d) => d.id === id);
    if (deal && deal.stage !== stage) void editDeal(deal.id, { stage });
  }

  return (
    <>
      <PageHeader
        title="Pipeline"
        subtitle="Drag deals between stages. Changes save instantly."
        actions={
          <Button onClick={() => setCreatingIn("lead")}>
            <Plus className="h-4 w-4" /> New deal
          </Button>
        }
      />

      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
        <div className="grid auto-cols-[minmax(270px,1fr)] grid-flow-col gap-4">
          {STAGES.map((stage) => {
            const rows = deals.filter((d) => d.stage === stage);
            const total = rows.reduce((a, d) => a + d.value, 0);
            return (
              <section
                key={stage}
                data-stage={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(stage);
                }}
                onDragLeave={() => setOverStage((s) => (s === stage ? null : s))}
                onDrop={(e) => onDrop(e, stage)}
                className={cn(
                  "flex min-h-[520px] flex-col rounded-2xl border border-slate-200/70 bg-white/60 p-3 transition",
                  overStage === stage && "border-violet-300 bg-violet-50/70 ring-4 ring-violet-100",
                )}
              >
                <header className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full", STAGE_META[stage].dot)} />
                    <h2 className="text-sm font-bold text-slate-800">{STAGE_META[stage].label}</h2>
                    <span className="rounded-md bg-slate-100 px-1.5 text-xs font-bold text-slate-500">{rows.length}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-400">{formatCompactMoney(total)}</span>
                </header>

                <div className="flex-1 space-y-2.5">
                  {rows.map((d) => {
                    const c = contact(d.contact_id);
                    return (
                      <article
                        key={d.id}
                        draggable
                        data-deal={d.title}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", d.id);
                          e.dataTransfer.effectAllowed = "move";
                          setDragId(d.id);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setOverStage(null);
                        }}
                        onClick={() => setEditing(d)}
                        className={cn(
                          "group cursor-grab rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing",
                          dragId === d.id && "opacity-40",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold leading-snug text-slate-800">{d.title}</p>
                          <GripVertical className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-400" />
                        </div>
                        <p className="mt-2 text-lg font-extrabold text-slate-900">{formatMoney(d.value)}</p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          {c ? (
                            <span className="flex min-w-0 items-center gap-1.5">
                              <Avatar name={c.name} size="sm" />
                              <span className="truncate text-xs font-semibold text-slate-500">{c.company ?? c.name}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">No contact</span>
                          )}
                          {d.expected_close && (
                            <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-400">
                              <CalendarDays className="h-3 w-3" />
                              {formatDate(d.expected_close).replace(/, \d{4}$/, "")}
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCreatingIn(stage)}
                  className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 py-2 text-xs font-semibold text-slate-400 transition hover:border-violet-300 hover:text-violet-600"
                >
                  <Plus className="h-3.5 w-3.5" /> Add deal
                </button>
              </section>
            );
          })}
        </div>
      </div>

      <Modal open={!!editing} title="Edit deal" onClose={() => setEditing(null)}>
        {editing && <DealForm deal={editing} onDone={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!creatingIn} title="New deal" onClose={() => setCreatingIn(null)}>
        {creatingIn && <DealForm defaultStage={creatingIn} onDone={() => setCreatingIn(null)} />}
      </Modal>
    </>
  );
}
