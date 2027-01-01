import 'package:flutter/material.dart';

import '../app_state.dart';
import '../strings.dart';

/// Șablonul de model și pragurile. Orice schimbare rescorează imediat lista.
class ModelSheet extends StatelessWidget {
  const ModelSheet({super.key, required this.state});
  final AppState state;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: state,
      builder: (context, _) {
        final lang = state.lang;
        final m = state.model;
        return SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(tr(lang, 'preset'), style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  children: [
                    for (final name in state.presets.keys)
                      ChoiceChip(label: Text(name), selected: state.presetName == name, onSelected: (_) => state.setPreset(name)),
                  ],
                ),
                const SizedBox(height: 16),
                _slider(context, '${tr(lang, 'mql')}: ${m.mql}', m.mql, 5, 95, (v) => state.setThresholds(mql: v)),
                _slider(context, '${tr(lang, 'sql')}: ${m.sql}', m.sql, 10, 100, (v) => state.setThresholds(sql: v)),
                _slider(
                  context,
                  '${tr(lang, 'decay')}: ${m.halfLife == 0 ? tr(lang, 'decayOff') : m.halfLife}',
                  m.halfLife,
                  0,
                  90,
                  (v) => state.setThresholds(halfLife: v),
                  divisions: 18,
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _slider(BuildContext context, String label, int value, int min, int max, ValueChanged<int> onChanged, {int? divisions}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label),
        Slider(
          value: value.toDouble().clamp(min.toDouble(), max.toDouble()),
          min: min.toDouble(),
          max: max.toDouble(),
          divisions: divisions ?? (max - min),
          label: '$value',
          semanticFormatterCallback: (v) => label,
          onChanged: (v) => onChanged(v.round()),
        ),
      ],
    );
  }
}
