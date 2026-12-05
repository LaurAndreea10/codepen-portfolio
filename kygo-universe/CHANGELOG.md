# Universul Kygo / Kygo Universe

## 2026.12.05.1 — Friends, album, events and training

- **Prietenii lui Kygo / Kygo’s friends:** Luna, Pip, Ofelia and Kygo give four quests in the Story tab. Quests are tracked only from real clears and handed in once.
- **Dialogue:** RO/EN multi-speaker lines with Back, Next and Skip. It never advances by itself; focus moves to Next.
- **Recap:** “The story so far” is written from real progress only.
- **Album:** four characters and ten objects, each with a visible unlock hint.
- **Events:** Kygo’s Birthday (month-day set by the player, default 11-12) and the Summer festival (21 June – 31 August), each with a once-a-year 🎂 / 👒 accessory.
- **Leaderboards:** local event boards and per-adventure boards, with Standard and Assisted runs in separate tables.
- **Training:** every recorded stage with a repetition goal of 1–10 and a replay link where the game supports one.
- New `story.js` (pure functions) loaded by the shared panel; passport fields `quests`, `birthday` and `trainGoal` are optional and validated, so older saves and backups still load.
- Script and service-worker cache versions bumped to `20261205-story` in the hub and all three games.
- Ledger: 48 implemented now · 33 existing · 38 partial · 1 planned · 6 server. **The 126-item programme is still not finished.**

### Verification

`node --test kygo-world/joaca/tests/*.test.cjs kygo-universe/tests/*.test.cjs` — 49 tests pass (10 new in `story.test.cjs`).
Chromium at 1280 and 390 px: quest flow end to end, no auto-advance, album unlocks, training goal saved, birthday reward and invalid-date refusal, Standard/Assisted boards, RO/EN switch, no horizontal scroll, no console errors; `story.js` also loads inside the Park page.

## 2026.11.12.3 — Park exploration, championship and resumable saves

- All eight park extensions: activity animations, free walking, four scenes, four-stage championship/medals, visible accessories, one-hand controls/pace, active-round checkpoints and in-scene park portals.
- Shared backup validation reuses the pure park engine validator for both v1 and v2 saves. Local profile slots include checkpoints and championship state.
- Existing realistic-art changes in World, Archipelago and On the Trail are retained.
- [Play](../kygo-world/joaca/) · [Full details and verification](../kygo-world/joaca/CHANGELOG.md).

## 2026.11.12.2 — Kygo’s Park

- Four new World activities: Dig for bones, Run, Catch the disc and Jump over hurdles, each with five stages and distinct rules.
- Park wins count in the World passport. Park progress is included in the eight-key backup schema and profile slots; seven-key legacy backups are migrated safely.
- New mode links in World and on the Universe map. [Play](../kygo-world/joaca/) · [Park release notes](../kygo-world/joaca/CHANGELOG.md).

## 2026.11.12.1 — Shared local universe

- New bilingual hub with linked island map, shared navigation and explicit engine bridges.
- Local named passport, explorer XP, stamps, six achievements and three device profiles.
- Real clear events from World, Archipelago and Trail; replay-safe rewards; historical progress migration does not count as today's event.
- Three-chapter cross-game campaign, daily and weekly objectives, seasonal reward claims and year-round World edition replay.
- Passport cosmetic workshop with previews, purchase confirmation and island decoration. These cosmetics do not replace native 3D inventories.
- Shared preferences, four camera presets on compatible scenes, graphics quality caps, separate music/effect volumes, key remapping and a one-hand preset.
- Allowlisted versioned backup, import preview, explicit replacement confirmation, recovery snapshot and rollback; unrelated product keys remain untouched.
- Bounded local result history, assistance flag, copy/share text and PNG result cards. Per-difficulty ranking remains partial.
- Per-game offline workers and coherent versioned cache shells; offline/GPU/physical-phone QA still pending.
- Fix World language handler overwriting the Archipelago link with the Trail URL.
- Add exact 126-item ledger; **the complete 126-item programme is not finished**.

### Verification

`node --test kygo-universe/tests/core.test.cjs` — 12 tests pass.
All game inline scripts and shared scripts pass Node syntax checks.
Repository checks pass: `scripts/portfolio-quality.mjs`, `scripts/seo-audit.mjs` and deterministic `scripts/generate-sitemap.mjs` output. Portfolio HTML stays within its 150,000-byte budget.
Browser: three game bridges load; profile saves; RO/EN and contrast work; separate profile starts with empty progress; achievement reward/purchase/decor toggle work; pause key remaps; a real World clear is recorded with score/time/assistance.

### Remaining

See `features.json` and `roadmap.html` for every numbered requirement and evidence. Backend-dependent work has no configured service, credentials or protocol. New shared 3D models/portals, in-world wardrobe and furniture, full mobile/assistive-tech/offline QA, and a rendered video trailer are not claimed as delivered.
