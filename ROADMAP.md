# Two-Year Roadmap — Python · DSA · Cybersecurity · Research

> The Focus app is not a side project. It is the workspace where this roadmap lives.
> Every task below can be added to the app, tracked, and ticked off in real life.

---

## Three goals by graduation

| Ability | Target |
|---|---|
| Python programming | Write programs independently and understand the language deeply |
| Data Structures and Algorithms | Solve all 147 problems, understand the patterns, solve them again without notes |
| Cybersecurity | Apply Python, algorithms, Linux and networking to practical security problems |

---

## Targets at a glance

| Metric | Number |
|---|---|
| DSA problems | 147 |
| Topic groups | 19 |
| Months for first complete pass | 14 |
| Weekly DSA study hours | 7-8 h |
| CGPA goal | Above 3.5 |

---

## Mastery levels

| Level | Meaning |
|---|---|
| L1 Understood | You understand the approach and can implement it after studying the explanation |
| L2 Independent | You can solve it again from a blank editor without notes |
| L3 Mastered | You solve it independently, explain its complexity, and handle a variation |

Only L3 counts as mastered. Do not mark a problem done until you reach L3.

---

## The five-step method (apply to every problem)

1. Understand — read carefully, identify input/output/constraints, try examples by hand
2. Brute force — solve without optimization first; understand why it works
3. Find the pattern — hash map? two pointers? sliding window? recursion?
4. Implement in Python — write from a blank editor, test edge cases, state complexity
5. Revisit — close your code, reproduce it after a gap, attempt a variation

| Difficulty | First attempt |
|---|---|
| Easy | 20-30 min |
| Medium | 35-45 min |
| Hard | 60-75 min |

---

## Weekly DSA schedule (7.5 h/week, 5 days)

| Day | Activity | Time |
|---|---|---|
| Day 1 | Learn one new pattern, implement it | 1.5 h |
| Day 2 | Solve 1-2 related problems | 1.5 h |
| Day 3 | Solve a new problem independently | 1.5 h |
| Day 4 | Solve 1-2 more problems | 1.5 h |
| Day 5 | Reattempt previous problems, revise | 1.5 h |

Target: 2-4 new problems per week. Some weeks will be slower during trees, graphs and DP.

---

## Phase 0 — Python Foundation (Weeks 1-4)

Do not start LeetCode until you finish this phase.

| Week | Topics | Goal |
|---|---|---|
| 1 | Variables, types, operators, conditions, loops, functions | Write programs independently |
| 2 | Strings, lists, tuples, dictionaries, sets | Manipulate and process data |
| 3 | List comprehensions, sorting, lambda, enumerate, zip, exceptions, files | Write clean Python solutions |
| 4 | Recursion, classes, OOP, Big-O, basic testing | Understand algorithm implementation |

### Essential Python tools

| Tool | Used for |
|---|---|
| list | Arrays, stacks, matrices |
| dict | Hash maps, counting, caching |
| set | Duplicate checking, visited nodes |
| Counter | Frequency problems |
| defaultdict | Grouping and graphs |
| deque | BFS and queues |
| heapq | Priority queues |
| bisect | Binary search |
| Classes | Linked lists, trees, tries, caches |
| Recursion | Trees, graphs, backtracking, DP |

Month 1 test: Write 20-25 small Python programs without tutorials. Cover frequency counting, string processing, matrix manipulation, sorting, searching, recursion, and basic classes.

---

## Phase 1 — Core Problem-Solving (Weeks 5-16) · 34 problems

Topics: Arrays and Hashing, Two Pointers, Sliding Window, Stack, Binary Search

Learn: hash maps, sets, frequency counting, sorting, two pointers, sliding window, monotonic stack, binary search variations.

Milestone: Given a new array or string problem, name the correct pattern before writing a line of code.

| Topic | Problems | Status |
|---|---|---|
| Arrays and Hashing | 9 | 0/9 mastered |
| Two Pointers | 5 | 0/5 mastered |
| Sliding Window | 6 | 0/6 mastered |
| Stack | 7 | 0/7 mastered |
| Binary Search | 7 | 0/7 mastered |

Focus app connection: sortTasks() in js/logic/tasks.js is a multi-key sort comparator. buildTaskMap() is a hash map lookup. Both are Phase 1 practice at Level 2.

---

## Phase 2 — Data Structures (Weeks 17-24) · 25 problems

Topics: Linked List, Trees

Learn: references and pointers in Python, linked list from scratch, tree traversal (preorder, inorder, postorder), BFS, DFS, binary search trees, recursive problem-solving.

Milestone: Build a linked list and binary tree yourself, without copying ready-made code.

| Topic | Problems | Status |
|---|---|---|
| Linked List | 11 | 0/11 mastered |
| Trees | 14 | 0/14 mastered |

Focus app connection: The undo stack in state.js (_history array) is a linked list of snapshots. Practice by writing a proper LinkedList class in tests/.

---

## Phase 3 — Advanced Data Structures (Weeks 25-32) · 19 problems

Topics: Tries, Heap / Priority Queue, Backtracking

Learn: Trie implementation, heap operations, heapify, priority queues, recursion trees, backtracking and state management.

Milestone: Implement a Trie, a heap-based solution, and a backtracking algorithm independently.

| Topic | Problems | Status |
|---|---|---|
| Tries | 3 | 0/3 mastered |
| Heap / Priority Queue | 7 | 0/7 mastered |
| Backtracking | 9 | 0/9 mastered |

Focus app connection: Replace sortTasks() with a proper min-heap that maintains task priority order. This is a direct heap exercise from your problem list.

---

## Phase 4 — Graph Algorithms (Weeks 33-40) · 19 problems

Topics: Graphs, Advanced Graphs

Learn: adjacency lists, BFS, DFS, connected components, cycle detection, topological sorting, Union-Find, Dijkstra, minimum spanning trees, shortest-path variations.

Milestone: Implement any graph algorithm from scratch and explain when each one applies.

| Topic | Problems | Status |
|---|---|---|
| Graphs | 13 | 0/13 mastered |
| Advanced Graphs | 6 | 0/6 mastered |

Focus app connection: Model task dependencies as a directed graph (task A must be done before task B). Topological sort gives a valid completion order. This is a real feature to add to Focus while practicing Phase 4.

---

## Phase 5 — Optimization (Weeks 41-48) · 28 problems

Topics: Greedy, Intervals, Math and Geometry, Bit Manipulation

Learn: greedy choices and when they are provably correct, interval merging and scheduling, mathematical reasoning, bitwise operations.

Milestone: Explain why a greedy choice works, not just implement it.

| Topic | Problems | Status |
|---|---|---|
| Greedy | 8 | 0/8 mastered |
| Intervals | 6 | 0/6 mastered |
| Math and Geometry | 7 | 0/7 mastered |
| Bit Manipulation | 7 | 0/7 mastered |

Focus app connection: filterByList('today') in js/logic/tasks.js is an interval overlap problem. Rewrite it with a proper interval algorithm as a Phase 5 exercise.

---

## Phase 6 — Dynamic Programming (Weeks 49-56) · 22 problems

Topics: 1-D DP, 2-D DP

Learn: recursion vs iteration, memoization (top-down), tabulation (bottom-up), state transitions, space optimization.

Milestone: Identify states, recurrence relations, and base cases independently before writing code.

| Topic | Problems | Status |
|---|---|---|
| 1-D Dynamic Programming | 12 | 0/12 mastered |
| 2-D Dynamic Programming | 10 | 0/10 mastered |

Focus app connection: Stats and streaks feature (v2 roadmap) — longest consecutive task completion chain is a 1-D DP problem.

---

## Total DSA tracker

| Phase | Problems | Mastered |
|---|---|---|
| Phase 1 Core | 34 | 0 |
| Phase 2 Data Structures | 25 | 0 |
| Phase 3 Advanced | 19 | 0 |
| Phase 4 Graphs | 19 | 0 |
| Phase 5 Optimization | 28 | 0 |
| Phase 6 DP | 22 | 0 |
| Total | 147 | 0/147 |

---

## Two-year combined roadmap

| Months | Python + DSA | Cybersecurity | AI and Research |
|---|---|---|---|
| 1-2 | Python fundamentals, Arrays and Hashing | Linux basics | Explore research areas |
| 3-4 | Core DSA patterns | Networking, Bash, Wireshark | Select research supervisor |
| 5-6 | Linked lists, Trees | Security fundamentals, Python automation | Research topic and reading |
| 7-8 | Trees, Tries, Heaps, Backtracking | TryHackMe, networking labs | NumPy, pandas, statistics |
| 9-10 | Graphs and Advanced Graphs | Security monitoring, logs, incident response | scikit-learn and ML project |
| 11-12 | Greedy, Intervals, Math, Bit Manipulation | Security+ preparation | AI-security experiments |
| 13-14 | 1-D and 2-D DP, complete first pass of all 147 | Practical security labs | Experimental paper |
| 15-18 | Revise all patterns, timed solving | SIEM, detection engineering | Paper submission |
| 19-21 | DSA interview revision | Technical recruitment preparation | Thesis |
| 22-24 | Mixed coding practice | Government examinations and job applications | Thesis completion |

The timetable is a target, not a reason to sacrifice your CGPA. Extend the DSA first pass to months 15-16 if exams or hard topics require it. During exam periods, coursework takes priority.

---

## Weekly time allocation

| Activity | Hours per week |
|---|---|
| University coursework and CGPA | 7-8 |
| Python + DSA | 7.5-8 |
| Linux, networking, cybersecurity | 5-6 |
| AI and ML (from month 7) | 2 |
| Research and paper reading | 2 |
| Government exam preparation | 1 |
| Total | 24.5-27 |

In the final five months, shift 2-3 h from AI/ML and research into government exam preparation.

---

## Milestones

| Month | Target |
|---|---|
| 4 | Comfortable with Python and basic problem-solving |
| 8 | Strong with common DSA patterns and data structures |
| 14-16 | First complete pass of all 147 problems |
| 18 | Solve familiar problems independently under time pressure |
| Graduation | Python + DSA + cybersecurity + research + CGPA above 3.5 |

---

## Free resources

| Resource | Use it for |
|---|---|
| NeetCode — neetcode.io | Topic explanations, problem organization, follow your 147-problem list |
| LeetCode — leetcode.com | Main practice platform, solve in Python, record mistakes |
| Python docs — docs.python.org/3/tutorial | Language reference while learning |
| VisuAlgo — visualgo.net/en | Visualize sorting, trees, graphs when concepts are unclear |
| TryHackMe — tryhackme.com | Practical cybersecurity labs |

---

## How the Focus app maps to this roadmap

| DSA concept | Where it appears in the Focus app |
|---|---|
| Hash map O(1) lookup | buildTaskMap() in js/logic/tasks.js |
| Priority queue comparator | sortTasks() — overdue then priority then due date |
| Interval overlap | filterByList('today') — tasks due within today's window |
| Observer / pub-sub | state.subscribe() in js/state.js |
| Immutable state mutations | Every state change returns new objects, never mutates |
| Schema versioning and migration | _migrate() in js/storage.js |
| Linked list (undo stack) | _history array in js/state.js |
| Graph (Phase 4 addition) | Task dependency graph — topological sort for completion order |
| Heap (Phase 3 addition) | Replace sortTasks() with a real min-heap |
| DP (Phase 6 addition) | Streak calculation — longest consecutive completion chain |

Rewrite each of these using the technique you just studied in that DSA phase. That is what Level 2 practice looks like.
