# DStar News

DStar News is an Expo SDK 56 news app for Android, iOS, and web. It presents The Digital Star News content from WordPress, adds a searchable briefing view, loads a DSTAR TV playlist, renders daily e-paper editions, exports e-paper PDFs, supports light/dark themes, and opens article detail screens from deep links or OneSignal notifications.

The app uses Expo Router as the app entry point, but the main product navigation is managed inside `src/app/index.tsx` with an internal bottom tab state.

## Current Platform Baseline

This project is built for Expo SDK 56. The app-specific instruction in `AGENTS.md` requires checking the exact Expo versioned docs before code changes:

- Expo SDK 56 docs: https://docs.expo.dev/versions/v56.0.0/
- React Native target: `0.85.x`
- React target: `19.2.x`
- Minimum Node.js version from Expo SDK 56 docs: `22.13.x`
- Android compile/target SDK: `36`
- iOS minimum supported version: `16.4+`

## Features

- Top Stories feed from WordPress posts.
- Category rail with cached category feeds.
- Briefing screen with local title/excerpt search.
- Article detail screen for opened posts.
- DSTAR TV grid with paginated playlist loading.
- YouTube video watch screen.
- E-paper date picker, edition viewer, and PDF export.
- Web e-paper PDF export through `html2canvas` and `jspdf`.
- Native e-paper PDF generation through `expo-print` and `expo-sharing`.
- OneSignal push notification initialization and article deep-link handling.
- App URL/deep link parsing for WordPress post IDs.
- Light/dark theme preference persisted with AsyncStorage.
- Responsive layouts for phone, tablet, wide web, and landscape video viewing.

## Tech Stack

- Expo SDK 56
- Expo Router
- React 19
- React Native 0.85
- TypeScript with strict mode
- React Native Web
- OneSignal for push notifications
- WordPress REST API
- Custom WordPress app API endpoints
- Expo Asset, Image, Print, Sharing, Linking, StatusBar, Symbols, and System UI

## Project Structure

```text
.
|-- app.json                    # Expo app configuration
|-- eas.json                    # EAS build/submit profiles
|-- package.json                # scripts and dependencies
|-- assets/                     # app icons, logos, splash assets, images
|-- example/                    # original Expo starter example kept for reference
|-- scripts/                    # project scripts, if present
|-- src/
|   |-- app/                    # Expo Router entry and root layout
|   |-- components/             # reusable UI components
|   |-- constants/              # config and theme constants
|   |-- hooks/                  # data and state hooks
|   |-- screens/                # feature screens
|   |-- services/               # API and notification integrations
|   |-- types/                  # TypeScript API/domain types
|   `-- utils/                  # content, deep-link, e-paper, PDF helpers
```

## Getting Started

Install dependencies:

```bash
npm install
```

Start the Expo dev server:

```bash
npm run start
```

Run a platform target:

```bash
npm run android
npm run ios
npm run web
```

Run linting:

```bash
npm run lint
```

## Environment Variables

Create `.env.local` from `.env.example` when setting up a local machine:

```bash
EXPO_PUBLIC_DSTAR_BASE_URL=https://dstar.news
EXPO_PUBLIC_ONESIGNAL_APP_ID=your-onesignal-app-id
```

Variables are read in `src/constants/config.ts`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_DSTAR_BASE_URL` | Yes | Base site URL used to build WordPress and app API endpoints. |
| `EXPO_PUBLIC_ONESIGNAL_APP_ID` | For push notifications | Enables OneSignal initialization and notification permission prompts. |

The EAS build profiles in `eas.json` already provide production values for these variables.

## App Configuration

Important values in `app.json`:

- Expo owner: `jasquare`
- App name: `DStar News`
- Slug: `dstar-news`
- Version: `2.0.6`
- URL scheme: `dstarnews`
- iOS bundle ID: `com.dstarnews.app`
- Android package: `com.dstarnews.app`
- Web output: static Metro bundle
- Typed routes: enabled
- React Compiler experiment: enabled

Configured plugins:

- `onesignal-expo-plugin`
- `expo-router`
- `expo-sharing`
- `expo-asset`
- `expo-image`

Native notification requirements are also configured in `app.json`, including Android notification permission, iOS remote notification background mode, production APS entitlement, and the OneSignal app group.

## Scripts

| Command | Description |
| --- | --- |
| `npm run start` | Starts Expo CLI. |
| `npm run android` | Starts Expo and opens Android. |
| `npm run ios` | Starts Expo and opens iOS. |
| `npm run web` | Starts Expo web. |
| `npm run lint` | Runs Expo lint. |
| `npm run reset-project` | Runs the Expo starter reset script. Use with care because this repo contains custom app code. |

## Runtime Architecture

`src/app/_layout.tsx` is the root layout. It:

- Wraps the app with `SafeAreaProvider`.
- Hides Expo Router stack headers.
- Initializes notifications once on mount.
- Displays the animated launch overlay.

`src/app/index.tsx` is the main application shell. It:

- Owns the active tab state: `home`, `briefing`, `tv`, `epaper`, and `profile`.
- Owns global refresh and error state.
- Loads home feed, category feed, e-paper, TV playlist, and deep-linked articles through custom hooks.
- Shows article detail and video watch screens as full-screen states above the tab UI.
- Renders the sticky header controls for categories, search, and e-paper dates.
- Renders the bottom navigation.
- Adds the floating e-paper PDF export button when an edition is available.

## Navigation Model

The app uses Expo Router for the entry and stack, but it does not currently create separate route files for each product section. Product navigation is controlled by the `TabKey` union in `src/types/navigation.ts` and rendered with `BottomNav`.

Main tabs:

- `home`: top stories and category feeds.
- `briefing`: searchable post list and category browser.
- `tv`: video playlist grid.
- `epaper`: daily edition picker and HTML/PDF view.
- `profile`: appearance, privacy, and contact actions.

Article detail and video watch views are controlled by selected state:

- `selectedPostId` opens `ArticleScreen`.
- `tv.selectedVideo` opens `TVWatchScreen`.

## Data Sources

API functions live in `src/services/wordpress.ts`.

Base URLs:

```ts
WORDPRESS_API_URL = `${EXPO_PUBLIC_DSTAR_BASE_URL}/wp-json/wp/v2`
APP_API_URL = `${EXPO_PUBLIC_DSTAR_BASE_URL}/wp-json/app/v1`
```

Endpoints used by the app:

| Function | Endpoint |
| --- | --- |
| `fetchPosts(limit)` | `/wp-json/wp/v2/posts?_embed=1&per_page={limit}` |
| `fetchPost(id)` | `/wp-json/wp/v2/posts/{id}?_embed=1` |
| `fetchCategories(limit)` | `/wp-json/wp/v2/categories?per_page={limit}` |
| `fetchPostsByCategory(categoryId, limit)` | `/wp-json/wp/v2/posts?categories={id}&_embed=1&per_page={limit}` |
| `fetchPostsByDate(date, limit)` | `/wp-json/wp/v2/posts?_embed=1&per_page={limit}&after={iso}&before={iso}` |
| `fetchEpaperDates()` | `/wp-json/app/v1/epaper/dates` |
| `fetchEpaperEdition(date)` | `/wp-json/app/v1/epaper?date=YYYY-MM-DD` |
| `fetchPlaylist(pageToken)` | `/wp-json/app/v1/playlist?pageToken={token}` |

Expected custom app API responses are typed in `src/types/wordpress.ts` and `src/types/tv.ts`.

## Feature Details

### Home

`useHomeFeed` loads recent posts and categories on startup. Categories with `count <= 0` are hidden. `HomeScreen` splits the selected feed into a lead story, top stories, breaking briefs, watch-list cards, and latest briefing rows.

### Categories

`useCategoryFeed` loads posts by category and caches responses by category ID. Switching categories updates the home tab and animates the feed transition according to the category order.

### Briefing

The briefing tab searches only the already-loaded home posts. The search haystack is the rendered post title plus excerpt after HTML stripping. Category rows in the briefing view jump back into the home tab with that category selected.

### Article Detail

`useDeepLinkedPost` opens an article by post ID, fetches its full WordPress post, and renders `ArticleScreen`. Pull-to-refresh reloads the selected post.

### DSTAR TV

`useTvPlaylist` loads the custom playlist endpoint. The TV tab lazy-loads on first open, supports pagination with `nextPageToken`, and opens selected videos in `TVWatchScreen`.

`TVWatchScreen` uses `src/components/YouTubePlayer.dom.tsx` for the embedded video player.

### E-paper

`useEpaper` loads available dates, selected editions, and export state.

The e-paper flow:

1. User opens the e-paper tab.
2. Available dates are loaded from `/app/v1/epaper/dates`.
3. Selecting a date loads `/app/v1/epaper?date=YYYY-MM-DD`.
4. The edition HTML is rendered by `EpaperHtmlView`.
5. The export button creates a PDF when the edition is found and contains HTML.

Platform-specific e-paper rendering:

- Native: `EpaperHtmlView.native.tsx`
- Web: `EpaperHtmlView.web.tsx`
- Shared placeholder/export type: `EpaperHtmlView.tsx`

PDF export:

- Native uses `expo-print` and `expo-sharing`.
- Web uses `saveEpaperPdf` from `src/utils/pdfExport.ts`.
- HTML is enhanced with `enhanceEpaperHtml` and local images are inlined with `inlineImagesInHtml`.

### Profile

`ProfileScreen` currently exposes:

- Theme toggle.
- Privacy policy link.
- Contact email link.

The notification settings row exists in code but is commented out.

## Notifications and Deep Links

Native notification implementation is in `src/services/notifications.native.ts`. The default `src/services/notifications.ts` is a safe fallback for platforms where native OneSignal is unavailable.

Notification startup:

1. `_layout.tsx` calls `initializeNotifications()`.
2. `index.tsx` requests notification permission on startup when OneSignal is configured.
3. OneSignal click events are inspected for a post ID or URL.
4. Matching post IDs are sent to subscribers and opened through `useDeepLinkedPost`.

Supported post ID payload keys include:

- `id`
- `post_id`
- `postId`
- `postID`
- `wp_post_id`
- `wpPostId`
- `article_id`
- `articleId`

Supported URL patterns are implemented in `src/utils/deepLinks.ts`:

- `?p=123`
- `?id=123`
- `?post=123`
- `?post_id=123`
- `/single/123`
- `/posts/123`

## Theming

Theme values live in `src/constants/theme.ts`.

Available themes:

- `light`
- `dark`

`useThemePreference` controls the selected theme and persists the preference with AsyncStorage. Components receive the active `AppTheme` object through props rather than a global theme provider.

## TypeScript and Imports

TypeScript strict mode is enabled. Path aliases are configured in `tsconfig.json`:

```json
"@/*": ["./src/*"],
"@/assets/*": ["./assets/*"]
```

Use these aliases for source imports instead of long relative paths.

## Assets

Primary asset locations:

- `assets/images/android-dark.png`: Android app icon and adaptive foreground.
- `assets/images/ios-dark.png`: iOS app icon and web favicon.
- `assets/images/aswad-01.png`: e-paper masthead/logo asset.
- `assets/images/splash-logo-dark.png` and `splash-logo-light.png`: launch assets.

The `expo-asset` plugin preloads `./assets/images/aswad-01.png` for e-paper output.

## Building With EAS

Build profiles are defined in `eas.json`.

Development build:

```bash
eas build --profile development --platform android
eas build --profile development --platform ios
```

Internal preview build:

```bash
eas build --profile preview --platform android
eas build --profile preview --platform ios
```

Production build:

```bash
eas build --profile production --platform android
eas build --profile production --platform ios
```

APK build:

```bash
eas build --profile apk --platform android
```

Production builds use remote app versioning with `autoIncrement` enabled.

## Web Export

The web configuration uses Metro and static output:

```json
"web": {
  "bundler": "metro",
  "output": "static"
}
```

Run locally with:

```bash
npm run web
```

## Development Notes

- Prefer `npx expo install` for Expo SDK packages so versions stay compatible with SDK 56.
- Keep the Expo SDK 56 baseline in mind before changing React Native, Expo package, or native-module versions.
- Keep API response shape changes reflected in `src/types/wordpress.ts` and `src/types/tv.ts`.
- Keep platform-specific files when behavior differs between native and web.
- Do not commit secrets beyond public Expo variables intended for the client bundle.
- Treat `.env`, `.env.local`, `google-services.json`, and native notification credentials carefully.

## Troubleshooting

### The feed does not load

Check `EXPO_PUBLIC_DSTAR_BASE_URL`. It must point to a WordPress site with `/wp-json/wp/v2` and the custom `/wp-json/app/v1` endpoints available.

### E-paper dates or editions are empty

Confirm these endpoints respond:

```text
https://dstar.news/wp-json/app/v1/epaper/dates
https://dstar.news/wp-json/app/v1/epaper?date=YYYY-MM-DD
```

The app expects dates as `YYYY-MM-DD` strings.

### TV does not load

Confirm `/wp-json/app/v1/playlist` returns:

```ts
{
  items: TvVideo[];
  nextPageToken: string | null;
  totalResults: number;
}
```

### Push notifications do not initialize

Check:

- `EXPO_PUBLIC_ONESIGNAL_APP_ID` is present.
- `onesignal-expo-plugin` is configured in `app.json`.
- iOS entitlements and app group match the OneSignal app.
- Android has `POST_NOTIFICATIONS` permission.
- You are testing in a development build or native build, not plain Expo Go.

### Deep links do not open articles

Confirm the URL contains a supported post ID pattern and that the post exists in WordPress. The app scheme is `dstarnews`.

### PDF export fails

For native, confirm `expo-print` and `expo-sharing` are available in the build. For web, check browser console errors from image loading, canvas rendering, or blocked remote assets.

## Maintenance Checklist

Before release:

- Run `npm run lint`.
- Test Android, iOS, and web startup.
- Test home feed and category switching.
- Test article open and refresh.
- Test briefing search.
- Test TV first load, pagination, and video watch view.
- Test e-paper date loading, edition rendering, and PDF export.
- Test theme switching.
- Test push notification permission and notification-click article opening in a native build.
- Confirm app icons, splash assets, and store metadata match the target release.
