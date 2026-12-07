# Grasshoppers vs Mines · React Native

Expo SDK 58 app using the existing Grasshoppers island and character artwork. The Kotlin project is unchanged.

## Run

```powershell
npm install
npx expo start
```

Open the QR code in Expo Go on Android or iOS. For a browser preview, run `npx expo start --web`.

## Implemented

- Island Home, 30-stage Journey per island, Classic Easy/Medium/Hard, first-click-safe Minesweeper, flood reveal, flags, progress, timer, lives and rewards.
- Character jump frames with short trails on longer jumps; floating island and balloon on Home.
- Touch flag mode and long press; mouse right click; pinch and mouse wheel zoom on the board.
- Shop and Collection for characters, themed boards, bombs and flags. Journey keeps its island board; Classic uses the selected loadout.
- Daily Login Reward, Mystery Box, Season Pass free/premium tracks, profile avatar selection, player-code copying and sharing, records, achievements, local progress saving.

## Services to connect

Ranked, 2v2, friend rooms, Google sign-in, ad rewards and server-managed content require the corresponding account/match/content services. Their screens explain availability; they do not simulate online results. Progress is currently local to the device. The current image assets are bundled, so replacing content without an app update requires a hosted manifest and asset cache.

## Checks

```powershell
npx tsc --noEmit
npx expo lint --quiet
npx expo export --platform web
```

`npm run assets` regenerates the static image imports after adding assets under `assets/game`.
