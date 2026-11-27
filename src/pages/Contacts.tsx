import { Building2, Mail, Pencil, Phone, Plus, Search, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { ContactForm } from "@/components/forms";
import { Avatar, Button, Card, EmptyState, Input, Modal, PageHeader, StageBadge } from "@/components/ui";
import { useCrm } from "@/lib/crm-store";
import type { Contact } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";

export function Contacts() {
  const { contacts, deals, removeContact } = useCrm();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Contact | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...contacts]
      .filter((c) => !q || [c.name, c.company, c.email, c.title].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [contacts, query]);

  const selected = contacts.find((c) => c.id === selectedId) ?? rows[0] ?? null;
  const dealsOf = (id: string) => deals.filter((d) => d.contact_id === id);
  const wonValue = (id: string) => dealsOf(id).filter((d) => d.stage === "won").reduce((a, d) => a + d.value, 0);

  return (
    <>
      <PageHeader
        title="Contacts"
        subtitle={`${contacts.length} people across ${new Set(contacts.map((c) => c.company).filter(Boolean)).size} companies`}
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> Add contact
          </Button>
        }
      />

      {contacts.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No contacts yet"
          text="Add the people you're selling to and link them to deals."
          action={<Button onClick={() => setCreating(true)}>Add contact</Button>}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
          <div>
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, company or email…" className="pl-9" />
            </div>
            <Card className="p-0">
              <ul className="divide-y divide-slate-100">
                {rows.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setSelectedId(c.id)}
                      className={cn(
                        "flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50",
                        selected?.id === c.id && "bg-violet-50/70",
                      )}
                    >
                      <Avatar name={c.name} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-slate-800">{c.name}</span>
                        <span className="block truncate text-xs text-slate-400">
                          {[c.title, c.company].filter(Boolean).join(" · ") || c.email}
                        </span>
                      </span>
                      <span className="hidden text-right sm:block">
                        <span className="block text-sm font-bold text-slate-800">{formatMoney(wonValue(c.id))}</span>
                        <span className="block text-xs text-slate-400">{dealsOf(c.id).length} deals</span>
                      </span>
                    </button>
                  </li>
                ))}
                {rows.length === 0 && <li className="px-5 py-8 text-center text-sm text-slate-400">No contacts match “{query}”.</li>}
              </ul>
            </Card>
          </div>

          {selected && (
            <Card className="h-fit xl:sticky xl:top-8">
              <div className="flex items-center gap-4">
                <Avatar name={selected.name} size="lg" />
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-extrabold text-slate-900">{selected.name}</h2>
                  <p className="truncate text-sm text-slate-500">{selected.title ?? "—"}</p>
                </div>
              </div>
              <dl className="mt-5 space-y-2.5 text-sm">
                <Detail icon={Building2} value={selected.company} />
                <Detail icon={Mail} value={selected.email} href={selected.email ? `mailto:${selected.email}` : undefined} />
                <Detail icon={Phone} value={selected.phone} href={selected.phone ? `tel:${selected.phone}` : undefined} />
              </dl>
              <h3 className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-slate-400">Deals</h3>
              <ul className="space-y-2">
                {dealsOf(selected.id).map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-700">{d.title}</span>
                      <span className="text-xs font-bold text-slate-500">{formatMoney(d.value)}</span>
                    </span>
                    <StageBadge stage={d.stage} />
                  </li>
                ))}
                {dealsOf(selected.id).length === 0 && <li className="text-sm text-slate-400">No deals linked yet.</li>}
              </ul>
              <div className="mt-6 flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => setEditing(selected)}>
                  <Pencil className="h-4 w-4" /> Edit
                </Button>
                <Button variant="danger" onClick={() => setConfirmDelete(selected)} aria-label="Delete contact">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      <Modal open={creating} title="Add contact" onClose={() => setCreating(false)}>
        <ContactForm onDone={() => setCreating(false)} />
      </Modal>
      <Modal open={!!editing} title="Edit contact" onClose={() => setEditing(null)}>
        {editing && <ContactForm contact={editing} onDone={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!confirmDelete} title="Delete contact?" onClose={() => setConfirmDelete(null)}>
        <p className="text-sm text-slate-600">
          <b>{confirmDelete?.name}</b> will be removed. Their deals stay in your pipeline without a contact.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirmDelete) void removeContact(confirmDelete.id);
              setSelectedId(null);
              setConfirmDelete(null);
            }}
          >
            Delete contact
          </Button>
        </div>
      </Modal>
    </>
  );
}

function Detail({ icon: Icon, value, href }: { icon: typeof Mail; value: string | null; href?: string }) {
  return (
    <div className="flex items-center gap-2.5 text-slate-600">
      <Icon className="h-4 w-4 shrink-0 text-slate-400" />
      {value ? (
        href ? (
          <a href={href} className="truncate font-medium text-violet-700 hover:underline">
            {value}
          </a>
        ) : (
          <span className="truncate font-medium">{value}</span>
        )
      ) : (
        <span className="text-slate-400">—</span>
      )}
    </div>
  );
}
