import { PLANT_MAP } from "./plants";
import type { Plan, Settings } from "./api";

export type Task = { id: string; date: Date; title: string; detail: string; kind: "indoor" | "plant" | "harvest" | "care" | "bugs" };

const DAY = 86400000;
const md = (year: number, s: string) => {
  const [m, d] = s.split("-").map(Number);
  return new Date(year, m - 1, d);
};
const add = (d: Date, days: number) => new Date(d.getTime() + days * DAY);
const key = (d: Date) => `${d.getMonth() + 1}-${d.getDate()}`;

export function buildSchedule(plan: Plan, s: Settings): Task[] {
  const y = plan.year;
  const last = md(y, s.last_frost);
  const first = md(y, s.first_frost);
  const tasks: Task[] = [];
  const push = (t: Omit<Task, "id">, k: string) => tasks.push({ ...t, id: `${k}@${key(t.date)}` });

  const ids = [...new Set([...plan.boxes.flatMap((b) => b.cells), ...plan.inground].filter(Boolean) as string[])];
  let hasCuc = false, hasPotato = false;
  ids.forEach((id) => {
    const p = PLANT_MAP[id];
    if (!p) return;
    if (p.cat === "cucurbit") hasCuc = true;
    if (id === "potato") hasPotato = true;
    if (p.indoor > 0) push({ date: add(last, -p.indoor * 7), title: `Start ${p.name} seeds indoors`, detail: "Under lights, in a warm spot. Keep them evenly moist.", kind: "indoor" }, `in-${id}`);
    const outDate = add(last, p.out * 7);
    const transplant = p.indoor > 0;
    push({
      date: outDate,
      title: transplant ? `Transplant ${p.name}` : `Plant ${p.name}`,
      detail: transplant ? "Harden off for a week first. Add a scoop of Starter Mix 3-3-3 in each hole." : p.tip,
      kind: "plant",
    }, `out-${id}`);
    if (p.succ) {
      for (let i = 1; i <= 3; i++) {
        const d = add(outDate, p.succ * i);
        if (d.getMonth() < 7) push({ date: d, title: `Sow more ${p.name}`, detail: "A small succession sowing keeps the harvest coming.", kind: "plant" }, `succ-${id}-${i}`);
      }
    }
    const h = add(outDate, p.dth);
    if (h < add(first, 45)) push({ date: h, title: `${p.name} harvest begins`, detail: "Time to enjoy the fruits of your labor!", kind: "harvest" }, `har-${id}`);
  });

  push({ date: new Date(y, 0, 15), title: "Order seeds & plan the boxes", detail: "Cozy up with seed catalogs and sketch this year's garden.", kind: "care" }, "seeds");
  push({ date: add(last, -42), title: "Top-dress boxes with compost", detail: "An inch or two of compost wakes the soil up.", kind: "care" }, "compost");
  push({ date: add(last, 14), title: "Mulch with straw & leaves", detail: "Once the soil warms, mulch to hold moisture and feed the soil.", kind: "care" }, "mulch");
  for (let d = add(last, 21); d.getMonth() < 8; d = add(d, 21))
    push({ date: d, title: "Compost or worm tea feeding", detail: "Give the heavy feeders a drink of compost or worm tea.", kind: "care" }, "tea");
  if (hasCuc)
    for (let d = new Date(y, 5, 1); d.getMonth() < 8; d = add(d, 7))
      push({ date: d, title: "Squash bug patrol", detail: "Check leaf undersides for bronze egg clusters and scrape them off. Peek under boards at dawn.", kind: "bugs" }, "bugs");
  if (hasPotato) {
    const po = add(last, PLANT_MAP.potato.out * 7);
    push({ date: add(po, 21), title: "Hill the potatoes", detail: "Mound soil or straw around the stems, leaving the top leaves out.", kind: "care" }, "hill1");
    push({ date: add(po, 42), title: "Hill the potatoes again", detail: "More hilling means more potatoes.", kind: "care" }, "hill2");
  }
  push({ date: add(first, -7), title: "Frost is coming", detail: "Harvest tender crops or cover them for chilly nights.", kind: "care" }, "frost");
  push({ date: add(first, 7), title: "Put the beds to sleep", detail: "Plant a cover crop or blanket the boxes with leaves.", kind: "care" }, "cover");

  return tasks.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
