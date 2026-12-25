// Texte RO/EN. Un Map simplu în loc de pachetul intl, ca să rămână ușor de citit.
enum Lang { ro, en }

const _t = <String, Map<Lang, String>>{
  'title': {Lang.ro: 'Cine merită sunat azi?', Lang.en: 'Who should we call today?'},
  'search': {Lang.ro: 'Caută nume sau companie', Lang.en: 'Search name or company'},
  'all': {Lang.ro: 'Toate', Lang.en: 'All'},
  'empty': {Lang.ro: 'Niciun lead găsit', Lang.en: 'No leads found'},
  'emptyHint': {Lang.ro: 'Schimbă căutarea sau filtrul.', Lang.en: 'Change the search or the filter.'},
  'clear': {Lang.ro: 'Șterge filtrele', Lang.en: 'Clear filters'},
  'model': {Lang.ro: 'Model', Lang.en: 'Model'},
  'preset': {Lang.ro: 'Șablon', Lang.en: 'Template'},
  'mql': {Lang.ro: 'Prag MQL', Lang.en: 'MQL threshold'},
  'sql': {Lang.ro: 'Prag SQL', Lang.en: 'SQL threshold'},
  'decay': {Lang.ro: 'Înjumătățire implicare (zile)', Lang.en: 'Engagement half-life (days)'},
  'decayOff': {Lang.ro: 'fără scădere', Lang.en: 'no decay'},
  'why': {Lang.ro: 'De unde vine scorul', Lang.en: 'Where the score comes from'},
  'noRules': {Lang.ro: 'Nicio regulă nu se potrivește.', Lang.en: 'No rule matches.'},
  'toSql': {Lang.ro: 'Mai are nevoie de {n} puncte până la SQL.', Lang.en: 'Needs {n} more points to reach SQL.'},
  'isSql': {Lang.ro: 'E gata de vânzări.', Lang.en: 'Ready for sales.'},
  'decayed': {Lang.ro: 'scăzut în timp', Lang.en: 'decayed over time'},
  'shown': {Lang.ro: '{a} din {b} lead-uri', Lang.en: '{a} of {b} leads'},
  'lastActive': {Lang.ro: 'activ acum {n} zile', Lang.en: 'active {n} days ago'},
  'language': {Lang.ro: 'English', Lang.en: 'Română'},
  'close': {Lang.ro: 'Închide', Lang.en: 'Close'},
};

String tr(Lang lang, String key, [Map<String, Object> args = const {}]) {
  var s = _t[key]?[lang] ?? key;
  args.forEach((k, v) => s = s.replaceAll('{$k}', '$v'));
  return s;
}
