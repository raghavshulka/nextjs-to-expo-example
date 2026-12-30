import { useEffect, useState } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import * as Clipboard from "expo-clipboard";
import Check from "lucide-react-native/icons/check";
import Copy from "lucide-react-native/icons/copy";
import type { LucideIcon } from "lucide-react-native";
import { Button } from "./ui";

export function CopyButton({
  value,
  label,
  children,
  variant = "ghost",
  size = "sm",
  style,
  icon: IdleIcon = Copy,
}: {
  value: string;
  /** Accessible name, e.g. "Copy room ID". */
  label: string;
  children?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "icon";
  style?: StyleProp<ViewStyle>;
  icon?: LucideIcon;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(value);
      setCopied(true);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const Icon = copied ? Check : IdleIcon;
  return (
    <Button variant={variant} size={size} onPress={copy} aria-label={copied ? "Copied to clipboard" : label} icon={Icon} style={style}>
      {children && (copied ? "Copied" : children)}
    </Button>
  );
}
