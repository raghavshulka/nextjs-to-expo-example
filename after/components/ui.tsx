import * as React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextProps,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useColors, type ColorName } from "../theme";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const variantColors: Record<ButtonVariant, { bg?: ColorName; pressed: [ColorName, number]; text: ColorName }> = {
  primary: { bg: "primary", pressed: ["primary", 0.9], text: "primaryForeground" },
  secondary: { bg: "secondary", pressed: ["secondary", 0.8], text: "foreground" },
  outline: { bg: "background", pressed: ["accent", 1], text: "foreground" },
  ghost: { pressed: ["accent", 1], text: "foreground" },
};

const sizeStyles: Record<ButtonSize, ViewStyle> = {
  sm: { height: 32, paddingHorizontal: 12 },
  md: { height: 40, paddingHorizontal: 16 },
  lg: { height: 44, paddingHorizontal: 24 },
  icon: { height: 36, width: 36 },
};

// Text styles do not inherit from a parent View, so the colour is set here.
export function Txt({ color = "foreground", style, ...props }: TextProps & { color?: ColorName }) {
  const c = useColors();
  return <Text style={[styles.text, { color: c(color) }, style]} {...props} />;
}

export function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  disabled,
  style,
  children,
  ...props
}: Omit<PressableProps, "children" | "style"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: string;
}) {
  const c = useColors();
  const v = variantColors[variant];
  const small = size === "sm" || size === "icon";
  const iconSize = small ? 14 : 16;
  return (
    <Pressable
      role="button"
      disabled={disabled}
      // Visual sizes match the web; hitSlop brings small ones up to a 44pt target.
      hitSlop={size === "icon" ? 8 : size === "sm" ? 6 : 2}
      style={({ pressed }) => [
        styles.button,
        sizeStyles[size],
        v.bg && { backgroundColor: c(v.bg) },
        variant === "outline" && { borderWidth: 1, borderColor: c("input") },
        pressed && { backgroundColor: c(...v.pressed) },
        disabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={c(v.text)} />
      ) : (
        Icon && <Icon size={iconSize} color={c(v.text)} />
      )}
      {children && (
        <Txt color={v.text} style={[styles.medium, { fontSize: small ? 12 : 14 }]}>
          {children}
        </Txt>
      )}
      {IconRight && <IconRight size={iconSize} color={c(v.text)} />}
    </Pressable>
  );
}

export function Input({ style, ref, onFocus, onBlur, ...props }: TextInputProps & { ref?: React.Ref<TextInputInstance> }) {
  const c = useColors();
  const [focused, setFocused] = React.useState(false);
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={c("mutedForeground")}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[
        styles.input,
        { color: c("foreground"), backgroundColor: c("background"), borderColor: c(focused ? "ring" : "input") },
        props.editable === false && styles.disabled,
        style,
      ]}
      {...props}
    />
  );
}

export function Label({ style, ...props }: TextProps) {
  return <Txt style={[styles.medium, style]} {...props} />;
}

export function Card({ style, ...props }: ViewProps) {
  const c = useColors();
  return <View style={[styles.card, { backgroundColor: c("card"), borderColor: c("border") }, style]} {...props} />;
}

export function FormError({ children }: { children?: React.ReactNode }) {
  const c = useColors();
  if (!children) return null;
  return (
    <View
      role="alert"
      style={[styles.error, { borderColor: c("destructive", 0.3), backgroundColor: c("destructive", 0.1) }]}
    >
      <Txt color="destructive">{children}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 14, lineHeight: 20 },
  medium: { fontWeight: "500" },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 6 },
  disabled: { opacity: 0.5 },
  input: { height: 40, borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  card: { borderWidth: 1, borderRadius: 8, boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)" },
  error: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8 },
});
