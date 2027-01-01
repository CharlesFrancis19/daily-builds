# Day 13 — Flutter Hydration Tracker

A small Flutter app for tracking daily water intake against a 2 litre goal.

## What it does

- Quick-add buttons for common drink sizes: 150 ml, 250 ml, 350 ml and 500 ml.
- Shows total drunk vs the daily goal, a progress bar, drinks logged and
  whole 250 ml glasses completed.
- Shows how much is left to reach the goal, and a "Goal reached" state once
  you get there.
- Undo removes the last drink logged.

## What was practised

- Keeping the tracking logic in a pure Dart class (`lib/hydration.dart`)
  separate from the widgets, so it can be unit-tested directly.
- StatefulWidget state updates with `setState`, Material 3 theming from a
  seed colour, and a widget test that taps the real buttons.
- Formatting amounts honestly: under a litre stays in ml, larger amounts
  switch to litres.

## How to run

```bash
flutter pub get
flutter run        # needs a device/emulator, or -d chrome for web
flutter test
```

Note: the platform folders (android/ios/etc.) were trimmed from this repo
copy to keep the daily-builds repo small; `flutter create .` inside the
folder regenerates them before running on a device. The Dart code and
tests were verified locally with Flutter 3.50.3 (`flutter analyze` clean,
all tests passing — see the commit history for the exact run).

## Layout

- `lib/hydration.dart` — pure logic: totals, remaining, progress, glasses,
  status message, and ml/L formatting.
- `lib/main.dart` — the UI: total, progress bar, quick-add buttons, undo.
- `test/hydration_test.dart` — unit tests for the logic and formatting.
- `test/widget_test.dart` — widget test: add a drink, check the totals,
  undo it.
