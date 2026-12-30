# AIDraw sign-in and dashboard: Next.js to Expo

Source: `ai-draw` at `5f9316c08cab40abeac792bc2a093fbbded62b4c`, folder `apps/web`. Copies in `before/` are unedited. Flow: sign in, list rooms, copy an ID, create, join, sign out. No server actions in the source; it calls an Express API with axios.

**Versions.** Before (package.json ranges): next ^16.3.8, react ^19.3.0, tailwindcss ^3.3.3. After: expo 58.1.5, react-native 0.88.2, react 19.3.0, expo-router 58.1.2, expo-secure-store 58.0.4, expo-clipboard 58.0.4, react-native-svg 15.16.0, lucide-react-native 1.97.0, axios 1.23.0, typescript 6.0.3.

## Line reuse

| Source file | Lines | Unchanged | Edited | Rewritten or dropped |
|---|---|---|---|---|
| app/dashboard/page.tsx | 212 | 109 | 39 | 64 |
| app/sign-in/page.tsx | 79 | 43 | 22 | 14 |
| app/providers/authProvider.tsx | 38 | 27 | 9 | 2 |
| components/copy-button.tsx | 41 | 28 | 5 | 8 |
| components/site-header.tsx | 65 | 10 | 16 | 39 |
| components/auth-shell.tsx | 33 | 12 | 1 | 20 |
| components/ui.tsx | 66 | 13 | 11 | 42 |
| app/layout.tsx | 59 | 3 | 3 | 53 |
| **Total** | **593** | **245 (41%)** | **106** | **242** |

Dashboard split: imports, state and handlers 80 of 94 unchanged (85%); JSX 25 of 114 (21%).

Method: `verify/measure.py`. Whitespace trimmed, lines without a letter or digit ignored, `diff` for unchanged. "Edited" means a removed line is at least 60% similar to an added one (difflib), so that split is approximate. Not in the table: `globals.css` (26 of 38 colour tokens reused by value in `theme.ts`), `mode-toggle.tsx` and `cn.ts` (dropped).

## Mapping used

- div, main, header → View; h1, p, span → Text; ul/map → FlatList
- form + submit event → plain handler, `onPress`, `onSubmitEditing`
- input `onChange` → TextInput `onChangeText`; `disabled` → `editable`; `type="password"` → `secureTextEntry`
- `document.getElementById().focus()` → ref
- next/navigation, next/link → expo-router
- localStorage → expo-secure-store; navigator.clipboard → expo-clipboard
- Tailwind classes, CSS variables → StyleSheet, `useColors()`
- `NEXT_PUBLIC_` → `EXPO_PUBLIC_`; lucide-react → lucide-react-native

## What broke

1. **localStorage passes every build check.** The unmodified auth provider passed `tsc` and the Android export. React Native has no localStorage, so expect a runtime failure (inferred, not run on a device).
2. **SecureStore has no web version.** Web sign-in failed: `getValueWithKeyAsync is not a function`. Fixed with `lib/storage.web.ts`.
3. **Icon import size.** Importing from the `lucide-react-native` root made the web dashboard chunk 2.4 MB and Android bundle 5.5 MB. Per-icon imports: 27 KB and 2.9 MB.
4. **TextInput refs.** `useRef<TextInput>` failed in TypeScript; RN 0.88 needs `TextInputInstance`.
5. **tsc stack overflow.** Expo's base config sets `allowJs`, so tsc read the exported bundle. Fixed by excluding `dist-*`.

Changed by design: `required` does nothing in React Native, so empty-field checks were added. Auth redirects use `replace`, so Back should not return to sign-in.

## Not carried over

Room canvas and WebSockets (placeholder screen), sign-up, marketing home, theme toggle (follows the system; the web defaults to dark), Dashboard nav link, Geist fonts, hover styles, two-column layout, skeleton pulse, metadata.

## Snippets

```tsx
// before
<Input onChange={(e) => setRoomName(e.target.value)} required />
// after
<Input onChangeText={setRoomName} onSubmitEditing={handleCreateRoom} />
```
```tsx
// before
const storedToken = localStorage.getItem("token");
// after
getItem("token").then((storedToken) => { /* same state updates */ })
```
```tsx
// before
onClick={() => document.getElementById("roomName")?.focus()}
// after
onPress={() => roomNameRef.current?.focus()}
```
(Shortened: other props omitted.)

## Verification

In `after/`:
- `npx tsc --noEmit`: exit 0
- `npx expo install --check`: up to date
- `npx expo export --platform web --output-dir dist-web`: built
- `npx expo export --platform android --output-dir dist-android`: built, 2.9 MB Hermes bundle
- `node mock-server.mjs`, `node verify/serve.mjs after/dist-web`, then `verify/flow.mjs` (needs playwright-core and Chrome): 9 of 9 steps passed at 390x844, dark and light

Screenshots: `screenshots/`. Mock data is made up.

## Limits

Browser render plus a compiled bundle, not a phone test. Untested: keyboard behaviour, safe areas, SecureStore, back gesture, screen readers, iOS build. On a phone, `localhost` is the phone, so set `EXPO_PUBLIC_API_URL`. One small flow; the percentages do not generalise.
