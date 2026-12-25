import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:lead_scoring_flutter/src/models.dart';
import 'package:lead_scoring_flutter/src/scoring.dart';

import 'helpers.dart';

void main() {
  final leads = loadLeads();
  final presets = loadPresets();
  // Scorurile calculate de versiunea web (lead-scoring-studio/index.html) pentru aceleași lead-uri.
  final expected = jsonDecode(File('test/fixtures/expected.json').readAsStringSync()) as Map<String, dynamic>;

  for (final preset in ['saas', 'ecom', 'agency']) {
    test('dă exact aceleași scoruri ca versiunea web · $preset', () {
      final model = presets[preset]!;
      for (final e in expected[preset] as List) {
        final lead = leads.firstWhere((l) => l.id == e['id']);
        final r = scoreLead(model, lead);
        expect(r.score, e['score'], reason: '${lead.name} (#${lead.id})');
        expect(r.stage.label, e['stage'], reason: '${lead.name} (#${lead.id})');
      }
    });
  }

  test('scorul rămâne între 0 și 100', () {
    const huge = Rule(group: RuleGroup.fit, field: 'size', op: 'gte', value: 0, points: 500);
    const neg = Rule(group: RuleGroup.fit, field: 'size', op: 'gte', value: 0, points: -500);
    expect(scoreLead(const ScoringModel(halfLife: 0, mql: 30, sql: 50, rules: [huge]), leads.first).score, 100);
    expect(scoreLead(const ScoringModel(halfLife: 0, mql: 30, sql: 50, rules: [neg]), leads.first).score, 0);
  });

  test('timp de înjumătățire 0 înseamnă fără scădere', () {
    final lead = leads.firstWhere((l) => l.lastActive > 30);
    expect(decayFactor(presets['saas']!.copyWith(halfLife: 0), lead), 1.0);
    expect(decayFactor(presets['saas']!, lead), lessThan(1.0));
  });

  test('penalizările nu scad în timp, doar implicarea pozitivă', () {
    const unsub = Rule(group: RuleGroup.engagement, field: 'unsubscribed', op: 'true', value: '', points: -25);
    final lead = leads.firstWhere((l) => l.unsubscribed && l.lastActive > 0);
    final r = scoreLead(const ScoringModel(halfLife: 10, mql: 30, sql: 50, rules: [unsub]), lead);
    expect(r.parts.single.points, -25);
    expect(r.parts.single.decays, isFalse);
  });

  test('MQL rămâne mereu sub SQL', () {
    final m = presets['saas']!.copyWith(mql: 90, sql: 20);
    expect(m.mql, 19);
  });

  test('rotunjirea e ca în JavaScript', () {
    expect(jsRound(2.5), 3);
    expect(jsRound(-2.5), -2);
    expect(jsRound(2.4999), 2);
  });
}
