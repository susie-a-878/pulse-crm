export const STAGES = ["lead", "qualified", "proposal", "negotiation", "won", "lost"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_META: Record<Stage, { label: string; color: string; dot: string }> = {
  lead: { label: "Lead", color: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  qualified: { label: "Qualified", color: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  proposal: { label: "Proposal", color: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  negotiation: { label: "Negotiation", color: "bg-pink-50 text-pink-700 ring-pink-200", dot: "bg-pink-500" },
  won: { label: "Won", color: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  lost: { label: "Lost", color: "bg-slate-100 text-slate-600 ring-slate-200", dot: "bg-slate-400" },
};

export interface Contact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  title: string | null;
  created_at: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: Stage;
  contact_id: string | null;
  expected_close: string | null;
  closed_at: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  due_date: string | null;
  done: boolean;
  deal_id: string | null;
  created_at: string;
}

export type NewContact = Omit<Contact, "id" | "created_at">;
export type NewDeal = Omit<Deal, "id" | "created_at" | "closed_at">;
export type NewTask = Omit<Task, "id" | "created_at">;

export interface CrmData {
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
}
