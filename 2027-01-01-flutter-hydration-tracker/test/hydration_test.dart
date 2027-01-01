import 'package:flutter_test/flutter_test.dart';
import 'package:hydration_tracker/hydration.dart';

void main() {
  group('HydrationDay', () {
    test('starts empty with the full goal remaining', () {
      final day = HydrationDay();
      expect(day.totalMl, 0);
      expect(day.remainingMl, 2000);
      expect(day.progress, 0);
      expect(day.goalReached, isFalse);
      expect(day.statusMessage, 'No drinks logged yet today.');
    });

    test('adds drinks and totals them', () {
      final day = HydrationDay()..addDrink(250)..addDrink(500);
      expect(day.totalMl, 750);
      expect(day.drinkCount, 2);
      expect(day.remainingMl, 1250);
    });

    test('rejects zero and negative drinks', () {
      final day = HydrationDay();
      expect(() => day.addDrink(0), throwsArgumentError);
      expect(() => day.addDrink(-100), throwsArgumentError);
    });

    test('progress is a fraction of the goal and clamps at 1', () {
      final day = HydrationDay(goalMl: 1000)..addDrink(250);
      expect(day.progress, 0.25);
      day.addDrink(2000);
      expect(day.progress, 1.0);
    });

    test('remaining never goes below zero and goal is reached', () {
      final day = HydrationDay(goalMl: 500)..addDrink(750);
      expect(day.remainingMl, 0);
      expect(day.goalReached, isTrue);
      expect(day.statusMessage, 'Goal reached — nicely done.');
    });

    test('undo removes the last drink and reports when empty', () {
      final day = HydrationDay()..addDrink(250)..addDrink(350);
      expect(day.undoLastDrink(), isTrue);
      expect(day.totalMl, 250);
      expect(day.undoLastDrink(), isTrue);
      expect(day.undoLastDrink(), isFalse);
    });

    test('counts whole 250 ml glasses', () {
      final day = HydrationDay()..addDrink(600);
      expect(day.glassesCompleted, 2);
    });

    test('status message reports what is left mid-day', () {
      final day = HydrationDay()..addDrink(500);
      expect(day.statusMessage, '1500 ml to go.');
    });
  });

  group('formatMl', () {
    test('keeps amounts under a litre in ml', () {
      expect(formatMl(0), '0 ml');
      expect(formatMl(750), '750 ml');
    });

    test('formats whole litres without decimals', () {
      expect(formatMl(1000), '1 L');
      expect(formatMl(2000), '2 L');
    });

    test('formats part litres compactly', () {
      expect(formatMl(1250), '1.25 L');
      expect(formatMl(1500), '1.5 L');
    });
  });

  test('quick-add sizes are sensible drink sizes', () {
    expect(quickAddSizesMl, [150, 250, 350, 500]);
  });
}
