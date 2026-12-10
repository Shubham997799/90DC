// Isolated illustrative sample fixtures for the public marketing site (/).
// Never mixed with authenticated customer database records or admin analytics.

export const PUBLIC_DEMO_NOTICE = 'Illustrative sample data — for product demonstration only.';

export const PUBLIC_DEMO_ACTIVITY_PREVIEW = {
  dayLabel: 'Day 24 / 90',
  steps: 7420,
  waterLiters: 2.2,
  completionPct: 82,
  activeMinutes: 42,
};

export const PUBLIC_DEMO_CHECKLIST = [
  { id: 1, title: 'Morning 25-min brisk walk (6,500 steps)', done: true },
  { id: 2, title: 'Balanced home-cooked meal + 2.2L hydration', done: true },
  { id: 3, title: '10-min evening mindfulness & stretch', done: false },
];
