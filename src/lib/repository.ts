import type { SupabaseClient } from "@supabase/supabase-js";
import { buildSeedData } from "./seed";
import type { Contact, CrmData, Deal, NewContact, NewDeal, NewTask, Task } from "./types";
import { uid } from "./utils";

/** Storage backend used by the app. Two implementations: Supabase (real) and LocalStorage (demo). */
export interface Repository {
  load(): Promise<CrmData>;
  createContact(input: NewContact): Promise<Contact>;
  updateContact(id: string, patch: Partial<NewContact>): Promise<Contact>;
  deleteContact(id: string): Promise<void>;
  createDeal(input: NewDeal): Promise<Deal>;
  updateDeal(id: string, patch: Partial<NewDeal>): Promise<Deal>;
  deleteDeal(id: string): Promise<void>;
  createTask(input: NewTask): Promise<Task>;
  updateTask(id: string, patch: Partial<NewTask>): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  reset?(): Promise<CrmData>;
}

const isClosed = (stage: string) => stage === "won" || stage === "lost";

/* ----------------------------- Supabase ----------------------------- */

export function supabaseRepository(db: SupabaseClient): Repository {
  const unwrap = <T>({ data, error }: { data: T | null; error: { message: string } | null }): T => {
    if (error) throw new Error(error.message);
    return data as T;
  };

  return {
    async load() {
      const [contacts, deals, tasks] = await Promise.all([
        db.from("contacts").select("*").order("created_at", { ascending: false }),
        db.from("deals").select("*").order("created_at", { ascending: false }),
        db.from("tasks").select("*").order("due_date", { ascending: true }),
      ]);
      return {
        contacts: unwrap<Contact[]>(contacts),
        deals: unwrap<Deal[]>(deals).map((d) => ({ ...d, value: Number(d.value) })),
        tasks: unwrap<Task[]>(tasks),
      };
    },
    async createContact(input) {
      return unwrap<Contact>(await db.from("contacts").insert(input).select().single());
    },
    async updateContact(id, patch) {
      return unwrap<Contact>(await db.from("contacts").update(patch).eq("id", id).select().single());
    },
    async deleteContact(id) {
      unwrap(await db.from("contacts").delete().eq("id", id));
    },
    async createDeal(input) {
      const row = unwrap<Deal>(await db.from("deals").insert(input).select().single());
      return { ...row, value: Number(row.value) };
    },
    async updateDeal(id, patch) {
      const row = unwrap<Deal>(await db.from("deals").update(patch).eq("id", id).select().single());
      return { ...row, value: Number(row.value) };
    },
    async deleteDeal(id) {
      unwrap(await db.from("deals").delete().eq("id", id));
    },
    async createTask(input) {
      return unwrap<Task>(await db.from("tasks").insert(input).select().single());
    },
    async updateTask(id, patch) {
      return unwrap<Task>(await db.from("tasks").update(patch).eq("id", id).select().single());
    },
    async deleteTask(id) {
      unwrap(await db.from("tasks").delete().eq("id", id));
    },
  };
}

/* --------------------------- Local demo mode --------------------------- */

const STORAGE_KEY = "pulse-crm:v1";

let localInstance: Repository | null = null;

/** Shared demo-mode store. A single instance keeps in-memory state and localStorage in sync. */
export function localRepository(): Repository {
  localInstance ??= createLocalRepository();
  return localInstance;
}

function createLocalRepository(): Repository {
  let data: CrmData = { contacts: [], deals: [], tasks: [] };
  data = read() ?? write(buildSeedData());

  function read(): CrmData | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CrmData) : null;
    } catch {
      return null;
    }
  }
  function write(next: CrmData): CrmData {
    data = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable (private mode): keep data in memory */
    }
    return next;
  }
  const now = () => new Date().toISOString();

  function patchRow<T extends { id: string }>(rows: T[], id: string, patch: Partial<T>): [T[], T] {
    const current = rows.find((r) => r.id === id);
    if (!current) throw new Error("Record not found");
    const updated = { ...current, ...patch };
    return [rows.map((r) => (r.id === id ? updated : r)), updated];
  }

  return {
    async load() {
      return structuredClone(data);
    },
    async createContact(input) {
      const row: Contact = { ...input, id: uid(), created_at: now() };
      write({ ...data, contacts: [row, ...data.contacts] });
      return row;
    },
    async updateContact(id, patch) {
      const [contacts, row] = patchRow<Contact>(data.contacts, id, patch);
      write({ ...data, contacts });
      return row;
    },
    async deleteContact(id) {
      write({
        ...data,
        contacts: data.contacts.filter((c) => c.id !== id),
        deals: data.deals.map((d) => (d.contact_id === id ? { ...d, contact_id: null } : d)),
      });
    },
    async createDeal(input) {
      const row: Deal = { ...input, id: uid(), created_at: now(), closed_at: isClosed(input.stage) ? now() : null };
      write({ ...data, deals: [row, ...data.deals] });
      return row;
    },
    async updateDeal(id, patch) {
      const before = data.deals.find((d) => d.id === id);
      const extra: Partial<Deal> = {};
      if (patch.stage && before && patch.stage !== before.stage) {
        extra.closed_at = isClosed(patch.stage) ? now() : null;
      }
      const [deals, row] = patchRow<Deal>(data.deals, id, { ...patch, ...extra });
      write({ ...data, deals });
      return row;
    },
    async deleteDeal(id) {
      write({
        ...data,
        deals: data.deals.filter((d) => d.id !== id),
        tasks: data.tasks.map((t) => (t.deal_id === id ? { ...t, deal_id: null } : t)),
      });
    },
    async createTask(input) {
      const row: Task = { ...input, id: uid(), created_at: now() };
      write({ ...data, tasks: [...data.tasks, row] });
      return row;
    },
    async updateTask(id, patch) {
      const [tasks, row] = patchRow<Task>(data.tasks, id, patch);
      write({ ...data, tasks });
      return row;
    },
    async deleteTask(id) {
      write({ ...data, tasks: data.tasks.filter((t) => t.id !== id) });
    },
    async reset() {
      return structuredClone(write(buildSeedData()));
    },
  };
}
