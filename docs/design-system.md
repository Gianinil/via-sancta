# Via Sancta — Design System & Implementation Guide

Companion document to [`ux-strategy.md`](./ux-strategy.md). That document defines *why* the product behaves the way it does; this one defines *how the pixels, tokens and components are built* so the app holds together as it grows past five screens.

Everything below is grounded in the current codebase — `src/theme.ts`, `src/components.tsx`, `src/screens.tsx` — not a generic template. Where a common mobile-design rule doesn't apply to our stack (Expo/React Native, not a website), that's called out explicitly instead of copied blindly.

## 0. Project context

| | |
|---|---|
| **App type** | Expo / React Native, single codebase shipping to iOS, Android and Web (`react-native-web`). `app.json` currently builds all three targets. |
| **Industry** | Catholic spiritual-life companion — daily prayer, formation, confession prep, journaling, community/intentions. |
| **Audience** | Brazilian Portuguese Catholics across the full age range, skewing toward users who are *not* early adopters — daily Mass-goers, catechists, grandparents praying the Rosary on a phone for the first time. Assume low tolerance for jargon, small type, or fiddly gestures. |
| **Brand personality** | Premium, pastoral, serene, unhurried. Per `ux-strategy.md` §8: "católico romano, pastoral, sereno, claro e firme quando necessário." No coach-speak, no urgency, no gamified pressure. |

Because the audience skews older and the product is devotional (used at night, half-asleep, or in a quiet church), the accessibility and legibility bar here is *higher* than a typical consumer app's, not lower.

## 1. Design principles

Five rules, inherited from `ux-strategy.md` §4 and enforced at the component level:

1. **One decision per screen.** Every screen has exactly one `SaintFeatureCard` as its primary call to action — never two competing hero cards.
2. **Never a dead tap.** Every `Pressable` either does something real or doesn't render as tappable. (This was a real bug class we fixed: the header bell, the search bar, and the diary "save" button used to look interactive and do nothing.)
3. **Legible before clever.** Type size and contrast are chosen for a 70-year-old reading in low light, not for density.
4. **Recomeço, not punishment.** Visual language for streaks/progress must never look like a scoreboard (no red "missed" states, no countdown timers).
5. **Catholic content is sourced.** Anything doctrinal ships with a citation (`SourceTag`, `AuthorityBadge`) — this is a content rule with a UI consequence: every doctrinal card needs room for a source row.

## 2. Color system

### 2.1 Current tokens (`src/theme.ts`)

| Token | Hex | Role |
|---|---|---|
| `canvas` | `#EFE6D8` | App background |
| `surface` | `#FFFDF6` | Card background (light) |
| `surfaceWarm` | `#F7E6C9` | Card background (warm/highlighted) |
| `line` / `lineStrong` | `#D8C2A2` / `#B98537` | Hairline borders / emphasized borders |
| `navy` / `navySoft` | `#08233D` / `#164B78` | Ink accent, dark card fill |
| `terracotta` / `terracottaDark` | `#A9412E` / `#5D1E18` | Primary brand accent, CTA fill |
| `gold` / `goldSoft` | `#C9922D` / `#F2D38B` | Liturgical gold, badges |
| `ink` / `text` / `muted` | `#17202A` / `#2E3842` / `#6F6258` | Text hierarchy, dark → light |
| `cream` | `#FFF4DC` | Text-on-dark |
| `success` | `#4F7448` | Confirmation states |
| `emerald` / `wine` / `lapis` / `plum` | — | `SaintFeatureCard` tone rotation (Community / Today / Learn / Path) |

### 2.2 Verified contrast (WCAG AA, computed against the real hex values above)

Body text and every current label pass 4.5:1. Two pairs are close enough that **future additions should be re-checked**, not assumed safe:

| Pair | Ratio | Verdict |
|---|---|---|
| `text` on `canvas` | 9.65:1 | ✅ comfortable |
| `ink` on `surface` | 16.16:1 | ✅ comfortable |
| `muted` on `canvas` | 4.76:1 | ✅ AA, **but only just** — don't go lighter |
| `muted` on `surfaceWarm` | 4.80:1 | ✅ AA, same margin |
| `terracotta` on `canvas` | 4.88:1 | ✅ AA, tight |
| `cream` on `terracotta` (primary button text) | 5.52:1 | ✅ |
| `cream` on `navy` / `wine` / `emerald` / `lapis` / `plum` | 7.7–14.6:1 | ✅ all comfortable |
| `navy` on `goldSoft` (authority badge) | 10.97:1 | ✅ |

**Rule going forward:** any new text color must clear 4.5:1 against every background it can appear on. `muted` and `terracotta` are already at their floor — don't introduce a lighter tint of either for small text.

### 2.3 Gaps to close

- **No semantic error/warning/info tokens.** `terracotta` currently does double duty as both "brand accent" and (implicitly) "destructive/error." That's fine while there are no error states, but the moment there's a real form-validation error or a "delete this intention" confirmation, it needs to read as *warning*, not *brand*. Recommendation: add
  ```ts
  warning: '#B8862E', // reuses the gold family, stays in-palette
  error: '#9A2E22',   // darker/more saturated than terracotta so it doesn't get confused with the CTA color
  info: '#15517D',    // = existing `lapis`, just alias it
  ```
- **No dark mode.** `app.json` sets `"userInterfaceStyle": "light"` — dark mode is force-disabled, not "not implemented yet by accident." Given this app is explicitly used at night (Exame da noite, Terço before bed), dark mode is a real feature gap, not a nice-to-have. Proposed direction: invert `canvas`/`surface`/`ink` around the existing `navy` (already the darkest token in the palette, so it's a small jump, not a new brand):
  ```ts
  dark: {
    canvas: '#0B1622', surface: '#122236', surfaceWarm: '#17293F',
    line: '#233A52', ink: '#F4EEE2', text: '#D9CFC0', muted: '#9AA6B2',
  }
  ```
  This is scoped intentionally small (reuse navy family, don't invent a second brand) — full implementation is its own task, not something to bolt on inside an unrelated change.

## 3. Typography

### 3.1 Fonts in use

`CormorantGaramond` (display serif, 600/700) for headings, `Inter` (400/500/700) for everything else — loaded in `App.tsx` via `expo-google-fonts`. This pairing is correct for the brand (serif = liturgical gravitas, grotesque = modern legibility) — keep it.

### 3.2 The actual problem: no type scale

`screens.tsx` + `components.tsx` currently contain **22 distinct one-off `fontSize` values** (9, 10, 11, 12, 13, 14, 18, 22, 23, 24, 25, 28, 30, 42…), each hand-picked per component. That's how you get subtly-misaligned headings between screens. Proposed scale — collapse to 7 steps, all traceable to a name instead of a number:

| Token | Size / Line-height | Font | Current usages it should replace |
|---|---|---|---|
| `type.display` | 42 / 46 | `display` | Onboarding brand name only |
| `type.h1` | 28–30 / 31–33 | `displaySemi` | Modal titles, onboarding question titles |
| `type.h2` | 22–25 / 25–28 | `displaySemi` | `cardHeading`, `saintTitle` |
| `type.bodyLg` | 14 / 19–20 | `bodyBold`/`body` | `rowTitle`, `bodyCenter` |
| `type.body` | 13 / 18–19 | `body` | Default paragraph text |
| `type.caption` | 11–12 / 16–18 | `body`/`bodyBold` | `rowSubtitle`, `sourceText` |
| `type.eyebrow` | 10 / uppercase | `bodyBold` | Section labels, tags |

This isn't a rewrite — it's extracting the 7 shapes that already exist in practice and naming them, then pointing the ~40 style rules at the shared token instead of a literal number. Do this the next time any screen gets non-trivial edits; not worth a dedicated PR on its own.

### 3.3 The one real bug: form inputs under 16px

Three `TextInput`s currently render below 16px:

| Field | File:line | Size |
|---|---|---|
| Search (`Orar`) | `src/screens.tsx` `searchInput` | 12 |
| Diary entry | `src/screens.tsx` `diaryInput` | 13 |
| Ask Lumen | `src/screens.tsx` `lumenInput` | 13 |

On native iOS/Android this is harmless — RN `TextInput` doesn't trigger the browser zoom behavior. But this app also ships to **Web** (`react-native-web` renders these to real `<input>`/`<textarea>` elements), and iOS Safari auto-zooms the viewport on focus for any text input under 16px. On the web build, tapping the search bar or the diary field currently zooms the whole page in — a real, reproducible bug, not a style nitpick. **Fixed as part of this pass** (all three bumped to 16px, see §9).

### 3.4 Rules

- **16px minimum on any `TextInput`**, no exceptions — this is the one hard rule inherited from the generic mobile brief that *does* apply to us, because of the web target.
- Body copy stays ≥ 12px; nothing smaller than 10px anywhere (current floor is `eyebrow` at 10px, uppercase — acceptable because it's short label text, not reading copy).
- Max 2 font families, 3 weights total per family (`400/500/700` for Inter) — already respected, keep it that way.
- Respect OS text scaling: no `allowFontScaling={false}` anywhere in the codebase today — confirmed by grep. **Keep it that way.** Do not add it to "fix" a layout that breaks under Dynamic Type; fix the layout instead (add `flexShrink`, `minWidth: 0`, multiline).

## 4. Spacing, radius & touch targets

### 4.1 Spacing scale (`src/theme.ts`, unchanged, already good)

`xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32` — a clean 4pt-derived scale. Every screen already composes from these; don't introduce raw numbers in new code.

### 4.2 Radius — one real inconsistency

```ts
radius = { xs: 4, sm: 8, md: 8, lg: 8, xl: 18, pill: 999 }
```

`md` and `lg` are both `8` — there's no visual step between "medium" and "large" radius today. Not fixing this now (changing `radius.lg` would visually touch every `PremiumCard` and `SaintFeatureCard` in the app and deserves its own visual QA pass, not a drive-by change buried in a docs commit) — but the next time cards get a visual refresh, collapse to a real 3-step scale: `sm 8 · md 12 · lg 18`, and audit which components should move from `md`→`lg`.

### 4.3 Touch targets — already fixed, documented here so it stays fixed

Apple HIG / Material both call for **44×44pt minimum**. This was audited and corrected earlier in this project:

- `PrimaryButton` — `minHeight: 46` (was 38)
- `BottomNav` items — `48` height, `min 76` width
- Onboarding options / segmented control — `44–48`
- Small icon buttons (`closeButton`, 36×36 visual) keep their compact visual size but get `hitSlop={8}` to reach the 44pt effective target without inflating the visual chrome — this is the right pattern for small glyph buttons; prefer `hitSlop` over visually enlarging an icon-only button.

**Rule for new components:** any `Pressable` shipping a `minHeight` below 44 needs either a bump or an explicit `hitSlop` — no exceptions, this is now a lint-by-eye item in review.

## 5. Elevation

```ts
shadow.soft  // ambient card lift — default PremiumCard
shadow.card  // stronger — BottomNav, anything that should read "above" the scroll content
```

Two tiers is enough for a five-tab app. If a third tier is ever needed (e.g. a toast/snackbar that floats above modals), add `shadow.floating` rather than inflating `shadow.card`'s numbers — keep the two existing tiers stable since dozens of components already reference them.

## 6. Iconography

`lucide-react-native`, stroke-based, consistent family — correct choice, keep it. Current `strokeWidth` usage is inconsistent (`1.8` in 11 places, then stray `1.7`, `1.6`, `1.45`, `1.2`). Standardize to **two** weights:

- `1.8` — default, all functional icons (nav, buttons, list rows)
- `1.2` — reserved for large decorative icons only (currently just `CircleDotDashed` in the Rosary counter, at 54px) — a thinner stroke at large sizes avoids looking clunky

Anything currently at `1.45`/`1.6`/`1.7` should converge to `1.8` next time that file is touched.

## 7. Motion

`ux-strategy.md` §9 already specifies the rules (120–260ms feedback, 260–420ms transitions, ease-out entrances, no bounce, no confetti). What's real in code today:

- `useReduceMotion()` (`src/components.tsx`) — wraps `AccessibilityInfo.isReduceMotionEnabled()`, used by `AnimatedSurface` and `SaintFeatureCard`'s entrance animation. **This is the actual reduced-motion mechanism** — any new entrance/transition animation must call this hook and skip straight to the end state when `true`, exactly like those two components do. Don't add a second, separate way of checking motion preference.
- Durations are still hardcoded per-component (`260`, `340`, `300`) rather than pulled from a shared token. Low priority — there are only 3 distinct values in use and they already match the ux-strategy spec — but if a 4th animated component is added, promote these to `theme.ts`:
  ```ts
  export const motion = { fast: 160, base: 260, slow: 340 };
  ```
- `useNativeDriver: true` is used everywhere animation runs today — keep doing this; it's the RN equivalent of "use transform/opacity, not layout properties" from the generic brief, and it's already correctly applied.

## 8. Component library (what actually exists)

Reference, not aspiration — every one of these ships today.

| Component | File | Variants / states | Notes |
|---|---|---|---|
| `PrimaryButton` | `components.tsx` | `terracotta` (default) · `navy` · `light` | `accessibilityRole="button"`, label = button text |
| `PremiumCard` | `components.tsx` | `light` · `warm` · `terracotta` · `navy`, pressable or static | Entrance animation via `AnimatedSurface`; becomes the base for `SimpleRow`, `FeatureCard` |
| `SimpleRow` | `components.tsx` | icon + title + optional subtitle/right label | List-row primitive, used ~20× across screens |
| `SaintFeatureCard` | `screens.tsx` | 5 tone variants (`wine/navy/emerald/lapis/plum`) | The one hero card per screen; carries a real devotional image, never a placeholder |
| `PageHeader` | `components.tsx` | optional `onIconPress` + `accentColor` dot | The `accentColor` dot is new — drives the liturgical-season indicator (§10) |
| `BottomNav` | `components.tsx` | 5 tabs max | At the Apple/Material-recommended tab ceiling already — do not add a 6th tab; use "Mais"/settings inside `Perfil` instead |
| `ModalSheet` | `screens.tsx` | bottom sheet, `hitSlop` close button | Base for every modal (Diary, Intention, Reminders, Confession, Anxiety, Essential Prayers…) |
| `QuietPill` | `screens.tsx` | active/inactive, pressable or static | Filter chips, segmented choices |
| `PrayerTextRow` | `screens.tsx` | expand/collapse | Reusable accordion row for any titled block of text — reused for essential prayers, rosary prayer text, and the confession Act of Contrition |
| `DevotionalBanner` | `screens.tsx` | image + eyebrow + caption | Small inline devotional image treatment (São José, Divina Misericórdia) — distinct from the big `SaintFeatureCard` hero |

**Do:** compose new screens from this list before inventing a new primitive. **Don't:** style a one-off `View` when `PremiumCard`/`SimpleRow` already does 90% of the job — every ad-hoc card that skips these two loses the shared shadow/radius/border tokens silently.

## 9. Accessibility checklist

| Item | Status |
|---|---|
| WCAG AA contrast (4.5:1 body text) | ✅ verified, see §2.2 |
| Touch targets ≥ 44pt | ✅ (§4.3) |
| `accessibilityRole`/`accessibilityLabel` on interactive elements | ✅ centrally added to `PremiumCard`, `PrimaryButton`, `BottomNav`, `PageHeader` icon, `QuietPill`, onboarding options, modal close button |
| Reduced motion respected | ✅ `useReduceMotion()`, applied to both current entrance animations |
| Dynamic Type / OS font scaling | ✅ not disabled anywhere (verified: zero `allowFontScaling={false}` in the codebase) |
| Form inputs ≥ 16px (web zoom bug) | ✅ fixed this pass — see §3.3 |
| Screen-reader flow through modals | ⚠️ not yet tested with VoiceOver/TalkBack — `Modal` from RN handles focus trapping natively, but this hasn't been verified on a physical device |
| Dark mode / low-light usability | ❌ explicitly disabled (`userInterfaceStyle: "light"`) — real gap, see §2.3 |
| Color-independence (never color-only meaning) | ✅ liturgical accent dot (§10) always pairs with the season *name* in text, never color alone |

## 10. Platform notes

- **iOS vs Android press feedback.** Every `Pressable` today uses the same opacity/scale treatment on both platforms (`pressed && styles.pressed`). That's an intentional, brand-consistent choice — don't add `android_ripple` selectively, it would make Android feel like a different, less-designed app. If Android-native ripple is ever wanted, apply it everywhere at once, not component-by-component.
- **Web (`react-native-web`).** This is a real, tested target — the app was verified end-to-end in a browser (Chromium via `playwright-core`) during this project, not just assumed to work. Two web-only concerns: (1) the 16px input rule above, now fixed; (2) no `onHoverIn`/`onHoverOut` states anywhere — acceptable for a touch-first product, but if desktop-web usage turns out to matter, buttons currently give zero feedback to a mouse user until they click.
- **Safe areas.** `useSafeAreaInsets()` is used consistently for `PageHeader` top padding and `BottomNav` bottom padding — correct pattern, keep using the hook rather than hardcoded platform-specific constants.
- **Status bar.** `expo-status-bar` with `style="dark"`, matches the light-only canvas. Will need a conditional style once dark mode ships.

## 11. Performance notes (React Native, not web)

The generic brief's items translate as follows for this stack:

| Generic web advice | RN equivalent / actual status |
|---|---|
| Inline critical CSS | N/A — no CSS; `StyleSheet.create` is used everywhere (already correct: styles are created once per module, not per render) |
| WebP images, lazy loading | Assets are PNG today (720×720, ~200–400KB each, 7 total). Fine at this count; if the saint-image library grows past ~20, revisit format/lazy `require()` |
| 60fps via transform/opacity | ✅ already the case — every animation uses `useNativeDriver: true` (§7) |
| Avoid memory leaks / cleanup listeners | `useEffect` cleanups are present where subscriptions exist (`AccessibilityInfo.addEventListener` in `useReduceMotion` returns `.remove()`) |
| List virtualization | **Not yet needed** — every list in the app is a `.map()` inside `ScrollView` (Diary entries, Intentions, Rosary mysteries…), and none currently exceeds ~10 items. Threshold to act on: if any user-generated list (Diary, Intentions) can realistically grow past ~30–50 entries, migrate that list to `FlatList` — don't do it preemptively for a 3-item list, it adds complexity for nothing today |

## 12. Testing methodology (what's actually usable on this machine)

In order of cost, cheapest first:

1. **`npx tsc --noEmit`** — run after every change. Zero tolerance for red here; this project has stayed at 0 errors throughout.
2. **Contrast check** — the Node script used to produce §2.2 is disposable but worth re-running (`node contrast.js` with any new color pair) before adding a color to the palette.
3. **Browser smoke test** — `npx expo start --web`, then drive it with `playwright-core` against the system Chrome install (no Playwright browser download needed): navigate, screenshot, check `console --errors` equivalent (`page.on('console', ...)`). This is how every screen in this project has actually been visually verified so far — treat it as the default verification step for UI changes, not an optional extra.
4. **Reduced motion** — toggle "Reduce Motion" at the OS level (or `prefers-reduced-motion` in the browser dev tools) and confirm entrance animations skip straight to their end state.
5. **Physical device pass — not yet done.** Everything verified in this project so far has been through the web build in a desktop browser. Before shipping: a real iOS device (VoiceOver, Dynamic Type at the largest setting, actual thumb-reach) and a real Android device (TalkBack, gesture-nav conflicts with `BottomNav`) haven't been tested. Flag this explicitly rather than assuming web parity = native parity.
