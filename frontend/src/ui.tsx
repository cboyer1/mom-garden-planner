import Feather from "@react-native-vector-icons/feather";
import { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleProp, Text, TextStyle, View, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { fonts, makeStyles, radius, spacing, useTheme } from "./theme";

export function Tap({ children, onPress, style, testID, disabled }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; testID?: string; disabled?: boolean }) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <APressable testID={testID} disabled={disabled} onPress={onPress} onPressIn={() => (s.value = withSpring(0.96))} onPressOut={() => (s.value = withSpring(1))} style={[style, a]}>
      {children}
    </APressable>
  );
}

const APressable = Animated.createAnimatedComponent(Pressable);

export function Hand({ children, style, testID }: { children: ReactNode; style?: StyleProp<TextStyle>; testID?: string }) {
  return <Text testID={testID} style={[{ fontFamily: fonts.hand }, style]}>{children}</Text>;
}

export function Loading({ label }: { label: string }) {
  const { colors } = useTheme();
  const st = useStyles();
  return (
    <View style={st.center}>
      <ActivityIndicator color={colors.brandPrimary} />
      <Text style={st.muted}>{label}</Text>
    </View>
  );
}

export function ErrorView({ onRetry }: { onRetry: () => void }) {
  const st = useStyles();
  return (
    <View style={st.center}>
      <Text style={st.muted}>The garden gate is stuck. Check your connection.</Text>
      <Tap testID="retry-button" onPress={onRetry} style={st.btn}><Text style={st.btnText}>Try again</Text></Tap>
    </View>
  );
}

export function Icon({ name, size = 18, color }: { name: any; size?: number; color?: string }) {
  const { colors } = useTheme();
  return <Feather name={name} size={size} color={color ?? colors.onSurface} />;
}

const useStyles = makeStyles((c) => ({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, padding: spacing.xl, backgroundColor: c.surface },
  muted: { fontFamily: fonts.body, color: c.muted, textAlign: "center" },
  btn: { backgroundColor: c.brandPrimary, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.pill },
  btnText: { fontFamily: fonts.bold, color: c.onBrandPrimary },
}));
