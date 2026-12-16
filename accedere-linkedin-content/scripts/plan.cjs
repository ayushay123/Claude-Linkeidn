#!/usr/bin/env node
// Content-plan helper for /weekly-posts.
//   node plan.cjs week <YYYY-MM-DD>   what the plan asks for in the week containing that date
//   node plan.cjs next [drafts]       the first plan week (from next Monday) that has no drafts yet
//   node plan.cjs webinars            the year's webinar calendar
// Reads assets/plan/plan-<year>.json. Prints JSON.
'use strict';
const fs = require('fs');
const path = require('path');

const PLAN_DIR = path.join(__dirname, '..', 'assets', 'plan');
const DAY = 86400000;

const d = (s) => new Date(s + 'T00:00:00Z');
const fmt = (t) => new Date(t).toISOString().slice(0, 10);
const add = (s, n) => fmt(d(s).getTime() + n * DAY);
const mondayOf = (s) => { const t = d(s); const wd = (t.getUTCDay() + 6) % 7; return fmt(t.getTime() - wd * DAY); };
function isoWeek(s) {
  const t = d(s); const wd = (t.getUTCDay() + 6) % 7;
  const thu = new Date(t.getTime() + (3 - wd) * DAY);
  const y = thu.getUTCFullYear();
  const jan4 = new Date(Date.UTC(y, 0, 4));
  const w1 = jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * DAY;
  const wk = 1 + Math.round((thu.getTime() - w1) / (7 * DAY));
  return `${y}-W${String(wk).padStart(2, '0')}`;
}

function loadPlans() {
  if (!fs.existsSync(PLAN_DIR)) return [];
  return fs.readdirSync(PLAN_DIR).filter((f) => /^plan-\d{4}\.json$/.test(f))
    .map((f) => JSON.parse(fs.readFileSync(path.join(PLAN_DIR, f), 'utf8')));
}
function planFor(monday) {
  return loadPlans().find((p) => monday >= p.first_week_monday && monday <= p.last_week_monday);
}
const isFri = (s) => d(s).getUTCDay() === 5;
function allWebinars() {
  const list = loadPlans().flatMap((p) => p.webinars).sort((a, b) => a.date.localeCompare(b.date));
  // Invite: the latest Friday at least 10 days before the session.
  for (const w of list) { let f = add(w.date, -10); while (!isFri(f)) f = add(f, -1); w.invite_friday = f; }
  const invites = new Set(list.map((w) => w.invite_friday));
  // Recap: the first Friday at least 7 days after; if an invite is there, the first Friday after the session.
  for (const w of list) {
    let f = add(w.date, 7); while (!isFri(f)) f = add(f, 1);
    if (invites.has(f)) { f = add(w.date, 1); while (!isFri(f)) f = add(f, 1); }
    w.recap_friday = f;
  }
  return list;
}

function week(dateStr) {
  const monday = mondayOf(dateStr);
  const plan = planFor(monday);
  const wednesday = add(monday, 2), thursday = add(monday, 3), friday = add(monday, 4);
  const out = {
    iso_week: isoWeek(monday),
    in_plan: !!plan,
    handoff_thursday: add(monday, -4), // the Thursday of the previous week
    slots: [
      { slot: 'post-1', day: 'Monday', date: monday, type: 'insight', job: 'Thought leadership: a point of view on an industry trend or a lesson learned.' },
      { slot: 'post-2', day: 'Wednesday', date: wednesday, type: 'how-to', job: 'Educational value: tips, frameworks, checklists or a service use case.' },
    ],
  };
  if (!plan) {
    out.slots.push({ slot: 'meme', day: 'Friday', date: friday, type: 'meme', job: 'People & culture: the weekly meme. Always the meme.' });
    out.note = 'This week is outside every content plan in assets/plan/; using the default rhythm.';
    return out;
  }
  const month = d(monday).getUTCMonth() + 1;
  const q = plan.quarters.find((x) => x.months.includes(month));
  out.quarter = q ? { q: q.q, theme: q.theme, focus: q.focus } : null;
  const web = allWebinars();
  const invite = web.find((w) => w.invite_friday === friday);
  const recap = web.find((w) => w.recap_friday === friday);
  // Friday is always the weekly meme (user rule, 2026-12-16). Webinar invites and recaps are
  // optional extra posts, produced only when the user asks and supplies the details.
  out.slots.push({ slot: 'meme', day: 'Friday', date: friday, type: 'meme', job: 'People & culture: the weekly meme. Always the meme.' });
  const extras = [];
  if (invite) extras.push({ type: 'webinar-invite', suggested_date: friday, webinar: invite, note: 'Optional extra post, only if the user asks and gives the details.' });
  if (recap) extras.push({ type: 'webinar-recap', suggested_date: friday, webinar: recap, note: 'Optional extra post, only if the user asks and gives the details.' });
  if (extras.length) out.optional_extras = extras;
  const upcoming = web.find((w) => w.date >= monday && w.date <= add(monday, 6));
  if (upcoming) out.webinar_this_week = { date: upcoming.date, title: upcoming.teamred_title, status: upcoming.status };
  void thursday;
  return out;
}

function draftWeeks(dir) {
  const weeks = new Set();
  if (!fs.existsSync(dir)) return weeks;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md') || f.startsWith('week-')) continue;
    const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/^week:\s*(\S+)/m);
    if (m) weeks.add(m[1]);
  }
  return weeks;
}

function next(dir) {
  const used = draftWeeks(dir);
  const today = fmt(Date.now());
  let monday = mondayOf(today);
  if (monday <= today) monday = add(monday, 7);
  const plans = loadPlans();
  const start = plans.map((p) => p.first_week_monday).sort()[0];
  if (start && monday < start) monday = start;
  for (let i = 0; i < 120; i++, monday = add(monday, 7)) {
    if (!used.has(isoWeek(monday))) return week(monday);
  }
  return { error: 'no free week found' };
}

const [cmd, arg] = process.argv.slice(2);
let res;
if (cmd === 'week' && arg) res = week(arg);
else if (cmd === 'next') res = next(arg || 'drafts');
else if (cmd === 'webinars') res = allWebinars();
else { console.error('usage: plan.cjs week <YYYY-MM-DD> | next [drafts] | webinars'); process.exit(2); }
console.log(JSON.stringify(res, null, 2));
