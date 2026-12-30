import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, View, type TextInputInstance } from "react-native";
import { AuthShell } from "../components/auth-shell";
import { Button, FormError, Input, Label } from "../components/ui";
import axios from "axios";
import { setItem } from "../lib/storage";
import { useAuth } from "../providers/authProvider";

export default function SignIn() {
  const router = useRouter();
  const { login } = useAuth();
  const passwordRef = useRef<TextInputInstance>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");


  const handleSubmit = async () => {
    if (!username || !password) {
      setError("Enter your username and password.");
      return;
    }
    setIsLoading(true);
    setError("");
    
    try { 
      const baseUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3002";
      const response = await axios.post(`${baseUrl}/login`, {
        username,
        password,
      });
      if (response.status === 200) {
        const token = response.data.token;
        const username = response.data.username;
        await login(token);
        await setItem("username", username);
        setUsername(username);
        setIsLoading(false);
        router.replace("/dashboard");
      }
    } catch (error) {   
      setIsLoading(false);
      setError(
        axios.isAxiosError(error) && error.response
          ? "Incorrect username or password."
          : "Could not reach the server. Check your connection and try again."
      );
    }
  };

  return (
    <AuthShell
      title="Sign in"
      description="Welcome back. Sign in to open your rooms."
    >
      <View style={styles.form}>
        <View style={styles.field}>
          <Label>Username</Label>
          <Input
            aria-label="Username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={setUsername}
            placeholder="your-username"
            editable={!isLoading}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        </View>
        <View style={styles.field}>
          <Label>Password</Label>
          <Input
            ref={passwordRef}
            aria-label="Password"
            secureTextEntry
            autoComplete="current-password"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            editable={!isLoading}
            returnKeyType="go"
            onSubmitEditing={handleSubmit}
          />
        </View>
        <FormError>{error}</FormError>
        <Button onPress={handleSubmit} disabled={isLoading} loading={isLoading}>
          {isLoading ? "Signing in…" : "Sign in"}
        </Button>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  field: { gap: 8 },
});
