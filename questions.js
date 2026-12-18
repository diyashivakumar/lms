window.USER_PROFILE = {
  name: 'Diya',
  fullName: 'Diya Shivakumar',
  email: 'diyashivakumar.cs24@bmsce.ac.in',
  xp: '8,805',
  level: 8,
  levelTitle: 'Architect',
  xpToNext: '3,695',
  levelMin: '7,500 XP',
  levelMax: '12,500 XP',
  streak: '1d streak',
  streakDays: '1 day'
};

window.CIE3_SYLLABUS = {
  title: 'Syllabus for CIE-3',
  subtitle: 'Competitive Coding · Algorithms & Problem Solving',
  ruleSummary: '4 questions provided · Solve any 2 questions (100 pts each)',
  topics: [
    {
      module: 'Module 1',
      name: 'Dynamic Programming & Greedy Programming',
      details: 'Optimal substructure, overlapping subproblems, memoization & tabulation, coin change, knapsack, greedy choice property, and activity selection.'
    },
    {
      module: 'Module 2',
      name: 'Backtracking',
      details: 'State-space search trees, recursive branch exploration, constraint pruning, N-Queens placement, subset generation, and maze paths.'
    },
    {
      module: 'Module 3',
      name: 'Topological Sort',
      details: 'Directed Acyclic Graphs (DAGs), dependency ordering, cycle detection, Kahn’s BFS algorithm with in-degree tracking & lexicographical ordering.'
    },
    {
      module: 'Module 4',
      name: 'Minimum Spanning Tree',
      details: 'Undirected weighted graphs, cut & cycle properties, Kruskal’s greedy edge selection with Disjoint Set Union (DSU), and Prim’s algorithm.'
    },
    {
      module: 'Module 5',
      name: 'Programming Competition Sphere',
      details: 'Competitive I/O optimization, time/memory limits (2s / 256MB), edge-case handling, and ICPC-style test verification across 4 questions (2 required).'
    }
  ]
};

window.CONTESTS = [
  {
    id: 'cie-3',
    title: 'CIE 3',
    status: 'Live now',
    statusTone: 'live',
    category: 'Competitive · ICPC · Competitive...',
    subtitle: 'CIE 3 · Solve any 2 of 4 Questions (DP, Greedy, Backtracking, Topo Sort, MST)',
    participants: 263,
    problemsCount: 4,
    durationLabel: '1h 50m',
    durationMs: 110 * 60 * 1000,
    tags: [
      { icon: 'lock', label: 'Course', tone: 'neutral' },
      { icon: 'shield', label: 'Proctored', tone: 'amber' }
    ],
    date: '19 Dec 2026, 02:00 pm',
    clickable: true
  },
  {
    id: 'cie-2',
    title: 'CCO CIE 2 L to V Section December 2026',
    status: 'Ended',
    statusTone: 'ended',
    category: 'Competitive · ICPC · Competitive...',
    subtitle: 'CCO CIE 2 L to V Section December 2026',
    participants: 724,
    problemsCount: 4,
    durationLabel: '2h',
    tags: [
      { icon: 'lock', label: 'Course', tone: 'neutral' },
      { icon: 'shield', label: 'Proctored', tone: 'amber' }
    ],
    date: '05 Dec 2026, 11:15 am',
    clickable: false
  },
  {
    id: 'cie-1',
    title: 'CIE 1 5B 5F 5M 5th NOV 2026',
    status: 'Ended',
    statusTone: 'ended',
    category: 'Competitive · ICPC · Competitive...',
    subtitle: 'CIE 1 5B 5F 5M 5th NOV 2026',
    participants: 263,
    problemsCount: 6,
    durationLabel: '1h 50m',
    tags: [
      { icon: 'lock', label: 'Course', tone: 'neutral' },
      { icon: 'shield', label: 'Proctored', tone: 'amber' }
    ],
    date: '05 Nov 2026, 02:55 pm',
    clickable: false
  },
  {
    id: 'cie-1-dummy',
    title: 'CIE 1 Dummy',
    status: 'Archived',
    statusTone: 'ended',
    category: 'Competitive · ICPC · Competit...',
    subtitle: 'CIE 1 CCO',
    participants: 0,
    problemsCount: 5,
    durationLabel: '2h',
    tags: [
      { icon: 'lock', label: 'Course', tone: 'neutral' },
      { icon: 'key', label: 'Code', tone: 'neutral' },
      { icon: 'shield', label: 'Proctored', tone: 'amber' }
    ],
    date: '22 Oct 2026, 09:50 am',
    clickable: false
  }
];

window.CIE3_QUESTIONS = [
  {
    id: 'A',
    title: 'Minimum Tokens for Exact Sum',
    difficulty: 'Beginner',
    points: 100,
    timeLimit: '5s',
    memLimit: '256MB',
    topic: 'Dynamic Programming & Greedy Programming',
    introHtml: `
      <p>A billing module settles an exact request quota <code>S</code> using <code>n</code> available token denominations <code>c[0], c[1], ..., c[n-1]</code>, with an unlimited supply of each token.</p>
      <ul>
        <li>Notice that a pure greedy choice (always picking the largest token <code>&lt;= remaining</code>) can fail for non-canonical denominations.</li>
        <li>Define <code>dp[x]</code> as the minimum number of tokens required to form exact sum <code>x</code>, with <code>dp[0] = 0</code>.</li>
        <li>Transition for each sum <code>x</code> from <code>1</code> to <code>S</code>: <code>dp[x] = min(dp[x], dp[x - coin] + 1)</code> whenever <code>coin &lt;= x</code>.</li>
      </ul>
    `,
    walkthroughTitle: 'Sample Walkthrough',
    walkthroughCode: `coins = [1, 3, 4],  target S = 6

greedy choice:  4 + 1 + 1  -> 3 tokens (suboptimal!)

DP table (dp[x] = min tokens for sum x):
x:     0   1   2   3   4   5   6
dp:    0   1   2   1   1   2   2
                               ^ 3 + 3 = 2 tokens

result: 2`,
    visualCard: {
      title: 'Sample 1 — DP table state at target x = 6',
      label: 'dp[x] values (0..6)',
      cells: [
        { text: '0:0', active: false },
        { text: '1:1', active: false },
        { text: '2:2', active: false },
        { text: '3:1', active: false },
        { text: '4:1', active: false },
        { text: '5:2', active: false },
        { text: '6:2', active: true }
      ],
      caption: 'dp[6] transitions from dp[6 - 3] + 1 = 2, beating the greedy 3-token split.'
    },
    descriptionNote: 'If no combination of tokens adds up to S exactly, declare the target unreachable by printing -1.',
    taskHtml: `
      <p>Compute the minimum number of tokens required to achieve exact sum <code>S</code>, or <code>-1</code> if impossible.</p>
      <p>Write the full solution. The starter code only reads the input. Build the DP table yourself, carry out the transitions, and print the output exactly in the format shown below. You may also replace the starter with your own program.</p>
    `,
    inputFormat: `Line 1: Two integers n and S.\nLine 2: n space-separated integers representing token denominations.`,
    outputFormat: `One line: minimum number of tokens needed to form S, or -1 if impossible.`,
    constraints: `1 <= n <= 50\n0 <= S <= 10000\n1 <= c[i] <= 10000`,
    starter: `import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    s = int(data[1])\n    coins = list(map(int, data[2:2 + n]))\n\n    # TODO: compute minimum tokens for sum s using Dynamic Programming\n    print(-1)\n\nif __name__ == "__main__":\n    main()\n`,
    starterByLang: {
      python: `import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    s = int(data[1])\n    coins = list(map(int, data[2:2 + n]))\n\n    # TODO: compute minimum tokens for sum s using Dynamic Programming\n    print(-1)\n\nif __name__ == "__main__":\n    main()\n`,
      javascript: `const fs = require('fs');\n\nfunction main() {\n  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n  if (!data[0]) return;\n  const n = Number(data[0]);\n  const s = Number(data[1]);\n  const coins = data.slice(2, 2 + n).map(Number);\n\n  // TODO: compute minimum tokens for sum s using Dynamic Programming\n  console.log(-1);\n}\n\nmain();\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, s;\n    if (!(cin >> n >> s)) return 0;\n    vector<int> coins(n);\n    for (int i = 0; i < n; ++i) cin >> coins[i];\n    // TODO: compute minimum tokens for sum s\n    cout << -1 << "\\n";\n    return 0;\n}\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        int s = sc.nextInt();\n        int[] coins = new int[n];\n        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();\n        // TODO: compute minimum tokens for sum s\n        System.out.println(-1);\n    }\n}\n`
    },
    samples: [
      { input: '3 6\n1 3 4', output: '2' },
      { input: '2 5\n2 4', output: '-1' }
    ],
    tests: [
      { input: '3 11\n1 5 7', output: '3' },
      { input: '1 0\n5', output: '0' },
      { input: '4 27\n2 5 10 1', output: '4' }
    ]
  },
  {
    id: 'B',
    title: 'Non-Attacking Server Placement',
    difficulty: 'Intermediate',
    points: 100,
    timeLimit: '2s',
    memLimit: '256MB',
    topic: 'Backtracking',
    introHtml: `
      <p>A data center has an <code>n x n</code> server rack grid. You must deploy <code>n</code> high-interference compute nodes — exactly one in each row — so that no two nodes interfere with each other.</p>
      <ul>
        <li>Two nodes interfere if they share the same <strong>column</strong> <code>c</code>.</li>
        <li>Two nodes interfere if they lie on the same <strong>main diagonal</strong> <code>(row - c)</code> or <strong>anti-diagonal</strong> <code>(row + c)</code>.</li>
        <li>Use backtracking row by row, pruning any branch as soon as a column or diagonal is occupied.</li>
      </ul>
    `,
    walkthroughTitle: 'Sample Visualization - Backtracking on n = 4',
    walkthroughCode: `n = 4
Solution 1 (col per row = [1, 3, 0, 2])    Solution 2 (col per row = [2, 0, 3, 1])
  . Q . .                                    . . Q .
  . . . Q                                    Q . . .
  Q . . .                                    . . . Q
  . . Q .                                    . Q . .

branch (0,0) -> (1,2) -> row 2 has no valid column -> backtrack!
branch (0,1) -> (1,3) -> (2,0) -> (3,2) -> valid configuration #1
branch (0,2) -> (1,0) -> (2,3) -> (3,1) -> valid configuration #2

total configurations = 2`,
    visualCard: {
      title: 'Sample 1 — backtracking path for solution #1',
      label: 'placed nodes (row:col)',
      cells: [
        { text: '0:1', active: false },
        { text: '1:3', active: false },
        { text: '2:0', active: false },
        { text: '3:2', active: true }
      ],
      caption: 'All 4 rows assigned without column, main-diagonal (r - c), or anti-diagonal (r + c) conflicts.'
    },
    descriptionNote: 'Two configurations are considered distinct if any row places its node in a different column.',
    taskHtml: `
      <p>Count the total number of valid non-attacking placements of <code>n</code> nodes on an <code>n x n</code> grid.</p>
      <p>Write the full solution using recursive backtracking with conflict sets for columns and diagonals.</p>
    `,
    inputFormat: `A single integer n.`,
    outputFormat: `One integer: the total number of distinct valid placements.`,
    constraints: `1 <= n <= 10`,
    starter: `import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n\n    # TODO: backtrack row-by-row tracking cols, diag1 (r - c), diag2 (r + c)\n    print(0)\n\nif __name__ == "__main__":\n    main()\n`,
    starterByLang: {
      python: `import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n\n    # TODO: backtrack row-by-row tracking cols, diag1 (r - c), diag2 (r + c)\n    print(0)\n\nif __name__ == "__main__":\n    main()\n`,
      javascript: `const fs = require('fs');\n\nfunction main() {\n  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n  if (!data[0]) return;\n  const n = Number(data[0]);\n\n  // TODO: backtrack row-by-row tracking cols and diagonals\n  console.log(0);\n}\n\nmain();\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    int n;\n    if (!(cin >> n)) return 0;\n    // TODO: backtrack row-by-row\n    cout << 0 << "\\n";\n    return 0;\n}\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        // TODO: backtrack row-by-row\n        System.out.println(0);\n    }\n}\n`
    },
    samples: [
      { input: '4', output: '2' },
      { input: '1', output: '1' }
    ],
    tests: [
      { input: '2', output: '0' },
      { input: '3', output: '0' },
      { input: '5', output: '10' },
      { input: '8', output: '92' }
    ]
  },
  {
    id: 'C',
    title: 'Dependency-Safe Module Order',
    difficulty: 'Intermediate',
    points: 100,
    timeLimit: '2s',
    memLimit: '256MB',
    topic: 'Topological Sort',
    introHtml: `
      <p>A build scheduler orders <code>n</code> compiler modules numbered <code>0</code> to <code>n - 1</code>. Each directed dependency <code>u v</code> means module <code>u</code> must complete before module <code>v</code> can start.</p>
      <p>When multiple modules are ready simultaneously (all prerequisites finished, so <code>indegree == 0</code>), the scheduler always picks the module with the <strong>smallest numeric ID</strong> first.</p>
    `,
    walkthroughTitle: 'Sample Visualization - Kahn’s Topological Sort (Min-Heap)',
    walkthroughCode: `n = 4, m = 4
edges: 0 -> 1, 0 -> 2, 1 -> 3, 2 -> 3
initial indegree: [0, 1, 1, 2]

step  min-heap    popped   updated indegree         order
1     [0]         0        [0, 0, 0, 2]             0
2     [1, 2]      1        [0, 0, 0, 1]             0 1
3     [2]         2        [0, 0, 0, 0]             0 1 2
4     [3]         3        [0, 0, 0, 0]             0 1 2 3

If fewer than n modules are popped, a cycle blocks execution -> IMPOSSIBLE`,
    visualCard: {
      title: 'Sample 1 — ready queue after popping module 0',
      label: 'min-heap candidates',
      cells: [
        { text: '1', active: true },
        { text: '2', active: false }
      ],
      caption: 'Both modules 1 and 2 drop to indegree 0; min-heap pops 1 next to ensure lexicographically smallest order.'
    },
    descriptionNote: 'Maintain an adjacency list and indegree array, pushing zero-indegree nodes into a min-heap (`heapq` in Python).',
    taskHtml: `
      <p>Print the lexicographically smallest valid topological order of all <code>n</code> modules, or <code>IMPOSSIBLE</code> if a cycle exists.</p>
    `,
    inputFormat: `Line 1: Two integers n and m.\nNext m lines: Two integers u and v denoting directed dependency u -> v.`,
    outputFormat: `n space-separated integers on one line, or IMPOSSIBLE.`,
    constraints: `1 <= n <= 100000\n0 <= m <= 200000\n0 <= u, v < n`,
    starter: `import sys\nimport heapq\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    m = int(data[1])\n    edges = []\n    idx = 2\n    for _ in range(m):\n        edges.append((int(data[idx]), int(data[idx + 1])))\n        idx += 2\n\n    # TODO: Kahn's algorithm with a min-heap for lexicographically smallest order\n    print("IMPOSSIBLE")\n\nif __name__ == "__main__":\n    main()\n`,
    starterByLang: {
      python: `import sys\nimport heapq\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    m = int(data[1])\n    edges = []\n    idx = 2\n    for _ in range(m):\n        edges.append((int(data[idx]), int(data[idx + 1])))\n        idx += 2\n\n    # TODO: Kahn's algorithm with a min-heap for lexicographically smallest order\n    print("IMPOSSIBLE")\n\nif __name__ == "__main__":\n    main()\n`,
      javascript: `const fs = require('fs');\n\nfunction main() {\n  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n  if (!data[0]) return;\n  const n = Number(data[0]);\n  const m = Number(data[1]);\n  // TODO: Kahn's algorithm with min-heap\n  console.log('IMPOSSIBLE');\n}\n\nmain();\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, m;\n    if (!(cin >> n >> m)) return 0;\n    // TODO: Kahn's algorithm with min priority_queue\n    cout << "IMPOSSIBLE\\n";\n    return 0;\n}\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        int m = sc.nextInt();\n        // TODO: Kahn's algorithm with PriorityQueue\n        System.out.println("IMPOSSIBLE");\n    }\n}\n`
    },
    samples: [
      { input: '4 4\n0 1\n0 2\n1 3\n2 3', output: '0 1 2 3' },
      { input: '3 3\n0 1\n1 2\n2 0', output: 'IMPOSSIBLE' }
    ],
    tests: [
      { input: '5 4\n4 0\n4 1\n2 3\n3 1', output: '2 3 4 0 1' },
      { input: '4 0', output: '0 1 2 3' },
      { input: '2 2\n0 1\n1 0', output: 'IMPOSSIBLE' }
    ]
  },
  {
    id: 'D',
    title: 'Optimal Campus Network Backbone',
    difficulty: 'Intermediate',
    points: 100,
    timeLimit: '2s',
    memLimit: '256MB',
    topic: 'Greedy Programming · Minimum Spanning Tree',
    introHtml: `
      <p>A university plans to link <code>n</code> substations numbered <code>1</code> to <code>n</code> with bidirectional optical fiber links. Each candidate link <code>(u, v, w)</code> connects substations <code>u</code> and <code>v</code> at installation cost <code>w</code>.</p>
      <p>Apply a greedy Minimum Spanning Tree algorithm (Kruskal's with Disjoint Set Union, or Prim's algorithm) so that every substation can communicate with every other at the minimum possible total cost.</p>
    `,
    walkthroughTitle: 'Sample Visualization - Kruskal’s Greedy Edge Selection',
    walkthroughCode: `n = 4, m = 5
sorted edges (u, v, w):
(2, 3, 1)  -> union(2, 3)  ACCEPT  cost = 1   components: {1} {2,3} {4}
(3, 4, 2)  -> union(3, 4)  ACCEPT  cost = 3   components: {1} {2,3,4}
(1, 2, 3)  -> union(1, 2)  ACCEPT  cost = 6   components: {1,2,3,4}
(1, 3, 4)  -> find(1)==find(3) SKIP (cycle)
(2, 4, 5)  -> already 3 = n - 1 edges picked

Minimum Spanning Tree cost = 6`,
    visualCard: {
      title: 'Sample 1 — edges accepted into MST (n - 1 = 3)',
      label: 'greedy tree edges',
      cells: [
        { text: '2-3 (1)', active: false },
        { text: '3-4 (2)', active: false },
        { text: '1-2 (3)', active: true }
      ],
      caption: 'Selected edges total 1 + 2 + 3 = 6; remaining heavier edges create cycles and are skipped.'
    },
    descriptionNote: 'Use 64-bit integer accumulation (Python ints are arbitrary precision). If the graph is not connected (fewer than n - 1 edges added), print -1.',
    taskHtml: `
      <p>Find the minimum total installation cost to connect all <code>n</code> substations. Print <code>-1</code> if they cannot all be connected.</p>
    `,
    inputFormat: `Line 1: Two integers n and m.\nNext m lines: Three integers u v w (1-indexed substations u, v and edge cost w).`,
    outputFormat: `One integer: the minimum spanning tree cost, or -1 if disconnected.`,
    constraints: `1 <= n <= 100000\n0 <= m <= 200000\n1 <= u, v <= n\n1 <= w <= 10^9`,
    starter: `import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    m = int(data[1])\n    edges = []\n    idx = 2\n    for _ in range(m):\n        u = int(data[idx])\n        v = int(data[idx + 1])\n        w = int(data[idx + 2])\n        edges.append((w, u, v))\n        idx += 3\n\n    # TODO: Kruskal's MST using Disjoint Set Union (path compression + union by size/rank)\n    print(-1)\n\nif __name__ == "__main__":\n    main()\n`,
    starterByLang: {
      python: `import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    m = int(data[1])\n    edges = []\n    idx = 2\n    for _ in range(m):\n        u = int(data[idx])\n        v = int(data[idx + 1])\n        w = int(data[idx + 2])\n        edges.append((w, u, v))\n        idx += 3\n\n    # TODO: Kruskal's MST using Disjoint Set Union (path compression + union by size/rank)\n    print(-1)\n\nif __name__ == "__main__":\n    main()\n`,
      javascript: `const fs = require('fs');\n\nfunction main() {\n  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n  if (!data[0]) return;\n  const n = Number(data[0]);\n  const m = Number(data[1]);\n  // TODO: Kruskal's MST using DSU\n  console.log(-1);\n}\n\nmain();\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, m;\n    if (!(cin >> n >> m)) return 0;\n    // TODO: Kruskal's MST using DSU\n    cout << -1 << "\\n";\n    return 0;\n}\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        int m = sc.nextInt();\n        // TODO: Kruskal's MST using DSU\n        System.out.println(-1);\n    }\n}\n`
    },
    samples: [
      { input: '4 5\n1 2 3\n2 3 1\n1 3 4\n3 4 2\n2 4 5', output: '6' },
      { input: '4 2\n1 2 5\n3 4 7', output: '-1' }
    ],
    tests: [
      { input: '1 0', output: '0' },
      { input: '3 3\n1 2 1000000000\n2 3 1000000000\n1 3 1000000000', output: '2000000000' },
      { input: '5 6\n1 2 2\n1 3 3\n2 3 1\n2 4 4\n3 5 5\n4 5 2', output: '9' }
    ]
  }
];
