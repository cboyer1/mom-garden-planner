import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";

import { Settings, useSaveSettings, useSettings } from "@/src/api";
import { StackScreen } from "@/src/StackScreen";
import { colors as C, fonts, makeStyles, radius, spacing } from "@/src/theme";
import { Loading, Tap } from "@/src/ui";

const FIELDS: { k: keyof Settings; label: string; hint?: string }[] = [
  { k: "nickname", label: "Nickname" },
  { k: "place", label: "Place" },
  { k: "zip", label: "ZIP code" },
  { k: "zone", label: "USDA zone" },
  { k: "last_frost", label: "Last spring frost", hint: "MM-DD" },
  { k: "first_frost", label: "First fall frost", hint: "MM-DD" },
];

export default function SettingsScreen() {
  const st = useStyles();
  const { data } = useSettings();
  const save = useSaveSettings();
  const [form, setForm] = useState<Settings | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { if (data && !form) setForm(data); }, [data, form]);
  if (!form) return <Loading label="Loading..." />;

  const valid = /^\d{2}-\d{2}$/.test(form.last_frost) && /^\d{2}-\d{2}$/.test(form.first_frost) && form.nickname.trim();
  return (
    <StackScreen title="Settings">
      {FIELDS.map((f) => (
        <View key={f.k} style={{ gap: spacing.xs }}>
          <Text style={st.label}>{f.label}{f.hint ? ` (${f.hint})` : ""}</Text>
          <TextInput testID={`settings-${f.k}`} value={String(form[f.k])} onChangeText={(v) => { setForm({ ...form, [f.k]: v }); setMsg(""); }} style={st.input} placeholderTextColor={C.muted} />
        </View>
      ))}
      <Tap testID="settings-save" disabled={!valid || save.isPending} onPress={() => save.mutate(form, { onSuccess: () => setMsg("Saved! Your schedule is updated."), onError: () => setMsg("Couldn't save. Try again.") })} style={[st.btn, !valid && { opacity: 0.5 }]}>
        <Text style={st.btnText}>{save.isPending ? "Saving..." : "Save"}</Text>
      </Tap>
      {!!msg && <Text testID="settings-message" style={st.msg}>{msg}</Text>}
    </StackScreen>
  );
}

const useStyles = makeStyles((c) => ({
  label: { fontFamily: fonts.bold, color: c.onSurfaceSecondary },
  input: { backgroundColor: c.surfaceTertiary, borderRadius: radius.md, height: 48, paddingHorizontal: spacing.md, fontFamily: fonts.body, color: c.onSurface, fontSize: 16 },
  btn: { backgroundColor: c.brandPrimary, borderRadius: radius.pill, height: 52, alignItems: "center", justifyContent: "center" },
  btnText: { fontFamily: fonts.bold, color: c.onBrandPrimary, fontSize: 16 },
  msg: { fontFamily: fonts.body, color: c.success, textAlign: "center" },
}));
