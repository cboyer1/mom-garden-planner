import { useLocalSearchParams, useRouter } from "expo-router";
import { Text, View } from "react-native";

import { CAT_LABEL, PLANT_MAP, catColor, spacingLabel } from "@/src/plants";
import { StackScreen } from "@/src/StackScreen";
import { colors as C, fonts, makeStyles, radius, spacing } from "@/src/theme";
import { Hand, Tap } from "@/src/ui";

const FEED = { heavy: "Heavy feeder", medium: "Medium feeder", light: "Light feeder", giver: "Feeds the soil (nitrogen)" };
const weeks = (w: number) => (w === 0 ? "at last frost" : `${Math.abs(w)} wk ${w < 0 ? "before" : "after"} last frost`);

export default function PlantDetail() {
  const st = useStyles();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PLANT_MAP[id];
  if (!p) return <StackScreen title="Not found"><Text style={st.body}>That plant wandered off.</Text></StackScreen>;

  const List = ({ title, ids, tone }: { title: string; ids: string[]; tone: string }) => (
    <View style={st.section}>
      <Text style={st.h2}>{title}</Text>
      <View style={st.wrap}>
        {ids.length === 0 && <Text style={st.body}>None to worry about</Text>}
        {ids.map((f) => (
          <Tap key={f} testID={`rel-${title}-${f}`} onPress={() => PLANT_MAP[f] && router.push(`/plant/${f}`)} style={[st.pill, { borderColor: tone }]}>
            <Text style={st.pillText}>{PLANT_MAP[f]?.name ?? f}</Text>
          </Tap>
        ))}
      </View>
    </View>
  );

  return (
    <StackScreen title={p.name}>
      <View style={[st.hero, { backgroundColor: catColor(C, p.cat) }]}>
        <Hand style={st.abbr}>{p.abbr}</Hand>
        <Text style={st.cat}>{CAT_LABEL[p.cat]}{p.species ? ` · ${p.species}` : ""}</Text>
      </View>
      <View style={st.paper}><Hand testID="plant-tip" style={st.tip}>{p.tip}</Hand></View>
      <View style={st.facts}>
        {[
          ["Spacing", spacingLabel(p.perSq)],
          ["Soil", FEED[p.feeder]],
          ["Start indoors", p.indoor ? `${p.indoor} wk before last frost` : "Sow direct / buy starts"],
          ["Plant out", weeks(p.out)],
          ["First harvest", `~${p.dth} days`],
        ].map(([k, v]) => (
          <View key={k} style={st.fact}><Text style={st.factK}>{k}</Text><Text style={st.factV}>{v}</Text></View>
        ))}
      </View>
      {(p.deterrent || p.pollinator) && (
        <Text style={st.badge}>{[p.deterrent && "Squash bug deterrent", p.pollinator && "Pollinator magnet"].filter(Boolean).join(" · ")}</Text>
      )}
      <List title="Good neighbors" ids={p.friends} tone={C.success} />
      <List title="Keep apart from" ids={p.foes} tone={C.error} />
    </StackScreen>
  );
}

const useStyles = makeStyles((c) => ({
  hero: { borderRadius: radius.lg, borderBottomLeftRadius: radius.sm, padding: spacing.xl, alignItems: "flex-start" },
  abbr: { fontSize: 56, color: c.onSurface, lineHeight: 60 },
  cat: { fontFamily: fonts.bold, color: c.onSurface },
  paper: { backgroundColor: c.surfaceSecondary, borderRadius: radius.sm, padding: spacing.lg, borderWidth: 1, borderColor: c.border, transform: [{ rotate: "-0.6deg" }] },
  tip: { fontSize: 21, lineHeight: 26, color: c.onSurface },
  facts: { backgroundColor: c.surfaceSecondary, borderRadius: radius.md, overflow: "hidden" },
  fact: { flexDirection: "row", justifyContent: "space-between", padding: spacing.md, borderBottomWidth: 1, borderBottomColor: c.divider, gap: spacing.md },
  factK: { fontFamily: fonts.body, color: c.muted },
  factV: { fontFamily: fonts.bold, color: c.onSurface, flexShrink: 1, textAlign: "right" },
  badge: { fontFamily: fonts.bold, color: c.brandPrimary },
  section: { gap: spacing.sm },
  h2: { fontFamily: fonts.display, fontSize: 18, color: c.onSurface },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  pill: { borderWidth: 1.5, borderRadius: radius.pill, paddingHorizontal: spacing.md, height: 36, justifyContent: "center", backgroundColor: c.surface },
  pillText: { fontFamily: fonts.bold, fontSize: 13, color: c.onSurface },
  body: { fontFamily: fonts.body, color: c.muted },
}));
