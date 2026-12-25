import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lead_scoring_flutter/main.dart';
import 'package:lead_scoring_flutter/src/models.dart';

import 'helpers.dart';

void main() {
  testWidgets('pornește cu 64 de lead-uri, ordonate după scor', (tester) async {
    final state = demoState();
    await tester.pumpWidget(LeadScoringApp(state: state));
    expect(find.text('64 din 64 lead-uri'), findsOneWidget);
    final top = state.visible.first;
    expect(find.byKey(Key('lead-${top.lead.id}')), findsOneWidget);
  });

  testWidgets('filtrul SQL arată doar lead-urile SQL', (tester) async {
    final state = demoState();
    await tester.pumpWidget(LeadScoringApp(state: state));
    final sql = state.countAt(Stage.sql);
    await tester.tap(find.text('SQL · $sql'));
    await tester.pump();
    expect(find.text('$sql din 64 lead-uri'), findsOneWidget);
    expect(state.visible.every((s) => s.result.stage == Stage.sql), isTrue);
  });

  testWidgets('căutarea fără rezultat arată un mesaj și un buton de resetare', (tester) async {
    final state = demoState();
    await tester.pumpWidget(LeadScoringApp(state: state));
    await tester.enterText(find.byKey(const Key('search')), 'zzzz-nimic');
    await tester.pump();
    expect(find.text('Niciun lead găsit'), findsOneWidget);
    await tester.tap(find.text('Șterge filtrele'));
    await tester.pump();
    expect(find.text('64 din 64 lead-uri'), findsOneWidget);
  });

  testWidgets('atingerea unui lead deschide explicația scorului', (tester) async {
    final state = demoState();
    await tester.pumpWidget(LeadScoringApp(state: state));
    final top = state.visible.first;
    await tester.tap(find.byKey(Key('lead-${top.lead.id}')));
    await tester.pumpAndSettle();
    expect(find.text('De unde vine scorul'), findsOneWidget);
    expect(find.text(top.lead.name), findsWidgets);
  });

  testWidgets('schimbarea limbii traduce interfața', (tester) async {
    await tester.pumpWidget(LeadScoringApp(state: demoState()));
    await tester.tap(find.text('English'));
    await tester.pump();
    expect(find.text('Who should we call today?'), findsOneWidget);
    expect(find.text('64 of 64 leads'), findsOneWidget);
  });
}
