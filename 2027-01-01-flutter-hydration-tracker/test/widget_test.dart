import 'package:flutter_test/flutter_test.dart';
import 'package:hydration_tracker/main.dart';

void main() {
  testWidgets('starts empty, adds a drink, and can undo it',
      (WidgetTester tester) async {
    await tester.pumpWidget(const HydrationApp());

    expect(find.text('No drinks logged yet today.'), findsOneWidget);
    expect(find.text('0 ml of 2 L'), findsOneWidget);

    await tester.tap(find.text('+ 250 ml'));
    await tester.pump();

    expect(find.text('250 ml of 2 L'), findsOneWidget);
    expect(find.text('1750 ml to go.'), findsOneWidget);

    await tester.tap(find.text('Undo last drink'));
    await tester.pump();

    expect(find.text('No drinks logged yet today.'), findsOneWidget);
  });
}
