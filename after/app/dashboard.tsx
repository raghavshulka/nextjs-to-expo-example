const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3002";

import { useEffect, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View, type TextInputInstance } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import Plus from "lucide-react-native/icons/plus";
import { SiteHeader } from "../components/site-header";
import { CopyButton } from "../components/copy-button";
import { Button, Card, FormError, Input, Label, Txt } from "../components/ui";
import { useAuth } from "../providers/authProvider";
import { useColors } from "../theme";
import axios from "axios";

interface Room {
  id: string;
  name: string;
  createdAt: string;
}

export default function Dashboard() {
  const { isAuthenticated, ready, token } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const roomNameRef = useRef<TextInputInstance>(null);
  const [roomName, setRoomName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [createError, setCreateError] = useState("");
  const [joinError, setJoinError] = useState("");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [roomsError, setRoomsError] = useState(false);

  useEffect(() => {
    // Wait until the stored token has been read before deciding to redirect.
    if (!ready) return;
    if (!isAuthenticated) {
      router.replace("/sign-in");
      return;
    }

    // Fetch user's rooms
    fetchRooms();
  }, [ready, isAuthenticated, router, token]);

  const fetchRooms = async () => {
    if (!token) return;
    
    setLoadingRooms(true);
    setRoomsError(false);
    try {
      const response = await axios.get(`${API_URL}/my-rooms`, {
        headers: {
          Authorization: token,
        },
      });
      setRooms(response.data);
    } catch (err) {
      console.error("Error fetching rooms:", err);
      setRoomsError(true);
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!roomName) {
      setCreateError("Enter a room name.");
      return;
    }
    setIsCreating(true);
    setCreateError("");

    try {
      const response = await axios.post(
        `${API_URL}/create-room`,
        { name: roomName },
        {
          headers: {
            Authorization: token,
          },
        }
      );
      setRoomName("");
      setIsCreating(false);
      
      // Refresh the rooms list
      await fetchRooms();
      
      // Navigate to the new room
      if (response.data && response.data.id) {
        router.push(`/room/${response.data.id}`);
      }
    } catch (err) {
      console.error("Error creating room:", err);
      setCreateError("Could not create the room. Try again.");
      setIsCreating(false);
    }
  };

  const handleJoinRoom = () => {
    setIsJoining(true);
    setJoinError("");

    if (!roomId.trim()) {
      setJoinError("Enter a room ID.");
      setIsJoining(false);
      return;
    }

    // Call the API endpoint to join the room
    axios.post(
      `${API_URL}/join-room/${roomId.trim()}`,
      {},
      {
        headers: {
          Authorization: token,
        },
      }
    )
      .then(() => {
        router.push(`/room/${roomId.trim()}`);
        setRoomId("");
      })
      .catch((err) => {
        console.error("Error joining room:", err);
        setJoinError("Could not join that room. Check the ID and try again.");
      })
      .finally(() => {
        setIsJoining(false);
      });
  };

  if (!isAuthenticated) {
    return null; // Don't render anything while redirecting
  }

  const header = (
    <View style={styles.heading}>
      <Txt role="heading" style={styles.title}>Your rooms</Txt>
      <Txt color="mutedForeground" style={styles.lead}>
        Create a room or join one with an ID someone shared with you.
      </Txt>
    </View>
  );

  const empty = loadingRooms ? (
    <View style={styles.gap} aria-busy aria-label="Loading rooms">
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={[styles.skeleton, { borderColor: c("border"), backgroundColor: c("muted", 0.5) }]} />
      ))}
    </View>
  ) : roomsError ? (
    <View style={[styles.notice, { borderColor: c("border") }]}>
      <Txt role="heading" style={styles.semibold}>Could not load your rooms</Txt>
      <Txt color="mutedForeground" style={styles.noticeText}>
        The API did not respond. You can still join a room by ID.
      </Txt>
      <Button variant="outline" size="sm" style={styles.noticeButton} onPress={fetchRooms}>
        Try again
      </Button>
    </View>
  ) : (
    <View style={[styles.notice, { borderColor: c("border") }]}>
      <View style={[styles.noticeIcon, { backgroundColor: c("secondary") }]}>
        <Plus size={20} color={c("foreground")} />
      </View>
      <Txt role="heading" style={styles.semibold}>No rooms yet</Txt>
      <Txt color="mutedForeground" style={styles.noticeText}>
        Create your first room, or join one with an ID a teammate sent you.
      </Txt>
      <Button size="sm" style={styles.noticeButton} onPress={() => roomNameRef.current?.focus()}>
        Create a room
      </Button>
    </View>
  );

  const forms = (
    <View style={styles.forms}>
      <Card style={styles.card}>
        <Txt role="heading" style={styles.semibold}>New room</Txt>
        <Txt color="mutedForeground" style={styles.hint}>You will be taken straight into it.</Txt>
        <View style={styles.form}>
          <Label>Room name</Label>
          <Input
            ref={roomNameRef}
            aria-label="Room name"
            value={roomName}
            onChangeText={setRoomName}
            placeholder="e.g. Sprint planning"
            returnKeyType="done"
            onSubmitEditing={handleCreateRoom}
          />
          <FormError>{createError}</FormError>
          <Button icon={Plus} loading={isCreating} disabled={isCreating} onPress={handleCreateRoom}>
            {isCreating ? "Creating…" : "Create room"}
          </Button>
        </View>
      </Card>

      <Card style={styles.card}>
        <Txt role="heading" style={styles.semibold}>Join a room</Txt>
        <Txt color="mutedForeground" style={styles.hint}>Paste the ID a teammate copied for you.</Txt>
        <View style={styles.form}>
          <Label>Room ID</Label>
          <Input
            aria-label="Room ID"
            value={roomId}
            onChangeText={setRoomId}
            placeholder="Paste a room ID"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            style={styles.mono}
            returnKeyType="go"
            onSubmitEditing={handleJoinRoom}
          />
          <FormError>{joinError}</FormError>
          <Button variant="outline" disabled={isJoining} onPress={handleJoinRoom}>
            {isJoining ? "Joining…" : "Join room"}
          </Button>
        </View>
      </Card>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.screen, { backgroundColor: c("background") }]}
    >
      <SiteHeader />
      <FlatList
        data={loadingRooms || roomsError ? [] : rooms}
        keyExtractor={(room) => room.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.list, { paddingBottom: 40 + insets.bottom }]}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={forms}
        renderItem={({ item: room }) => (
          <Card style={styles.card}>
            <Txt role="heading" numberOfLines={1} style={styles.semibold}>{room.name}</Txt>
            <Txt color="mutedForeground" style={styles.hint}>Created {formatDate(room.createdAt)}</Txt>
            <View style={[styles.idRow, { backgroundColor: c("muted") }]}>
              <Txt color="mutedForeground" numberOfLines={1} style={[styles.mono, styles.id]}>{room.id}</Txt>
              <CopyButton value={String(room.id)} label={`Copy ID of ${room.name}`} size="icon" style={styles.copy} />
            </View>
            <Button
              size="sm"
              iconRight={ArrowRight}
              style={styles.open}
              aria-label={`Open ${room.name}`}
              onPress={() => router.push(`/room/${room.id}`)}
            >
              Open
            </Button>
          </Card>
        )}
      />
    </KeyboardAvoidingView>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "recently";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { paddingHorizontal: 16, paddingTop: 40, gap: 16 },
  gap: { gap: 16 },
  heading: { gap: 4, marginBottom: 16 },
  title: { fontSize: 24, lineHeight: 32, fontWeight: "600", letterSpacing: -0.6 },
  lead: { fontSize: 16, lineHeight: 24 },
  semibold: { fontSize: 16, lineHeight: 24, fontWeight: "600" },
  hint: { marginTop: 4 },
  card: { padding: 20 },
  forms: { gap: 16, marginTop: 8 },
  form: { gap: 12, marginTop: 16 },
  mono: { fontFamily: Platform.select({ ios: "Menlo", default: "monospace" }) },
  idRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 12, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  id: { flex: 1, fontSize: 12, lineHeight: 16 },
  copy: { height: 28, width: 28 },
  open: { marginTop: 16, alignSelf: "flex-end" },
  skeleton: { height: 132, borderWidth: 1, borderRadius: 8 },
  notice: { alignItems: "center", borderWidth: 1, borderStyle: "dashed", borderRadius: 8, paddingHorizontal: 24, paddingVertical: 56 },
  noticeIcon: { height: 40, width: 40, alignItems: "center", justifyContent: "center", borderRadius: 20, marginBottom: 12 },
  noticeText: { marginTop: 4, maxWidth: 384, textAlign: "center" },
  noticeButton: { marginTop: 16 },
});
