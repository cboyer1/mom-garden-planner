import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetch as efetch } from "expo/fetch";
import { useRef, useState } from "react";
import { FlatList, Text, TextInput, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { API, ChatMsg, req, useActivePlan } from "@/src/api";
import { usesNativeTabs } from "@/src/navigation";
import { planSummary } from "@/src/rules";
import { colors as C, fonts, makeStyles, radius, spacing } from "@/src/theme";
import { Hand, Icon, Tap } from "@/src/ui";

const STARTERS = [
  "How do I keep squash bugs off my zucchini?",
  "What can I plant with potatoes in a small space?",
  "Will my zucchini and pumpkins cross-pollinate?",
  "When should I start tomatoes indoors?",
];

export default function Ask() {
  const st = useStyles();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const { plan } = useActivePlan();
  const history = useQuery({ queryKey: ["chat"], queryFn: () => req<ChatMsg[]>("/chat") });
  const [text, setText] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const listRef = useRef<FlatList>(null);

  const send = async (msg: string) => {
    if (!msg.trim() || streaming !== null) return;
    setText(""); setErr(""); setPending(msg); setStreaming("");
    let acc = "";
    try {
      const res = await efetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, context: plan ? planSummary(plan) : "" }),
      });
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const part of parts) {
          const data = part.replace(/^data: /, "");
          if (data === "[DONE]") continue;
          const j = JSON.parse(data);
          if (j.error) setErr(j.error);
          if (j.t) { acc += j.t; setStreaming(acc); }
        }
      }
    } catch {
      setErr("Couldn't reach the garden. Check your connection and try again.");
    }
    await qc.invalidateQueries({ queryKey: ["chat"] });
    setStreaming(null); setPending(null);
  };

  const msgs: ChatMsg[] = [...(history.data ?? [])];
  if (pending) msgs.push({ id: "pending", role: "user", text: pending, created_at: "" });
  if (streaming !== null) msgs.push({ id: "stream", role: "assistant", text: streaming || "Thinking among the leaves...", created_at: "" });

  return (
    <KeyboardAvoidingView behavior="padding" style={st.root}>
      <View style={[st.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={{ flex: 1 }}>
          <Text style={st.h1}>Ask the Garden</Text>
          <Text style={st.sub}>Knows your boxes, your zone & your squash bug saga</Text>
        </View>
        {!!history.data?.length && (
          <Tap testID="chat-clear" onPress={async () => { await req("/chat", { method: "DELETE" }); qc.invalidateQueries({ queryKey: ["chat"] }); }} style={st.iconBtn}>
            <Icon name="refresh-ccw" size={18} color={C.muted} />
          </Tap>
        )}
      </View>
      <FlatList
        ref={listRef}
        testID="chat-list"
        data={msgs}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={{ gap: spacing.sm }}>
            <Hand style={st.hello}>Hi! Ask me anything about your garden.</Hand>
            {STARTERS.map((s, i) => (
              <Tap key={s} testID={`chat-starter-${i}`} onPress={() => send(s)} style={st.starter}><Text style={st.starterText}>{s}</Text></Tap>
            ))}
          </View>
        }
        renderItem={({ item }) => (
          <View testID={`chat-msg-${item.role}`} style={[st.bubble, item.role === "user" ? st.me : st.bot]}>
            <Text style={item.role === "user" ? st.meText : st.botText}>{item.text}</Text>
          </View>
        )}
        ListFooterComponent={err ? <Text testID="chat-error" style={st.err}>{err}</Text> : undefined}
      />
      <View style={[st.bar, { paddingBottom: (usesNativeTabs ? insets.bottom : 0) + spacing.sm }]}>
        <TextInput
          testID="chat-input"
          value={text}
          onChangeText={setText}
          placeholder="Ask about plants, pests, timing..."
          placeholderTextColor={C.muted}
          style={st.input}
          multiline
        />
        <Tap testID="chat-send" disabled={streaming !== null || !text.trim()} onPress={() => send(text)} style={[st.send, (streaming !== null || !text.trim()) && { opacity: 0.5 }]}>
          <Icon name="send" size={18} color={C.onBrandPrimary} />
        </Tap>
      </View>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: c.border },
  h1: { fontFamily: fonts.display, fontSize: 26, color: c.onSurface },
  sub: { fontFamily: fonts.body, color: c.muted, fontSize: 13 },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  hello: { fontSize: 26, color: c.brandPrimary, marginBottom: spacing.sm },
  starter: { backgroundColor: c.brandTertiary, borderRadius: radius.md, padding: spacing.md },
  starterText: { fontFamily: fonts.bold, color: c.onBrandTertiary },
  bubble: { maxWidth: "86%", padding: spacing.md, borderRadius: radius.lg },
  me: { alignSelf: "flex-end", backgroundColor: c.brandPrimary, borderBottomRightRadius: radius.sm },
  bot: { alignSelf: "flex-start", backgroundColor: c.surfaceSecondary, borderBottomLeftRadius: radius.sm, borderWidth: 1, borderColor: c.border },
  meText: { fontFamily: fonts.body, color: c.onBrandPrimary, fontSize: 15 },
  botText: { fontFamily: fonts.body, color: c.onSurface, fontSize: 15, lineHeight: 21 },
  err: { fontFamily: fonts.body, color: c.error, marginTop: spacing.sm },
  bar: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface, alignItems: "flex-end" },
  input: { flex: 1, minHeight: 44, maxHeight: 120, backgroundColor: c.surfaceTertiary, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingTop: 12, paddingBottom: 12, fontFamily: fonts.body, color: c.onSurface },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.brandPrimary, alignItems: "center", justifyContent: "center" },
}));
