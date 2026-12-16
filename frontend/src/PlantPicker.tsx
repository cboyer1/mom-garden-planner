import { useMemo, useState } from "react";
import { FlatList, Modal, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CAT_LABEL, Cat, PLANTS, PLANT_MAP, catColor, spacingLabel } from "./plants";
import { colors as C, fonts, makeStyles, radius, spacing } from "./theme";
import { Hand, Icon, Tap } from "./ui";

type Props = { visible: boolean; neighbors: string[]; onPick: (id: string | null) => void; onClose: () => void; allowClear?: boolean };

export function PlantPicker({ visible, neighbors, onPick, onClose, allowClear = true }: Props) {
  const st = useStyles();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat | "all">("all");
  const list = useMemo(
    () => PLANTS.filter((p) => (cat === "all" || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase())),
    [q, cat],
  );
  const verdict = (id: string) => {
    const p = PLANT_MAP[id];
    if (neighbors.some((n) => p.foes.includes(n) || PLANT_MAP[n]?.foes.includes(id))) return "avoid";
    if (neighbors.some((n) => p.friends.includes(n) || PLANT_MAP[n]?.friends.includes(id))) return "friend";
    return null;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={st.overlay}>
        <View testID="plant-picker" style={[st.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={st.head}>
            <Hand style={st.title}>What shall we plant?</Hand>
            <Tap testID="plant-picker-close" onPress={onClose} style={st.x}><Icon name="x" /></Tap>
          </View>
          <TextInput testID="plant-picker-search" value={q} onChangeText={setQ} placeholder="Search plants" placeholderTextColor={C.muted} style={st.search} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={st.chipRow} contentContainerStyle={st.chips}>
            {(["all", ...Object.keys(CAT_LABEL)] as const).map((k) => (
              <Tap key={k} testID={`picker-cat-${k}`} onPress={() => setCat(k as any)} style={[st.chip, cat === k && st.chipOn]}>
                <Text style={[st.chipText, cat === k && st.chipTextOn]}>{k === "all" ? "All" : CAT_LABEL[k as Cat]}</Text>
              </Tap>
            ))}
          </ScrollView>
          <FlatList
            data={list}
            keyExtractor={(p) => p.id}
            numColumns={2}
            keyboardShouldPersistTaps="handled"
            columnWrapperStyle={{ gap: spacing.sm }}
            contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.lg }}
            ListHeaderComponent={allowClear ? (
              <Tap testID="plant-picker-clear" onPress={() => onPick(null)} style={st.clear}>
                <Icon name="trash-2" size={16} color={C.error} /><Text style={st.clearText}>Clear this square</Text>
              </Tap>
            ) : undefined}
            renderItem={({ item }) => {
              const v = verdict(item.id);
              return (
                <Tap testID={`pick-${item.id}`} onPress={() => onPick(item.id)} style={[st.card, { borderLeftColor: catColor(C, item.cat) }]}>
                  <Text style={st.name} numberOfLines={1}>{item.name}</Text>
                  <Text style={st.meta}>{spacingLabel(item.perSq)}</Text>
                  {v && <Text style={[st.badge, v === "avoid" ? st.bad : st.good]}>{v === "avoid" ? "Bad neighbor" : "Good neighbor"}</Text>}
                </Tap>
              );
            }}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((c) => ({
  overlay: { flex: 1, backgroundColor: "rgba(44,53,37,0.45)", justifyContent: "flex-end" },
  sheet: { height: "80%", backgroundColor: c.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 28, color: c.brandPrimary },
  x: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  search: { backgroundColor: c.surfaceTertiary, borderRadius: radius.md, paddingHorizontal: spacing.md, height: 44, fontFamily: fonts.body, color: c.onSurface },
  chipRow: { flexGrow: 0, height: 56 },
  chips: { gap: spacing.sm, alignItems: "center" },
  chip: { height: 36, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceSecondary, justifyContent: "center", flexShrink: 0 },
  chipOn: { backgroundColor: c.brandPrimary, borderColor: c.brandPrimary },
  chipText: { fontFamily: fonts.bold, color: c.onSurfaceSecondary, fontSize: 13 },
  chipTextOn: { color: c.onBrandPrimary },
  clear: { flexDirection: "row", gap: spacing.sm, alignItems: "center", padding: spacing.md, marginBottom: spacing.xs },
  clearText: { fontFamily: fonts.bold, color: c.error },
  card: { flex: 1, backgroundColor: c.surfaceSecondary, borderRadius: radius.md, borderLeftWidth: 5, padding: spacing.md, minHeight: 64 },
  name: { fontFamily: fonts.bold, color: c.onSurface },
  meta: { fontFamily: fonts.body, fontSize: 12, color: c.muted },
  badge: { fontFamily: fonts.bold, fontSize: 11, marginTop: spacing.xs },
  bad: { color: c.error },
  good: { color: c.success },
}));
