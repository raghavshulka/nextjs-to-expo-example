import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getItem, removeItem, setItem } from "../lib/storage";

type AuthContextType = {
  isAuthenticated: boolean;
  /** True once the stored token (if any) has been read from the keychain. */
  ready: boolean;
  token: string | null;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Check for a stored token on mount
    getItem("token")
      .then((storedToken) => {
        if (storedToken) {
          setToken(storedToken);
          setIsAuthenticated(true);
        }
      })
      .catch((err) => console.error("Could not read the stored token:", err))
      .finally(() => setReady(true));
  }, []);

  const login = async (newToken: string) => {
    await setItem("token", newToken);
    setToken(newToken);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await removeItem("token");
    setToken(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, ready, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
