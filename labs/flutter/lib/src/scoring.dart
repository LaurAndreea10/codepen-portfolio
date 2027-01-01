// Motorul de scoring, portat 1:1 din Lead Scoring Studio (funcțiile matches, decayFactor, scoreLead).
// test/scoring_test.dart verifică faptul că dă exact aceleași scoruri ca versiunea web, pentru toate cele 64 de lead-uri.
import 'dart:math' as math;

import 'models.dart';

const numericFields = {'size', 'emailOpens', 'emailClicks', 'pricingVisits', 'lastActive'};
const boolFields = {'personalEmail', 'demoRequest', 'webinar', 'trial', 'unsubscribed'};

bool matches(Rule rule, Lead lead) {
  final v = lead.field(rule.field);
  if (v == null) return false;
  if (boolFields.contains(rule.field)) return rule.op == 'true' ? v == true : v != true;
  if (numericFields.contains(rule.field)) {
    final n = (v as num).toDouble();
    final x = rule.value is num ? (rule.value as num).toDouble() : double.tryParse('${rule.value}') ?? double.nan;
    return switch (rule.op) { 'gte' => n >= x, 'lte' => n <= x, _ => n == x };
  }
  return rule.op == 'is' ? v == rule.value : v != rule.value;
}

double decayFactor(ScoringModel model, Lead lead) =>
    model.halfLife > 0 ? math.pow(0.5, lead.lastActive / model.halfLife).toDouble() : 1.0;

class ScorePart {
  const ScorePart(this.rule, this.points, this.decays);
  final Rule rule;
  final double points;
  final bool decays;
}

class ScoreResult {
  const ScoreResult({required this.score, required this.stage, required this.parts, required this.factor});
  final int score;
  final Stage stage;
  final List<ScorePart> parts;
  final double factor;
}

/// Rotunjire ca `Math.round` din JavaScript (spre +∞ la .5), ca rezultatele să fie identice.
int jsRound(double x) => (x + 0.5).floor();

ScoreResult scoreLead(ScoringModel model, Lead lead) {
  final f = decayFactor(model, lead);
  var total = 0.0;
  final parts = <ScorePart>[];
  for (final rule in model.rules) {
    if (!matches(rule, lead)) continue;
    // doar punctele pozitive de implicare scad în timp; cele de fit și penalizările rămân
    final decays = rule.group == RuleGroup.engagement && rule.points > 0;
    final pts = decays ? rule.points * f : rule.points.toDouble();
    total += pts;
    parts.add(ScorePart(rule, pts, decays));
  }
  final score = math.max(0, math.min(100, jsRound(total)));
  final stage = score >= model.sql ? Stage.sql : score >= model.mql ? Stage.mql : Stage.lead;
  return ScoreResult(score: score, stage: stage, parts: parts, factor: f);
}
