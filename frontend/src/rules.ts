import { PLANT_MAP } from "./plants";
import type { Plan } from "./api";

export type Insight = { id: string; level: "warn" | "tip" | "good"; title: string; body: string };

const name = (id: string) => PLANT_MAP[id]?.name ?? id;

export function analyzePlan(plan: Plan): Insight[] {
  const out: Insight[] = [];
  let cuc = 0, det = 0, empty = 0, happy = 0;
  const foePairs = new Set<string>();

  plan.boxes.forEach((box, b) => {
    const at = (r: number, c: number) => (r >= 0 && r < 8 && c >= 0 && c < 4 ? box.cells[r * 4 + c] : null);
    let bCuc = 0, bDet = 0, bPol = 0, heavy = 0, planted = 0;
    box.cells.forEach((id, i) => {
      if (!id || !PLANT_MAP[id]) { empty++; return; }
      const pl = PLANT_MAP[id];
      planted++;
      if (pl.cat === "cucurbit") bCuc++;
      if (pl.deterrent) bDet++;
      if (pl.pollinator) bPol++;
      if (pl.feeder === "heavy") heavy++;
      const r = Math.floor(i / 4), c = i % 4;
      [at(r, c + 1), at(r + 1, c)].forEach((n) => {
        if (!n || n === id || !PLANT_MAP[n]) return;
        if (pl.foes.includes(n) || PLANT_MAP[n].foes.includes(id)) foePairs.add(`${[id, n].sort().join("|")}|${b}`);
        else if (pl.friends.includes(n) || PLANT_MAP[n].friends.includes(id)) happy++;
      });
    });
    cuc += bCuc; det += bDet;
    if (bCuc > 0 && bDet === 0)
      out.push({ id: `nodet-${b}`, level: "warn", title: `${box.name}: squash with no bodyguards`, body: "Tuck in nasturtium, radish or marigold next to the squash family to help keep squash bugs away." });
    if (bCuc > 0 && bPol === 0)
      out.push({ id: `nopol-${b}`, level: "tip", title: `${box.name}: invite the bees`, body: "Add a pollinator flower (zinnia, borage, calendula, sunflower) so bees visit your squash." });
    if (planted >= 6 && heavy / planted > 0.6)
      out.push({ id: `hungry-${b}`, level: "warn", title: `${box.name} is a hungry box`, body: "Mostly heavy feeders here. Swap a few squares for peas or beans (they feed the soil), and side-dress with compost or worm tea." });
  });

  foePairs.forEach((k) => {
    const [a, c, b] = k.split("|");
    out.push({ id: `foe-${k}`, level: "warn", title: `${name(a)} & ${name(c)} don't get along`, body: `They're neighbors in ${plan.boxes[+b].name}. Try moving one a square or two away.` });
  });

  if (cuc > 8) out.push({ id: "cuc-many", level: "warn", title: `${cuc} squash-family squares`, body: "That's a lot of curcurbits — the squash bug buffet. Consider moving some to the ground or trimming a square or two." });
  if (cuc > 0 && det < Math.ceil(cuc / 2)) out.push({ id: "det-low", level: "tip", title: "More deterrents would help", body: `Aim for about 1 deterrent square for every 2 squash squares (you have ${det} for ${cuc}).` });
  else if (cuc > 0) out.push({ id: "det-ok", level: "good", title: "Squash bugs, beware!", body: `${det} deterrent squares are guarding ${cuc} squash-family squares.` });

  const all = [...plan.boxes.flatMap((b) => b.cells), ...plan.inground].filter(Boolean) as string[];
  const pepo = [...new Set(all.filter((id) => PLANT_MAP[id]?.species === "Cucurbita pepo"))];
  if (pepo.length >= 2)
    out.push({ id: "cross", level: "tip", title: "About cross-pollination", body: `${pepo.map(name).join(", ")} are all Cucurbita pepo, so bees can cross them. It only shows up in seeds you save or volunteer seedlings, not this year's fruit. Use fresh seed each year, or hand-pollinate and tape blossoms shut if you're saving seed. Cucumbers and melons never cross with squash.` });

  if (happy > 0) out.push({ id: "happy", level: "good", title: `${happy} happy companion pairs`, body: "These neighbors help each other grow, and you're making the most of every square." });
  if (empty > 0) out.push({ id: "empty", level: "tip", title: `${empty} open squares`, body: "Room for quick fillers like radish, lettuce or a marigold." });
  return out;
}

export function planSummary(plan: Plan): string {
  const boxes = plan.boxes.map((b) => {
    const counts: Record<string, number> = {};
    b.cells.forEach((c) => { if (c) counts[c] = (counts[c] || 0) + 1; });
    return `${b.name}: ${Object.entries(counts).map(([k, v]) => `${name(k)} x${v}sqft`).join(", ") || "empty"}`;
  });
  return `${plan.title}\n${boxes.join("\n")}\nIn ground: ${plan.inground.map(name).join(", ") || "none"}`;
}
