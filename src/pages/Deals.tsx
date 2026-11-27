import { ArrowDownUp, Handshake, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { DealForm } from "@/components/forms";
import { Avatar, Button, Card, EmptyState, Input, Modal, PageHeader, Select, StageBadge } from "@/components/ui";
import { useCrm } from "@/lib/crm-store";
import { STAGES, STAGE_META, type Deal, type Stage } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";

type SortKey = "created_at" | "value" | "expected_close" | "title";

export function Deals() {
  const { deals, contacts, removeDeal } = useCrm();
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | "all">("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "created_at", dir: -1 });
  const [editing, setEditing] = useState<Deal | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Deal | null>(null);

  const contactOf = (id: string | null) => contacts.find((c) => c.id === id);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals
      .filter((d) => stage === "all" || d.stage === stage)
      .filter((d) => {
        if (!q) return true;
        const c = contacts.find((x) => x.id === d.contact_id);
        return [d.title, c?.name, c?.company].some((v) => v?.toLowerCase().includes(q));
      })
      .sort((a, b) => {
        const av = a[sort.key] ?? "";
        const bv = b[sort.key] ?? "";
        return (av < bv ? -1 : av > bv ? 1 : 0) * sort.dir;
      });
  }, [deals, contacts, query, stage, sort]);

  const total = rows.reduce((a, d) => a + d.value, 0);
  const toggleSort = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : -1 }));

  const SortHead = ({ k, children, right }: { k: SortKey; children: string; right?: boolean }) => (
    <th className={right ? "text-right" : "text-left"}>
      <button onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 hover:text-slate-700">
        {children}
        <ArrowDownUp className={sort.key === k ? "h-3 w-3 text-violet-600" : "h-3 w-3 opacity-40"} />
      </button>
    </th>
  );

  return (
    <>
      <PageHeader
        title="Deals"
        subtitle={`${rows.length} deals · ${formatMoney(total)} total value`}
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> New deal
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search deals, contacts, companies…" className="pl-9" />
        </div>
        <Select value={stage} onChange={(e) => setStage(e.target.value as Stage | "all")} className="w-48" aria-label="Filter by stage">
          <option value="all">All stages</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {STAGE_META[s].label}
            </option>
          ))}
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Handshake className="h-6 w-6" />}
          title="No deals found"
          text={deals.length ? "Try a different search or stage filter." : "Create your first deal to start tracking your pipeline."}
          action={!deals.length && <Button onClick={() => setCreating(true)}>Create deal</Button>}
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-slate-100 text-xs font-bold uppercase tracking-wide text-slate-400 [&_th]:px-5 [&_th]:py-3">
              <tr>
                <SortHead k="title">Deal</SortHead>
                <th className="text-left">Contact</th>
                <th className="text-left">Stage</th>
                <SortHead k="expected_close">Close date</SortHead>
                <SortHead k="value" right>
                  Value
                </SortHead>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 [&_td]:px-5 [&_td]:py-3.5">
              {rows.map((d) => {
                const c = contactOf(d.contact_id);
                return (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="font-semibold text-slate-800">{d.title}</td>
                    <td>
                      {c ? (
                        <span className="flex items-center gap-2">
                          <Avatar name={c.name} size="sm" />
                          <span>
                            <span className="block font-medium text-slate-700">{c.name}</span>
                            <span className="block text-xs text-slate-400">{c.company}</span>
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td>
                      <StageBadge stage={d.stage} />
                    </td>
                    <td className="text-slate-500">{formatDate(d.closed_at ?? d.expected_close)}</td>
                    <td className="text-right font-bold text-slate-900">{formatMoney(d.value)}</td>
                    <td className="w-24">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setEditing(d)} aria-label={`Edit ${d.title}`}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(d)} aria-label={`Delete ${d.title}`}>
                          <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={creating} title="New deal" onClose={() => setCreating(false)}>
        <DealForm onDone={() => setCreating(false)} />
      </Modal>
      <Modal open={!!editing} title="Edit deal" onClose={() => setEditing(null)}>
        {editing && <DealForm deal={editing} onDone={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!confirmDelete} title="Delete deal?" onClose={() => setConfirmDelete(null)}>
        <p className="text-sm text-slate-600">
          <b>{confirmDelete?.title}</b> will be permanently removed. Linked tasks are kept.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirmDelete) void removeDeal(confirmDelete.id);
              setConfirmDelete(null);
            }}
          >
            Delete deal
          </Button>
        </div>
      </Modal>
    </>
  );
}
