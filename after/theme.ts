import { useColorScheme } from "react-native";

const light = {
  background: "0 0% 100%",
  foreground: "240 10% 3.9%",
  card: "0 0% 100%",
  primary: "240 5.9% 10%",
  primaryForeground: "0 0% 98%",
  secondary: "240 4.8% 95.9%",
  muted: "240 4.8% 95.9%",
  mutedForeground: "240 3.8% 46.1%",
  accent: "240 4.8% 95.9%",
  destructive: "0 72% 45%",
  border: "240 5.9% 90%",
  input: "240 5.9% 90%",
  ring: "240 5.9% 10%",
};

const dark: typeof light = {
  background: "240 10% 3.9%",
  foreground: "0 0% 98%",
  card: "240 10% 3.9%",
  primary: "0 0% 98%",
  primaryForeground: "240 5.9% 10%",
  secondary: "240 3.7% 15.9%",
  muted: "240 3.7% 15.9%",
  mutedForeground: "240 5% 64.9%",
  accent: "240 3.7% 15.9%",
  destructive: "0 84% 68%",
  border: "240 3.7% 15.9%",
  input: "240 3.7% 15.9%",
  ring: "240 4.9% 83.9%",
};

export type ColorName = keyof typeof light;

/** `c("primary", 0.9)` replaces the Tailwind class `bg-primary/90`. */
export function useColors() {
  const palette = useColorScheme() === "light" ? light : dark;
  return (name: ColorName, alpha = 1) =>
    `hsla(${palette[name].split(" ").join(", ")}, ${alpha})`;
}
