import 'package:flutter/material.dart';

import '../app_state.dart';
import '../models.dart';
import '../strings.dart';
import 'lead_detail_sheet.dart';
import 'model_sheet.dart';

class LeadsScreen extends StatefulWidget {
  const LeadsScreen({super.key, required this.state});
  final AppState state;

  @override
  State<LeadsScreen> createState() => _LeadsScreenState();
}

class _LeadsScreenState extends State<LeadsScreen> {
  final _search = TextEditingController();

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.state;
    return ListenableBuilder(
      listenable: s,
      builder: (context, _) {
        final lang = s.lang;
        final rows = s.visible;
        return Scaffold(
          appBar: AppBar(
            title: Text(tr(lang, 'title')),
            actions: [
              TextButton(onPressed: s.toggleLang, child: Text(tr(lang, 'language'))),
              IconButton(
                tooltip: tr(lang, 'model'),
                icon: const Icon(Icons.tune),
                onPressed: () => showModalBottomSheet<void>(
                  context: context,
                  showDragHandle: true,
                  builder: (_) => ModelSheet(state: s),
                ),
              ),
            ],
          ),
          body: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                child: TextField(
                  key: const Key('search'),
                  controller: _search,
                  onChanged: s.setQuery,
                  decoration: InputDecoration(
                    prefixIcon: const Icon(Icons.search),
                    labelText: tr(lang, 'search'),
                    border: const OutlineInputBorder(),
                  ),
                ),
              ),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: Row(
                  children: [
                    _chip(tr(lang, 'all'), null, s, s.leads.length),
                    for (final st in Stage.values.reversed) _chip(st.label, st, s, s.countAt(st)),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: Semantics(
                    liveRegion: true,
                    child: Text(
                      tr(lang, 'shown', {'a': rows.length, 'b': s.leads.length}),
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ),
                ),
              ),
              Expanded(
                child: rows.isEmpty
                    ? _EmptyState(lang: lang, onClear: () {
                        _search.clear();
                        s.clearFilters();
                      })
                    : ListView.builder(
                        itemCount: rows.length,
                        itemBuilder: (context, i) => _LeadTile(row: rows[i], state: s),
                      ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _chip(String label, Stage? stage, AppState s, int count) => Padding(
        padding: const EdgeInsets.only(right: 8),
        child: FilterChip(
          label: Text('$label · $count'),
          selected: s.stage == stage,
          onSelected: (_) => s.setStage(stage),
        ),
      );
}

class _LeadTile extends StatelessWidget {
  const _LeadTile({required this.row, required this.state});
  final ScoredLead row;
  final AppState state;

  @override
  Widget build(BuildContext context) {
    final r = row.result;
    final scheme = Theme.of(context).colorScheme;
    final color = switch (r.stage) { Stage.sql => scheme.primary, Stage.mql => scheme.tertiary, Stage.lead => scheme.outline };
    return ListTile(
      key: Key('lead-${row.lead.id}'),
      leading: CircleAvatar(
        backgroundColor: color.withValues(alpha: 0.15),
        child: Text('${r.score}', style: TextStyle(color: color, fontWeight: FontWeight.w600)),
      ),
      title: Text(row.lead.name),
      subtitle: Text('${row.lead.company} · ${tr(state.lang, 'lastActive', {'n': row.lead.lastActive})}'),
      trailing: Text(r.stage.label, style: TextStyle(color: color, fontWeight: FontWeight.w600)),
      onTap: () => showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true,
        showDragHandle: true,
        builder: (_) => LeadDetailSheet(row: row, state: state),
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState({required this.lang, required this.onClear});
  final Lang lang;
  final VoidCallback onClear;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.search_off, size: 48),
          const SizedBox(height: 12),
          Text(tr(lang, 'empty'), style: Theme.of(context).textTheme.titleMedium),
          Text(tr(lang, 'emptyHint')),
          const SizedBox(height: 12),
          OutlinedButton(onPressed: onClear, child: Text(tr(lang, 'clear'))),
        ],
      ),
    );
  }
}
