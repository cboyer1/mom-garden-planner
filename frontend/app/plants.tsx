import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CAT_LABEL, Cat, FAVORITES, PLANTS, catColor, spacingLabel } from "@/src/plants";
import { StackScreen } from "@/src/StackScreen";
import { colors as C, fonts, makeStyles, radius, spacing } from "@/src/theme";
import { Icon, Tap } from "@/src/ui";

export default function Plants() {
  const st = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("fav");
  const list = useMemo(() => PLANTS.filter((p) =>
    (cat === "all" || (cat === "fav" ? FAVORITES.includes(p.id) : p.cat === cat)) && p.name.toLowerCase().includes(q.toLowerCase())), [q, cat]);

  return (
    <StackScreen
      title="Plant library"
      scroll={false}
      header={
        <>
          <TextInput testID="plants-search" value={q} onChangeText={setQ} placeholder="Search plants" placeholderTextColor={C.muted} style={st.search} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={st.chipRow} contentContainerStyle={st.chips}>
            {[["fav", "Her favorites"], ["all", "All"], ...Object.entries(CAT_LABEL)].map(([k, l]) => (
              <Tap key={k} testID={`plants-cat-${k}`} onPress={() => setCat(k)} style={[st.chip, cat === k && st.chipOn]}>
                <Text style={[st.chipText, cat === k && st.chipTextOn]}>{l}</Text>
              </Tap>
            ))}
          </ScrollView>
        </>
      }
    >
      <FlatList
        data={list}
        numColumns={2}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        columnWrapperStyle={{ gap: spacing.md }}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: insets.bottom + spacing.xl }}
        renderItem={({ item, index }) => (
          <Tap testID={`plant-card-${item.id}`} onPress={() => router.push(`/plant/${item.id}`)} style={[st.card, { backgroundColor: catColor(C, item.cat as Cat) + "33", transform: [{ rotate: index % 2 ? "0.8deg" : "-0.8deg" }] }]}>
            <Text style={st.name}>{item.name}</Text>
            <Text style={st.meta}>{spacingLabel(item.perSq)}</Text>
            <View style={st.flags}>
              {item.deterrent && <Icon name="shield" size={14} color={C.brandPrimary} />}
              {item.pollinator && <Icon name="sun" size={14} color={C.warning} />}
              {item.cat === "cucurbit" && <Icon name="alert-circle" size={14} color={C.error} />}
            </View>
          </Tap>
        )}
        style={{ flex: 1 }}
      />
    </StackScreen>
  );
}

const useStyles = makeStyles((c) => ({
  search: { backgroundColor: c.surfaceTertiary, borderRadius: radius.md, paddingHorizontal: spacing.md, height: 44, fontFamily: fonts.body, color: c.onSurface },
  chipRow: { flexGrow: 0, height: 56 },
  chips: { gap: spacing.sm, alignItems: "center" },
  chip: { height: 36, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceSecondary, justifyContent: "center", flexShrink: 0 },
  chipOn: { backgroundColor: c.brandPrimary, borderColor: c.brandPrimary },
  chipText: { fontFamily: fonts.bold, color: c.onSurfaceSecondary, fontSize: 13 },
  chipTextOn: { color: c.onBrandPrimary },
  card: { flex: 1, minHeight: 100, borderRadius: radius.md, borderTopRightRadius: radius.lg, padding: spacing.md, gap: spacing.xs, borderWidth: 1, borderColor: c.border },
  name: { fontFamily: fonts.display, fontSize: 16, color: c.onSurface },
  meta: { fontFamily: fonts.body, fontSize: 12, color: c.onSurfaceSecondary },
  flags: { flexDirection: "row", gap: spacing.sm, marginTop: "auto" },
}));
