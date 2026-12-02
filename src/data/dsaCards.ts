import type { ExamDomainSpec, StudyCard } from '../types/study';

export const DSA_DOMAINS: ExamDomainSpec[] = [
  {
    name: 'Arrays & Hashing',
    weightPercent: 25,
    description: 'Hash maps, frequency counts, and O(1) complement lookups.',
  },
  {
    name: 'Two Pointers & Sliding Window',
    weightPercent: 25,
    description: 'Linear scans with shrinking/expanding boundaries.',
  },
  {
    name: 'Stacks, Binary Search & DP',
    weightPercent: 25,
    description: 'LIFO matching, monotonic stacks, log-time search, and 1D DP.',
  },
  {
    name: 'Graphs, Heaps & Complexity',
    weightPercent: 25,
    description: 'BFS/DFS, top-K heaps, topological sort, and Big-O tradeoffs.',
  },
];

export const DSA_CARDS: StudyCard[] = [
  {
    id: 'dsa-two-sum',
    track: 'dsa',
    domain: 'Arrays & Hashing',
    title: 'Two Sum (Hash Map Lookup)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Store each seen number’s index in a hash map so you can look up its needed partner (target - x) in O(1).',
      mentalModel:
        'Instead of scanning backward through everyone you already met, write each person’s name and seat number on a sticky note as you walk in.',
      keyPoints: [
        'Compute complement = target - nums[i] before inserting nums[i].',
        'Checking the map before inserting prevents using the same index twice.',
        'Drops time complexity from O(n²) brute force to O(n) time, O(n) space.',
      ],
      example: 'nums = [2, 7, 11], target = 9 → at 7, need 2 → map has 2 at index 0 → [0, 1].',
      watchOut: 'Never pre-fill the map blindly without guarding against i === j.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Order the steps to solve Two Sum in O(n) time:',
      blocks: [
        'Create an empty hash map: seen = {}',
        'Loop i, num through nums',
        'Compute need = target - num',
        'If need is in seen, return [seen[need], i]',
        'Store seen[num] = i',
      ],
      distractorBlocks: ['Sort nums before looping (breaks original indices)'],
      explanation:
        'Check `need in seen` BEFORE storing `seen[num] = i` so an element never pairs with itself.',
      hints: [
        'Start by initializing the lookup map.',
        'Check for `target - num` before inserting the current number.',
      ],
    },
    codeChallenge: {
      prompt:
        'Given an integer array `nums` and an integer `target`, return the indices `[i, j]` of the two numbers that add up to `target`. Assume exactly one solution exists.',
      fnName: 'twoSum',
      starterJs: `function twoSum(nums, target) {\n  // Return [i, j] in O(n) time\n  \n}`,
      starterPy: `def twoSum(nums, target):\n    # Return [i, j] in O(n) time\n    pass`,
      solutionJs: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
      solutionPy: `def twoSum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], i]\n        seen[num] = i\n    return []`,
      testCases: [
        { args: [[2, 7, 11, 15], 9], expected: [0, 1], label: 'Basic pair' },
        { args: [[3, 2, 4], 6], expected: [1, 2], label: 'Non-zero start' },
        { args: [[3, 3], 6], expected: [0, 1], label: 'Duplicate values' },
        { args: [[-3, 4, 3, 90], 0], expected: [0, 2], label: 'Negative + zero sum' },
      ],
      hints: [
        'Use a Map (JS) or dict (Python) mapping value -> index.',
        'Check if `target - current` already exists before saving `current`.',
      ],
      bigO: 'O(n) time · O(n) space',
    },
  },
  {
    id: 'dsa-valid-anagram',
    track: 'dsa',
    domain: 'Arrays & Hashing',
    title: 'Valid Anagram (Frequency Counter)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Two strings are anagrams iff they have identical length and identical character frequencies.',
      mentalModel:
        'Think of Scrabble tiles in two bags: add +1 for every tile in bag A, subtract -1 for every tile in bag B. If any count dips below zero, they don’t match.',
      keyPoints: [
        'Early exit: if s.length !== t.length, return false immediately.',
        'Counting with a map/array runs in O(n) vs O(n log n) for sorting.',
        'Space is O(1) for fixed lowercase English alphabet (26 slots) or O(k) for Unicode.',
      ],
      example: '"listen" and "silent" → every character count balances to 0.',
      watchOut: 'Don’t forget the length check—otherwise "ab" vs "a" could fail later or miss leftovers.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Arrange the O(n) frequency-counter steps for Valid Anagram:',
      blocks: [
        'If len(s) != len(t), return false',
        'Initialize a frequency map counts = {}',
        'Increment counts[ch] for each char in s',
        'Decrement counts[ch] for each char in t; if missing or 0, return false',
        'Return true after the loop finishes',
      ],
      distractorBlocks: ['Return true if both strings have the same set of unique letters'],
      explanation:
        'A Set loses duplicate counts ("aab" vs "abb"). You need exact character frequencies.',
      hints: [
        'Always check string lengths first.',
        'If a character in `t` is absent or already at 0, return false immediately.',
      ],
    },
    codeChallenge: {
      prompt:
        'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.',
      fnName: 'isAnagram',
      starterJs: `function isAnagram(s, t) {\n  \n}`,
      starterPy: `def isAnagram(s, t):\n    pass`,
      solutionJs: `function isAnagram(s, t) {\n  if (s.length !== t.length) return false;\n  const counts = {};\n  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;\n  for (const ch of t) {\n    if (!counts[ch]) return false;\n    counts[ch] -= 1;\n  }\n  return true;\n}`,
      solutionPy: `def isAnagram(s, t):\n    if len(s) != len(t):\n        return False\n    counts = {}\n    for ch in s:\n        counts[ch] = counts.get(ch, 0) + 1\n    for ch in t:\n        if counts.get(ch, 0) == 0:\n            return False\n        counts[ch] -= 1\n    return True`,
      testCases: [
        { args: ['anagram', 'nagaram'], expected: true, label: 'Valid anagram' },
        { args: ['rat', 'car'], expected: false, label: 'Same length, mismatch' },
        { args: ['aacc', 'ccac'], expected: false, label: 'Duplicate count mismatch' },
        { args: ['', ''], expected: true, label: 'Empty strings' },
      ],
      hints: [
        'Return false immediately if lengths differ.',
        'Increment counts for `s`, then decrement for `t`.',
      ],
      bigO: 'O(n) time · O(1) alphabet space',
    },
  },
  {
    id: 'dsa-buy-sell-stock',
    track: 'dsa',
    domain: 'Two Pointers & Sliding Window',
    title: 'Best Time to Buy & Sell Stock',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Track the lowest price seen so far as you scan left-to-right, and update the max profit at each day.',
      mentalModel:
        'Time only moves forward: at every day, ask "if I sold today, what was the cheapest day BEFORE today I could have bought?"',
      keyPoints: [
        'Maintain `minPrice = Infinity` and `bestProfit = 0`.',
        'Single pass O(n) time and O(1) space.',
        'Equivalent to a sliding window where the left pointer jumps to `right` whenever a new minimum appears.',
      ],
      example: '[7, 1, 5, 3, 6, 4] → min dips to 1, selling at 6 yields profit 5.',
      watchOut: 'You cannot sell before you buy—never just compute max(arr) - min(arr).',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'For `prices = [7, 6, 4, 3, 1]`, what is the maximum profit from one buy and one sell?',
      options: ['0', '1', '-1', '6'],
      correctIndex: 0,
      explanation:
        'Prices only drop, so no profitable trade exists. You make 0 transactions for profit 0.',
      hints: ['If every future price is lower, you never have to buy.'],
    },
    codeChallenge: {
      prompt:
        'Given an array `prices` where `prices[i]` is the stock price on day `i`, return the maximum profit from a single buy followed by a later sell. Return `0` if no profit is possible.',
      fnName: 'maxProfit',
      starterJs: `function maxProfit(prices) {\n  \n}`,
      starterPy: `def maxProfit(prices):\n    pass`,
      solutionJs: `function maxProfit(prices) {\n  let minPrice = Infinity;\n  let best = 0;\n  for (const price of prices) {\n    if (price < minPrice) minPrice = price;\n    else if (price - minPrice > best) best = price - minPrice;\n  }\n  return best;\n}`,
      solutionPy: `def maxProfit(prices):\n    min_price = float('inf')\n    best = 0\n    for price in prices:\n        if price < min_price:\n            min_price = price\n        elif price - min_price > best:\n            best = price - min_price\n    return best`,
      testCases: [
        { args: [[7, 1, 5, 3, 6, 4]], expected: 5, label: 'Standard profit' },
        { args: [[7, 6, 4, 3, 1]], expected: 0, label: 'Monotonic decreasing' },
        { args: [[2, 4, 1]], expected: 2, label: 'Min appears after best sell' },
        { args: [[5]], expected: 0, label: 'Single day' },
      ],
      hints: [
        'Keep `minPrice` updated whenever `price < minPrice`.',
        'Otherwise compare `price - minPrice` against `best`.',
      ],
      bigO: 'O(n) time · O(1) space',
    },
  },
  {
    id: 'dsa-valid-palindrome',
    track: 'dsa',
    domain: 'Two Pointers & Sliding Window',
    title: 'Valid Palindrome (Two Pointers)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Walk two pointers inward from both ends, skipping non-alphanumeric chars and comparing lowercase matches.',
      mentalModel:
        'Two fingers starting at opposite ends of a banner, skipping punctuation and meeting cleanly in the middle.',
      keyPoints: [
        'Left starts at 0, right starts at s.length - 1.',
        'Skip characters that are not letters or digits (`/[a-z0-9]/i`).',
        'Runs in O(n) time and O(1) extra space when done in-place with indices.',
      ],
      example: '"A man, a plan, a canal: Panama" → true.',
      watchOut: 'Check `left < right` inside the inner skip loops too so pointers don’t cross.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Order the Two Pointers palindrome algorithm:',
      blocks: [
        'Set left = 0, right = len(s) - 1',
        'While left < right:',
        'Advance left while s[left] is non-alphanumeric (and left < right)',
        'Retreat right while s[right] is non-alphanumeric (and left < right)',
        'If lower(s[left]) != lower(s[right]), return false; else move both inward',
      ],
      explanation:
        'Skipping non-alphanumeric characters with inward pointers keeps space at O(1).',
      hints: [
        'Initialize pointers at both ends first.',
        'Skip punctuation before comparing characters.',
      ],
    },
    codeChallenge: {
      prompt:
        'Return `true` if `s` is a palindrome after converting uppercase letters to lowercase and removing all non-alphanumeric characters.',
      fnName: 'isPalindrome',
      starterJs: `function isPalindrome(s) {\n  \n}`,
      starterPy: `def isPalindrome(s):\n    pass`,
      solutionJs: `function isPalindrome(s) {\n  let l = 0, r = s.length - 1;\n  const isAlnum = (ch) => /[a-z0-9]/i.test(ch);\n  while (l < r) {\n    while (l < r && !isAlnum(s[l])) l++;\n    while (l < r && !isAlnum(s[r])) r--;\n    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;\n    l++;\n    r--;\n  }\n  return true;\n}`,
      solutionPy: `def isPalindrome(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        while l < r and not s[l].isalnum():\n            l += 1\n        while l < r and not s[r].isalnum():\n            r -= 1\n        if s[l].lower() != s[r].lower():\n            return False\n        l += 1\n        r -= 1\n    return True`,
      testCases: [
        { args: ['A man, a plan, a canal: Panama'], expected: true, label: 'Phrase with punctuation' },
        { args: ['race a car'], expected: false, label: 'Not a palindrome' },
        { args: [' '], expected: true, label: 'Whitespace only' },
        { args: ['0P'], expected: false, label: 'Digits + letters' },
      ],
      hints: [
        'Use `isalnum()` in Python or `/[a-z0-9]/i.test(ch)` in JS.',
        'Compare `.toLowerCase()` / `.lower()` when both pointers point at valid chars.',
      ],
      bigO: 'O(n) time · O(1) space',
    },
  },
  {
    id: 'dsa-valid-parentheses',
    track: 'dsa',
    domain: 'Stacks, Binary Search & DP',
    title: 'Valid Parentheses (LIFO Stack)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Push opening brackets onto a stack; every closing bracket must match the most recent unclosed opener on top.',
      mentalModel:
        'Russian nesting dolls: the last doll you opened MUST be the very first doll you close.',
      keyPoints: [
        'Map closing brackets to their matching opener: { ")": "(", "]": "[", "}": "{" }.',
        'On opener: push onto stack. On closer: stack must be non-empty and top must match.',
        'At the end, return `stack.length === 0` so unclosed openers like "(" fail.',
      ],
      example: '"([{}])" → valid. "([)]" → invalid (top is "[", got ")").',
      watchOut: 'Simply counting `open++` / `close--` fails for interleaved types like "([)]".',
    },
    recall: {
      kind: 'mcq',
      prompt: 'Why is a simple counter insufficient for validating strings with `()`, `[]`, and `{}`?',
      options: [
        'Counters cannot detect invalid nesting order like "([)]"',
        'Counters take O(n²) time',
        'Stacks run in O(log n) time',
        'Counters cannot handle empty strings',
      ],
      correctIndex: 0,
      explanation:
        'In "([)]", counts for every bracket type balance to 0, yet the nesting order violates LIFO.',
      hints: ['Think about the input `"([)]"`.'],
    },
    codeChallenge: {
      prompt:
        'Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, `]`, return `true` if the brackets are validly nested and closed.',
      fnName: 'isValidParens',
      starterJs: `function isValidParens(s) {\n  \n}`,
      starterPy: `def isValidParens(s):\n    pass`,
      solutionJs: `function isValidParens(s) {\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  const stack = [];\n  for (const ch of s) {\n    if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}`,
      solutionPy: `def isValidParens(s):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return len(stack) == 0`,
      testCases: [
        { args: ['()[]{}'], expected: true, label: 'Sequential pairs' },
        { args: ['([{}])'], expected: true, label: 'Nested pairs' },
        { args: ['([)]'], expected: false, label: 'Crossed nesting' },
        { args: ['('], expected: false, label: 'Unclosed opener' },
        { args: [']'], expected: false, label: 'Leading closer' },
      ],
      hints: [
        'Store a map of closing -> opening brackets.',
        'Remember to check `stack.length === 0` at the end.',
      ],
      bigO: 'O(n) time · O(n) space',
    },
  },
  {
    id: 'dsa-binary-search',
    track: 'dsa',
    domain: 'Stacks, Binary Search & DP',
    title: 'Binary Search (Sorted Halving)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Cut a sorted search space in half each step by comparing the midpoint against target.',
      mentalModel:
        'Looking up a word in a paper dictionary: open the middle—if your word comes earlier, throw away the entire second half.',
      keyPoints: [
        'Use `while (left <= right)` for inclusive bounds `[left, right]`.',
        'Compute `mid = left + Math.floor((right - left) / 2)` to avoid integer overflow.',
        'Halving n items gives O(log n) time and O(1) space.',
      ],
      example: '1,000,000 sorted items take at most ~20 comparisons.',
      watchOut: 'Moving `right = mid` instead of `right = mid - 1` with `left <= right` causes an infinite loop.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Order the standard inclusive Binary Search loop:',
      blocks: [
        'Set left = 0, right = len(nums) - 1',
        'While left <= right:',
        'mid = left + (right - left) // 2',
        'If nums[mid] == target: return mid',
        'If nums[mid] < target: left = mid + 1; else: right = mid - 1',
        'Return -1 if loop exits',
      ],
      explanation:
        'Inclusive bounds `[left, right]` require `left <= right` and shifting past `mid` (`mid ± 1`) on every miss.',
      hints: [
        'Bounds start at 0 and len - 1.',
        'Always advance past `mid` so the interval strictly shrinks.',
      ],
    },
    codeChallenge: {
      prompt:
        'Given a sorted array of distinct integers `nums` and an integer `target`, return `target`’s index or `-1` if not found. Must run in O(log n).',
      fnName: 'binarySearch',
      starterJs: `function binarySearch(nums, target) {\n  \n}`,
      starterPy: `def binarySearch(nums, target):\n    pass`,
      solutionJs: `function binarySearch(nums, target) {\n  let l = 0, r = nums.length - 1;\n  while (l <= r) {\n    const mid = l + Math.floor((r - l) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) l = mid + 1;\n    else r = mid - 1;\n  }\n  return -1;\n}`,
      solutionPy: `def binarySearch(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        mid = l + (r - l) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            l = mid + 1\n        else:\n            r = mid - 1\n    return -1`,
      testCases: [
        { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4, label: 'Found in right half' },
        { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1, label: 'Missing value' },
        { args: [[5], 5], expected: 0, label: 'Single element hit' },
        { args: [[], 3], expected: -1, label: 'Empty array' },
      ],
      hints: [
        'Loop while `l <= r`.',
        'Update `l = mid + 1` or `r = mid - 1`.',
      ],
      bigO: 'O(log n) time · O(1) space',
    },
  },
  {
    id: 'dsa-climb-stairs',
    track: 'dsa',
    domain: 'Stacks, Binary Search & DP',
    title: 'Climbing Stairs (1D Dynamic Programming)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Ways to reach step `n` equals `ways(n - 1) + ways(n - 2)` because your last hop was either 1 or 2 steps.',
      mentalModel:
        'To stand on stair #5, you had to come from stair #4 (1-step hop) or stair #3 (2-step hop). Just add their possibilities.',
      keyPoints: [
        'Base cases: 1 way for step 1, 2 ways for step 2.',
        'Plain recursion is O(2^n) because it recomputes subproblems.',
        'Keeping just the last two counts (`prev2`, `prev1`) gives O(n) time and O(1) space.',
      ],
      example: 'n = 4 → ways: 1, 2, 3, 5 → returns 5.',
      watchOut: 'Notice it starts at (1, 2) for n=1, n=2 rather than (0, 1).',
    },
    recall: {
      kind: 'mcq',
      prompt: 'How many distinct ways can you climb 5 stairs taking 1 or 2 steps at a time?',
      options: ['8', '5', '10', '13'],
      correctIndex: 0,
      explanation: 'n=1→1, n=2→2, n=3→3, n=4→5, n=5→8.',
      hints: ['Add the answers for n=3 and n=4.'],
    },
    codeChallenge: {
      prompt:
        'You are climbing a staircase of `n` steps (`n >= 1`). Each time you can climb 1 or 2 steps. Return how many distinct ways you can reach the top.',
      fnName: 'climbStairs',
      starterJs: `function climbStairs(n) {\n  \n}`,
      starterPy: `def climbStairs(n):\n    pass`,
      solutionJs: `function climbStairs(n) {\n  if (n <= 2) return n;\n  let a = 1, b = 2;\n  for (let i = 3; i <= n; i++) {\n    const next = a + b;\n    a = b;\n    b = next;\n  }\n  return b;\n}`,
      solutionPy: `def climbStairs(n):\n    if n <= 2:\n        return n\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b`,
      testCases: [
        { args: [1], expected: 1, label: '1 step' },
        { args: [2], expected: 2, label: '2 steps' },
        { args: [4], expected: 5, label: '4 steps' },
        { args: [6], expected: 13, label: '6 steps' },
      ],
      hints: [
        'Handle n <= 2 directly.',
        'Roll two variables forward from i = 3 to n.',
      ],
      bigO: 'O(n) time · O(1) space',
    },
  },
  {
    id: 'dsa-kadane-max-subarray',
    track: 'dsa',
    domain: 'Stacks, Binary Search & DP',
    title: 'Maximum Subarray (Kadane’s Algorithm)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'At each element, either extend the running subarray or start fresh at the current element—whichever is larger.',
      mentalModel:
        'If your backpack of previous numbers has a negative total weight, drop the bag and start fresh here!',
      keyPoints: [
        'Recurrence: `cur = Math.max(num, cur + num)`.',
        'Update `best = Math.max(best, cur)` at every step.',
        'Initialize both `cur` and `best` to `nums[0]` so all-negative arrays work.',
      ],
      example: '[-2, 1, -3, 4, -1, 2, 1, -5, 4] → subarray [4, -1, 2, 1] has max sum 6.',
      watchOut: 'Never initialize `best = 0`! If the array is `[-5, -2]`, the answer must be `-2`.',
    },
    recall: {
      kind: 'mcq',
      prompt: 'For `nums = [-5, -2, -8]`, what does Kadane’s algorithm return?',
      options: ['-2', '0', '-5', '-15'],
      correctIndex: 0,
      explanation:
        'A subarray must contain at least one element, so `-2` is the largest contiguous sum.',
      hints: ['Subarrays cannot be empty.'],
    },
    codeChallenge: {
      prompt:
        'Given a non-empty integer array `nums`, find the contiguous subarray with the largest sum and return its sum.',
      fnName: 'maxSubArray',
      starterJs: `function maxSubArray(nums) {\n  \n}`,
      starterPy: `def maxSubArray(nums):\n    pass`,
      solutionJs: `function maxSubArray(nums) {\n  let cur = nums[0];\n  let best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    if (cur > best) best = cur;\n  }\n  return best;\n}`,
      solutionPy: `def maxSubArray(nums):\n    cur = best = nums[0]\n    for num in nums[1:]:\n        cur = max(num, cur + num)\n        if cur > best:\n            best = cur\n    return best`,
      testCases: [
        { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, label: 'Mixed signs' },
        { args: [[1]], expected: 1, label: 'Single element' },
        { args: [[-5, -2, -8]], expected: -2, label: 'All negatives' },
        { args: [[5, 4, -1, 7, 8]], expected: 23, label: 'Whole array' },
      ],
      hints: [
        'Start `cur` and `best` at `nums[0]`.',
        'At index i, compare `nums[i]` vs `cur + nums[i]`.',
      ],
      bigO: 'O(n) time · O(1) space',
    },
  },
  {
    id: 'dsa-merge-sorted',
    track: 'dsa',
    domain: 'Two Pointers & Sliding Window',
    title: 'Merge Two Sorted Arrays',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Keep one pointer per sorted array, always pick the smaller front element, then append leftovers.',
      mentalModel:
        'Zipping two pre-sorted lines of people into one line by comparing whoever is at the front of each line.',
      keyPoints: [
        'Avoids concatenating + sorting (`O((n+m) log(n+m))`) and achieves linear `O(n + m)` time.',
        'Crucial building block for Merge Sort and merging sorted streams.',
        'Always drain whichever array still has remaining elements after the main loop.',
      ],
      example: '[1, 3, 5] + [2, 4] → [1, 2, 3, 4, 5].',
      watchOut: 'Don’t forget the tail cleanup loops when one pointer finishes early.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Order the steps to merge two sorted arrays `a` and `b` in O(n + m):',
      blocks: [
        'Set i = 0, j = 0, out = []',
        'While i < len(a) and j < len(b):',
        'Append the smaller of a[i], b[j] to out and advance that pointer',
        'Append any remaining items from a[i:]',
        'Append any remaining items from b[j:] and return out',
      ],
      explanation:
        'Because both inputs are already sorted, comparing only their front elements guarantees sorted output in linear time.',
      hints: ['Compare `a[i]` and `b[j]` while both indices are in bounds.'],
    },
    codeChallenge: {
      prompt:
        'Given two sorted integer arrays `nums1` and `nums2`, return a single new sorted array containing all elements from both.',
      fnName: 'mergeSorted',
      starterJs: `function mergeSorted(nums1, nums2) {\n  \n}`,
      starterPy: `def mergeSorted(nums1, nums2):\n    pass`,
      solutionJs: `function mergeSorted(nums1, nums2) {\n  const out = [];\n  let i = 0, j = 0;\n  while (i < nums1.length && j < nums2.length) {\n    if (nums1[i] <= nums2[j]) out.push(nums1[i++]);\n    else out.push(nums2[j++]);\n  }\n  while (i < nums1.length) out.push(nums1[i++]);\n  while (j < nums2.length) out.push(nums2[j++]);\n  return out;\n}`,
      solutionPy: `def mergeSorted(nums1, nums2):\n    out = []\n    i, j = 0, 0\n    while i < len(nums1) and j < len(nums2):\n        if nums1[i] <= nums2[j]:\n            out.append(nums1[i])\n            i += 1\n        else:\n            out.append(nums2[j])\n            j += 1\n    out.extend(nums1[i:])\n    out.extend(nums2[j:])\n    return out`,
      testCases: [
        { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6], label: 'Interleaved' },
        { args: [[], [1, 2]], expected: [1, 2], label: 'One empty' },
        { args: [[1, 2, 2], [2, 3]], expected: [1, 2, 2, 2, 3], label: 'Duplicates' },
      ],
      hints: [
        'Use two indices `i` and `j`.',
        'Remember to append leftover tails after the main `while` loop.',
      ],
      bigO: 'O(n + m) time · O(n + m) space',
    },
  },
  {
    id: 'dsa-sliding-window-variable',
    track: 'dsa',
    domain: 'Two Pointers & Sliding Window',
    title: 'Variable Sliding Window Pattern',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Expand `right` to include new elements; shrink `left` only while the window violates a constraint.',
      mentalModel:
        'An inchworm crawling along an array: stretch its head right to grab more, pull its tail forward whenever it holds too much.',
      keyPoints: [
        'Ideal for "longest/shortest contiguous subarray or substring satisfying X".',
        'Even with a `while` inside a `for`, each pointer moves right at most n times → O(n) total!',
        'Track window state (map of char counts or running sum) incrementally.',
      ],
      example: 'Longest substring without repeating chars: shrink `left` until duplicate is gone.',
      watchOut: 'Update the answer AFTER restoring window validity for "longest", or INSIDE the valid shrink loop for "shortest".',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A variable sliding window has a `while` loop inside a `for` loop. What is its worst-case time complexity on an array of length n?',
      options: ['O(n)', 'O(n²)', 'O(n log n)', 'O(2^n)'],
      correctIndex: 0,
      explanation:
        'Because `left` and `right` only ever move forward from 0 to n, total pointer increments never exceed 2n → O(n).',
      hints: ['How many times can `left` advance across the entire execution?'],
    },
  },
  {
    id: 'dsa-fast-slow-pointers',
    track: 'dsa',
    domain: 'Two Pointers & Sliding Window',
    title: 'Fast & Slow Pointers (Cycle & Middle)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Move `slow` by 1 step and `fast` by 2 steps: if there’s a cycle they collide; if not, `slow` lands at the middle when `fast` finishes.',
      mentalModel:
        'Two runners on a track where one runs twice as fast: on a straight road, the fast runner finishes when the slow runner is halfway; on a loop, the fast runner laps the slow one.',
      keyPoints: [
        'Detects cycles in linked lists or sequences (like Happy Number) in O(1) space.',
        'Finds the middle node of a linked list in a single pass.',
        'Always guard `while (fast && fast.next)` before stepping `fast.next.next`.',
      ],
      example: '1 → 2 → 3 → 4 → 5: when fast reaches 5, slow sits on 3 (exact middle).',
      watchOut: 'Checking `fast.next.next` when `fast.next` is null throws a null-pointer error.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which problem is the classic fit for Floyd’s Fast & Slow Pointers in O(1) space?',
      options: [
        'Detecting whether a singly linked list contains a cycle',
        'Finding the shortest path in a weighted graph',
        'Sorting an array of strings lexicographically',
        'Counting frequency of words in a paragraph',
      ],
      correctIndex: 0,
      explanation:
        'Fast (+2) and slow (+1) pointers detect a cycle without needing a O(n) visited HashSet.',
      hints: ['Think O(1) extra memory on a linked structure.'],
    },
  },
  {
    id: 'dsa-monotonic-stack',
    track: 'dsa',
    domain: 'Stacks, Binary Search & DP',
    title: 'Monotonic Stack (Next Greater Element)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Keep a stack of indices whose values stay strictly increasing or decreasing; pop whenever a new element breaks the order.',
      mentalModel:
        'People waiting in line for a taller person to show up: as soon as a taller person arrives, everyone shorter behind them gets their answer and leaves the line.',
      keyPoints: [
        'Solves "Next Greater Element" and "Daily Temperatures" in O(n) instead of O(n²).',
        'Store indices (not just values) on the stack so you can compute distances (`i - prevIdx`).',
        'Every element is pushed once and popped at most once.',
      ],
      example: 'Temperatures [73, 74, 75, 71, 69, 72] → 72 pops 69 and 71 to resolve their wait days.',
      watchOut: 'Check the inequality direction (`>` vs `>=`) when duplicates matter.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why do we usually push array INDICES onto a monotonic stack instead of raw values?',
      options: [
        'Indices let us compute distances (j - i) AND still look up values via arr[i]',
        'JavaScript stacks cannot hold numbers',
        'Indices reduce space complexity from O(n) to O(1)',
        'Indices automatically sort the array',
      ],
      correctIndex: 0,
      explanation:
        'With an index `idx` on the stack, you have both `nums[idx]` and the position delta `currentIdx - idx`.',
      hints: ['How does "Daily Temperatures" calculate how many days you waited?'],
    },
  },
  {
    id: 'dsa-bfs-vs-dfs',
    track: 'dsa',
    domain: 'Graphs, Heaps & Complexity',
    title: 'BFS vs DFS: Picking the Right Traversal',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Use BFS (Queue) for shortest path in unweighted graphs/grids; use DFS (Stack/Recursion) for exhaustive paths, cycles, or connected components.',
      mentalModel:
        'BFS is a ripple spreading outward ring-by-ring on water; DFS is walking as deep down one maze corridor as possible before backtracking.',
      keyPoints: [
        'BFS guarantees fewest edges/steps on unweighted graphs.',
        'DFS uses O(height) memory on trees vs BFS O(max width).',
        'Mark nodes visited WHEN ENQUEUING in BFS—not when dequeuing—to prevent duplicate queue pushes.',
      ],
      example: 'Shortest exit in a 2D grid maze → BFS with a queue.',
      watchOut: 'Forgetting to mark visited on enqueue can blow up BFS memory and time on dense graphs.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You need the minimum number of moves from `(0, 0)` to `(R-1, C-1)` in an unweighted 2D grid with walls. Which traversal guarantees the optimal answer on first arrival?',
      options: [
        'Breadth-First Search (BFS) with a Queue',
        'Depth-First Search (DFS) with recursion',
        'Binary Search on the grid values',
        'Pre-order tree traversal',
      ],
      correctIndex: 0,
      explanation:
        'BFS explores all cells at distance `d` before any cell at distance `d + 1`, so the first time it hits the target is guaranteed shortest.',
      hints: ['Which traversal explores level-by-level (distance 1, then 2, then 3)?'],
    },
  },
  {
    id: 'dsa-heap-top-k',
    track: 'dsa',
    domain: 'Graphs, Heaps & Complexity',
    title: 'Top-K Elements with a Min-Heap',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'To find the K LARGEST elements, maintain a MIN-heap of size K and evict the smallest whenever size exceeds K.',
      mentalModel:
        'A VIP club with only K seats: whenever a newcomer arrives, kick out the lowest-ranked VIP inside if the room is full.',
      keyPoints: [
        'Min-heap of size K gives O(n log k) time and O(k) space—faster than O(n log n) full sort when k << n.',
        'Counterintuitive rule: use a MIN-heap for K LARGEST, and a MAX-heap for K SMALLEST.',
        'Heap push/pop is O(log k); peeking the top element is O(1).',
      ],
      example: 'Find top 3 scores out of 10M stream events → heap keeps just 3 numbers in RAM.',
      watchOut: 'Using a max-heap of size n wastes O(n) memory on large streams.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You want the 5 LARGEST numbers from a stream of 1,000,000 numbers using minimal memory. Which structure fits best?',
      options: [
        'A Min-Heap capped at size 5 (O(n log 5) time, O(5) space)',
        'A Max-Heap of size 1,000,000',
        'Bubble Sort after collecting all numbers',
        'A Queue of size 5',
      ],
      correctIndex: 0,
      explanation:
        'With a min-heap of size 5, `heap[0]` is the gatekeeper threshold; anything larger replaces the smallest of the top 5.',
      hints: ['Which end of the top-5 list do you need to evict quickly?'],
    },
  },
  {
    id: 'dsa-topological-sort',
    track: 'dsa',
    domain: 'Graphs, Heaps & Complexity',
    title: 'Topological Sort (Kahn’s Algorithm)',
    difficulty: 'applied',
    microNote: {
      tldr: 'Repeatedly take nodes with in-degree 0 (zero remaining prerequisites), decrement their neighbors’ in-degrees, and detect cycles if count < V.',
      mentalModel:
        'Course prerequisites: take every class whose prereqs are done; crossing it off unlocks the next courses.',
      keyPoints: [
        'Only valid for Directed Acyclic Graphs (DAGs).',
        'Runs in O(V + E) time.',
        'If processed nodes < total nodes V, the graph contains a cycle (impossible schedule).',
      ],
      example: 'Build systems, package dependency resolution, Course Schedule.',
      watchOut: 'Always compute `inDegree` for EVERY vertex first, including isolated ones (in-degree 0).',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Arrange the steps of Kahn’s Topological Sort:',
      blocks: [
        'Build adjacency list and compute inDegree[v] for every node',
        'Push all nodes with inDegree == 0 into a queue',
        'Pop node u, append u to order, and decrement inDegree of each neighbor v',
        'If inDegree[v] hits 0, push v into the queue',
        'If len(order) < numNodes, a cycle exists',
      ],
      explanation:
        'Kahn’s algorithm processes nodes in dependency order and catches cycles automatically whenever the output is shorter than `V`.',
      hints: [
        'Start with nodes that have zero prerequisites (`inDegree == 0`).',
        'Check `len(order) < numNodes` at the end for cycle detection.',
      ],
    },
  },
  {
    id: 'dsa-big-o-tradeoffs',
    track: 'dsa',
    domain: 'Graphs, Heaps & Complexity',
    title: 'Big-O Cheat Sheet & Recognition Triggers',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Match input size `n` and problem cues to target complexity: n ≤ 10^5 demands O(n log n) or O(n); "sorted" hints O(log n) or two pointers.',
      mentalModel:
        'Constraints tell you the speed limit before you write a single line of code.',
      keyPoints: [
        'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2^n).',
        'Hash map trades O(n) space to turn O(n²) scans into O(n).',
        'Subsets/permutations with n ≤ 20 usually signal backtracking O(2^n) or O(n!).',
      ],
      example: 'n = 100,000 → O(n²) is ~10^10 ops (timeout!), while O(n log n) is ~1.7×10^6 ops (instant).',
      watchOut: 'String concatenation inside a loop (`s += ch`) can be O(n²) in immutable-string languages like Python/Java if not careful.',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'Rank these 5 complexities from FASTEST to SLOWEST as n grows large:\n`O(n²)`, `O(1)`, `O(n log n)`, `O(log n)`, `O(n)`',
      answer: 'O(1) < O(log n) < O(n) < O(n log n) < O(n²)',
      explanation:
        'Constant → Logarithmic → Linear → Linearithmic → Quadratic.',
      hints: ['Constant is fastest; squaring n grows fastest among these five.'],
    },
  },
];
