/// Pure hydration-tracking logic, kept separate from the UI so it can be
/// unit-tested without pumping widgets.
class HydrationDay {
  HydrationDay({this.goalMl = 2000, List<int>? entries})
      : entries = List.of(entries ?? const []);

  /// Daily goal in millilitres. Must be positive.
  final int goalMl;

  /// Each entry is one drink, in millilitres.
  final List<int> entries;

  void addDrink(int ml) {
    if (ml <= 0) {
      throw ArgumentError.value(ml, 'ml', 'a drink must be more than 0 ml');
    }
    entries.add(ml);
  }

  /// Removes the most recent drink. Returns false when there is none.
  bool undoLastDrink() {
    if (entries.isEmpty) return false;
    entries.removeLast();
    return true;
  }

  int get totalMl => entries.fold(0, (sum, ml) => sum + ml);

  int get drinkCount => entries.length;

  /// Millilitres still needed to reach the goal (never negative).
  int get remainingMl {
    final left = goalMl - totalMl;
    return left < 0 ? 0 : left;
  }

  /// Progress towards the goal, clamped to 0.0–1.0 for progress bars.
  double get progress {
    if (goalMl <= 0) return 0;
    final value = totalMl / goalMl;
    if (value < 0) return 0;
    if (value > 1) return 1;
    return value;
  }

  bool get goalReached => totalMl >= goalMl;

  /// Whole standard glasses (250 ml) completed so far.
  int get glassesCompleted => totalMl ~/ 250;

  /// A short, honest status line for the UI.
  String get statusMessage {
    if (entries.isEmpty) return 'No drinks logged yet today.';
    if (goalReached) return 'Goal reached — nicely done.';
    return '$remainingMl ml to go.';
  }
}

/// Suggested drink sizes offered as quick-add buttons in the UI.
const List<int> quickAddSizesMl = [150, 250, 350, 500];

/// Formats a millilitre amount as litres once it reaches 1 litre,
/// e.g. 750 -> "750 ml", 1250 -> "1.25 L", 2000 -> "2 L".
String formatMl(int ml) {
  if (ml < 1000) return '$ml ml';
  final litres = ml / 1000;
  final text = litres == litres.roundToDouble()
      ? litres.toStringAsFixed(0)
      : litres.toStringAsFixed(2).replaceFirst(RegExp(r'0$'), '');
  return '$text L';
}
