import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Repository } from "./repository";
import type { Contact, CrmData, Deal, NewContact, NewDeal, NewTask, Task } from "./types";

interface CrmContextValue extends CrmData {
  loading: boolean;
  error: string | null;
  clearError(): void;
  addContact(input: NewContact): Promise<void>;
  editContact(id: string, patch: Partial<NewContact>): Promise<void>;
  removeContact(id: string): Promise<void>;
  addDeal(input: NewDeal): Promise<void>;
  editDeal(id: string, patch: Partial<NewDeal>): Promise<void>;
  removeDeal(id: string): Promise<void>;
  addTask(input: NewTask): Promise<void>;
  editTask(id: string, patch: Partial<NewTask>): Promise<void>;
  removeTask(id: string): Promise<void>;
  canReset: boolean;
  resetDemo(): Promise<void>;
}

const CrmContext = createContext<CrmContextValue | null>(null);

const EMPTY: CrmData = { contacts: [], deals: [], tasks: [] };

export function CrmProvider({ repo, children }: { repo: Repository; children: ReactNode }) {
  const [data, setData] = useState<CrmData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    repo
      .load()
      .then((d) => alive && setData(d))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [repo]);

  /** Apply a change instantly, persist it, and roll back if the backend rejects it. */
  const mutate = useCallback(
    async <T,>(optimistic: (d: CrmData) => CrmData, persist: () => Promise<T>, reconcile?: (d: CrmData, saved: T) => CrmData) => {
      let snapshot: CrmData = EMPTY;
      setData((d) => {
        snapshot = d;
        return optimistic(d);
      });
      try {
        const saved = await persist();
        if (reconcile) setData((d) => reconcile(d, saved));
      } catch (e) {
        setData(snapshot);
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    },
    [],
  );

  const tempId = () => "tmp-" + Math.random().toString(36).slice(2);
  const nowIso = () => new Date().toISOString();
  const swap = <T extends { id: string }>(rows: T[], id: string, row: T) => rows.map((r) => (r.id === id ? row : r));

  const value = useMemo<CrmContextValue>(
    () => ({
      ...data,
      loading,
      error,
      clearError: () => setError(null),

      addContact: (input) => {
        const id = tempId();
        return mutate<Contact>(
          (d) => ({ ...d, contacts: [{ ...input, id, created_at: nowIso() }, ...d.contacts] }),
          () => repo.createContact(input),
          (d, saved) => ({ ...d, contacts: swap(d.contacts, id, saved) }),
        );
      },
      editContact: (id, patch) =>
        mutate<Contact>(
          (d) => ({ ...d, contacts: d.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) }),
          () => repo.updateContact(id, patch),
          (d, saved) => ({ ...d, contacts: swap(d.contacts, id, saved) }),
        ),
      removeContact: (id) =>
        mutate(
          (d) => ({
            ...d,
            contacts: d.contacts.filter((c) => c.id !== id),
            deals: d.deals.map((x) => (x.contact_id === id ? { ...x, contact_id: null } : x)),
          }),
          () => repo.deleteContact(id),
        ),

      addDeal: (input) => {
        const id = tempId();
        const closed = input.stage === "won" || input.stage === "lost";
        return mutate<Deal>(
          (d) => ({ ...d, deals: [{ ...input, id, created_at: nowIso(), closed_at: closed ? nowIso() : null }, ...d.deals] }),
          () => repo.createDeal(input),
          (d, saved) => ({ ...d, deals: swap(d.deals, id, saved) }),
        );
      },
      editDeal: (id, patch) =>
        mutate<Deal>(
          (d) => ({ ...d, deals: d.deals.map((x) => (x.id === id ? { ...x, ...patch } : x)) }),
          () => repo.updateDeal(id, patch),
          (d, saved) => ({ ...d, deals: swap(d.deals, id, saved) }),
        ),
      removeDeal: (id) =>
        mutate(
          (d) => ({
            ...d,
            deals: d.deals.filter((x) => x.id !== id),
            tasks: d.tasks.map((t) => (t.deal_id === id ? { ...t, deal_id: null } : t)),
          }),
          () => repo.deleteDeal(id),
        ),

      addTask: (input) => {
        const id = tempId();
        return mutate<Task>(
          (d) => ({ ...d, tasks: [...d.tasks, { ...input, id, created_at: nowIso() }] }),
          () => repo.createTask(input),
          (d, saved) => ({ ...d, tasks: swap(d.tasks, id, saved) }),
        );
      },
      editTask: (id, patch) =>
        mutate<Task>(
          (d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }),
          () => repo.updateTask(id, patch),
          (d, saved) => ({ ...d, tasks: swap(d.tasks, id, saved) }),
        ),
      removeTask: (id) =>
        mutate(
          (d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }),
          () => repo.deleteTask(id),
        ),

      canReset: typeof repo.reset === "function",
      resetDemo: async () => {
        if (!repo.reset) return;
        setData(await repo.reset());
      },
    }),
    [data, loading, error, mutate, repo],
  );

  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>;
}

export function useCrm() {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error("useCrm must be used inside <CrmProvider>");
  return ctx;
}
