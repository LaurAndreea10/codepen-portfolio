import 'package:flutter/material.dart';

import 'src/app_state.dart';
import 'src/data.dart';
import 'src/screens/leads_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final (leads, presets) = await loadDemoData();
  runApp(LeadScoringApp(state: AppState(leads: leads, presets: presets)));
}

class LeadScoringApp extends StatelessWidget {
  const LeadScoringApp({super.key, required this.state});
  final AppState state;

  @override
  Widget build(BuildContext context) {
    const seed = Color(0xFF1F3B5C); // aceeași culoare ca logo-ul versiunii web
    return MaterialApp(
      title: 'Lead Scoring Studio · Flutter',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: seed, useMaterial3: true),
      darkTheme: ThemeData(colorSchemeSeed: seed, brightness: Brightness.dark, useMaterial3: true),
      home: LeadsScreen(state: state),
    );
  }
}
