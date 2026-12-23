# Winter Arcade World 3.0 — QA checklist

## Smoke tests

- [ ] Start button opens the launch flow.
- [ ] Snowfall, Winter Quest, resume, random and tutorial options open the correct screen.
- [ ] Floating mobile Start button appears after scrolling.
- [ ] Advent days open their mission and persist as completed.
- [ ] Map nodes open the expected modules.
- [ ] Cozy, Elegant, Arcade and Magic themes persist after reload.
- [ ] Duo local reaches the completion modal at 8 points.
- [ ] Creator Lab saves a custom creation.
- [ ] Finale opens and print works.
- [ ] SVG export downloads a valid SVG file.
- [ ] Link copy works when clipboard permission is available.
- [ ] PWA loads manifest.json, v3.js and icon.svg.
- [ ] Offline reload is served by the service worker.

## Viewports

- [ ] 390 × 844 mobile
- [ ] 768 × 1024 tablet
- [ ] 1280 × 800 desktop

## Accessibility

- [ ] Keyboard focus is visible.
- [ ] Dialogs have role="dialog" and aria-modal.
- [ ] Reduced motion does not prevent completion.
- [ ] Contrast mode keeps controls readable.
