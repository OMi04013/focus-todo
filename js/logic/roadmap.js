/**
 * logic/roadmap.js — static roadmap data.
 * No DOM, no storage. Pure data the UI reads from.
 */

export const MASTERY_LEVELS = {
  0: { label: 'Not started', class: 'ml-none' },
  1: { label: 'L1 Understood', class: 'ml-1' },
  2: { label: 'L2 Independent', class: 'ml-2' },
  3: { label: 'L3 Mastered', class: 'ml-3' },
};

export const PHASES = [
  {
    id: 'phase0',
    label: 'Phase 0 — Python Foundation',
    weeks: 'Weeks 1–4',
    color: '#a78bfa',
    milestone: 'Write 20–25 Python programs independently without tutorials.',
    topics: [
      { id: 'py-basics',  label: 'Variables, types, loops, functions',          total: null },
      { id: 'py-data',    label: 'Strings, lists, dicts, sets, tuples',          total: null },
      { id: 'py-tools',   label: 'Comprehensions, sorting, lambda, files, errors', total: null },
      { id: 'py-oop',     label: 'Recursion, classes, OOP, Big-O, testing',      total: null },
    ],
  },
  {
    id: 'phase1',
    label: 'Phase 1 — Core Problem-Solving',
    weeks: 'Weeks 5–16',
    color: '#38bdf8',
    problems: 34,
    milestone: 'Name the correct pattern before writing a line of code.',
    topics: [
      { id: 'arrays-hashing',  label: 'Arrays & Hashing',  total: 9  },
      { id: 'two-pointers',    label: 'Two Pointers',       total: 5  },
      { id: 'sliding-window',  label: 'Sliding Window',     total: 6  },
      { id: 'stack',           label: 'Stack',              total: 7  },
      { id: 'binary-search',   label: 'Binary Search',      total: 7  },
    ],
  },
  {
    id: 'phase2',
    label: 'Phase 2 — Data Structures',
    weeks: 'Weeks 17–24',
    color: '#34d399',
    problems: 25,
    milestone: 'Build a linked list and binary tree from scratch without copying code.',
    topics: [
      { id: 'linked-list', label: 'Linked List', total: 11 },
      { id: 'trees',       label: 'Trees',       total: 14 },
    ],
  },
  {
    id: 'phase3',
    label: 'Phase 3 — Advanced Data Structures',
    weeks: 'Weeks 25–32',
    color: '#fb923c',
    problems: 19,
    milestone: 'Implement a Trie, heap solution, and backtracking algorithm independently.',
    topics: [
      { id: 'tries',           label: 'Tries',                total: 3 },
      { id: 'heap-pq',         label: 'Heap / Priority Queue', total: 7 },
      { id: 'backtracking',    label: 'Backtracking',          total: 9 },
    ],
  },
  {
    id: 'phase4',
    label: 'Phase 4 — Graph Algorithms',
    weeks: 'Weeks 33–40',
    color: '#f87171',
    problems: 19,
    milestone: 'Implement any graph algorithm from scratch and explain when each one applies.',
    topics: [
      { id: 'graphs',          label: 'Graphs',          total: 13 },
      { id: 'advanced-graphs', label: 'Advanced Graphs', total: 6  },
    ],
  },
  {
    id: 'phase5',
    label: 'Phase 5 — Optimization',
    weeks: 'Weeks 41–48',
    color: '#facc15',
    problems: 28,
    milestone: 'Explain why a greedy choice works, not just implement it.',
    topics: [
      { id: 'greedy',       label: 'Greedy',           total: 8 },
      { id: 'intervals',    label: 'Intervals',         total: 6 },
      { id: 'math-geo',     label: 'Math & Geometry',   total: 7 },
      { id: 'bit-manip',    label: 'Bit Manipulation',  total: 7 },
    ],
  },
  {
    id: 'phase6',
    label: 'Phase 6 — Dynamic Programming',
    weeks: 'Weeks 49–56',
    color: '#e879f9',
    problems: 22,
    milestone: 'Identify states, recurrence relations, and base cases independently.',
    topics: [
      { id: 'dp-1d', label: '1-D Dynamic Programming', total: 12 },
      { id: 'dp-2d', label: '2-D Dynamic Programming', total: 10 },
    ],
  },
];

export const TOTAL_PROBLEMS = 147;

export const TIMELINE = [
  { months: '1–2',   dsa: 'Python fundamentals, Arrays & Hashing',          cyber: 'Linux basics',                            ai: 'Explore research areas' },
  { months: '3–4',   dsa: 'Core DSA patterns',                               cyber: 'Networking, Bash, Wireshark',              ai: 'Select research supervisor' },
  { months: '5–6',   dsa: 'Linked lists, Trees',                             cyber: 'Security fundamentals, Python automation', ai: 'Research topic and reading' },
  { months: '7–8',   dsa: 'Trees, Tries, Heaps, Backtracking',               cyber: 'TryHackMe, networking labs',               ai: 'NumPy, pandas, statistics' },
  { months: '9–10',  dsa: 'Graphs and Advanced Graphs',                       cyber: 'Security monitoring, logs',                ai: 'scikit-learn, ML project' },
  { months: '11–12', dsa: 'Greedy, Intervals, Math, Bit Manipulation',        cyber: 'Security+ preparation',                    ai: 'AI-security experiments' },
  { months: '13–14', dsa: '1-D and 2-D DP — complete first pass of all 147', cyber: 'Practical security labs',                  ai: 'Experimental paper' },
  { months: '15–18', dsa: 'Revise all patterns, timed solving',               cyber: 'SIEM, detection engineering',              ai: 'Paper submission' },
  { months: '19–21', dsa: 'DSA interview revision',                            cyber: 'Technical recruitment preparation',        ai: 'Thesis' },
  { months: '22–24', dsa: 'Mixed coding practice',                            cyber: 'Government exams, job applications',       ai: 'Thesis completion' },
];

export const MILESTONES = [
  { month: 4,       text: 'Comfortable with Python and basic problem-solving' },
  { month: 8,       text: 'Strong with common DSA patterns and data structures' },
  { month: 14,      text: 'First complete pass of all 147 problems' },
  { month: 18,      text: 'Solve familiar problems independently under time pressure' },
  { month: 24,      text: 'Python + DSA + Cybersecurity + Research + CGPA above 3.5' },
];

export const WEEKLY_SCHEDULE = [
  { day: 'Day 1', activity: 'Learn one new pattern and implement it',     time: '1.5 h' },
  { day: 'Day 2', activity: 'Solve 1–2 related problems',                 time: '1.5 h' },
  { day: 'Day 3', activity: 'Solve a new problem independently',          time: '1.5 h' },
  { day: 'Day 4', activity: 'Solve 1–2 more problems',                    time: '1.5 h' },
  { day: 'Day 5', activity: 'Reattempt previous problems and revise',     time: '1.5 h' },
];

/** Build a fresh empty progress object matching the phase/topic structure. */
export function emptyProgress() {
  const p = {};
  for (const phase of PHASES) {
    p[phase.id] = {};
    for (const topic of phase.topics) {
      p[phase.id][topic.id] = { mastered: 0, level: 0 };
    }
  }
  return p;
}

/** Sum mastered across all countable topics. */
export function totalMastered(progress) {
  let n = 0;
  for (const phase of PHASES) {
    if (!phase.problems) continue;   // skip Phase 0 (no problem count)
    for (const topic of phase.topics) {
      n += progress?.[phase.id]?.[topic.id]?.mastered ?? 0;
    }
  }
  return n;
}

/** Mastered count for a single phase. */
export function phaseMastered(progress, phaseId) {
  const phase = PHASES.find(p => p.id === phaseId);
  if (!phase) return 0;
  return phase.topics.reduce(
    (sum, t) => sum + (progress?.[phaseId]?.[t.id]?.mastered ?? 0), 0
  );
}
