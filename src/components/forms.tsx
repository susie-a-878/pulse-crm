import { useState, type FormEvent } from "react";
import { useCrm } from "@/lib/crm-store";
import { STAGES, STAGE_META, type Contact, type Deal, type NewContact, type NewDeal, type Stage } from "@/lib/types";
import { Button, Field, Input, Select } from "./ui";

/* Deal form -------------------------------------------------------------------- */

export function DealForm({
  deal,
  defaultStage = "lead",
  onDone,
}: {
  deal?: Deal;
  defaultStage?: Stage;
  onDone(): void;
}) {
  const { contacts, addDeal, editDeal } = useCrm();
  const [title, setTitle] = useState(deal?.title ?? "");
  const [value, setValue] = useState(deal ? String(deal.value) : "");
  const [stage, setStage] = useState<Stage>(deal?.stage ?? defaultStage);
  const [contactId, setContactId] = useState(deal?.contact_id ?? "");
  const [expectedClose, setExpectedClose] = useState(deal?.expected_close ?? "");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const amount = Number(value);
    if (!title.trim()) return setError("Give the deal a name.");
    if (!Number.isFinite(amount) || amount < 0) return setError("Value must be a positive number.");
    const payload: NewDeal = {
      title: title.trim(),
      value: Math.round(amount * 100) / 100,
      stage,
      contact_id: contactId || null,
      expected_close: expectedClose || null,
    };
    if (deal) await editDeal(deal.id, payload);
    else await addDeal(payload);
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Deal name">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Customer portal MVP" autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Value (USD)">
          <Input type="number" min={0} step="1" value={value} onChange={(e) => setValue(e.target.value)} placeholder="5000" />
        </Field>
        <Field label="Stage">
          <Select value={stage} onChange={(e) => setStage(e.target.value as Stage)}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_META[s].label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Contact">
          <Select value={contactId} onChange={(e) => setContactId(e.target.value)}>
            <option value="">No contact</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.company ? ` · ${c.company}` : ""}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Expected close">
          <Input type="date" value={expectedClose} onChange={(e) => setExpectedClose(e.target.value)} />
        </Field>
      </div>
      {error && <p className="text-sm font-medium text-rose-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">{deal ? "Save changes" : "Create deal"}</Button>
      </div>
    </form>
  );
}

/* Contact form ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ contact, onDone }: { contact?: Contact; onDone(): void }) {
  const { addContact, editContact } = useCrm();
  const [form, setForm] = useState<NewContact>({
    name: contact?.name ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
    company: contact?.company ?? "",
    title: contact?.title ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof NewContact) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Name is required.");
    if (form.email && !EMAIL_RE.test(form.email)) return setError("That email address doesn't look right.");
    const clean = (v: string | null) => (v && v.trim() ? v.trim() : null);
    const payload: NewContact = {
      name: form.name.trim(),
      email: clean(form.email),
      phone: clean(form.phone),
      company: clean(form.company),
      title: clean(form.title),
    };
    if (contact) await editContact(contact.id, payload);
    else await addContact(payload);
    onDone();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Full name">
        <Input value={form.name} onChange={set("name")} placeholder="Jane Cooper" autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Company">
          <Input value={form.company ?? ""} onChange={set("company")} placeholder="Acme Corp" />
        </Field>
        <Field label="Job title">
          <Input value={form.title ?? ""} onChange={set("title")} placeholder="Head of Sales" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Email">
          <Input type="email" value={form.email ?? ""} onChange={set("email")} placeholder="jane@acme.com" />
        </Field>
        <Field label="Phone">
          <Input value={form.phone ?? ""} onChange={set("phone")} placeholder="+1 (555) 010-0000" />
        </Field>
      </div>
      {error && <p className="text-sm font-medium text-rose-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">{contact ? "Save changes" : "Add contact"}</Button>
      </div>
    </form>
  );
}
