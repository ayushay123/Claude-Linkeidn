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
function allWebinars() {
  return loadPlans().flatMap((p) => p.webinars.map((w) => ({
    ...w,
    invite_friday: add(w.date, -13), // Friday two weeks before the Thursday session
    recap_friday: add(w.date, 8),    // Friday of the following week
  })));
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
    out.slots.push({ slot: 'meme', day: 'Friday', date: friday, type: 'meme', job: 'People & culture: the weekly meme.' });
    out.note = 'This week is outside every content plan in assets/plan/; using the default rhythm.';
    return out;
  }
  const month = d(monday).getUTCMonth() + 1;
  const q = plan.quarters.find((x) => x.months.includes(month));
  out.quarter = q ? { q: q.q, theme: q.theme, focus: q.focus } : null;
  const web = allWebinars();
  const invite = web.find((w) => w.invite_friday === friday);
  const recap = web.find((w) => w.recap_friday === friday);
  if (invite) {
    out.slots.push({ slot: 'webinar-invite', day: 'Friday', date: friday, type: 'webinar-invite', job: 'Webinar invite post.', webinar: invite });
  } else if (recap) {
    out.slots.push({ slot: 'webinar-recap', day: 'Friday', date: friday, type: 'webinar-recap', job: 'Webinar recap post.', webinar: recap });
  } else {
    out.slots.push({ slot: 'meme', day: 'Friday', date: friday, type: 'meme', job: 'People & culture: the weekly meme (or a real, client-approved customer win the user supplies).' });
  }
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
