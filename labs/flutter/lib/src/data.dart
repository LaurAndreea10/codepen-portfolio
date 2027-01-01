import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import 'models.dart';

/// Datele demo (aceleași 64 de lead-uri ca pe web) și șabloanele de model, din assets/.
Future<(List<Lead>, Map<String, ScoringModel>)> loadDemoData() async {
  final leadsJson = jsonDecode(await rootBundle.loadString('assets/leads.json')) as List;
  final modelsJson = jsonDecode(await rootBundle.loadString('assets/models.json')) as Map<String, dynamic>;
  final leads = [for (final j in leadsJson) Lead.fromJson(j as Map<String, dynamic>)];
  final presets = {
    for (final e in modelsJson.entries)
      if (e.key != 'blank') e.key: ScoringModel.fromJson(e.value as Map<String, dynamic>),
  };
  return (leads, presets);
}
