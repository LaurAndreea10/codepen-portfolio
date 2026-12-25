// Modelele de date: aceleași câmpuri ca în Lead Scoring Studio (versiunea web).

class Lead {
  const Lead({
    required this.id,
    required this.name,
    required this.company,
    required this.role,
    required this.size,
    required this.industry,
    required this.country,
    required this.source,
    required this.emailOpens,
    required this.emailClicks,
    required this.pricingVisits,
    required this.demoRequest,
    required this.webinar,
    required this.trial,
    required this.lastActive,
    required this.unsubscribed,
    required this.personalEmail,
    this.converted,
  });

  final int id;
  final String name;
  final String company;
  final String role;
  final int size;
  final String industry;
  final String country;
  final String source;
  final int emailOpens;
  final int emailClicks;
  final int pricingVisits;
  final bool demoRequest;
  final bool webinar;
  final bool trial;
  final int lastActive; // zile de la ultima activitate
  final bool unsubscribed;
  final bool personalEmail;
  final bool? converted; // null = nu știm încă

  factory Lead.fromJson(Map<String, dynamic> j) => Lead(
        id: (j['id'] as num).toInt(),
        name: j['name'] as String,
        company: j['company'] as String? ?? '',
        role: j['role'] as String? ?? '',
        size: (j['size'] as num? ?? 0).toInt(),
        industry: j['industry'] as String? ?? '',
        country: j['country'] as String? ?? '',
        source: j['source'] as String? ?? '',
        emailOpens: (j['emailOpens'] as num? ?? 0).toInt(),
        emailClicks: (j['emailClicks'] as num? ?? 0).toInt(),
        pricingVisits: (j['pricingVisits'] as num? ?? 0).toInt(),
        demoRequest: j['demoRequest'] == true,
        webinar: j['webinar'] == true,
        trial: j['trial'] == true,
        lastActive: (j['lastActive'] as num? ?? 0).toInt(),
        unsubscribed: j['unsubscribed'] == true,
        personalEmail: j['personalEmail'] == true,
        converted: j['converted'] as bool?,
      );

  /// Valoarea unui câmp după nume, ca în versiunea JS (`lead[rule.field]`).
  Object? field(String name) => switch (name) {
        'role' => role,
        'size' => size,
        'industry' => industry,
        'country' => country,
        'source' => source,
        'emailOpens' => emailOpens,
        'emailClicks' => emailClicks,
        'pricingVisits' => pricingVisits,
        'demoRequest' => demoRequest,
        'webinar' => webinar,
        'trial' => trial,
        'lastActive' => lastActive,
        'unsubscribed' => unsubscribed,
        'personalEmail' => personalEmail,
        _ => null,
      };
}

enum RuleGroup { fit, engagement }

class Rule {
  const Rule({required this.group, required this.field, required this.op, required this.value, required this.points});

  final RuleGroup group;
  final String field;
  final String op; // is, isnot, gte, lte, eq, true, false
  final Object value;
  final int points;

  factory Rule.fromJson(Map<String, dynamic> j) => Rule(
        group: j['group'] == 'engagement' ? RuleGroup.engagement : RuleGroup.fit,
        field: j['field'] as String,
        op: j['op'] as String,
        value: j['value'] as Object? ?? '',
        points: (j['points'] as num).toInt(),
      );
}

class ScoringModel {
  const ScoringModel({required this.halfLife, required this.mql, required this.sql, required this.rules});

  final int halfLife; // zile; 0 = fără scădere în timp
  final int mql;
  final int sql;
  final List<Rule> rules;

  factory ScoringModel.fromJson(Map<String, dynamic> j) => ScoringModel(
        halfLife: (j['halfLife'] as num).toInt(),
        mql: (j['mql'] as num).toInt(),
        sql: (j['sql'] as num).toInt(),
        rules: [for (final r in j['rules'] as List) Rule.fromJson(r as Map<String, dynamic>)],
      );

  ScoringModel copyWith({int? halfLife, int? mql, int? sql}) {
    final newSql = sql ?? this.sql;
    final newMql = mql ?? this.mql;
    // la fel ca pe web: MQL rămâne mereu sub SQL
    return ScoringModel(
      halfLife: halfLife ?? this.halfLife,
      mql: newMql >= newSql ? newSql - 1 : newMql,
      sql: newSql,
      rules: rules,
    );
  }
}

enum Stage { lead, mql, sql }

extension StageLabel on Stage {
  String get label => switch (this) { Stage.sql => 'SQL', Stage.mql => 'MQL', Stage.lead => 'Lead' };
}
