import { StyleSheet, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { Button, Txt } from "./ui";
import { useAuth } from "../providers/authProvider";
import { useColors } from "../theme";

export function Logo() {
  const c = useColors();
  return (
    <Link href="/" style={styles.logo}>
      <View style={styles.logoRow}>
        <Svg viewBox="0 0 24 24" width={28} height={28} aria-hidden>
          <Rect width="24" height="24" rx="6" fill={c("foreground")} />
          <Path
            d="M6 15.5c2-4.5 4-6.5 5.5-6.5 2 0 .5 6 2.5 6 1.2 0 2.3-1.6 4-4.5"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            stroke={c("background")}
          />
        </Svg>
        <Txt style={styles.logoText}>AIDraw</Txt>
      </View>
    </Link>
  );
}

export function SiteHeader() {
  const { isAuthenticated, ready, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useColors();

  const handleLogout = async () => {
    await logout();
    router.replace("/sign-in");
  };

  return (
    <View style={{ paddingTop: insets.top, backgroundColor: c("background"), borderBottomWidth: 1, borderColor: c("border") }}>
      <View style={styles.bar}>
        <Logo />
        {ready && isAuthenticated && (
          <Button variant="ghost" size="sm" onPress={handleLogout}>
            Sign out
          </Button>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 56, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16 },
  logo: { borderRadius: 6 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoText: { fontSize: 16, lineHeight: 24, fontWeight: "600", letterSpacing: -0.4 },
});
