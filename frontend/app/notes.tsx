import { Text, View } from "react-native";

import { StackScreen } from "@/src/StackScreen";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";
import { Hand } from "@/src/ui";

const LEVELS = [
  { key: "start", title: "Start here", items: ["Recycle yard and kitchen waste", "Use dead or living mulch", "Use compost tea and worm castings"] },
  { key: "easiest", title: "Easiest", items: ["Obtain compost and apply to your garden", "Apply straw, leaves and compost to your garden", "Buy and apply compost tea and worm tea (Northend Organic Nursery)"] },
  { key: "more", title: "More involved", items: ["Build your own compost bin", "Plant cover crop", "Make your own aerated compost tea"] },
  { key: "most", title: "Most involved", items: ["Build a worm bin"] },
];

export default function Notes() {
  const st = useStyles();
  const { colors: c } = useTheme();
  const tints = [c.accentFruit, c.accentHerb, c.warning, c.surfaceTertiary];
  return (
    <StackScreen title="Soil notes">
      <View style={st.banner}>
        <Text style={st.bannerTitle}>Soil fertility starting points</Text>
        <Text style={st.bannerSub}>Start with plant diversity, then...</Text>
      </View>
      {LEVELS.map((l, i) => (
        <View key={l.key} testID={`soil-level-${l.key}`} style={[st.card, { backgroundColor: tints[i] + "55", transform: [{ rotate: i % 2 ? "0.5deg" : "-0.5deg" }] }]}>
          <Text style={st.h2}>{l.title}</Text>
          {l.items.map((t) => <Text key={t} style={st.item}>• {t}</Text>)}
        </View>
      ))}
      <Text style={st.caption}>Chart adapted from Practical Permaculture.</Text>
      <View style={st.paper}>
        <Hand style={st.paperTitle}>Favorite soil feeders</Hand>
        <Hand style={st.paperText}>Down to Earth Starter Mix 3-3-3 when transplanting seedlings. It has food, minerals like calcium & phosphate, and endomycorrhizal fungi for strong roots.</Hand>
        <Hand style={st.paperNote}>* When using fertilizer, amend based on your soil test if you have the data.</Hand>
      </View>
    </StackScreen>
  );
}

const useStyles = makeStyles((c) => ({
  banner: { backgroundColor: c.brandPrimary, borderRadius: radius.md, padding: spacing.lg },
  bannerTitle: { fontFamily: fonts.display, fontSize: 20, color: c.onBrandPrimary },
  bannerSub: { fontFamily: fonts.body, color: c.onBrandPrimary },
  card: { borderRadius: radius.md, padding: spacing.lg, gap: spacing.xs },
  h2: { fontFamily: fonts.display, fontSize: 18, color: c.onSurface },
  item: { fontFamily: fonts.body, color: c.onSurfaceSecondary, lineHeight: 20 },
  caption: { fontFamily: fonts.body, fontSize: 12, color: c.muted },
  paper: { backgroundColor: c.surfaceSecondary, borderRadius: radius.sm, padding: spacing.lg, borderWidth: 1, borderColor: c.border, gap: spacing.sm },
  paperTitle: { fontSize: 28, color: c.brandSecondary },
  paperText: { fontSize: 20, lineHeight: 25, color: c.onSurface },
  paperNote: { fontSize: 18, color: c.muted },
}));
