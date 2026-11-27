import type { Contact, CrmData, Deal, Stage, Task } from "./types";
import { uid } from "./utils";

/** Sample data for demo mode. Dates are relative to "now" so the dashboard always looks current. */
export function buildSeedData(now = new Date()): CrmData {
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
  const dateIn = (n: number) => new Date(now.getTime() + n * 86_400_000).toISOString().slice(0, 10);

  const people: Array<[string, string, string, string]> = [
    ["Olivia Bennett", "Acme Corp", "Head of Operations", "olivia@acme.example"],
    ["Marcus Lee", "Nova Health", "CTO", "marcus@novahealth.example"],
    ["Priya Shah", "Bright Labs", "Founder", "priya@brightlabs.example"],
    ["Daniel Ortiz", "Summit Realty", "Sales Director", "daniel@summitrealty.example"],
    ["Emma Collins", "Greenleaf Foods", "Marketing Lead", "emma@greenleaf.example"],
    ["Noah Fischer", "Atlas Logistics", "VP Engineering", "noah@atlaslogistics.example"],
    ["Sofia Rossi", "Lumen Studio", "Creative Director", "sofia@lumen.example"],
    ["Ethan Brooks", "Peak Fitness", "Owner", "ethan@peakfitness.example"],
  ];

  const contacts: Contact[] = people.map(([name, company, title, email], i) => ({
    id: uid(),
    name,
    company,
    title,
    email,
    phone: `+1 (555) 01${String(10 + i).padStart(2, "0")}`,
    created_at: daysAgo(170 - i * 12),
  }));

  const c = (i: number) => contacts[i % contacts.length]!.id;

  const dealRows: Array<[string, number, Stage, number, number, number | null]> = [
    // title, value, stage, contactIdx, createdDaysAgo, closedDaysAgo
    ["Enterprise CRM rollout", 12400, "won", 0, 160, 140],
    ["Patient portal MVP", 8900, "won", 1, 150, 118],
    ["Marketing site redesign", 3200, "won", 2, 130, 95],
    ["Listings dashboard", 6400, "won", 3, 110, 70],
    ["Loyalty app", 5100, "won", 4, 90, 48],
    ["Fleet tracking SaaS", 14800, "won", 5, 75, 21],
    ["Booking system", 4200, "won", 7, 40, 6],
    ["Brand portal", 2600, "lost", 6, 100, 60],
    ["AI support chatbot", 7600, "negotiation", 1, 30, null],
    ["Inventory automation", 9800, "negotiation", 5, 26, null],
    ["Client onboarding app", 5400, "proposal", 3, 20, null],
    ["Subscription billing", 6900, "proposal", 0, 16, null],
    ["Member dashboard", 3800, "qualified", 7, 12, null],
    ["Recipe & ordering app", 4600, "qualified", 4, 9, null],
    ["Portfolio CMS", 2400, "lead", 6, 5, null],
    ["Analytics reporting", 7200, "lead", 2, 3, null],
    ["Partner referral portal", 5600, "lead", 1, 1, null],
  ];

  const deals: Deal[] = dealRows.map(([title, value, stage, ci, created, closed], i) => ({
    id: uid(),
    title,
    value,
    stage,
    contact_id: c(ci),
    expected_close: closed === null ? dateIn(7 + i * 3) : null,
    closed_at: closed === null ? null : daysAgo(closed),
    created_at: daysAgo(created),
  }));

  const dealId = (title: string) => deals.find((d) => d.title === title)?.id ?? null;

  const tasks: Task[] = [
    ["Send revised proposal to Nova Health", 0, "AI support chatbot", false],
    ["Demo call with Atlas Logistics", 1, "Inventory automation", false],
    ["Follow up on onboarding app pricing", 2, "Client onboarding app", false],
    ["Collect requirements from Peak Fitness", 4, "Member dashboard", false],
    ["Kick-off notes for booking system", -2, "Booking system", true],
  ].map(([title, due, deal, done]) => ({
    id: uid(),
    title: title as string,
    due_date: dateIn(due as number),
    done: done as boolean,
    deal_id: dealId(deal as string),
    created_at: daysAgo(3),
  }));

  return { contacts, deals, tasks };
}
