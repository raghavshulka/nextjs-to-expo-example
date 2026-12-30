import { Redirect } from "expo-router";
import { useAuth } from "../providers/authProvider";

// The marketing home page was not ported; the app opens on the first useful screen.
export default function Index() {
  const { ready, isAuthenticated } = useAuth();
  if (!ready) return null;
  return <Redirect href={isAuthenticated ? "/dashboard" : "/sign-in"} />;
}
