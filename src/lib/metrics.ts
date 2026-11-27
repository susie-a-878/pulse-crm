import { STAGES, type Deal, type Stage } from "./types";

const OPEN_STAGES: Stage[] = ["lead", "qualified", "proposal", "negotiation"];

export function computeMetrics(deals: Deal[], now = new Date()) {
  const open = deals.filter((d) => OPEN_STAGES.includes(d.stage));
  const won = deals.filter((d) => d.stage === "won");
  const lost = deals.filter((d) => d.stage === "lost");
  const sum = (xs: Deal[]) => xs.reduce((acc, d) => acc + d.value, 0);

  const closedCount = won.length + lost.length;
  const winRate = closedCount === 0 ? 0 : won.length / closedCount;

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const wonThisMonth = sum(won.filter((d) => d.closed_at && new Date(d.closed_at) >= monthStart));

  // Revenue from won deals for the last 6 calendar months (oldest first).
  const months = Array.from({ length: 6 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    const value = sum(won.filter((d) => d.closed_at && new Date(d.closed_at) >= start && new Date(d.closed_at) < end));
    return { label: start.toLocaleDateString("en-US", { month: "short" }), value };
  });

  const byStage = STAGES.map((stage) => {
    const rows = deals.filter((d) => d.stage === stage);
    return { stage, count: rows.length, value: sum(rows) };
  });

  return {
    pipelineValue: sum(open),
    openCount: open.length,
    wonRevenue: sum(won),
    wonCount: won.length,
    wonThisMonth,
    winRate,
    avgDeal: won.length ? sum(won) / won.length : 0,
    months,
    byStage,
  };
}
