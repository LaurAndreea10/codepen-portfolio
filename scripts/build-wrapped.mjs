// Builds data/wrapped-2026.json for wrapped-2026/ from real sources only:
// the repository's git history (needs history back to 2026-01-01; in a shallow
// clone run `git fetch --shallow-since=2026-01-01 origin main` first),
// projects.json and portfolio-config.js.
// Usage: node scripts/build-wrapped.mjs [ref]   (default ref: HEAD)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const YEAR = "2026";
const ref = process.argv[2] || "HEAD";
const raw = execFileSync("git", ["log", ref, "--format=@@%ad|%s", "--date=iso-strict", "--name-only", `--since=${YEAR}-01-01`, `--until=${YEAR}-12-31T23:59:59`], { encoding: "utf8", maxBuffer: 1 << 28 });

const commits = [];
for (const line of raw.split("\n")) {
  if (line.startsWith("@@")) {
    const [date, ...rest] = line.slice(2).split("|");
    commits.push({ date, subject: rest.join("|"), files: [] });
  } else if (line.trim() && commits.length) commits[commits.length - 1].files.push(line.trim());
}
if (!commits.length) throw new Error("No commits found for " + YEAR + ". Is the clone shallow?");
commits.reverse(); // oldest first

const count = (arr, key) => arr.reduce((m, x) => { const k = key(x); m[k] = (m[k] || 0) + 1; return m; }, {});
const months = Array.from({ length: 12 }, (_, i) => `${YEAR}-${String(i + 1).padStart(2, "0")}`);
const byMonthRaw = count(commits, c => c.date.slice(0, 7));
const byDay = count(commits, c => c.date.slice(0, 10));
const days = Object.keys(byDay).sort();

let best = { len: 1, from: days[0], to: days[0] }, run = { len: 1, from: days[0] };
for (let i = 1; i < days.length; i++) {
  const gap = (Date.parse(days[i]) - Date.parse(days[i - 1])) / 864e5;
  run = gap === 1 ? { len: run.len + 1, from: run.from } : { len: 1, from: days[i] };
  if (run.len > best.len) best = { len: run.len, from: run.from, to: days[i] };
}
const busiest = Object.entries(byDay).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
// Hour and weekday in the time zone written in each commit (the author's clock).
const byHour = Array.from({ length: 24 }, (_, h) => commits.filter(c => +c.date.slice(11, 13) === h).length);
const byWeekday = Array.from({ length: 7 }, (_, d) => commits.filter(c => new Date(c.date.slice(0, 10) + "T12:00:00Z").getUTCDay() === d).length); // 0 = Sunday

const firstSeen = {};
for (const c of commits) for (const f of c.files) {
  const m = f.match(/^([^/]+)\/index\.html$/);
  if (m && !firstSeen[m[1]]) firstSeen[m[1]] = c.date.slice(0, 10);
}
const newPages = count(Object.values(firstSeen), d => d.slice(0, 7));

const projects = JSON.parse(readFileSync("projects.json", "utf8"));
const config = readFileSync("portfolio-config.js", "utf8");
const projectCount = +(config.match(/projectCount:\s*(\d+)/) || [])[1];
const challenges = projects.filter(p => p.category === "challenge")
  .map(p => ({ title: p.title, url: p.url, completed: p.completed || null }))
  .sort((a, b) => (b.completed || "").localeCompare(a.completed || ""));
const recent = projects.filter(p => (p.completed || "").startsWith(YEAR) && p.slug !== "wrapped-2026")
  .sort((a, b) => b.completed.localeCompare(a.completed) || b.id - a.id)
  .slice(0, 12).map(p => ({ title: p.title, url: p.url, completed: p.completed, category: p.category }));

const out = {
  year: +YEAR,
  generated: new Date().toISOString().slice(0, 10),
  sources: ["git log (codepen-portfolio)", "projects.json", "portfolio-config.js"],
  commits: commits.length,
  firstCommit: commits[0].date.slice(0, 10),
  lastCommit: commits[commits.length - 1].date.slice(0, 10),
  activeDays: days.length,
  mergedPullRequests: commits.filter(c => /^Merge pull request #\d+/.test(c.subject)).length,
  byMonth: months.map(m => ({ month: m, commits: byMonthRaw[m] || 0, newPages: newPages[m] || 0 })),
  busiestDay: { date: busiest[0], commits: busiest[1] },
  longestStreak: { days: best.len, from: best.from, to: best.to },
  byHour, byWeekday,
  newPages: Object.keys(firstSeen).length,
  projectCount,
  projectsJson: projects.length,
  categories: count(projects, p => p.category),
  challenges,
  recent
};
mkdirSync("data", { recursive: true });
writeFileSync("data/wrapped-2026.json", JSON.stringify(out, null, 2) + "\n");
console.log(`wrapped-2026: ${out.commits} commits, ${out.activeDays} active days, ${out.newPages} new pages, streak ${out.longestStreak.days}.`);
