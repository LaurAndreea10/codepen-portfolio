import 'dart:convert';
import 'dart:io';

import 'package:lead_scoring_flutter/src/app_state.dart';
import 'package:lead_scoring_flutter/src/models.dart';

List<Lead> loadLeads() => [
      for (final j in jsonDecode(File('assets/leads.json').readAsStringSync()) as List) Lead.fromJson(j as Map<String, dynamic>),
    ];

Map<String, ScoringModel> loadPresets() {
  final m = jsonDecode(File('assets/models.json').readAsStringSync()) as Map<String, dynamic>;
  return {for (final e in m.entries) if (e.key != 'blank') e.key: ScoringModel.fromJson(e.value as Map<String, dynamic>)};
}

AppState demoState() => AppState(leads: loadLeads(), presets: loadPresets());
