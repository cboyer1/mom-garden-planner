// Design tokens for this app (light only). Keys match /app/design_guidelines.json "color".
import { useMemo } from "react";
import { Appearance, StyleSheet, useColorScheme } from "react-native";

export type ColorScheme = "light" | "dark";

const light = {
  surface: "#F9F6F0",
  onSurface: "#2C3525",
  surfaceSecondary: "#F0EBE1",
  onSurfaceSecondary: "#3A4531",
  surfaceTertiary: "#E6DFD3",
  onSurfaceTertiary: "#4A5540",
  surfaceInverse: "#2C3525",
  onSurfaceInverse: "#F9F6F0",
  muted: "#7A8570",

  brand: "#6B8E4E",
  onBrand: "#FFFFFF",
  brandPrimary: "#5A7A40",
  onBrandPrimary: "#FFFFFF",
  brandSecondary: "#C28D75",
  onBrandSecondary: "#FFFFFF",
  brandTertiary: "#DCE5D2",
  onBrandTertiary: "#2C3525",

  success: "#5A7A40",
  onSuccess: "#FFFFFF",
  warning: "#D4A373",
  onWarning: "#2C3525",
  error: "#B85C5C",
  onError: "#FFFFFF",
  info: "#7A9E9F",
  onInfo: "#FFFFFF",

  border: "#E6DFD3",
  borderStrong: "#C28D75",
  divider: "#E6DFD3",

  accentVegetable: "#6B8E4E",
  accentHerb: "#8FBC8F",
  accentFlower: "#DDA0DD",
  accentFruit: "#C28D75",
  accentCurcurbit: "#D4A373",
  wood: "#A47551",
  soil: "#EADFCB",
};

export type ThemeColors = typeof light;

export const defaultScheme = "light" satisfies ColorScheme;

export const themes: { light: ThemeColors; dark?: ThemeColors } = { light };

export const colors = light;

export const fonts = {
  display: "Fraunces",
  body: "Nunito",
  bold: "NunitoBold",
  hand: "Caveat",
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { sm: 6, md: 12, lg: 20, pill: 999 };

export function setColorScheme(scheme: ColorScheme | null) {
  Appearance.setColorScheme?.(scheme ?? "unspecified");
}

setColorScheme?.(themes.dark ? null : defaultScheme);

export function useTheme(): { scheme: ColorScheme; colors: ThemeColors } {
  const system = useColorScheme();
  const scheme: ColorScheme = (system === "light" || system === "dark") && themes[system] ? system : defaultScheme;
  return { scheme, colors: themes[scheme] ?? themes.light };
}

export function makeStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  factory: (colors: ThemeColors) => T & StyleSheet.NamedStyles<any>,
): () => T {
  return function useStyles(): T {
    const { colors } = useTheme();
    return useMemo(() => StyleSheet.create(factory(colors)), [colors]);
  };
}
