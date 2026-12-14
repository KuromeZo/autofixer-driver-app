# Autofixer Driver: car reminders

A small Expo app for drivers. It keeps track of documents, service and parts, so nothing about the car is forgotten. Everything runs on local JSON data, with no backend.

The car is a Škoda Octavia 1.5 TSI (2018) with 118,400 km. Due dates are calculated against a fixed "today" (2026-12-14, set in `src/data/vehicle.json`), so the demo always looks the same.

## Running it

On an Android emulator:

1. Start an emulator from Android Studio (Device Manager). Expo Go must be installed on it; Expo CLI offers to install it on the first run.
2. Install and start the dev server:

   ```bash
   npm install
   npx expo start
   ```

3. Press `a` in the terminal to open the app in Expo Go on the emulator.

On a phone, scan the QR code from `npx expo start` with Expo Go.

Built with Expo SDK 58 and React Native 0.88. It runs in Expo Go with no development build: every native module used is included in Expo Go.

**Tested on:** Android emulator, Android 17, in Expo Go. iOS has not been tested.

Checks:

```bash
npm run typecheck     # tsc --noEmit
npm run check:logic   # tests for the pure logic, run against the real demo data
```

## What the Home screen does

| Requirement | How it is done |
|---|---|
| State depends on data | Each item's status (overdue, due soon, ok) is calculated from its due date, km left or wear %. When every ring is closed, the list is replaced by an **All set** card. |
| Cards from data | The "Needs attention" list is built from `reminders.json`. It is sorted by status, then legal documents first, then how urgent the item is. Snoozed cards go at the bottom. |
| Interaction changes the screen | **Done** (the circle) fills that category's ring and removes the card. **Later** moves the card to the bottom as snoozed. **Start over** on the All set card resets the demo. |
| Drawer with random text, image and chart | **Ask AI mechanic** opens a bottom sheet with a random tip (never the same one twice in a row), `assets/images/car.jpg`, and a bar chart of the last 6 months of costs. |
| Spring open, swipe down to close | `@gorhom/bottom-sheet` with a spring config. It also closes on a tap on the backdrop or the Android back button. |
| Animated entrance | The header, rings, cards and the button come in one after another. In the drawer, the tip, photo and chart come in one after another, then the bars grow. |
| Haptics | `expo-haptics`, see the table below. |

The header greets the driver by time of day and shows the car and mileage. Three rings, styled like Apple's Activity rings, show the share of items that are ok in each category: Documents, Service and Parts. The number of items left is shown in the centre.

The chart header shows the 6-month total. Tapping a month shows that month's amount instead, in the style of Apple Health, and tapping it again goes back to the total. A dashed line marks the monthly average.

### When an item needs attention

| Tracked by | Due soon | Overdue |
|---|---|---|
| Due date | 30 days or less | date has passed |
| Odometer | 1,000 km or less | km has passed |
| Wear | 70% or more | 90% or more |

An item tracked both by date and by km (oil, annual service) takes whichever is more urgent. Within the same status, documents come first. OC insurance that is 6 days overdue matters more than brake fluid that is 24 days overdue, because driving without it is illegal.

## Haptics

Haptics can't be felt on the Android emulator, so here is where each one fires. All of them are in `src/utils/haptics.ts`. On Android they use `performAndroidHapticsAsync`, the system haptics engine with no VIBRATE permission needed, instead of the plain vibrator.

| Event | Where | iOS | Android |
|---|---|---|---|
| Item done | tap the circle on a card | impact, medium | `Confirm` |
| Item snoozed | tap **Later** | selection | `Context_Click` |
| All set | the moment the last ring closes, not on app open | notification, success | `Long_Press` |
| Start over | **Start over** on the All set card | impact, light | `Toggle_Off` |
| Drawer opens | tap **Ask AI mechanic** | impact, medium | `Virtual_Key` |
| Drawer closes | as soon as closing starts: swipe, backdrop tap or back button | impact, light | `Gesture_End` |
| Month selected | tap a month in the chart | selection | `Segment_Tick` |

## Structure

```
src/
  app/                  Expo Router: _layout.tsx (providers), index.tsx (Home)
  components/           Header, ActivityRings, ReminderCard, AllSet,
                        AskMechanicButton, MechanicSheet, CostChart
  data/                 vehicle, reminders, tips, costs, categories (JSON) + typed index.ts
  hooks/useReminders.ts connects the logic to React
  logic/                pure functions, no React: status, reminders (reducer + sorting),
                        rings, tips, greeting, costs, format
  utils/                haptics, knownWarnings
  theme.ts              light and dark colours, spacing, text styles; follows the system setting
  types.ts
scripts/                logic tests (node:test) and the tsconfig that builds them
```

All the logic in `src/logic` is plain functions with no React or React Native imports. Because of that, `npm run check:logic` can compile it with `tsc` and test it in plain Node, with no test framework.

## Decisions and trade-offs

- **Fixed "today" date.** It's in the data, so the statuses are the same on any day. The greeting uses the phone's real clock.
- **Done just marks the item as ok.** It doesn't calculate the next due date. In a real app, Done would set the next due date from the service interval.
- **One hidden warning.** `@gorhom/bottom-sheet` 5.2.14, the latest version, passes dependency arrays to Reanimated hooks. Reanimated 4 ignores them on native and warns once for each call site. `src/utils/knownWarnings.ts` hides exactly that message, in development only. Nothing else is filtered. Remove it once the library is fixed.
- **Font scaling.** Body text, card titles and the tip scale with the system font size. Elements with a fixed width are capped at 1.2× (`maxFontScale` in `theme.ts`): the mileage chip, ring legend, ring centre, chart labels and the Later pill. The greeting and the floating button are capped at 1.4×. The drawer scrolls when its content is taller than the screen.
- **No icons.** I didn't add `@expo/vector-icons`. Urgency is shown by the coloured stripe and the reason text, and the check circle is in the category colour, so it matches the ring it fills.
- **The tips are local.** They come from `tips.json`. "AI mechanic" is the concept the drawer is built for; see the next steps below.

## How I worked with AI

I built this with Claude Code in VS Code. We agreed a plan first, then went through it one step at a time. I checked every step on the emulator and asked for fixes before moving on: for example, more compact cards, chart labels that overlapped the average line, and the layout at the largest font size. The full session export is in [docs/ai-session.txt](docs/ai-session.txt).

## What I'd do next

- **A real AI mechanic.** An LLM with tool use over the car's data: reminders, mileage, service history and costs. The driver could ask "can I wait with the brake pads until spring?" and get an answer grounded in their own car.
- **A link from a card to the matching part on the marketplace.** For example, "Brake pads, 78% worn" would open pads that fit this exact car, so a reminder leads straight to an order.
- **Push reminders before due dates, and saved state.** Local notifications a set time before each due date or km limit. Done and Later would be saved so they survive an app restart.
- **Loading the car by VIN.** The model, engine and the right service intervals and parts would come from the VIN, not hand-written JSON.
