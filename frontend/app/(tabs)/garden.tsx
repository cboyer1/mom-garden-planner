import { useMemo, useState } from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useActivePlan, useCreatePlan, useSaveSettings, useUpdatePlan } from "@/src/api";
import { usesNativeTabs } from "@/src/navigation";
import { PLANT_MAP, catColor } from "@/src/plants";
import { PlantPicker } from "@/src/PlantPicker";
import { analyzePlan } from "@/src/rules";
import { colors as C, fonts, makeStyles, radius, spacing } from "@/src/theme";
import { ErrorView, Hand, Icon, Loading, Tap } from "@/src/ui";

export default function Garden() {
  const st = useStyles();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { settings, plans, plan, loading, error, refetch } = useActivePlan();
  const update = useUpdatePlan();
  const saveSettings = useSaveSettings();
  const createPlan = useCreatePlan();
  const [boxIdx, setBoxIdx] = useState(0);
  const [cell, setCell] = useState<number | null>(null);
  const [ground, setGround] = useState(false);
  const [brush, setBrush] = useState<string | null>(null);
  const insights = useMemo(() => (plan ? analyzePlan(plan) : []), [plan]);

  if (loading) return <Loading label="Loading garden boxes..." />;
  if (error || !plan || !settings || !plans) return <ErrorView onRetry={refetch} />;

  const box = plan.boxes[boxIdx];
  const gridW = Math.min(width, 520) - spacing.lg * 2 - spacing.md * 2;
  const cellW = (gridW - spacing.xs * 3) / 4;
  const cellH = Math.min(cellW, 54);

  const setCells = (i: number, id: string | null) => {
    const boxes = plan.boxes.map((b, bi) => (bi === boxIdx ? { ...b, cells: b.cells.map((c, ci) => (ci === i ? id : c)) } : b));
    update.mutate({ year: plan.year, boxes });
  };
  const onCell = (i: number) => {
    if (brush) setCells(i, box.cells[i] === brush ? null : brush);
    else setCell(i);
  };
  const neighbors = cell === null ? [] : [cell - 4, cell + 4, cell % 4 ? cell - 1 : -1, cell % 4 < 3 ? cell + 1 : -1]
    .filter((n) => n >= 0 && n < 32).map((n) => box.cells[n]).filter(Boolean) as string[];
  const pickYear = (y: number) => { setBoxIdx(0); saveSettings.mutate({ ...settings, active_year: y }); };
  const nextYear = Math.max(...plans.map((p) => p.year)) + 1;

  return (
    <View style={st.root}>
      <View style={[st.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={st.h1}>Garden boxes</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={st.chipRow} contentContainerStyle={st.chips}>
          {plans.map((p) => (
            <Tap key={p.year} testID={`year-chip-${p.year}`} onPress={() => pickYear(p.year)} style={[st.chip, p.year === plan.year && st.chipOn]}>
              <Text style={[st.chipText, p.year === plan.year && st.chipTextOn]}>{p.year}</Text>
            </Tap>
          ))}
          <Tap testID="new-year-chip" onPress={() => createPlan.mutate({ year: nextYear }, { onSuccess: () => pickYear(nextYear) })} style={[st.chip, st.chipAdd]}>
            <Text style={st.chipText}>+ {nextYear}</Text>
          </Tap>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: (usesNativeTabs ? insets.bottom : 0) + spacing.xl }}>
        <Hand testID="plan-title" style={st.planTitle}>{plan.title}</Hand>
        <View style={st.overview} testID="boxes-overview">
          {plan.boxes.map((b, bi) => (
            <Tap key={bi} testID={`box-thumb-${bi}`} onPress={() => setBoxIdx(bi)} style={[st.mini, bi === boxIdx && st.miniOn]}>
              <View style={st.miniGrid}>
                {b.cells.map((c, ci) => (
                  <View key={ci} style={[st.miniCell, { backgroundColor: c && PLANT_MAP[c] ? catColor(C, PLANT_MAP[c].cat) : C.soil }]} />
                ))}
              </View>
              <Text style={st.miniLabel}>{bi + 1}</Text>
            </Tap>
          ))}
        </View>

        <Animated.View key={`${plan.year}-${boxIdx}`} entering={FadeIn} style={st.bed} testID="box-grid">
          <View style={st.bedHead}>
            <Hand style={st.bedName}>Box {boxIdx + 1} · {box.name}</Hand>
            <Text style={st.bedSize}>4 × 8 ft</Text>
          </View>
          {brush && (
            <Tap testID="brush-pill" onPress={() => setBrush(null)} style={st.brush}>
              <Icon name="edit-2" size={14} color={C.onBrandSecondary} />
              <Text style={st.brushText}>Planting {PLANT_MAP[brush]?.name}: tap squares · tap to stop</Text>
            </Tap>
          )}
          <View style={st.grid}>
            {box.cells.map((c, i) => {
              const p = c ? PLANT_MAP[c] : null;
              return (
                <Tap key={i} testID={`cell-${i}`} onPress={() => onCell(i)} style={[st.cell, { width: cellW, height: cellH, backgroundColor: p ? catColor(C, p.cat) : C.soil }]}>
                  {p ? <Hand style={st.cellText}>{p.abbr}</Hand> : <Icon name="plus" size={14} color={C.muted} />}
                </Tap>
              );
            })}
          </View>
        </Animated.View>

        <View style={st.card}>
          <Text style={st.h2}>In the ground</Text>
          <Text style={st.muted}>Pumpkins and sprawlers planted away from the boxes</Text>
          <View style={st.wrap}>
            {plan.inground.map((id, i) => (
              <Tap key={`${id}-${i}`} testID={`inground-${i}`} onPress={() => update.mutate({ year: plan.year, inground: plan.inground.filter((_, j) => j !== i) })} style={st.gChip}>
                <Text style={st.gChipText}>{PLANT_MAP[id]?.name ?? id}</Text><Icon name="x" size={12} />
              </Tap>
            ))}
            <Tap testID="inground-add" onPress={() => setGround(true)} style={[st.gChip, st.chipAdd]}><Text style={st.gChipText}>+ Add</Text></Tap>
          </View>
        </View>

        <Text style={st.h2}>Garden check-up</Text>
        {insights.map((ins) => (
          <View key={ins.id} testID={`insight-${ins.id}`} style={[st.insight, { borderLeftColor: ins.level === "warn" ? C.error : ins.level === "good" ? C.success : C.warning }]}>
            <Icon name={ins.level === "warn" ? "alert-triangle" : ins.level === "good" ? "check-circle" : "sun"} size={16} color={ins.level === "warn" ? C.error : ins.level === "good" ? C.success : C.warning} />
            <View style={{ flex: 1 }}>
              <Text style={st.insTitle}>{ins.title}</Text>
              <Text style={st.insBody}>{ins.body}</Text>
            </View>
          </View>
        ))}

        {!!plan.notes && (
          <View style={st.paper} testID="plan-notes">
            <Hand style={st.paperTitle}>Her notes</Hand>
            <Hand style={st.paperText}>{plan.notes}</Hand>
          </View>
        )}
      </ScrollView>

      <PlantPicker
        visible={cell !== null}
        neighbors={neighbors}
        onClose={() => setCell(null)}
        onPick={(id) => { if (cell !== null) setCells(cell, id); setBrush(id); setCell(null); }}
      />
      <PlantPicker
        visible={ground}
        neighbors={[]}
        allowClear={false}
        onClose={() => setGround(false)}
        onPick={(id) => { if (id) update.mutate({ year: plan.year, inground: [...plan.inground, id] }); setGround(false); }}
      />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { paddingHorizontal: spacing.lg, backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.border },
  h1: { fontFamily: fonts.display, fontSize: 26, color: c.onSurface },
  chipRow: { flexGrow: 0, height: 56 },
  chips: { gap: spacing.sm, alignItems: "center" },
  chip: { height: 36, paddingHorizontal: spacing.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceSecondary, justifyContent: "center", flexShrink: 0 },
  chipOn: { backgroundColor: c.brandPrimary, borderColor: c.brandPrimary },
  chipAdd: { borderStyle: "dashed", borderColor: c.borderStrong },
  chipText: { fontFamily: fonts.bold, color: c.onSurfaceSecondary },
  chipTextOn: { color: c.onBrandPrimary },
  planTitle: { fontSize: 30, color: c.brandPrimary },
  overview: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-end" },
  mini: { flex: 1, padding: 3, borderRadius: radius.sm, borderWidth: 2, borderColor: "transparent", alignItems: "center" },
  miniOn: { borderColor: c.brandSecondary },
  miniGrid: { width: "100%", flexDirection: "row", flexWrap: "wrap", backgroundColor: c.wood, padding: 2, borderRadius: 3 },
  miniCell: { width: "23%", aspectRatio: 1, margin: "1%", borderRadius: 1 },
  miniLabel: { fontFamily: fonts.bold, fontSize: 11, color: c.muted, marginTop: 2 },
  bed: { backgroundColor: c.wood, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  bedHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bedName: { fontSize: 22, color: c.onSurfaceInverse, flex: 1 },
  bedSize: { fontFamily: fonts.bold, fontSize: 12, color: c.onSurfaceInverse },
  brush: { flexDirection: "row", gap: spacing.sm, alignItems: "center", backgroundColor: c.brandSecondary, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  brushText: { fontFamily: fonts.bold, fontSize: 12, color: c.onBrandSecondary, flex: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  cell: { borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  cellText: { fontSize: 18, color: c.onSurface },
  card: { backgroundColor: c.surfaceSecondary, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  h2: { fontFamily: fonts.display, fontSize: 20, color: c.onSurface },
  muted: { fontFamily: fonts.body, color: c.muted, fontSize: 13 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  gChip: { flexDirection: "row", gap: spacing.xs, alignItems: "center", height: 36, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: c.surfaceTertiary, borderWidth: 1, borderColor: c.border },
  gChipText: { fontFamily: fonts.bold, color: c.onSurfaceTertiary, fontSize: 13 },
  insight: { flexDirection: "row", gap: spacing.md, backgroundColor: c.surfaceSecondary, borderRadius: radius.md, borderLeftWidth: 4, padding: spacing.md },
  insTitle: { fontFamily: fonts.bold, color: c.onSurface },
  insBody: { fontFamily: fonts.body, color: c.onSurfaceSecondary, fontSize: 13, lineHeight: 18 },
  paper: { backgroundColor: c.surfaceSecondary, borderRadius: radius.sm, padding: spacing.lg, borderWidth: 1, borderColor: c.border, transform: [{ rotate: "0.6deg" }] },
  paperTitle: { fontSize: 24, color: c.brandSecondary },
  paperText: { fontSize: 19, lineHeight: 24, color: c.onSurface },
}));
