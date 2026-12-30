import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { SiteHeader } from "./site-header";
import { Card, Txt } from "./ui";
import { useColors } from "../theme";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const c = useColors();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.screen, { backgroundColor: c("background") }]}
    >
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.main} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Txt role="heading" style={styles.title}>{title}</Txt>
          <Txt color="mutedForeground" style={styles.description}>{description}</Txt>
          {children}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  main: { flexGrow: 1, alignItems: "center", paddingHorizontal: 16, paddingVertical: 48 },
  card: { width: "100%", maxWidth: 384, padding: 24 },
  title: { fontSize: 24, lineHeight: 32, fontWeight: "600", letterSpacing: -0.6 },
  description: { marginTop: 6, marginBottom: 24 },
});
