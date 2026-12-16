import { ThemeColors } from "./theme";

export type Cat = "vegetable" | "herb" | "flower" | "fruit" | "cucurbit";
export type Feeder = "heavy" | "medium" | "light" | "giver";

export type Plant = {
  id: string;
  name: string;
  abbr: string;
  cat: Cat;
  perSq: number; // plants per 1 sq ft (fractions = needs several squares)
  feeder: Feeder;
  indoor: number; // weeks before last frost to start indoors (0 = sow/buy starts)
  out: number; // weeks relative to last frost to plant outside
  dth: number; // days from planting out to first harvest
  succ?: number; // succession sow every N days
  friends: string[];
  foes: string[];
  tip: string;
  deterrent?: boolean; // helps keep squash bugs away
  pollinator?: boolean;
  species?: string; // cucurbits only
};

const p = (
  id: string, name: string, abbr: string, cat: Cat, perSq: number, feeder: Feeder, indoor: number, out: number,
  dth: number, friends: string, foes: string, tip: string, extra: Partial<Plant> = {},
): Plant => ({
  id, name, abbr, cat, perSq, feeder, indoor, out, dth, tip,
  friends: friends ? friends.split(" ") : [], foes: foes ? foes.split(" ") : [], ...extra,
});

const PEPO = "Cucurbita pepo";
const SQ_FRIENDS = "nasturtium radish marigold borage corn beans peas dill sunflower";

export const PLANTS: Plant[] = [
  p("tomato", "Sweet Cherry Tomato", "Tom", "vegetable", 1, "heavy", 7, 1, 60, "basil marigold carrot onion chives parsley borage nasturtium calendula thyme", "potato corn kale broccoli dill", "Sungold & Sun Sugar are the sweet ones. Stake early, pinch suckers, Starter Mix at transplant."),
  p("roma", "Roma Tomato", "Rom", "vegetable", 1, "heavy", 7, 1, 75, "basil marigold carrot onion chives parsley borage", "potato corn kale broccoli dill", "Great for sauce. Water deeply and evenly to avoid blossom end rot."),
  p("pepper", "Sweet Pepper", "Pep", "vegetable", 1, "medium", 9, 2, 70, "basil onion marigold carrot tomato", "kale broccoli", "Loves heat. Wait until nights stay above 50°F."),
  p("poblano", "Poblano Pepper", "Pob", "vegetable", 1, "medium", 9, 2, 75, "basil onion marigold carrot tomato", "kale broccoli", "Mild heat. Harvest green or let ripen red."),
  p("eggplant", "Eggplant", "Egg", "vegetable", 1, "heavy", 9, 3, 75, "beans marigold thyme pepper", "potato", "Cover with row cloth early to stop flea beetles."),
  p("carrot", "Carrot", "Car", "vegetable", 16, "light", 0, -3, 70, "tomato onion chives rosemary sage peas lettuce radish", "dill", "Keep seed bed moist until sprouting. Thin to 3\" apart.", { succ: 21 }),
  p("potato", "Potato", "Pot", "vegetable", 1, "heavy", 0, -3, 90, "beans corn kale garlic chives parsley onion marigold", "tomato roma cucumber zucchini squash pumpkin sunflower melon watermelon spaghetti eggplant", "Space hogs! Try a grow bag or a deep box, and hill soil as they grow."),
  p("onion", "Onion", "On", "vegetable", 9, "medium", 10, -4, 100, "carrot tomato lettuce kale pepper", "peas beans", "Tuck along edges — a great pest-confusing filler."),
  p("garlic", "Garlic", "Gar", "vegetable", 9, "medium", 0, -30, 270, "tomato potato carrot kale strawberry", "peas beans", "Plant cloves 2–3\" deep in fall (her own note!)."),
  p("lettuce", "Lettuce", "Let", "vegetable", 4, "light", 0, -4, 45, "carrot radish onion chives cucumber strawberry", "", "Sow a little every 2 weeks for a steady salad.", { succ: 14 }),
  p("spinach", "Spinach", "Spi", "vegetable", 9, "medium", 0, -5, 40, "strawberry peas radish", "potato", "Cool-season — bolts in heat."),
  p("kale", "Kale", "Kal", "vegetable", 1, "heavy", 6, -3, 55, "onion potato rosemary sage thyme dill", "tomato strawberry", "Pick outer leaves and it keeps going all season."),
  p("arugula", "Arugula", "Aru", "vegetable", 4, "light", 0, -4, 35, "lettuce carrot", "", "Fast and peppery. Succession sow.", { succ: 14 }),
  p("broccoli", "Broccoli", "Bro", "vegetable", 1, "heavy", 6, -2, 60, "onion rosemary sage thyme dill", "tomato strawberry pepper", "Harvest the main head before flowers open."),
  p("radish", "Radish", "Rad", "vegetable", 16, "light", 0, -4, 28, "cucumber squash zucchini carrot lettuce peas", "", "Let a few go to flower near squash — a classic squash bug deterrent.", { succ: 14, deterrent: true }),
  p("peas", "Peas", "Pea", "vegetable", 8, "giver", 0, -5, 60, "carrot radish lettuce corn cucumber spinach", "onion garlic chives", "Feeds the soil with nitrogen. Trellis them!"),
  p("beans", "Bush Beans", "Bea", "vegetable", 9, "giver", 0, 1, 55, "corn cucumber potato carrot squash zucchini marigold", "onion garlic chives", "Nitrogen givers — perfect between hungry plants.", { succ: 21 }),
  p("corn", "Corn", "Cor", "vegetable", 4, "heavy", 0, 1, 80, "beans squash zucchini pumpkin cucumber sunflower melon potato peas", "tomato roma", "Plant in a block for good pollination."),
  p("asparagus", "Asparagus", "Asp", "vegetable", 1, "heavy", 0, -4, 60, "tomato parsley basil", "onion garlic potato", "Perennial — spears every spring once established."),
  p("zucchini", "Zucchini", "Zuc", "cucurbit", 0.25, "heavy", 3, 1, 50, SQ_FRIENDS, "potato", "Check leaf undersides for bronze squash bug eggs weekly.", { species: PEPO }),
  p("squash", "Yellow Squash", "Ysq", "cucurbit", 0.25, "heavy", 3, 1, 50, SQ_FRIENDS, "potato", "Pick small and often.", { species: PEPO }),
  p("spaghetti", "Spaghetti Squash", "Spg", "cucurbit", 0.25, "heavy", 3, 2, 90, SQ_FRIENDS, "potato", "Let the rind harden before harvest.", { species: PEPO }),
  p("acorn", "Acorn Squash", "Acn", "cucurbit", 0.25, "heavy", 3, 2, 85, SQ_FRIENDS, "potato", "Cure in the sun for a week after harvest.", { species: PEPO }),
  p("butternut", "Butternut Squash", "But", "cucurbit", 0.25, "heavy", 3, 2, 100, SQ_FRIENDS, "potato", "C. moschata — won't cross with zucchini or most pumpkins, and resists squash vine borers.", { species: "Cucurbita moschata" }),
  p("pumpkin", "Pumpkin", "Pum", "cucurbit", 0.11, "heavy", 3, 2, 100, SQ_FRIENDS, "potato", "She grows these in the ground away from the boxes — smart for space and cross-pollination.", { species: PEPO }),
  p("gourd", "Gourd", "Grd", "cucurbit", 0.25, "heavy", 3, 2, 100, SQ_FRIENDS, "potato", "Ornamental gourds cross with zucchini — never save their seed.", { species: PEPO }),
  p("cucumber", "Cucumber", "Cuc", "cucurbit", 2, "heavy", 3, 2, 55, "beans peas radish dill sunflower nasturtium marigold carrot onion lettuce corn", "potato sage rosemary watermelon melon broccoli kale", "Trellis up! Cucumbers can't cross with squash or pumpkins.", { species: "Cucumis sativus" }),
  p("watermelon", "Watermelon", "Wat", "cucurbit", 0.5, "heavy", 3, 3, 85, "nasturtium marigold radish corn sunflower", "potato cucumber", "Needs heat — black mulch helps.", { species: "Citrullus lanatus" }),
  p("melon", "Cantaloupe", "Can", "cucurbit", 0.5, "heavy", 3, 3, 80, "corn sunflower nasturtium marigold radish", "potato cucumber", "Ripe when it slips from the vine.", { species: "Cucumis melo" }),
  p("basil", "Basil", "Bas", "herb", 4, "medium", 6, 2, 30, "tomato roma pepper lettuce", "sage rosemary", "Pinch the flower buds to keep leaves coming."),
  p("rosemary", "Rosemary", "Ros", "herb", 1, "light", 0, 1, 60, "carrot beans sage kale broccoli", "basil cucumber", "Likes it dry — give it a sunny corner. Deters carrot flies."),
  p("sage", "Sage", "Sag", "herb", 1, "light", 0, 0, 60, "rosemary carrot kale broccoli tomato", "cucumber basil", "Woody and tough. Keeps cabbage moths away."),
  p("thyme", "Thyme", "Thy", "herb", 4, "light", 0, 0, 60, "tomato kale broccoli strawberry eggplant potato", "", "Low edge filler that tolerates neighbors well."),
  p("parsley", "Parsley", "Par", "herb", 4, "light", 8, -2, 70, "tomato asparagus chives corn", "", "Feeds swallowtail caterpillars — plant extra!"),
  p("cilantro", "Cilantro", "Cil", "herb", 4, "light", 0, -2, 45, "spinach beans tomato", "", "Bolts in heat — sow again in late summer.", { succ: 21 }),
  p("dill", "Dill", "Dil", "herb", 1, "light", 0, 0, 50, "cucumber lettuce onion kale broccoli", "carrot tomato", "Flowers draw ladybugs and parasitic wasps.", { pollinator: true }),
  p("chives", "Chives", "Chv", "herb", 16, "light", 0, -3, 60, "carrot tomato potato strawberry", "beans peas", "Perennial. Purple flowers feed bees."),
  p("strawberry", "Strawberry", "Str", "fruit", 4, "medium", 0, -4, 60, "spinach lettuce thyme chives borage beans", "kale broccoli", "Snip runners for bigger berries."),
  p("sunflower", "Sunflower", "Sun", "flower", 1, "medium", 0, 1, 75, "cucumber corn tomato melon squash zucchini", "potato beans", "Plant on the north side so they don't shade others.", { pollinator: true }),
  p("marigold", "Marigold", "Mar", "flower", 4, "light", 6, 1, 50, "tomato cucumber eggplant lettuce pepper beans zucchini squash", "", "Tuck near tomatoes, cukes, eggplants, lettuce, peppers & beans (her list!).", { deterrent: true, pollinator: true }),
  p("nasturtium", "Nasturtium", "Nas", "flower", 4, "light", 0, 1, 50, "cucumber zucchini squash tomato pumpkin radish", "", "A trap crop that lures pests away from squash. Edible flowers!", { deterrent: true, pollinator: true }),
  p("zinnia", "Zinnia", "Zin", "flower", 1, "light", 0, 1, 60, "tomato cucumber squash", "", "Butterfly magnet. Cut-and-come-again.", { pollinator: true }),
  p("calendula", "Calendula", "Cal", "flower", 1, "light", 0, -2, 50, "tomato carrot", "", "Sticky stems trap aphids; bees love it.", { pollinator: true }),
  p("borage", "Borage", "Bor", "flower", 1, "light", 0, 0, 50, "tomato strawberry squash zucchini cucumber", "", "Bee favorite — boosts squash pollination.", { pollinator: true }),
];

export const PLANT_MAP: Record<string, Plant> = Object.fromEntries(PLANTS.map((x) => [x.id, x]));

export const CAT_LABEL: Record<Cat, string> = {
  vegetable: "Veggies", herb: "Herbs", flower: "Flowers", fruit: "Fruit", cucurbit: "Squash family",
};

export function catColor(c: ThemeColors, cat: Cat) {
  return {
    vegetable: c.accentVegetable, herb: c.accentHerb, flower: c.accentFlower, fruit: c.accentFruit, cucurbit: c.accentCurcurbit,
  }[cat];
}

export function spacingLabel(perSq: number) {
  return perSq >= 1 ? `${perSq} per square` : `1 per ${Math.round(1 / perSq)} squares`;
}

export const FAVORITES = ["zucchini", "cucumber", "carrot", "rosemary", "sage", "thyme", "basil", "tomato", "pumpkin", "potato"];
