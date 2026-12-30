import { StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SiteHeader } from "../../components/site-header";
import { Txt } from "../../components/ui";
import { useColors } from "../../theme";

// Placeholder so navigation can be checked. The web canvas and WebSocket room were not ported.
export default function Room() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  return (
    <View style={[styles.screen, { backgroundColor: c("background") }]}>
      <SiteHeader />
      <Txt style={styles.body}>Room {id}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 }, body: { padding: 16 } });
