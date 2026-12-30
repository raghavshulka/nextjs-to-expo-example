# Next.js to Expo: a real conversion, before and after

Two screens of [AIDraw](https://github.com/raghavshulka/ai-draw), moved from Next.js to React Native with Expo: sign-in and the room list. `before/` has the web files as they were and `after/` has the Expo app.

Of 593 lines, 245 (41%) moved over unchanged, 106 needed a small edit, and 242 were rewritten or dropped. On the room list, 85% of the state and event code stayed the same but only about 22% of the markup did. `verify/measure.py` prints these numbers. The split between "edited" and "rewritten" is approximate.

The write-up is here: [Convert Next.js to React Native](https://hexar.dev/convert-nextjs-to-react-native/)

## Run it

```bash
cd after
npm install
npm run mock   # test API, leave it running
npm run web    # in a second terminal
```

Sign in with `demo` and `demo-pass`. Both exist only in the test API.

The test API only answers on your own computer. To try a real phone, change the address in `mock-server.mjs` to `0.0.0.0` and set `EXPO_PUBLIC_API_URL` to your computer's address.

## What broke

- `localStorage` passes TypeScript and the Android build, but React Native doesn't have it. The app uses `expo-secure-store`, with a separate file for the web.
- Importing icons from the main `lucide-react-native` package made the Android bundle 5.5 MB. Importing each icon from its own file made it 2.9 MB.
- `required` does nothing on a `TextInput`, so the screens check for empty fields in code.

[NOTES.md](NOTES.md) has the full mapping and the numbers for each file.

## Limits

I tested this in a phone-sized browser, and the Android bundle builds. It hasn't run on a real phone yet, and iOS is untested. The drawing canvas isn't included; the room screen is a placeholder.

`after/` started from the Expo template, whose MIT license is in `after/LICENSE`.
