import { useMemo, useState } from "react";
import { ScrollView, SectionList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useActivePlan, useToggleTask } from "@/src/api";
import { usesNativeTabs } from "@/src/navigation";
import { Task, buildSchedule, fmt } from "@/src/schedule";
import { colors as C, fonts, makeStyles, radius, spacing } from "@/src/theme";
import { ErrorView, Hand, Icon, Loading, Tap } from "@/src/ui";

const FILTERS = [
  { k: "all", label: "All" }, { k: "indoor", label: "Seed starting" }, { k: "plant", label: "Planting" },
  { k: "care", label: "Care" }, { k: "bugs", label: "Squash bugs" }, { k: "harvest", label: "Harvest" },
] as const;
const KIND_ICON: Record<Task["kind"], string> = { indoor: "home", plant: "download", care: "droplet", bugs: "eye", harvest: "shopping-bag" };

export default function Schedule() {
  const st = useStyles();
  const insets = useSafeAreaInsets();
  const { settings, plan, loading, error, refetch } = useActivePlan();
  const toggle = useToggleTask();
  const [filter, setFilter] = useState<string>("all");

  const sections = useMemo(() => {
    if (!plan || !settings) return [];
    const tasks = buildSchedule(plan, settings).filter((t) => filter === "all" || t.kind === filter);
    const map = new Map<string, Task[]>();
    tasks.forEach((t) => {
      const k = t.date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
      map.set(k, [...(map.get(k) ?? []), t]);
    });
    return [...map.entries()].map(([title, data]) => ({ title, data }));
  }, [plan, settings, filter]);

  if (loading) return <Loading label="Calculating dates..." />;
  if (error || !plan || !settings) return <ErrorView onRetry={refetch} />;
  const today = new Date();

  return (
    <View style={st.root}>
      <View style={[st.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={st.h1}>{plan.year} care schedule</Text>
        <Text testID="frost-dates" style={st.sub}>Zone {settings.zone} · last frost {settings.last_frost.replace("-", "/")} · first frost {settings.first_frost.replace("-", "/")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={st.chipRow} contentContainerStyle={st.chips}>
          {FILTERS.map((f) => (
            <Tap key={f.k} testID={`filter-${f.k}`} onPress={() => setFilter(f.k)} style={[st.chip, filter === f.k && st.chipOn]}>
              <Text style={[st.chipText, filter === f.k && st.chipTextOn]}>{f.label}</Text>
            </Tap>
          ))}
        </ScrollView>
      </View>
      <SectionList
        testID="schedule-list"
        sections={sections}
        keyExtractor={(t) => t.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: (usesNativeTabs ? insets.bottom : 0) + spacing.xl }}
        ListEmptyComponent={<Text style={st.sub}>No tasks yet. Add plants to your boxes.</Text>}
        renderSectionHeader={({ section }) => <Hand style={st.month}>{section.title}</Hand>}
        renderItem={({ item }) => {
          const done = plan.done.includes(item.id);
          const past = item.date < today;
          return (
            <View style={st.row}>
              <View style={st.rail}><View style={[st.dot, { backgroundColor: past ? C.muted : C.brandPrimary }]} /><View style={st.line} /></View>
              <Tap testID={`task-${item.id}`} onPress={() => toggle.mutate({ year: plan.year, task_id: item.id })} style={[st.task, done && st.taskDone]}>
                <Icon name={done ? "check-square" : "square"} size={20} color={done ? C.success : C.muted} />
                <View style={{ flex: 1 }}>
                  <Text style={[st.title, done && st.strike]}>{item.title}</Text>
                  <Text style={st.detail}>{item.detail}</Text>
                </View>
                <View style={st.right}>
                  <Icon name={KIND_ICON[item.kind]} size={14} color={item.kind === "bugs" ? C.error : C.brandSecondary} />
                  <Hand style={st.date}>{fmt(item.date)}</Hand>
                </View>
              </Tap>
            </View>
          );
        }}
      />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: c.border },
  h1: { fontFamily: fonts.display, fontSize: 26, color: c.onSurface },
  sub: { fontFamily: fonts.body, color: c.muted, fontSize: 13 },
  chipRow: { flexGrow: 0, height: 56 },
  chips: { gap: spacing.sm, alignItems: "center" },
  chip: { height: 36, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceSecondary, justifyContent: "center", flexShrink: 0 },
  chipOn: { backgroundColor: c.brandPrimary, borderColor: c.brandPrimary },
  chipText: { fontFamily: fonts.bold, color: c.onSurfaceSecondary, fontSize: 13 },
  chipTextOn: { color: c.onBrandPrimary },
  month: { fontSize: 28, color: c.brandSecondary, marginTop: spacing.md, marginBottom: spacing.sm },
  row: { flexDirection: "row", gap: spacing.sm },
  rail: { width: 14, alignItems: "center" },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: spacing.lg },
  line: { flex: 1, width: 2, backgroundColor: c.border },
  task: { flex: 1, flexDirection: "row", gap: spacing.md, alignItems: "flex-start", backgroundColor: c.surfaceSecondary, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  taskDone: { opacity: 0.55 },
  title: { fontFamily: fonts.bold, color: c.onSurface },
  strike: { textDecorationLine: "line-through" },
  detail: { fontFamily: fonts.body, color: c.muted, fontSize: 13 },
  right: { alignItems: "flex-end", gap: 2 },
  date: { fontSize: 18, color: c.onSurfaceSecondary },
}));
