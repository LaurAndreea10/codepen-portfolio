import 'package:flutter/material.dart';

import '../app_state.dart';
import '../models.dart';
import '../strings.dart';

/// Explicația scorului: fiecare regulă potrivită, cu punctele ei (și dacă au scăzut în timp).
class LeadDetailSheet extends StatelessWidget {
  const LeadDetailSheet({super.key, required this.row, required this.state});
  final ScoredLead row;
  final AppState state;

  @override
  Widget build(BuildContext context) {
    final lang = state.lang;
    final r = row.result;
    final missing = state.model.sql - r.score;
    final text = Theme.of(context).textTheme;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(row.lead.name, style: text.headlineSmall),
            Text('${row.lead.company} · ${r.score} · ${r.stage.label}'),
            const SizedBox(height: 8),
            Text(missing > 0 ? tr(lang, 'toSql', {'n': missing}) : tr(lang, 'isSql')),
            const Divider(height: 24),
            Text(tr(lang, 'why'), style: text.titleMedium),
            if (r.parts.isEmpty) Text(tr(lang, 'noRules')),
            for (final p in r.parts)
              ListTile(
                dense: true,
                contentPadding: EdgeInsets.zero,
                title: Text('${p.rule.field} ${p.rule.op} ${p.rule.value}'.trim()),
                subtitle: p.decays ? Text(tr(lang, 'decayed')) : null,
                trailing: Text(
                  '${p.points >= 0 ? '+' : ''}${p.points.toStringAsFixed(p.decays ? 1 : 0)}',
                  style: TextStyle(fontWeight: FontWeight.w600, color: p.points < 0 ? Theme.of(context).colorScheme.error : null),
                ),
              ),
            const SizedBox(height: 8),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(onPressed: () => Navigator.pop(context), child: Text(tr(lang, 'close'))),
            ),
          ],
        ),
      ),
    );
  }
}
