import 'package:material_ui/material_ui.dart';

import 'hydration.dart';

void main() {
  runApp(const HydrationApp());
}

class HydrationApp extends StatelessWidget {
  const HydrationApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Hydration Tracker',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue),
      ),
      home: const HydrationPage(),
    );
  }
}

class HydrationPage extends StatefulWidget {
  const HydrationPage({super.key});

  @override
  State<HydrationPage> createState() => _HydrationPageState();
}

class _HydrationPageState extends State<HydrationPage> {
  final HydrationDay _day = HydrationDay();

  void _add(int ml) {
    setState(() => _day.addDrink(ml));
  }

  void _undo() {
    setState(() => _day.undoLastDrink());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Hydration Tracker')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              '${formatMl(_day.totalMl)} of ${formatMl(_day.goalMl)}',
              style: Theme.of(context).textTheme.headlineMedium,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 12),
            LinearProgressIndicator(value: _day.progress, minHeight: 12),
            const SizedBox(height: 12),
            Text(_day.statusMessage, textAlign: TextAlign.center),
            Text(
              '${_day.drinkCount} drinks · ${_day.glassesCompleted} glasses',
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            Wrap(
              spacing: 8,
              alignment: WrapAlignment.center,
              children: [
                for (final ml in quickAddSizesMl)
                  ElevatedButton(
                    onPressed: () => _add(ml),
                    child: Text('+ ${formatMl(ml)}'),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            TextButton(
              onPressed: _day.entries.isEmpty ? null : _undo,
              child: const Text('Undo last drink'),
            ),
          ],
        ),
      ),
    );
  }
}
