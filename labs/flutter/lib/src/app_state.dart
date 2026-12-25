// Starea aplicației într-un ChangeNotifier: fără pachete de state management, ca să vezi mecanismul de bază.
import 'package:flutter/foundation.dart';

import 'models.dart';
import 'scoring.dart';
import 'strings.dart';

class ScoredLead {
  const ScoredLead(this.lead, this.result);
  final Lead lead;
  final ScoreResult result;
}

class AppState extends ChangeNotifier {
  AppState({required this.leads, required this.presets, String preset = 'saas'})
      : _presetName = preset,
        _model = presets[preset]!;

  final List<Lead> leads;
  final Map<String, ScoringModel> presets;

  String _presetName;
  ScoringModel _model;
  String _query = '';
  Stage? _stage; // null = toate etapele
  Lang _lang = Lang.ro;

  String get presetName => _presetName;
  ScoringModel get model => _model;
  String get query => _query;
  Stage? get stage => _stage;
  Lang get lang => _lang;

  List<ScoredLead> get scored => [for (final l in leads) ScoredLead(l, scoreLead(_model, l))];

  /// Lead-urile afișate: filtrate după etapă și căutare, ordonate după scor.
  List<ScoredLead> get visible {
    final q = _query.trim().toLowerCase();
    final rows = scored.where((s) {
      final stageOk = _stage == null || s.result.stage == _stage;
      final queryOk = q.isEmpty || '${s.lead.name} ${s.lead.company} ${s.lead.industry}'.toLowerCase().contains(q);
      return stageOk && queryOk;
    }).toList()
      ..sort((a, b) => b.result.score.compareTo(a.result.score));
    return rows;
  }

  int countAt(Stage stage) => scored.where((s) => s.result.stage == stage).length;

  void setPreset(String name) {
    _presetName = name;
    _model = presets[name]!;
    notifyListeners();
  }

  void setThresholds({int? mql, int? sql, int? halfLife}) {
    _model = _model.copyWith(mql: mql, sql: sql, halfLife: halfLife);
    notifyListeners();
  }

  void setQuery(String q) {
    _query = q;
    notifyListeners();
  }

  void setStage(Stage? s) {
    _stage = s;
    notifyListeners();
  }

  void clearFilters() {
    _query = '';
    _stage = null;
    notifyListeners();
  }

  void toggleLang() {
    _lang = _lang == Lang.ro ? Lang.en : Lang.ro;
    notifyListeners();
  }
}
