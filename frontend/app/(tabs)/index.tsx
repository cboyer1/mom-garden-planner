import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Modal, RefreshControl, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useActivePlan, useToggleTask } from "@/src/api";
import { usesNativeTabs } from "@/src/navigation";
import { analyzePlan } from "@/src/rules";
import { buildSchedule, fmt } from "@/src/schedule";
import { colors as C, fonts, makeStyles, radius, spacing } from "@/src/theme";
import { ErrorView, Hand, Icon, Loading, Tap } from "@/src/ui";
import { storage } from "@/src/utils/storage";

const HERO = "https://images.unsplash.com/photo-1728706613021-e447801e1ea6?crop=entropy&cs=srgb&fm=jpg&q=70&w=900";
const NOTE_KEY = "welcome_note_seen";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const st = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { settings, plan, loading, error, refetch } = useActivePlan();
  const toggle = useToggleTask();
  const [note, setNote] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    storage.getItem(NOTE_KEY, false).then((seen) => !seen && setNote(true));
  }, []);

  const upcoming = useMemo(() => {
    if (!plan || !settings) return [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return buildSchedule(plan, settings).filter((t) => t.date >= today && !plan.done.includes(t.id)).slice(0, 5);
  }, [plan, settings]);
  const insights = useMemo(() => (plan ? analyzePlan(plan) : []), [plan]);

  if (loading) return <Loading label="Waking up the garden..." />;
  if (error || !plan || !settings) return <ErrorView onRetry={refetch} />;

  const warns = insights.filter((i) => i.level === "warn").length;
  const closeNote = () => { setNote(false); storage.setItem(NOTE_KEY, true); };

  return (
    <View style={st.root}>
      <View style={st.hero}>
        <Image source={{ uri: HERO }} style={st.heroImg} contentFit="cover" transition={300} />
        <LinearGradient colors={["transparent", C.surfaceInverse]} style={st.scrim} />
        <View style={[st.heroText, { paddingTop: insets.top + spacing.lg }]}>
          <Tap testID="open-settings-button" onPress={() => router.push("/settings")} style={st.gear}><Icon name="settings" color={C.onSurfaceInverse} /></Tap>
          <Text style={st.hello}>{greeting()},</Text>
          <Hand testID="home-nickname" style={st.nick}>{settings.nickname}</Hand>
          <Text testID="home-zone" style={st.zone}>{settings.place} · Zone {settings.zone} · last frost {settings.last_frost.replace("-", "/")}</Text>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: (usesNativeTabs ? insets.bottom : 0) + spacing.xl, gap: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await refetch(); setRefreshing(false); }} />}
      >
        <Tap testID="home-plan-card" onPress={() => router.push("/garden")} style={st.planCard}>
          <View style={{ flex: 1 }}>
            <Hand style={st.planYear}>{plan.title}</Hand>
            <Text style={st.planSub}>{warns ? `${warns} things to look at in your layout` : "Your boxes look happy & balanced"}</Text>
          </View>
          <Icon name="arrow-right" color={C.onBrandPrimary} />
        </Tap>

        <Text style={st.h2}>Coming up in the garden</Text>
        {upcoming.length === 0 && <Text style={st.muted}>Nothing on the list. Go enjoy a cup of tea in the garden.</Text>}
        {upcoming.map((t, i) => (
          <Animated.View key={t.id} entering={FadeInDown.delay(i * 70)}>
            <Tap testID={`home-task-${i}`} onPress={() => toggle.mutate({ year: plan.year, task_id: t.id })} style={[st.task, i % 2 ? st.tiltL : st.tiltR]}>
              <View style={st.check}><Icon name="circle" size={16} color={C.muted} /></View>
              <View style={{ flex: 1 }}>
                <Text style={st.taskTitle}>{t.title}</Text>
                <Text style={st.taskDetail} numberOfLines={2}>{t.detail}</Text>
              </View>
              <Hand style={st.date}>{fmt(t.date)}</Hand>
            </Tap>
          </Animated.View>
        ))}

        <View style={st.links}>
          {[
            { id: "plants", label: "Plant library", icon: "book-open", to: "/plants" },
            { id: "notes", label: "Soil notes", icon: "feather", to: "/notes" },
          ].map((l) => (
            <Tap key={l.id} testID={`home-link-${l.id}`} onPress={() => router.push(l.to as any)} style={st.link}>
              <Icon name={l.icon} color={C.brandPrimary} />
              <Text style={st.linkText}>{l.label}</Text>
            </Tap>
          ))}
        </View>
        <Tap testID="home-open-note" onPress={() => setNote(true)}><Hand style={st.reopen}>a little note for you ♥</Hand></Tap>
      </ScrollView>

      <Modal visible={note} transparent animationType="fade" onRequestClose={closeNote}>
        <View style={st.overlay}>
          <View testID="welcome-note" style={st.note}>
            <Hand style={st.noteTitle}>Dear {settings.nickname},</Hand>
            <Hand style={st.noteBody}>
              {"You've always made things grow, the garden, the family, and me. I took your pencil sketches from 2020, 2023 and 2025 and planted them in here, so every box you've ever dreamed up lives in your pocket.\n\nWith love,\nClaire"}
            </Hand>
            <Tap testID="welcome-note-close" onPress={closeNote} style={st.noteBtn}><Text style={st.noteBtnText}>Let's go to the garden</Text></Tap>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  hero: { height: 230, overflow: "hidden" },
  heroImg: { ...({ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const) },
  scrim: { position: "absolute", left: 0, right: 0, bottom: 0, height: 200 },
  heroText: { flex: 1, justifyContent: "flex-end", padding: spacing.lg },
  gear: { position: "absolute", right: spacing.lg, top: spacing.xxl + spacing.lg, width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  hello: { fontFamily: fonts.display, fontSize: 20, color: c.onSurfaceInverse },
  nick: { fontSize: 44, color: c.onSurfaceInverse, lineHeight: 48 },
  zone: { fontFamily: fonts.body, fontSize: 12, color: c.onSurfaceInverse, opacity: 0.85 },
  planCard: { backgroundColor: c.brandPrimary, borderRadius: radius.lg, borderTopLeftRadius: radius.sm, padding: spacing.lg, flexDirection: "row", alignItems: "center", gap: spacing.md },
  planYear: { fontSize: 28, color: c.onBrandPrimary },
  planSub: { fontFamily: fonts.body, color: c.onBrandPrimary, opacity: 0.9 },
  h2: { fontFamily: fonts.display, fontSize: 20, color: c.onSurface },
  muted: { fontFamily: fonts.body, color: c.muted },
  task: { flexDirection: "row", gap: spacing.md, alignItems: "center", backgroundColor: c.surfaceSecondary, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, borderBottomRightRadius: radius.lg, padding: spacing.md },
  tiltL: { transform: [{ rotate: "-0.6deg" }] },
  tiltR: { transform: [{ rotate: "0.5deg" }] },
  check: { width: 28, alignItems: "center" },
  taskTitle: { fontFamily: fonts.bold, color: c.onSurface, fontSize: 15 },
  taskDetail: { fontFamily: fonts.body, color: c.muted, fontSize: 13 },
  date: { fontSize: 20, color: c.brandSecondary },
  links: { flexDirection: "row", gap: spacing.md },
  link: { flex: 1, backgroundColor: c.brandTertiary, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm, minHeight: 80 },
  linkText: { fontFamily: fonts.bold, color: c.onBrandTertiary },
  reopen: { fontSize: 20, color: c.brandSecondary, textAlign: "center" },
  overlay: { flex: 1, backgroundColor: "rgba(44,53,37,0.55)", justifyContent: "center", padding: spacing.xl },
  note: { backgroundColor: c.surface, borderRadius: radius.md, padding: spacing.xl, borderWidth: 1, borderColor: c.borderStrong, transform: [{ rotate: "-1deg" }] },
  noteTitle: { fontSize: 30, color: c.brandPrimary, marginBottom: spacing.sm },
  noteBody: { fontSize: 21, lineHeight: 26, color: c.onSurface },
  noteBtn: { marginTop: spacing.xl, backgroundColor: c.brandSecondary, borderRadius: radius.pill, paddingVertical: spacing.md, alignItems: "center" },
  noteBtnText: { fontFamily: fonts.bold, color: c.onBrandSecondary },
}));
