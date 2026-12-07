/* ==========================================================================
   idankal — lesson content
   Everything the app knows about Python lives in this file.
   Step types: teach | mcq | order | type
   ========================================================================== */

const LESSONS = [
  /* ------------------------------------------------------------------ L1 */
  {
    id: "l1",
    n: 1,
    glyph: ">_",
    title: "Hello, Python",
    blurb: "Say something out loud with print().",
    minutes: 3,
    finish: {
      title: "You said hello.",
      line: "That was your first line of Python. Pyi is doing a little dance.",
    },
    steps: [
      {
        k: "teach",
        kicker: "the whole idea",
        title: "Python listens. Then it talks back.",
        prose: [
          "Every program you will ever write is a conversation. You give Python an instruction, it does the thing.",
          "The instruction you will use most in your first week is <code>print()</code>. Whatever you put inside the brackets, Python shows on screen.",
        ],
        code: 'print("Hello, idankal")',
        callout:
          "<b>Read it out loud:</b> “print, open bracket, hello idankal, close bracket.” That is genuinely how simple this gets.",
      },
      {
        k: "mcq",
        prompt: "What appears on the screen?",
        code: 'print("Hi, snake")',
        choices: [
          { t: "Hi, snake", ok: true },
          { t: '"Hi, snake"' },
          { t: 'print("Hi, snake")' },
          { t: "Nothing at all" },
        ],
        explain:
          "The quotes are packaging, not content. print() unwraps the text and shows exactly what is inside.",
      },
      {
        k: "teach",
        kicker: "strings",
        title: "Text lives in quotes.",
        prose: [
          "Text inside quotes is called a <strong>string</strong>. Single quotes and double quotes both work — Python does not mind which.",
          "But the quotes are not optional. Without them, Python thinks you are naming something, and it will complain.",
        ],
        code: "print('single quotes work too')",
        callout:
          "Take the quotes off and you get <code>NameError: name 'single' is not defined</code>. That is Python asking “what is this word?” — not shouting at you.",
      },
      {
        k: "mcq",
        prompt: "Which line actually runs?",
        promptSub: "Three of these will crash.",
        choices: [
          { t: 'print("ready")', ok: true },
          { t: "print(ready)" },
          { t: 'print("ready)' },
          { t: "print ready" },
        ],
        explain:
          "Quotes must be complete and matched. print(ready) looks for a variable, print(\"ready) never closes its string, and print ready is missing brackets entirely.",
      },
      {
        k: "teach",
        kicker: "comments",
        title: "Notes that Python ignores.",
        prose: [
          "A <code>#</code> starts a comment. Everything after it on that line is for humans only — Python skips right over it.",
          "Future you will thank present you for these.",
        ],
        code: `# my very first program
print("idankal")  # this bit runs`,
        callout: "<b>Habit to steal:</b> comment the <i>why</i>, not the <i>what</i>.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: 'print("2 + 2")',
        choices: [
          { t: "2 + 2", ok: true },
          { t: "4" },
          { t: "22" },
          { t: "An error" },
        ],
        explain:
          "Quotes make it text, so Python repeats the characters exactly. Remove the quotes and it would do the maths: print(2 + 2) gives 4.",
      },
      {
        k: "order",
        prompt: "Build the line that prints:",
        promptSub: "Exactly this text, punctuation included — Hello, world!",
        tokens: [{ t: "print(" }, { t: '"Hello, world!"' }, { t: ")" }],
        join: "",
        explain:
          "Order matters: the opening bracket, then the string, then the closing bracket. Miss a bracket and Python stops before it runs anything.",
      },
      {
        k: "type",
        prompt: "Your turn. Print the course name.",
        promptSub: "Make the screen show: idankal",
        placeholder: 'print("...")',
        hint: 'Use print(), then the text idankal in quotes.',
        accept: [/^print\(\s*["']idankal["']\s*\)$/],
        solution: 'print("idankal")',
        explain:
          "Same shape every time: print, brackets, quotes, text. You now know the skeleton of every Python program.",
      },
    ],
  },

  /* ------------------------------------------------------------------ L2 */
  {
    id: "l2",
    n: 2,
    glyph: "x = 1",
    title: "Boxes with names",
    blurb: "Store values in variables and reuse them.",
    minutes: 4,
    finish: {
      title: "Variables, handled.",
      line: "You can now name things and keep them. That is most of programming, honestly.",
    },
    steps: [
      {
        k: "teach",
        kicker: "variables",
        title: "A name is a box for a value.",
        prose: [
          "<code>name = \"Ahas\"</code> does not mean “name equals Ahas” in the maths sense. It means: put this value in a box and write <strong>name</strong> on the side.",
          "Later, <code>print(name)</code> reaches into the box and shows what is inside.",
        ],
        code: `name = "Ahas"
print(name)`,
        callout:
          "<b>Important:</b> one <code>=</code> stores a value. Two <code>==</code> compare values. They are different tools and the wrong one is a common first bug.",
      },
      {
        k: "mcq",
        prompt: "What prints here?",
        code: `score = 10
score = 25
print(score)`,
        choices: [
          { t: "25", ok: true },
          { t: "10" },
          { t: "10 25" },
          { t: "An error" },
        ],
        explain:
          "Assignment overwrites. The box is labelled score, and the newest value gets poured in. The 10 is gone.",
      },
      {
        k: "mcq",
        prompt: "And what prints here?",
        code: `name = "Pyi"
print(name)`,
        choices: [
          { t: "Pyi", ok: true },
          { t: '"Pyi"' },
          { t: "name" },
          { t: "Nothing" },
        ],
        explain:
          "print() shows the value, not the label and not the quotes. The quotes were only there to create the string.",
      },
      {
        k: "teach",
        kicker: "types",
        title: "Values come in flavours.",
        prose: [
          "Python cares about the kind of value it is holding. The four you will meet first:",
          "<strong>int</strong> — whole numbers like <code>42</code>. <strong>float</strong> — decimals like <code>3.5</code>. <strong>str</strong> — text like <code>\"42\"</code>. <strong>bool</strong> — <code>True</code> or <code>False</code>.",
          "Ask Python what it is holding with <code>type()</code>.",
        ],
        code: `print(type(42))
print(type(3.5))
print(type("42"))`,
      },
      {
        k: "mcq",
        prompt: "Which value is a float?",
        choices: [
          { t: "7.0", ok: true },
          { t: "7" },
          { t: '"7.0"' },
          { t: "True" },
        ],
        explain:
          "A decimal point makes it a float, even when the decimals are zero. \"7.0\" is a string — the quotes change everything.",
      },
      {
        k: "teach",
        kicker: "f-strings",
        title: "Glue text and values together.",
        prose: [
          "Put an <code>f</code> before the quotes and Python will fill in anything you wrap in curly braces. This is the tidiest way to build a sentence in modern Python.",
        ],
        code: `name = "Pyi"
xp = 30
print(f"{name} has {xp} XP")`,
        callout:
          "<b>That f is the whole trick.</b> Without it, <code>{name}</code> prints literally as {name}.",
      },
      {
        k: "mcq",
        prompt: "What does that last line print?",
        choices: [
          { t: "Pyi has 30 XP", ok: true },
          { t: "{name} has {xp} XP" },
          { t: "name has xp XP" },
          { t: "Pyi has {xp} XP" },
        ],
        explain:
          "With the f present, each pair of braces is replaced by the value inside it.",
      },
      {
        k: "order",
        prompt: "Build a variable assignment.",
        promptSub: "Store the text idankal in a variable called course.",
        tokens: [{ t: "course" }, { t: "=" }, { t: '"idankal"' }],
        join: " ",
        explain:
          "name, then =, then the value. Reading left to right: put the string in a box called course.",
      },
      {
        k: "type",
        prompt: "Name a number.",
        promptSub: "Store the number 10 in a variable called score.",
        placeholder: "score = ...",
        hint: "No quotes — 10 is a number, not text.",
        accept: [/^score\s*=\s*10$/],
        solution: "score = 10",
        explain:
          "With quotes it would be the string \"10\", and maths on it would fail. Numbers stay unquoted.",
      },
    ],
  },

  /* ------------------------------------------------------------------ L3 */
  {
    id: "l3",
    n: 3,
    glyph: "%",
    title: "Number games",
    blurb: "Add, divide, and find remainders.",
    minutes: 4,
    finish: {
      title: "Numbers, tamed.",
      line: "Python is a calculator that also remembers things. You just learned both halves.",
    },
    steps: [
      {
        k: "teach",
        kicker: "arithmetic",
        title: "It is a very good calculator.",
        prose: [
          "<code>+</code> add, <code>-</code> subtract, <code>*</code> multiply, <code>/</code> divide. The two stars <code>**</code> mean “to the power of”.",
          "One quirk worth knowing early: a single <code>/</code> always hands back a float, even when the answer is whole.",
        ],
        code: `print(7 + 3)
print(10 / 4)
print(2 ** 5)`,
        callout:
          "<b>10 / 4 is 2.5</b>, and 8 / 2 is 4.0. If you need a clean whole number, use <code>//</code>.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: "print(10 / 4)",
        choices: [
          { t: "2.5", ok: true },
          { t: "2" },
          { t: "2.0" },
          { t: "2 remainder 2" },
        ],
        explain: "/ always gives a float, so 10 / 4 is 2.5. Whole-number division is a separate operator.",
      },
      {
        k: "teach",
        kicker: "the odd ones",
        title: "Two operators nobody teaches first.",
        prose: [
          "<code>//</code> divides and throws away the remainder. <code>%</code> keeps <i>only</i> the remainder.",
          "Remainders sound boring until you need “every other item”, “is it even?”, or a clock that wraps around.",
        ],
        code: `print(7 // 2)   # 3
print(7 % 2)    # 1
print(8 % 2)    # 0  → even!`,
      },
      {
        k: "mcq",
        prompt: "What is the remainder?",
        code: "print(17 % 5)",
        choices: [
          { t: "2", ok: true },
          { t: "3" },
          { t: "3.4" },
          { t: "12" },
        ],
        explain: "5 fits into 17 three times (15), and 2 is left over. Hence 17 % 5 → 2.",
      },
      {
        k: "mcq",
        prompt: "And this one?",
        code: "print(3 ** 2)",
        choices: [
          { t: "9", ok: true },
          { t: "6" },
          { t: "32" },
          { t: "1" },
        ],
        explain: "** is power, not doubling. 3 ** 2 means 3 × 3 = 9.",
      },
      {
        k: "teach",
        kicker: "order of operations",
        title: "Multiplication jumps the queue.",
        prose: [
          "Python follows school maths: <code>*</code>, <code>/</code>, <code>//</code>, <code>%</code> and <code>**</code> all happen before <code>+</code> and <code>-</code>.",
          "Parentheses win over everything. When in doubt, add them — they cost nothing and make intent obvious.",
        ],
        code: `print(2 + 3 * 4)     # 14, not 20
print((2 + 3) * 4)   # 20`,
      },
      {
        k: "mcq",
        prompt: "What prints here?",
        code: "print(2 + 3 * 4)",
        choices: [
          { t: "14", ok: true },
          { t: "20" },
          { t: "24" },
          { t: "9" },
        ],
        explain: "3 * 4 runs first (12), then 2 is added. Brackets would have forced the other order.",
      },
      {
        k: "order",
        prompt: "Build the total.",
        promptSub: "Twice the price, plus one.",
        tokens: [
          { t: "total" },
          { t: "=" },
          { t: "price" },
          { t: "*" },
          { t: "2" },
          { t: "+" },
          { t: "1" },
        ],
        join: " ",
        explain:
          "* binds tighter than +, so this already means (price * 2) + 1. No brackets needed — but adding them is never wrong.",
      },
      {
        k: "type",
        prompt: "Find the leftover.",
        promptSub: "Print the remainder when 29 is divided by 6.",
        placeholder: "print(...)",
        hint: "The remainder operator is %.",
        accept: [/^print\(\s*29\s*%\s*6\s*\)$/],
        solution: "print(29 % 6)",
        explain: "6 fits into 29 four times (24), leaving 5. print(29 % 6) shows 5.",
      },
    ],
  },

  /* ------------------------------------------------------------------ L4 */
  {
    id: "l4",
    n: 4,
    glyph: "if:",
    title: "Choose a path",
    blurb: "Make Python decide with if and else.",
    minutes: 5,
    finish: {
      title: "Decisions made.",
      line: "Your programs now have a fork in the road. This is where code starts feeling alive.",
    },
    steps: [
      {
        k: "teach",
        kicker: "booleans",
        title: "True or False. That is the whole menu.",
        prose: [
          "A comparison produces a boolean — one of exactly two values. <code>5 > 3</code> is <code>True</code>. <code>5 < 3</code> is <code>False</code>.",
          "The comparisons you get: <code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code> <code>==</code> and <code>!=</code> (not equal).",
        ],
        code: `print(5 > 3)     # True
print(5 != 3)    # True
print(5 == 5.0)  # True`,
        callout:
          "<b>== is comparison, = is assignment.</b> If a condition never seems to work, count your equals signs first.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: "print(10 == 10.0)",
        choices: [
          { t: "True", ok: true },
          { t: "False" },
          { t: "10" },
          { t: "An error" },
        ],
        explain:
          "10 and 10.0 have the same numeric value, so Python says they are equal. Comparing a number to text, like 10 == \"10\", would be False.",
      },
      {
        k: "mcq",
        prompt: "Which one is a comparison?",
        choices: [
          { t: "x == 5", ok: true },
          { t: "x = 5" },
          { t: "x += 5" },
          { t: "def x(5)" },
        ],
        explain: "Double equals asks a question. Single equals stores a value.",
      },
      {
        k: "teach",
        kicker: "if",
        title: "A colon and an indent. That is the rule.",
        prose: [
          "An <code>if</code> line ends with a colon. The lines that belong to it are indented — four spaces is the standard.",
          "The indentation is not decoration. It is how Python knows which lines are inside the branch.",
        ],
        code: `age = 20
if age >= 18:
    print("Adult")`,
        callout:
          "<b>If the condition is False</b>, the indented lines are skipped entirely. Nothing prints, and nothing breaks.",
      },
      {
        k: "order",
        prompt: "Build the if statement.",
        promptSub: "When age is 18 or more, print Adult.",
        tokens: [
          { t: "if" },
          { t: "age >= 18:" },
          { t: '    print("Adult")', label: 'print("Adult")' },
        ],
        join: "\n",
        explain:
          "Three pieces, three lines: the keyword and condition with its colon, then the indented body. Python will refuse to run it if the body is not indented.",
      },
      {
        k: "mcq",
        prompt: "And if age were 15?",
        code: `age = 15
if age >= 18:
    print("Adult")`,
        choices: [
          { t: "Nothing prints", ok: true },
          { t: "Adult" },
          { t: "False" },
          { t: "An error" },
        ],
        explain:
          "15 >= 18 is False, so the indented line is skipped. A program that prints nothing is still a program that worked.",
      },
      {
        k: "teach",
        kicker: "elif and else",
        title: "More than one road.",
        prose: [
          "<code>elif</code> means “otherwise, if this”. <code>else</code> catches everything left over. Python checks them in order and runs <strong>only the first match</strong>.",
          "That “only the first” rule is why order matters: put the strictest condition on top.",
        ],
        code: `score = 70
if score >= 90:
    print("A")
elif score >= 60:
    print("B")
else:
    print("C")`,
      },
      {
        k: "mcq",
        prompt: "What prints when score is 70?",
        choices: [
          { t: "B", ok: true },
          { t: "A" },
          { t: "A and B" },
          { t: "C" },
        ],
        explain:
          "90 is out, 60 passes, so B prints. Python stops there — the else never runs once a branch has been taken.",
      },
      {
        k: "type",
        prompt: "Ask a question, print the answer.",
        promptSub: "Assume x exists. Print whether x is greater than 5.",
        placeholder: "print(...)",
        hint: "Put the comparison straight inside print().",
        accept: [/^print\(\s*x\s*>\s*5\s*\)$/],
        solution: "print(x > 5)",
        explain:
          "Conditions are just values. print(x > 5) shows True or False — the same True or False an if statement checks.",
      },
    ],
  },

  /* ------------------------------------------------------------------ L5 */
  {
    id: "l5",
    n: 5,
    glyph: "for:",
    title: "Loop the loop",
    blurb: "Repeat work without repeating yourself.",
    minutes: 5,
    finish: {
      title: "You can loop.",
      line: "Five lessons in. You are officially writing Python, not reading about it.",
    },
    steps: [
      {
        k: "teach",
        kicker: "for",
        title: "Do it again, and again.",
        prose: [
          "A <code>for</code> loop repeats an indented block a set number of times. <code>range(3)</code> hands you three numbers: 0, 1, 2.",
          "Python starts counting at zero. That feels strange for about a day, then it feels obvious forever.",
        ],
        code: `for i in range(3):
    print(i)`,
        callout:
          "<b>range(3) is not 1, 2, 3.</b> It is three values starting at zero. This is the single most common off-by-one surprise in Python.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `for i in range(3):
    print(i)`,
        choices: [
          { t: "0, 1, 2 on separate lines", ok: true },
          { t: "1, 2, 3 on separate lines" },
          { t: "3" },
          { t: "0, 1, 2, 3 on separate lines" },
        ],
        explain: "Three values, starting from 0: 0, 1, 2. The loop runs three times, never four.",
      },
      {
        k: "mcq",
        prompt: "How many times does the body run?",
        code: `for i in range(5):
    print("again")`,
        choices: [
          { t: "5 times", ok: true },
          { t: "4 times" },
          { t: "6 times" },
          { t: "Once" },
        ],
        explain: "range(5) produces five values, so the indented line runs five times.",
      },
      {
        k: "teach",
        kicker: "indentation",
        title: "Everything indented repeats together.",
        prose: [
          "Two indented lines inside the loop means both run on every pass. A line back at the left edge runs once, after the loop finishes.",
        ],
        code: `for i in range(2):
    print("tick")
    print(i)

print("done")`,
        callout: "<b>That last line</b> is outside the loop. Its indentation is what tells Python so.",
      },
      {
        k: "order",
        prompt: "Build the loop.",
        promptSub: "Print each number from range(3).",
        tokens: [
          { t: "for" },
          { t: "i in range(3):" },
          { t: "    print(i)", label: "print(i)" },
        ],
        join: "\n",
        explain:
          "Loop header, colon, indented body. The variable i is created by the loop itself — you never declare it first.",
      },
      {
        k: "mcq",
        prompt: "What numbers does range(2, 5) give you?",
        choices: [
          { t: "2, 3, 4", ok: true },
          { t: "2, 3, 4, 5" },
          { t: "3, 4, 5" },
          { t: "2, 5" },
        ],
        explain:
          "Two arguments mean start and stop. The start is included, the stop is not — a rule worth memorising.",
      },
      {
        k: "teach",
        kicker: "while",
        title: "Repeat until something changes.",
        prose: [
          "A <code>while</code> loop keeps going as long as its condition stays True. You have to change something inside the loop, or it never ends.",
        ],
        code: `count = 3
while count > 0:
    print(count)
    count = count - 1
print("liftoff")`,
        callout:
          "<b>Forgetting to update the variable</b> is how you write an infinite loop. If a program hangs, check the while condition first.",
      },
      {
        k: "mcq",
        prompt: "What does that loop print, in order?",
        choices: [
          { t: "3, 2, 1 then liftoff", ok: true },
          { t: "3, 2, 1, 0 then liftoff" },
          { t: "1, 2, 3 then liftoff" },
          { t: "liftoff forever" },
        ],
        explain:
          "count counts down 3, 2, 1. When it reaches 0 the condition fails, the loop stops, and the unindented line runs once.",
      },
      {
        k: "type",
        prompt: "Last one. Write a whole loop.",
        promptSub: "Print the numbers 0, 1 and 2 — each on its own line — using a for loop.",
        placeholder: "for ...\n    print(...)",
        hint: "Two lines. The second one is indented.",
        multiline: true,
        accept: [/^for\s+\w+\s+in\s+range\(\s*3\s*\)\s*:\s*print\(\s*\w+\s*\)$/],
        solution: "for i in range(3):\n    print(i)",
        explain:
          "That is a real loop: header with a colon, indented body, and range(3) for three passes. Everything after this is just more vocabulary.",
      },
    ],
  },

  /* ------------------------------------------------------------------ L6 */
  {
    id: "l6",
    n: 6,
    glyph: "[ ]",
    title: "Lists, the good stuff",
    blurb: "Hold many values in one place — and reach inside.",
    minutes: 6,
    finish: {
      title: "Lists are yours.",
      line: "Index, slice, append, loop. That is most of what real Python does all day.",
    },
    steps: [
      {
        k: "teach",
        kicker: "one name, many values",
        title: "A list is a row of boxes.",
        prose: [
          "So far every variable held one thing. A <strong>list</strong> holds a whole row of things, in order, under a single name.",
          "Square brackets make a list, commas separate the items. <code>len()</code> tells you how many there are.",
        ],
        code: `snakes = ["pyi", "momo", "bo"]
print(snakes)
print(len(snakes))`,
        callout:
          "<b>Lists keep order.</b> The first item stays first. That is the whole reason we can talk about “item 0”.",
      },
      {
        k: "mcq",
        prompt: "How many items are in this list?",
        code: "print(len([10, 20, 30, 40]))",
        choices: [{ t: "4", ok: true }, { t: "3" }, { t: "40" }, { t: "An error" }],
        explain: "len() counts the items. Four numbers in, 4 out — it does not care what the numbers are.",
      },
      {
        k: "teach",
        kicker: "indexing",
        title: "Counting starts at zero.",
        prose: [
          "Ask for one item with square brackets and a number. <code>[0]</code> is the first item, <code>[1]</code> the second.",
          "Negative numbers count from the end: <code>[-1]</code> is the last item, <code>[-2]</code> the one before it.",
        ],
        code: `names = ["pyi", "ahas", "idankal"]
print(names[0])
print(names[-1])`,
        callout:
          "<b>names[3] would crash</b> with IndexError — there is no fourth item. Python tells you exactly that.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `names = ["pyi", "ahas", "idankal"]
print(names[-1])`,
        choices: [{ t: "idankal", ok: true }, { t: "pyi" }, { t: "ahas" }, { t: "IndexError" }],
        explain: "-1 always means the last item, however long the list is.",
      },
      {
        k: "teach",
        kicker: "slicing",
        title: "A piece of the list.",
        prose: [
          "Two numbers inside the brackets gives you a <strong>slice</strong>: <code>[start:stop]</code>. The start is included, the stop is not — the same rule as <code>range()</code>.",
          "Leave a side empty to mean “from the beginning” or “to the end”.",
        ],
        code: `nums = [0, 1, 2, 3, 4]
print(nums[0:2])   # [0, 1]
print(nums[2:])    # [2, 3, 4]
print(nums[:2])    # [0, 1]`,
        callout: "<b>Slices copy.</b> Changing the slice does not change the original list.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `names = ["pyi", "ahas", "idankal"]
print(names[1:])`,
        choices: [
          { t: "['ahas', 'idankal']", ok: true },
          { t: "['pyi', 'ahas']" },
          { t: "['ahas']" },
          { t: "['pyi', 'ahas', 'idankal']" },
        ],
        explain: "Start at index 1 and go to the end — so everything except the first item.",
      },
      {
        k: "teach",
        kicker: "changing a list",
        title: "Lists grow. That is the point.",
        prose: [
          "<code>append()</code> sticks a new item on the end. The list itself changes — you do not need to reassign it.",
          "A list is <strong>mutable</strong>: you can add, remove and replace items after it is created. Strings are not.",
        ],
        code: `scores = [7, 9]
scores.append(10)
print(scores)      # [7, 9, 10]
print(len(scores)) # 3`,
      },
      {
        k: "mcq",
        prompt: "What is the length now?",
        code: `scores = [7, 9]
scores.append(10)
scores.append(12)
print(len(scores))`,
        choices: [{ t: "4", ok: true }, { t: "2" }, { t: "3" }, { t: "[7, 9, 10, 12]" }],
        explain: "Each append adds exactly one item, so two appends take it from 2 to 4.",
      },
      {
        k: "teach",
        kicker: "looping a list",
        title: "One line, every item.",
        prose: [
          "The for loop you already know works perfectly on a list. Each pass puts the next item into the loop variable.",
          "You rarely need the index at all — which is why Python people say “loop over the things, not the numbers”.",
        ],
        code: `names = ["pyi", "ahas", "idankal"]

for name in names:
    print(f"hello, {name}")`,
      },
      {
        k: "order",
        prompt: "Build the loop.",
        promptSub: "Print each name in the list names.",
        tokens: [
          { t: "for" },
          { t: "name in names:" },
          { t: "    print(name)", label: "print(name)" },
        ],
        join: "\n",
        explain:
          "The loop variable is created by the loop. On the first pass name is the first item, then the second, and so on until the list runs out.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `for n in [3, 1, 2]:
    print(n * 2)`,
        choices: [
          { t: "6, then 2, then 4", ok: true },
          { t: "2, then 6, then 4" },
          { t: "6" },
          { t: "[6, 2, 4]" },
        ],
        explain:
          "The list order is kept exactly: 3 → 6, then 1 → 2, then 2 → 4. Python does not sort anything unless you ask.",
      },
      {
        k: "teach",
        kicker: "small toolkit",
        title: "Four functions worth knowing.",
        prose: [
          "<code>sum()</code> adds everything up, <code>min()</code> and <code>max()</code> find the extremes, and <code>sorted()</code> returns a new list in order.",
        ],
        code: `nums = [3, 1, 2]
print(sum(nums))     # 6
print(min(nums))     # 1
print(max(nums))     # 3
print(sorted(nums))  # [1, 2, 3]`,
        callout:
          "<b>sorted() does not change the original.</b> It hands you a new list. The old one is still 3, 1, 2.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: "print(sorted([3, 1, 2]))",
        choices: [
          { t: "[1, 2, 3]", ok: true },
          { t: "[3, 1, 2]" },
          { t: "6" },
          { t: "1, 2, 3" },
        ],
        explain: "sorted() gives back a list, printed with its square brackets.",
      },
      {
        k: "type",
        prompt: "Make a list.",
        promptSub: "Create a list called pets holding three strings — any three animals.",
        placeholder: 'pets = ["..."]',
        hint: "Square brackets, three quoted strings, commas between them.",
        accept: [/^pets\s*=\s*\[\s*["'][^"']+["']\s*,\s*["'][^"']+["']\s*,\s*["'][^"']+["']\s*\]$/],
        solution: 'pets = ["cat", "dog", "snake"]',
        explain: "That is a real list. Quotes around each string, commas between, square brackets around the whole thing.",
      },
      {
        k: "type",
        prompt: "Count them.",
        promptSub: "Print how many items are in pets.",
        placeholder: "print(...)",
        hint: "Wrap len(pets) inside print().",
        accept: [/^print\(\s*len\(\s*pets\s*\)\s*\)$/],
        solution: "print(len(pets))",
        explain: "len() takes the list, returns a number. print() shows it.",
      },
    ],
  },

  /* ------------------------------------------------------------------ L7 */
  {
    id: "l7",
    n: 7,
    glyph: "def",
    title: "Functions you can reuse",
    blurb: "Name a chunk of work, then call it whenever you like.",
    minutes: 6,
    finish: {
      title: "You can build your own tools.",
      line: "Functions are how a hundred lines become five. This is the leap from scripts to software.",
    },
    steps: [
      {
        k: "teach",
        kicker: "def",
        title: "Give a block of code a name.",
        prose: [
          "<code>def</code> defines a function: a named block you can run as often as you like, from anywhere.",
          "The definition itself runs nothing. The work happens when you <strong>call</strong> it with brackets.",
        ],
        code: `def greet():
    print("hello from a function")

greet()
greet()`,
        callout:
          "<b>Note the gap</b> after the function. The empty line is just for humans; the indentation is what Python obeys.",
      },
      {
        k: "mcq",
        prompt: "What appears on screen?",
        code: `def greet():
    print("hello")

greet()`,
        choices: [{ t: "hello", ok: true }, { t: "Nothing" }, { t: "def greet()" }, { t: "An error" }],
        explain: "Defining is silent. Calling runs the indented body once.",
      },
      {
        k: "teach",
        kicker: "parameters",
        title: "Hand it something to work with.",
        prose: [
          "Put names inside the brackets when defining, and Python will hand your values into those names when you call it.",
          "The names in the definition are <strong>parameters</strong>. The values you pass in are <strong>arguments</strong>. People mix those two words up constantly — nobody minds.",
        ],
        code: `def greet(name):
    print(f"hi {name}")

greet("Ahas")
greet("Pyi")`,
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `def square(n):
    return n * n

print(square(5))`,
        choices: [{ t: "25", ok: true }, { t: "10" }, { t: "5" }, { t: "None" }],
        explain: "5 goes in as n, n * n is 25, and return hands 25 back to the print() call.",
      },
      {
        k: "teach",
        kicker: "return",
        title: "return hands a value back.",
        prose: [
          "<code>print()</code> shows something to a human. <code>return</code> gives a value back to the code that called the function, so it can be stored or reused.",
          "A function without a return gives you <code>None</code> — Python's way of saying “nothing came back”.",
        ],
        code: `def add(a, b):
    return a + b

total = add(2, 3)
print(total)      # 5
print(total * 2)  # 10 — the value is real`,
        callout:
          "<b>If you only print inside a function</b>, the result is gone the moment it is printed. You cannot do maths with it afterwards.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `def show(n):
    print(n * 2)

result = show(3)
print(result)`,
        choices: [
          { t: "6, then None", ok: true },
          { t: "6, then 6" },
          { t: "None, then 6" },
          { t: "6" },
        ],
        explain:
          "show() prints 6 but returns nothing, so result is None. This is the single most common beginner puzzle — now you know it.",
      },
      {
        k: "teach",
        kicker: "defaults",
        title: "Parameters with a fallback.",
        prose: [
          "Give a parameter a default with <code>=</code> and it becomes optional. Callers can skip it, or override it.",
        ],
        code: `def greet(name="friend"):
    print(f"hi {name}")

greet()          # hi friend
greet("Pyi")     # hi Pyi`,
        callout:
          "<b>Defaults must come last.</b> <code>def greet(name=\"friend\", x)</code> is an error — Python cannot tell what you skipped.",
      },
      {
        k: "mcq",
        prompt: "What does greet() print?",
        code: `def greet(name="friend"):
    print(f"hi {name}")

greet()`,
        choices: [{ t: "hi friend", ok: true }, { t: "hi name" }, { t: "hi" }, { t: "An error" }],
        explain: "With no argument, the default is used. That is the whole point of writing one.",
      },
      {
        k: "order",
        prompt: "Build a function.",
        promptSub: "Define double(n) and return twice n.",
        tokens: [
          { t: "def" },
          { t: "double(n):" },
          { t: "    return n * 2", label: "return n * 2" },
        ],
        join: "\n",
        explain:
          "def, name with brackets, colon, then the indented body. This function does nothing until something calls double(...).",
      },
      {
        k: "type",
        prompt: "Write it yourself.",
        promptSub: "Define a function double(n) that returns n multiplied by 2.",
        placeholder: "def double(n):\n    return ...",
        hint: "Two lines. The second one is indented with four spaces.",
        multiline: true,
        accept: [/^def\s+double\s*\(\s*\w+\s*\)\s*:\s*return\s+\w+\s*\*\s*2$/],
        solution: "def double(n):\n    return n * 2",
        explain: "Exactly right. The parameter name is yours to choose; the shape is what matters.",
      },
      {
        k: "teach",
        kicker: "good habits",
        title: "One job, one name.",
        prose: [
          "A good function does one thing and has a name that says what it does. <code>area(width, height)</code> is clear; <code>do_stuff(x)</code> is not.",
          "The first line of the body can be a <strong>docstring</strong> — a quoted description that tools and humans can read.",
        ],
        code: `def area(width, height):
    """Return the area of a rectangle."""
    return width * height

print(area(3, 4))`,
        callout:
          "<b>Scope:</b> a variable created inside a function exists only inside it. That is a feature — it keeps names from colliding.",
      },
      {
        k: "mcq",
        prompt: "Which definition is valid?",
        choices: [
          { t: "def area(w, h):", ok: true },
          { t: "def area(w, h)" },
          { t: "function area(w, h):" },
          { t: "def area w, h:" },
        ],
        explain: "Keyword def, name, brackets, colon. The colon is not optional — it is what starts the block.",
      },
      {
        k: "type",
        prompt: "Your turn, one more.",
        promptSub: "Define add_one(n) that returns n plus one.",
        placeholder: "def add_one(n):\n    return ...",
        hint: "Same shape as double, different maths.",
        multiline: true,
        accept: [/^def\s+add_one\s*\(\s*\w+\s*\)\s*:\s*return\s+\w+\s*\+\s*1$/],
        solution: "def add_one(n):\n    return n + 1",
        explain: "You have now written two functions. That is genuinely the core skill of Python programming.",
      },
    ],
  },

  /* ------------------------------------------------------------------ L8 */
  {
    id: "l8",
    n: 8,
    glyph: "{ }",
    title: "Dictionaries & a tiny project",
    blurb: "Label your data, then count words like a real program.",
    minutes: 7,
    finish: {
      title: "Eight lessons. You finished the course.",
      line: "Lists, loops, decisions, functions, dictionaries — that is the actual working vocabulary of Python.",
    },
    steps: [
      {
        k: "teach",
        kicker: "key → value",
        title: "A list with labels.",
        prose: [
          "A <strong>dictionary</strong> stores values under names instead of positions. Curly braces, <code>key: value</code> pairs, commas between.",
          "Look things up by key with square brackets, exactly like a list index — but with a word instead of a number.",
        ],
        code: `person = {"name": "Ahas", "xp": 40}
print(person["name"])
print(person["xp"])`,
        callout:
          "<b>Lists use numbers, dictionaries use names.</b> If you know what the thing is called, a dict is the right box.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `person = {"name": "Ahas", "xp": 40}
print(person["name"])`,
        choices: [{ t: "Ahas", ok: true }, { t: "name" }, { t: "40" }, { t: '{"name": "Ahas"}' }],
        explain: "You asked for the value stored under the key name.",
      },
      {
        k: "teach",
        kicker: "get",
        title: "Adding keys, and asking safely.",
        prose: [
          "Assigning to a new key creates it. Assigning to an existing key overwrites it — same as variables.",
          "But asking for a key that does not exist raises <code>KeyError</code>. <code>get()</code> lets you supply a fallback instead.",
        ],
        code: `person = {"name": "Ahas"}
person["streak"] = 3
print(person)

print(person.get("rank", "none yet"))
print(person.get("name"))`,
        callout:
          "<b>get(key, fallback)</b> returns the fallback when the key is missing. Almost every counter you will ever write uses it.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `d = {"a": 1}
print(d.get("b", 0))`,
        choices: [{ t: "0", ok: true }, { t: "1" }, { t: "None" }, { t: "KeyError" }],
        explain: "The key b is missing, so get() returns the fallback you gave it: 0. No crash.",
      },
      {
        k: "teach",
        kicker: "looping a dict",
        title: "Walk through the pairs.",
        prose: [
          "<code>.items()</code> gives you two loop variables at once: the key and its value.",
        ],
        code: `person = {"name": "Ahas", "xp": 40}

for key, value in person.items():
    print(key, "→", value)`,
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: `d = {"a": 1, "b": 2}

for k, v in d.items():
    print(k, v)`,
        choices: [
          { t: "a 1, then b 2", ok: true },
          { t: "1 a, then 2 b" },
          { t: "a, then b" },
          { t: "a 1 b 2" },
        ],
        explain: "keys and values alternate. print with two arguments puts a space between them.",
      },
      {
        k: "teach",
        kicker: "the counting pattern",
        title: "The trick behind every word count.",
        prose: [
          "Start with an empty dict. For each item, read its current count (0 if unseen), add one, and store it back.",
          "That is the whole algorithm. It powers word counts, vote tallies, inventory, and half of data science.",
        ],
        code: `counts = {}

for letter in "banana":
    counts[letter] = counts.get(letter, 0) + 1

print(counts)   # {'b': 1, 'a': 3, 'n': 2}`,
        callout:
          "<b>Read the right side first:</b> get the old number (or 0), add 1, then store it under the same key.",
      },
      {
        k: "order",
        prompt: "Build the dictionary.",
        promptSub: "Create word_count with one pair: a → 1.",
        tokens: [
          { t: "word_count" },
          { t: "=" },
          { t: '{"a": 1}' },
        ],
        join: " ",
        explain:
          "Name, equals, curly braces with a key, a colon, a value. Strings for keys need quotes; numbers for values do not.",
      },
      {
        k: "mcq",
        prompt: "How many pairs are in this dictionary?",
        code: `d = {"name": "Ahas", "xp": 40, "streak": 3}
print(len(d))`,
        choices: [{ t: "3", ok: true }, { t: "2" }, { t: "6" }, { t: "An error" }],
        explain: "len() counts pairs, not characters and not keys plus values.",
      },
      {
        k: "teach",
        kicker: "a tiny project",
        title: "A word counter. Real code.",
        prose: [
          "Everything you have learned is in these eleven lines: a string, a dict, a loop, <code>split()</code>, <code>get()</code> and two prints.",
          "<code>.split()</code> chops a string into a list of words at the spaces.",
        ],
        code: `text = "the cat and the hat"
counts = {}

for word in text.split():
    counts[word] = counts.get(word, 0) + 1

print(counts)
print(counts["the"])`,
        callout: "<b>Try changing the text</b> in the playground and watch the counts change. That is programming.",
      },
      {
        k: "mcq",
        prompt: "What does the last line print?",
        code: `text = "the cat and the hat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts["the"])`,
        choices: [{ t: "2", ok: true }, { t: "1" }, { t: "3" }, { t: "KeyError" }],
        explain: "“the” appears twice in that sentence, so its count is 2.",
      },
      {
        k: "type",
        prompt: "Count without a loop.",
        promptSub: "Assume text is a string. Print how many times the letter a appears in it.",
        placeholder: "print(text...)",
        hint: "Strings have a .count() method too.",
        accept: [/^print\(\s*text\.count\(\s*["']a["']\s*\)\s*\)$/],
        solution: 'print(text.count("a"))',
        explain: "count() is the string-sized version of the same idea. Python usually has a shorter path than the one you first think of.",
      },
      {
        k: "teach",
        kicker: "you made it",
        title: "That is the whole foundation.",
        prose: [
          "You can print, store, decide, repeat, collect and label data. In real Python you will now spend your time combining these six moves.",
          "Next up, whenever you want it: classes, files, and error handling — plus a full project that uses everything above.",
        ],
        code: `skills = ["print", "variables", "if", "loops", "functions", "dicts"]
print(len(skills), "tools learned")`,
      },
      {
        k: "type",
        prompt: "One last line.",
        promptSub: "Print the total of the numbers 4, 8 and 15.",
        placeholder: "print(...)",
        hint: "sum() takes a list.",
        accept: [/^print\(\s*sum\(\s*\[\s*4\s*,\s*8\s*,\s*15\s*\]\s*\)\s*\)$/],
        solution: "print(sum([4, 8, 15]))",
        explain: "27. And with that, you have finished the foundation course. Go and break something.",
      },
    ],
  },
  /* ------------------------------------------------------------------ L9 */
  {
    id: "l9",
    n: 9,
    glyph: "!?",
    title: "Errors that don't kill you",
    blurb: "Read a traceback, catch what you expect, let the rest crash.",
    minutes: 9,
    finish: {
      title: "You can read the red text now.",
      line: "Errors stopped being scary and became a message from your own code.",
    },
    steps: [
      {
        k: "teach",
        kicker: "the traceback",
        title: "Python tells you exactly where it broke.",
        prose: [
          "A crash prints a <strong>traceback</strong>: the path your code took, ending with the line that failed.",
          "Read it bottom up. The last line names the error and says why. The line above shows the file, line number and code.",
        ],
        code: 'age = "twelve"\nprint(age + 1)',
        callout:
          "<b>TypeError: can only concatenate str (not \"int\") to str</b> — the name of the error, then a plain-English reason.",
      },
      {
        k: "mcq",
        prompt: "Where do you look first in a traceback?",
        choices: [
          { t: "The last line — it names the error", ok: true },
          { t: "The first line — it has the file name" },
          { t: "The middle, where the arrows are" },
          { t: "Anywhere, they all say the same thing" },
        ],
        explain:
          "The final line is the error type and message. It tells you what went wrong; the lines above tell you where.",
      },
      {
        k: "teach",
        kicker: "try / except",
        title: "Catch the failure you expect.",
        prose: [
          "<code>try</code> wraps code that might fail. <code>except</code> runs only when it does.",
          "The program keeps going instead of dying. That is the whole point.",
        ],
        code: 'raw = "abc"\ntry:\n    n = int(raw)\nexcept ValueError:\n    print("not a number, using 0")\n    n = 0\nprint(n)',
        callout:
          "<b>Always name the error.</b> <code>except ValueError</code> catches that one thing and lets real bugs surface.",
      },
      {
        k: "mcq",
        prompt: "What prints?",
        code: 'try:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print("no")\nprint("still here")',
        choices: [
          { t: "no\nstill here", ok: true },
          { t: "still here" },
          { t: "ZeroDivisionError" },
          { t: "Nothing — it crashes" },
        ],
        explain:
          "The division raises, except catches it, and execution continues after the block. The last print always runs.",
      },
      {
        k: "teach",
        kicker: "the quiet bug",
        title: "Bare except hides your own typos.",
        prose: [
          "<code>except:</code> with nothing after it catches <em>everything</em> — including the NameError from a typo two lines down.",
          "You then spend an hour hunting a bug your own error handler swallowed.",
        ],
        code: 'try:\n    print(totl)\nexcept:\n    print("something broke")',
        callout:
          "<b>Catch the narrowest error you can.</b> If you cannot name it, you probably should not catch it.",
      },
      {
        k: "order",
        prompt: "Build the safety net.",
        promptSub: "Catch a bad int() conversion.",
        tokens: [
          { t: "try:" },
          { t: "n = int(raw)" },
          { t: "except ValueError:" },
          { t: "n = 0" },
        ],
        join: "\n",
        explain:
          "try and its body first, then except and the fallback. Both blocks are indented under their keyword.",
      },
      {
        k: "mcq",
        prompt: "What is printed?",
        code: 'try:\n    n = int("7")\nexcept ValueError:\n    n = 0\nprint(n + 1)',
        choices: [{ t: "8", ok: true }, { t: "1" }, { t: "7" }, { t: "ValueError" }],
        explain: 'int("7") succeeds, so except is skipped entirely. n is 7, and 8 is printed.',
      },
      {
        k: "type",
        prompt: "Fail loudly, on purpose.",
        promptSub: "If x is negative, raise ValueError. Write just the two lines that do the check.",
        placeholder: "if x < 0:\n    raise ...",
        hint: "raise takes an exception class.",
        accept: [/^if\s+x\s*<\s*0\s*:\s*\n\s*raise\s+ValueError\s*\(?\s*[\"']?[^\"']*[\"']?\s*\)?\s*$/],
        solution: 'if x < 0:\n    raise ValueError("x must be positive")',
        explain:
          "Raising beats returning None or a magic -1. The caller cannot accidentally ignore it.",
      },
      {
        k: "teach",
        kicker: "finally",
        title: "finally runs either way.",
        prose: [
          "<code>finally</code> runs whether the try succeeded, failed or raised something you did not catch.",
          "It is for clean-up: closing a file, releasing a lock, stopping a spinner.",
        ],
        code: 'try:\n    print("working")\nfinally:\n    print("cleanup")',
        callout: "<b>with open(...) already does this for files.</b> You rarely need finally there.",
      },
      {
        k: "mcq",
        prompt: "What prints?",
        code: 'try:\n    raise ValueError("boom")\nexcept KeyError:\n    print("caught")\nfinally:\n    print("done")',
        choices: [
          { t: "done, then the program crashes", ok: true },
          { t: "caught\ndone" },
          { t: "done" },
          { t: "Nothing" },
        ],
        explain:
          "The except does not match ValueError, so it propagates — but finally still runs first, then the crash happens.",
      },
      {
        k: "teach",
        kicker: "real input",
        title: "The input that ends every first program.",
        prose: [
          "<code>int(input())</code> crashes the moment someone types <em>ten</em> or presses enter.",
          "Looping until the conversion succeeds is the friendliest fix: ask again instead of dying.",
        ],
        code: 'while True:\n    raw = input("Number: ")\n    try:\n        n = int(raw)\n        break\n    except ValueError:\n        print("digits only, try again")\nprint(n * 2)',
        callout: "<b>break leaves the loop</b> only after a successful conversion, so n is always a real int below.",
      },
      {
        k: "mcq",
        prompt: "Why is while True safe here?",
        code: 'while True:\n    try:\n        n = int(input("n: "))\n        break\n    except ValueError:\n        print("try again")',
        choices: [
          { t: "The break runs as soon as int() succeeds", ok: true },
          { t: "input() throws after three tries" },
          { t: "It is not safe — it loops forever" },
          { t: "Python adds a timeout" },
        ],
        explain: "Every failure retries; the first success exits through break.",
      },
      {
        k: "teach",
        kicker: "vocabulary",
        title: "Two attitudes: LBYL and EAFP.",
        prose: [
          "<strong>LBYL</strong> — look before you leap: check with <code>if</code> first. <strong>EAFP</strong> — easier to ask forgiveness: just try it and catch.",
          "Python prefers EAFP for conversions and lookups, because the check and the action can disagree between two separate lines.",
        ],
        code: 'd = {"a": 1}\n\n# LBYL\nif "b" in d:\n    print(d["b"])\n\n# EAFP\ntry:\n    print(d["b"])\nexcept KeyError:\n    print("missing")',
        callout: "<b>For a simple dict lookup, `.get()` beats both.</b> EAFP shines with files, network calls and conversions.",
      },
      {
        k: "mcq",
        prompt: "Which line would raise a KeyError?",
        code: 'd = {"a": 1}\nprint(d.get("b"))\nprint(d["b"])',
        choices: [
          { t: "The last one", ok: true },
          { t: "The first one" },
          { t: "Both" },
          { t: "Neither — dicts never raise" },
        ],
        explain: "get() returns None for a missing key; square brackets demand the key exists.",
      },
      {
        k: "teach",
        kicker: "you can read errors",
        title: "Every error is a sentence about your code.",
        prose: [
          "NameError means a name does not exist. TypeError means a value is the wrong type. ValueError means right type, impossible value. IndexError and KeyError mean you asked for something not there.",
          "Read the message, find the line, print the values just before it. That is debugging.",
        ],
        code: 'values = [3, 1, 2]\nprint(values[3])',
        callout: "<b>IndexError: list index out of range</b> — a list of three items has indexes 0, 1 and 2. Nothing else.",
      },
      {
        k: "type",
        prompt: "Return a safe default.",
        promptSub: "Given a dictionary d and a key k, print the value or the text missing.",
        placeholder: "print(d...)",
        hint: "get() takes a second argument.",
        accept: [/^print\(\s*d\.get\(\s*k\s*,\s*["']missing["']\s*\)\s*\)$/],
        solution: 'print(d.get(k, "missing"))',
        explain: "One line, no exception, no if. Defaults are how dictionaries stop being dangerous.",
      },
    ],
  },

  /* ----------------------------------------------------------------- L10 */
  {
    id: "l10",
    n: 10,
    glyph: "[]",
    title: "Files that remember",
    blurb: "Save data, read it back, and keep it as JSON.",
    minutes: 9,
    finish: {
      title: "Your program has a memory now.",
      line: "Data outlives the process. That is the difference between a demo and a tool.",
    },
    steps: [
      {
        k: "teach",
        kicker: "open",
        title: "A file is just a path and a mode.",
        prose: [
          "<code>open(path, mode)</code> gives you a file object. The mode decides what you may do with it.",
          "<code>\"r\"</code> reads, <code>\"w\"</code> writes (and erases), <code>\"a\"</code> appends. Read is the default.",
        ],
        code: 'f = open("notes.txt")      # read\ntext = f.read()\nf.close()',
        callout: "<b>close() matters.</b> An open file holds a handle; forget to close and the write may never reach disk.",
      },
      {
        k: "mcq",
        prompt: "What does mode \"w\" do to an existing file?",
        choices: [
          { t: "Erases it before writing", ok: true },
          { t: "Adds to the end" },
          { t: "Refuses to open it" },
          { t: "Reads it first, then writes" },
        ],
        explain: 'w truncates. Use "a" to add without destroying what is already there.',
      },
      {
        k: "teach",
        kicker: "with",
        title: "Use with. Always.",
        prose: [
          "<code>with open(...) as f:</code> closes the file for you, even if the body raises halfway through.",
          "It is shorter and safer than try/finally, which is exactly what it replaces.",
        ],
        code: 'with open("notes.txt", "w") as f:\n    f.write("hello\\n")\n\nwith open("notes.txt") as f:\n    print(f.read())',
        callout: "<b>The body is indented.</b> Step outside the with and the file is already closed.",
      },
      {
        k: "mcq",
        prompt: "Why prefer with over open + close?",
        choices: [
          { t: "It closes the file even if an error occurs", ok: true },
          { t: "It is faster" },
          { t: "It compresses the file" },
          { t: "It works without a path" },
        ],
        explain: "with is a context manager: guaranteed clean-up, no matter how the block exits.",
      },
      {
        k: "teach",
        kicker: "writing",
        title: "write() does not add newlines.",
        prose: [
          "Unlike print(), <code>f.write()</code> writes exactly the characters you give it — no line break, no space.",
          "Add <code>\\n</code> yourself when you want separate lines.",
        ],
        code: 'with open("log.txt", "w") as f:\n    f.write("one\\n")\n    f.write("two\\n")',
        callout: "<b>print to a file instead:</b> <code>print(\"one\", file=f)</code> adds the newline for you.",
      },
      {
        k: "order",
        prompt: "Write one line to a file.",
        promptSub: "Open notes.txt for writing, then write hello.",
        tokens: [
          { t: "with" },
          { t: 'open("notes.txt", "w")' },
          { t: "as f:" },
          { t: 'f.write("hello")' },
        ],
        join: " ",
        explain: "with, then the open call with its mode, then as name, then the indented body.",
      },
      {
        k: "mcq",
        prompt: "What is in the file afterwards?",
        code: 'with open("a.txt", "a") as f:\n    f.write("x")',
        choices: [
          { t: "The old contents plus x", ok: true },
          { t: "Only x" },
          { t: "Nothing, a means read" },
          { t: "An error" },
        ],
        explain: '"a" appends to the end. "w" would have erased the old contents first.',
      },
      {
        k: "teach",
        kicker: "reading lines",
        title: "Loop over a file, one line at a time.",
        prose: [
          "A file object is iterable. Looping gives you each line, newline included.",
          "<code>.strip()</code> removes that trailing newline, which is almost always what you want.",
        ],
        code: 'with open("names.txt") as f:\n    for line in f:\n        print(line.strip().title())',
        callout: "<b>readlines()</b> gives the same thing as a list if you need it twice.",
      },
      {
        k: "mcq",
        prompt: "Why strip() each line?",
        choices: [
          { t: "Each line ends with a newline character", ok: true },
          { t: "Python pads lines with spaces" },
          { t: "To make them uppercase" },
          { t: "It is required by open()" },
        ],
        explain: "Without strip, comparing or printing lines shows an extra blank line from the \\n.",
      },
      {
        k: "teach",
        kicker: "json",
        title: "Save structures, not strings.",
        prose: [
          "<code>json.dumps</code> turns a dict or list into text. <code>json.loads</code> turns it back.",
          "<code>json.dump</code> and <code>json.load</code> do the same straight to a file object — no manual read or write.",
        ],
        code: 'import json\n\nuser = {"name": "Ahas", "xp": 430}\ntext = json.dumps(user)\nprint(text)\nprint(json.loads(text)["xp"])',
        callout: "<b>dumps → string, dump → file.</b> The s stands for string. That is the only trick to remembering.",
      },
      {
        k: "mcq",
        prompt: "What does json.load(f) return?",
        choices: [
          { t: "The Python object the JSON describes", ok: true },
          { t: "A string" },
          { t: "A file object" },
          { t: "Always a dictionary" },
        ],
        explain: "It parses the JSON back into dicts, lists, strings and numbers — whatever was written.",
      },
      {
        k: "order",
        prompt: "Save a dict as JSON.",
        promptSub: "Open data.json for writing and dump the dict data into it.",
        tokens: [
          { t: "with" },
          { t: 'open("data.json", "w")' },
          { t: "as f:" },
          { t: "json.dump(data, f)" },
        ],
        join: " ",
        explain: "dump takes the object first and the open file second. Getting that order backwards is the classic mistake.",
      },
      {
        k: "teach",
        kicker: "the missing file",
        title: "Opening a file that is not there crashes.",
        prose: [
          "<code>open(\"data.json\")</code> raises FileNotFoundError the first time a program runs on a new machine.",
          "Catch it once and start from a sensible default instead of crashing on line one.",
        ],
        code: 'import json\n\ntry:\n    with open("data.json") as f:\n        data = json.load(f)\nexcept FileNotFoundError:\n    data = {}\n\nprint(data)',
        callout: "<b>This is the standard shape</b> of a load function in real tools. Copy it.",
      },
      {
        k: "mcq",
        prompt: "Which error does a missing file raise?",
        choices: [
          { t: "FileNotFoundError", ok: true },
          { t: "KeyError" },
          { t: "ValueError" },
          { t: "IsADirectoryError" },
        ],
        explain: "FileNotFoundError is a subclass of OSError, so catching OSError also works.",
      },
      {
        k: "type",
        prompt: "Read a whole file.",
        promptSub: "Print everything in notes.txt, with no manual close.",
        placeholder: "with open(...) as f:\n    print(...)",
        hint: "Two lines: the with, then an indented print.",
        accept: [/^with\s+open\(\s*["']notes\.txt["']\s*\)\s+as\s+f\s*:\s*\n\s*print\(\s*f\.read\(\s*\)\s*\)\s*$/],
        solution: 'with open("notes.txt") as f:\n    print(f.read())',
        explain: "Default mode is read, so you can leave it out. f.read() returns the entire file as one string.",
      },
      {
        k: "teach",
        kicker: "paths",
        title: "Relative paths are relative to where you ran it.",
        prose: [
          "<code>\"notes.txt\"</code> means “in the current working directory”, not “next to this script”. Those differ when you run Python from another folder.",
          "When in doubt, print <code>os.getcwd()</code> and look.",
        ],
        code: 'import os\nprint(os.getcwd())',
        callout: "<b>Never hard-code</b> <code>C:\\Users\\you\\...</code> — use paths relative to the script or a config value.",
      },
    ],
  },

  /* ----------------------------------------------------------------- L11 */
  {
    id: "l11",
    n: 11,
    glyph: "{}",
    title: "Classes, your own types",
    blurb: "Bundle data and the functions that work on it.",
    minutes: 10,
    finish: {
      title: "You invented a type.",
      line: "Snake is not something Python shipped with — you built it, and it behaves.",
    },
    steps: [
      {
        k: "teach",
        kicker: "the idea",
        title: "A class is a blueprint. An object is a thing.",
        prose: [
          "You have used objects since lesson one: strings, lists and dicts are all objects, each with its own methods.",
          "A <strong>class</strong> lets you describe your own: what it stores, and what it can do.",
        ],
        code: 'class Snake:\n    pass\n\npyi = Snake()\nprint(type(pyi))',
        callout: "<b>class names use CapWords</b> — Snake, not snake. That is the one naming rule people actually enforce.",
      },
      {
        k: "mcq",
        prompt: "What is pyi in that code?",
        choices: [
          { t: "An instance of Snake", ok: true },
          { t: "A copy of the class definition" },
          { t: "A function" },
          { t: "A string" },
        ],
        explain: "The class is the recipe; pyi is one cake made from it. You can make as many as you like.",
      },
      {
        k: "teach",
        kicker: "__init__",
        title: "__init__ runs when you build one.",
        prose: [
          "<code>__init__</code> is the setup method. It receives the new object as <code>self</code> and stores whatever you pass in.",
          "<code>self.name = name</code> puts an attribute on that one object, permanently.",
        ],
        code: 'class Snake:\n    def __init__(self, name, xp=0):\n        self.name = name\n        self.xp = xp\n\npyi = Snake("Pyi")\nprint(pyi.name, pyi.xp)',
        callout: "<b>self is filled in automatically.</b> You call <code>Snake(\"Pyi\")</code> with one argument, not two.",
      },
      {
        k: "mcq",
        prompt: "Why does __init__ take self?",
        choices: [
          { t: "It is the object being set up", ok: true },
          { t: "It is a required keyword" },
          { t: "It refers to the class" },
          { t: "It stores the filename" },
        ],
        explain: "self is the instance. Every method gets it first, automatically, when called on an object.",
      },
      {
        k: "order",
        prompt: "Build the class header.",
        promptSub: "A Snake class with an __init__ that takes self and name.",
        tokens: [
          { t: "class Snake:" },
          { t: "def __init__(self, name):" },
          { t: "self.name = name" },
        ],
        join: "\n    ",
        explain: "Class line, then the method indented once, then the body indented twice.",
      },
      {
        k: "teach",
        kicker: "methods",
        title: "Methods are functions that know their object.",
        prose: [
          "Any function defined inside a class becomes a method, and can read <code>self</code>.",
          "Call it with a dot: <code>pyi.say()</code>. No arguments — self arrives on its own.",
        ],
        code: 'class Snake:\n    def __init__(self, name):\n        self.name = name\n\n    def say(self):\n        return f"{self.name} hiss"\n\nprint(Snake("Pyi").say())',
        callout: "<b>pyi.say(pyi)</b> is wrong. Python already passes the object for you.",
      },
      {
        k: "mcq",
        prompt: "What prints?",
        code: 'class Counter:\n    def __init__(self):\n        self.total = 0\n    def add(self, n):\n        self.total += n\n\nc = Counter()\nc.add(5)\nc.add(2)\nprint(c.total)',
        choices: [{ t: "7", ok: true }, { t: "5" }, { t: "0" }, { t: "2" }],
        explain: "self.total lives on the object, so it survives between calls. A plain local variable would reset each time.",
      },
      {
        k: "type",
        prompt: "Make one and read it.",
        promptSub: "Given the Snake class above, create a snake called Pyi and print its name.",
        placeholder: "pyi = ...\nprint(...)",
        hint: "Snake(\"Pyi\") builds it.",
        accept: [/^pyi\s*=\s*Snake\(\s*["']Pyi["']\s*\)\s*\nprint\(\s*pyi\.name\s*\)$/],
        solution: 'pyi = Snake("Pyi")\nprint(pyi.name)',
        explain: "Attributes are just dotted names. Setting them in __init__ makes them available on every instance.",
      },
      {
        k: "teach",
        kicker: "__str__",
        title: "Teach print how to show your object.",
        prose: [
          "Without help, printing an object gives <code>&lt;__main__.Snake object at 0x…&gt;</code>. Useless.",
          "Define <code>__str__</code> and print shows whatever you return.",
        ],
        code: 'class Snake:\n    def __init__(self, name):\n        self.name = name\n    def __str__(self):\n        return f"Snake({self.name})"\n\nprint(Snake("Pyi"))',
        callout: "<b>__str__ must return a string.</b> Printing inside it returns None, and Python will complain.",
      },
      {
        k: "mcq",
        prompt: "What does print(pyi) show after defining __str__?",
        choices: [
          { t: "Snake(Pyi)", ok: true },
          { t: "<__main__.Snake object at 0x7f…>" },
          { t: "Pyi" },
          { t: "None" },
        ],
        explain: "print calls str() on its arguments, and str() looks for __str__.",
      },
      {
        k: "teach",
        kicker: "class vs instance",
        title: "Attributes belong to one object. Class attributes are shared.",
        prose: [
          "Set <code>self.x</code> and each object gets its own copy. Set <code>x</code> directly in the class body and every object sees the same value.",
          "Shared class attributes are handy for constants, and a trap for mutable defaults.",
        ],
        code: 'class Snake:\n    kind = "python"          # shared\n    def __init__(self, name):\n        self.name = name     # per object\n\na, b = Snake("A"), Snake("B")\nprint(a.kind, b.kind, a.name, b.name)',
        callout: "<b>Never put a list in the class body</b> as shared state — every instance would append to the same one.",
      },
      {
        k: "mcq",
        prompt: "Which attribute is shared by all Snake objects?",
        code: 'class Snake:\n    kind = "python"\n    def __init__(self, name):\n        self.name = name',
        choices: [
          { t: "kind", ok: true },
          { t: "name" },
          { t: "self" },
          { t: "Both" },
        ],
        explain: "kind lives on the class; name is set per instance in __init__.",
      },
      {
        k: "teach",
        kicker: "inheritance",
        title: "A class can extend another.",
        prose: [
          "<code>class Snake(Animal)</code> means Snake starts with everything Animal has, then adds or overrides.",
          "Use it when the relationship really is “is a”. When in doubt, plain composition — holding an object as an attribute — is simpler.",
        ],
        code: 'class Animal:\n    def __init__(self, name):\n        self.name = name\n    def speak(self):\n        return "..."\n\nclass Snake(Animal):\n    def speak(self):\n        return "hiss"\n\nprint(Animal("x").speak(), Snake("Pyi").speak())',
        callout: "<b>Overriding</b> means defining a method again in the child; Python looks on the child first.",
      },
      {
        k: "mcq",
        prompt: "What prints?",
        code: 'class Animal:\n    def speak(self):\n        return "..."\n\nclass Snake(Animal):\n    def speak(self):\n        return "hiss"\n\nprint(Snake().speak())',
        choices: [{ t: "hiss", ok: true }, { t: "..." }, { t: "hiss..." }, { t: "An error" }],
        explain: "The child's version wins. Calling super().speak() would reach the parent's.",
      },
      {
        k: "teach",
        kicker: "when to bother",
        title: "Most beginner code does not need a class.",
        prose: [
          "A dict plus a few functions is often clearer. Reach for a class when data and behaviour belong together and you want several instances.",
          "For pure data, <code>@dataclass</code> writes __init__ for you.",
        ],
        code: 'from dataclasses import dataclass\n\n@dataclass\nclass Snake:\n    name: str\n    xp: int = 0\n\nprint(Snake("Pyi", 430))',
        callout: "<b>Dataclasses</b> also give you a decent __repr__ and equality, for free.",
      },
      {
        k: "type",
        prompt: "Override the greeting.",
        promptSub: "Inside a Snake class, write the speak method that returns the text hiss.",
        placeholder: "def speak(self):\n    return ...",
        hint: "Return a string in quotes.",
        accept: [/^def\s+speak\(\s*self\s*\)\s*:\s*\n\s*return\s+["']hiss["']\s*$/],
        solution: 'def speak(self):\n    return "hiss"',
        explain: "Two lines. Methods are just defs that happen to live inside a class.",
      },
    ],
  },

  /* ----------------------------------------------------------------- L12 */
  {
    id: "l12",
    n: 12,
    glyph: "++",
    title: "Ship it: a contact book",
    blurb: "One small program that uses everything, saved to disk.",
    minutes: 12,
    finish: {
      title: "You shipped a program.",
      line: "Dicts, functions, files and errors, assembled into something a person could actually use.",
    },
    steps: [
      {
        k: "teach",
        kicker: "the build",
        title: "Twelve lessons, one program.",
        prose: [
          "We are building a contact book: add a person, look them up, list everyone, and keep it on disk between runs.",
          "Every piece is something you already know. The skill now is assembly.",
        ],
        code: 'contacts = {}\nprint(type(contacts), len(contacts))',
        callout: "<b>Shape first.</b> Decide your data structure before writing functions — a dict of name → phone is enough for a hundred contacts.",
      },
      {
        k: "mcq",
        prompt: "Why a dict and not a list for contacts?",
        choices: [
          { t: "Lookup by name is instant and needs no loop", ok: true },
          { t: "Dicts can hold more data" },
          { t: "Lists cannot store phone numbers" },
          { t: "A dict is required for JSON" },
        ],
        explain: "Membership and lookup are O(1) on a dict. With a list you would scan for the name every time.",
      },
      {
        k: "teach",
        kicker: "adding",
        title: "One function per verb.",
        prose: [
          "<code>add</code> takes the book and a pair, updates it, and returns nothing — the caller's dict is already correct because dicts are mutable.",
          "Return a small confirmation string so the caller can print it.",
        ],
        code: 'def add(book, name, phone):\n    book[name] = phone\n    return f"added {name}"\n\ncontacts = {}\nprint(add(contacts, "Ahas", "077"))\nprint(contacts)',
        callout: "<b>pass the book in.</b> Functions that reach for a global dict are harder to test and to reason about.",
      },
      {
        k: "order",
        prompt: "Write the add function body.",
        promptSub: "Store phone under name in book.",
        tokens: [
          { t: "def add(book, name, phone):" },
          { t: "book[name] = phone" },
          { t: "return book" },
        ],
        join: "\n    ",
        explain: "Assignment by key, then a return so the function is usable in an expression.",
      },
      {
        k: "mcq",
        prompt: "What is contacts after both calls?",
        code: 'def add(book, name, phone):\n    book[name] = phone\n    return book\n\nc = {}\nadd(c, "A", "1")\nadd(c, "B", "2")\nprint(c)',
        choices: [
          { t: "{'A': '1', 'B': '2'}", ok: true },
          { t: "{'A': '1'}" },
          { t: "[('A','1'), ('B','2')]" },
          { t: "{}" },
        ],
        explain: "The same dict object is mutated twice, so it holds both contacts.",
      },
      {
        k: "teach",
        kicker: "looking up",
        title: "Missing names should not crash.",
        prose: [
          "<code>book[name]</code> raises KeyError for someone you have not saved. <code>.get()</code> returns None instead.",
          "Return a message, not a crash, and the caller can decide what to show.",
        ],
        code: 'def find(book, name):\n    phone = book.get(name)\n    if phone is None:\n        return f"no contact called {name}"\n    return phone\n\nprint(find({"A": "1"}, "A"))\nprint(find({}, "Z"))',
        callout: "<b>Check with `is None`</b>, not `if not phone` — a phone number could legitimately be an empty string.",
      },
      {
        k: "mcq",
        prompt: "What does find return for an unknown name?",
        choices: [
          { t: "A message string", ok: true },
          { t: "None" },
          { t: "KeyError" },
          { t: "An empty dict" },
        ],
        explain: "None is caught before returning, so the function always gives back a useful string.",
      },
      {
        k: "teach",
        kicker: "listing",
        title: "Format output for a human.",
        prose: [
          "<code>.items()</code> plus an f-string turns a dict into readable lines.",
          "Sorting by name makes the list predictable — and predictable output is a feature.",
        ],
        code: 'book = {"Zoe": "3", "Ahas": "1"}\nfor name, phone in sorted(book.items()):\n    print(f"{name:<8} {phone}")',
        callout: "<b>{name:<8}</b> left-aligns in eight columns, so the output lines up.",
      },
      {
        k: "mcq",
        prompt: "What does sorted(book.items()) sort by?",
        choices: [
          { t: "The key — the name", ok: true },
          { t: "The value — the phone" },
          { t: "The length of each pair" },
          { t: "Nothing, it is random" },
        ],
        explain: "Tuples compare element by element, so the first item — the name — decides the order.",
      },
      {
        k: "teach",
        kicker: "saving",
        title: "Persist with three lines.",
        prose: [
          "<code>json.dump(book, f)</code> writes the whole dict. On the next run, <code>json.load</code> brings it back exactly.",
          "Wrap the load in try/except so a fresh install starts with an empty book instead of a crash.",
        ],
        code: 'import json\n\ndef save(book, path="contacts.json"):\n    with open(path, "w") as f:\n        json.dump(book, f, indent=2)\n\ndef load(path="contacts.json"):\n    try:\n        with open(path) as f:\n            return json.load(f)\n    except FileNotFoundError:\n        return {}',
        callout: "<b>indent=2</b> makes the file readable by humans too. Handy when you need to debug it.",
      },
      {
        k: "mcq",
        prompt: "What does load return the first time it runs?",
        code: 'def load(path="contacts.json"):\n    try:\n        with open(path) as f:\n            return json.load(f)\n    except FileNotFoundError:\n        return {}',
        choices: [
          { t: "An empty dict", ok: true },
          { t: "None" },
          { t: "It crashes" },
          { t: "An empty list" },
        ],
        explain: "FileNotFoundError is caught and the fallback value is returned, so callers always get a dict.",
      },
      {
        k: "teach",
        kicker: "the menu",
        title: "A loop and a few ifs is a whole app.",
        prose: [
          "Read a command, compare it with strings, call the function. Repeat until quit.",
          "This is the shape of every command-line tool you have ever used.",
        ],
        code: 'while True:\n    cmd = input("add / find / list / quit: ").strip().lower()\n    if cmd == "quit":\n        break\n    elif cmd == "list":\n        print("…")\n    else:\n        print("unknown command")',
        callout: "<b>.strip().lower()</b> makes “ Quit ” and “QUIT” work. Tiny kindnesses make tools feel finished.",
      },
      {
        k: "mcq",
        prompt: "Why call .strip().lower() on the command?",
        choices: [
          { t: "So spacing and capitals do not matter", ok: true },
          { t: "It makes input faster" },
          { t: "It converts text to a number" },
          { t: "It is required by input()" },
        ],
        explain: "Users type inconsistently. Normalising once, at the edge, keeps every comparison simple.",
      },
      {
        k: "teach",
        kicker: "putting it together",
        title: "Four functions, one loop, one file.",
        prose: [
          "load, save, add, find. Then a loop that reads a command and calls the right one.",
          "That is genuinely enough for a tool people use: 40 lines, no framework, no database.",
        ],
        code: 'book = load()\nadd(book, "Ahas", "077")\nsave(book)\nprint(find(book, "Ahas"))',
        callout: "<b>Next steps in the wild:</b> argparse for flags, a class if state grows, and a real database once you have thousands of rows.",
      },
      {
        k: "type",
        prompt: "One last line of the project.",
        promptSub: "Print the number of contacts in the book.",
        placeholder: "print(...)",
        hint: "len() works on dicts.",
        accept: [/^print\(\s*len\(\s*book\s*\)\s*\)$/],
        solution: "print(len(book))",
        explain: "len() counts pairs. You now have every tool this course can give you.",
      },
      {
        k: "teach",
        kicker: "and now",
        title: "Go and build the boring thing you need.",
        prose: [
          "The best next project is one you personally find annoying: renaming files, tracking expenses, scraping a price, tidying a spreadsheet.",
          "Boring and useful beats impressive and abandoned. Ask Pyi when you get stuck — it knows this course.",
        ],
        code: 'print("ship it")',
      },
    ],
  },

  /* ----------------------------------------------------------------- L13 */
  {
    id: "l13",
    n: 13,
    glyph: "()",
    title: "Tuples and sets",
    blurb: "The two containers nobody teaches you early enough.",
    minutes: 9,
    finish: {
      title: "Two more tools on the belt.",
      line: "Fixed groups and unique collections — you will use both every week.",
    },
    steps: [
      {
        k: "teach",
        kicker: "tuples",
        title: "A list that cannot change.",
        prose: [
          "A <strong>tuple</strong> is written with round brackets and is immutable: build it once, read it forever.",
          "Use one when the values belong together and moving them apart would be a bug — a coordinate, an RGB colour, a row from a database.",
        ],
        code: 'point = (3, 5)\nprint(point[0])\nprint(len(point))\nprint(point)',
        callout: "<b>One item needs a comma:</b> <code>(5,)</code> is a tuple, <code>(5)</code> is just 5 in brackets.",
      },
      {
        k: "mcq",
        prompt: "What happens here?",
        code: 'point = (3, 5)\npoint[0] = 9',
        choices: [
          { t: "TypeError — tuples cannot be assigned", ok: true },
          { t: "point becomes (9, 5)" },
          { t: "Silently ignored" },
          { t: "IndexError" },
        ],
        explain: "Immutability is the feature: anything holding that tuple can trust it will not change.",
      },
      {
        k: "teach",
        kicker: "unpacking",
        title: "Take them apart in the assignment.",
        prose: [
          "<code>x, y = point</code> pulls the values into their own names. Adding a star collects the rest into a list.",
          "This is also how Python returns several values from one function.",
        ],
        code: 'point = (3, 5)\nx, y = point\nprint(x, y)\n\nfirst, *rest = [1, 2, 3, 4]\nprint(first, rest)',
        callout: "<b>Swapping needs no temporary:</b> <code>a, b = b, a</code> builds a tuple on the right first.",
      },
      {
        k: "order",
        prompt: "Swap without a third variable.",
        promptSub: "Finish the classic one-liner.",
        tokens: [{ t: "a, b" }, { t: "=" }, { t: "b, a" }],
        join: " ",
        explain: "The whole right side is evaluated before anything is assigned, so both values survive.",
      },
      {
        k: "mcq",
        prompt: "What prints?",
        code: 'def minmax(nums):\n    return min(nums), max(nums)\n\nlow, high = minmax([4, 9, 2])\nprint(low, high)',
        choices: [{ t: "2 9", ok: true }, { t: "(2, 9)" }, { t: "4 9" }, { t: "An error" }],
        explain: "return with a comma builds a tuple; unpacking splits it into two names.",
      },
      {
        k: "teach",
        kicker: "sets",
        title: "Sets throw away duplicates.",
        prose: [
          "A <strong>set</strong> holds unique values in no particular order. Wrapping a list in <code>set()</code> is the fastest way to dedupe it.",
          "Because there is no order, there are no indexes: <code>s[0]</code> is a TypeError.",
        ],
        code: 'votes = ["a", "b", "a", "c", "a"]\nprint(set(votes))\nprint(len(set(votes)))',
        callout: "<b>Order is not guaranteed</b> when printing a set — do not rely on it looking sorted.",
      },
      {
        k: "mcq",
        prompt: "What does this print?",
        code: 'print(len(set([1, 1, 2, 3, 3, 3])))',
        choices: [{ t: "3", ok: true }, { t: "6" }, { t: "2" }, { t: "1" }],
        explain: "The set keeps 1, 2 and 3 — three unique values.",
      },
      {
        k: "type",
        prompt: "Dedupe a list.",
        promptSub: "Print the unique values in nums.",
        placeholder: "print(...)",
        hint: "Wrap it in set().",
        accept: [/^print\(\s*set\(\s*nums\s*\)\s*\)$/],
        solution: "print(set(nums))",
        explain: "One call. When order matters too, use sorted(set(nums)) instead.",
      },
      {
        k: "teach",
        kicker: "membership",
        title: "Sets answer “is it there?” instantly.",
        prose: [
          "Checking <code>x in list</code> walks the list. Checking <code>x in set</code> is a hash lookup, so it stays fast as the set grows.",
          "For a handful of items it does not matter. For thousands, it is the difference between instant and noticeable.",
        ],
        code: 'banned = {"spam", "eggs"}\nprint("spam" in banned)\nprint("ham" in banned)',
        callout: "<b>Membership on a dict</b> is equally fast — it checks keys.",
      },
      {
        k: "mcq",
        prompt: "Which check is fastest for 100,000 items?",
        choices: [
          { t: "x in a_set", ok: true },
          { t: "x in a_list" },
          { t: "They are the same" },
          { t: "Depends on the value of x" },
        ],
        explain: "Sets and dicts hash; lists scan one item at a time.",
      },
      {
        k: "teach",
        kicker: "set maths",
        title: "Union, intersection, difference.",
        prose: [
          "<code>a | b</code> is everything in either, <code>a &amp; b</code> only what is in both, <code>a - b</code> what is in a but not b.",
          "Expressed as methods too: <code>.union()</code>, <code>.intersection()</code>, <code>.difference()</code>.",
        ],
        code: 'a = {1, 2, 3}\nb = {3, 4}\nprint(a | b)\nprint(a & b)\nprint(a - b)',
        callout: "<b>Careful with |</b> on dicts — in Python 3.9+ that merges dictionaries, which is a different operation.",
      },
      {
        k: "mcq",
        prompt: "What does a & b give?",
        code: 'a = {1, 2, 3}\nb = {3, 4}',
        choices: [{ t: "{3}", ok: true }, { t: "{1, 2, 3, 4}" }, { t: "{1, 2}" }, { t: "{4}" }],
        explain: "Intersection keeps only the shared members.",
      },
      {
        k: "type",
        prompt: "Find the shared tags.",
        promptSub: "Print the tags that appear in both sets a and b.",
        placeholder: "print(a ... b)",
        hint: "The intersection operator.",
        accept: [/^print\(\s*a\s*&\s*b\s*\)$/],
        solution: "print(a & b)",
        explain: "Same as a.intersection(b), shorter. Sets make “what do these have in common?” a one-liner.",
      },
    ],
  },

  /* ----------------------------------------------------------------- L14 */
  {
    id: "l14",
    n: 14,
    glyph: "=>",
    title: "Comprehensions that read well",
    blurb: "Build lists, dicts and sets in one clear line.",
    minutes: 9,
    finish: {
      title: "One line, no loop.",
      line: "You now write the pattern that made Python feel clever to you on day one.",
    },
    steps: [
      {
        k: "teach",
        kicker: "the pattern",
        title: "Loop, transform, collect — in one line.",
        prose: [
          "<code>[n * n for n in nums]</code> reads as “n squared, for each n in nums”.",
          "It is exactly a loop plus append, just expressed as a value instead of a set of instructions.",
        ],
        code: "nums = [1, 2, 3, 4]\nprint([n * n for n in nums])",
        callout: "<b>Read it right to left</b> if it looks dense: for each n, produce n * n.",
      },
      {
        k: "mcq",
        prompt: "What is the result?",
        code: "print([n + 1 for n in [10, 20]])",
        choices: [{ t: "[11, 21]", ok: true }, { t: "[10, 20, 1]" }, { t: "11, 21" }, { t: "[1, 1]" }],
        explain: "Each item is transformed and the results are collected into a new list.",
      },
      {
        k: "teach",
        kicker: "filtering",
        title: "Add an if to keep only some.",
        prose: [
          "<code>[n for n in nums if n % 2 == 0]</code> keeps the even numbers. The if goes after the for, and it filters rather than transforms.",
          "You can have both: transform, then filter.",
        ],
        code: "nums = [1, 2, 3, 4, 5]\nprint([n * 10 for n in nums if n > 3])",
        callout: "<b>Order matters:</b> the expression comes first, the loop second, the condition last.",
      },
      {
        k: "order",
        prompt: "Keep the long words.",
        promptSub: "Build a list of words longer than three letters.",
        tokens: [{ t: "[" }, { t: "w" }, { t: "for w in words" }, { t: "if len(w) > 3" }, { t: "]" }],
        join: " ",
        explain: "Brackets, the value to keep, the loop, the condition, closing bracket.",
      },
      {
        k: "mcq",
        prompt: "What is kept?",
        code: "print([w.upper() for w in ['a', 'bb', 'ccc'] if len(w) > 1])",
        choices: [
          { t: "['BB', 'CCC']", ok: true },
          { t: "['A', 'BB', 'CCC']" },
          { t: "['bb', 'ccc']" },
          { t: "An error" },
        ],
        explain: "The filter drops 'a', then upper() is applied to what survives.",
      },
      {
        k: "teach",
        kicker: "dictionaries",
        title: "Dict comprehensions build mappings.",
        prose: [
          "Put <code>key: value</code> before the for and wrap it in braces: <code>{w: len(w) for w in words}</code>.",
          "This is how you turn a list into a lookup table in one step.",
        ],
        code: 'words = ["hi", "there"]\nprint({w: len(w) for w in words})',
        callout: "<b>Duplicate keys overwrite</b> — the last one written wins.",
      },
      {
        k: "mcq",
        prompt: "What does this build?",
        code: "print({n: n * n for n in [1, 2, 3]})",
        choices: [
          { t: "{1: 1, 2: 4, 3: 9}", ok: true },
          { t: "[1, 4, 9]" },
          { t: "{1, 4, 9}" },
          { t: "An error" },
        ],
        explain: "Each n becomes both key and value.",
      },
      {
        k: "type",
        prompt: "Squares, in one line.",
        promptSub: "Build a list of n squared for every n in nums.",
        placeholder: "[... for n in nums]",
        hint: "The expression is n * n.",
        accept: [/^\[\s*n\s*\*\s*n\s+for\s+n\s+in\s+nums\s*\]$/],
        solution: "[n * n for n in nums]",
        explain: "That is the canonical comprehension — you will write it a thousand times.",
      },
      {
        k: "teach",
        kicker: "generators",
        title: "Drop the brackets to stream instead.",
        prose: [
          "<code>(n * n for n in nums)</code> is a generator: it produces values one at a time instead of building the whole list.",
          "Wrap it in <code>sum()</code>, <code>max()</code> or <code>any()</code> and it never holds everything in memory.",
        ],
        code: "nums = range(1, 6)\nprint(sum(n * n for n in nums))\nprint(list(n * n for n in nums))",
        callout: "<b>A generator can be walked once.</b> Ask it again and it is empty.",
      },
      {
        k: "mcq",
        prompt: "What does a generator do differently?",
        choices: [
          { t: "Produces values lazily, one at a time", ok: true },
          { t: "Stores values in a set" },
          { t: "Runs faster in every case" },
          { t: "Cannot be looped over" },
        ],
        explain: "Lazy evaluation — nothing is computed until something asks for the next value.",
      },
      {
        k: "teach",
        kicker: "restraint",
        title: "If it needs two ifs, write the loop.",
        prose: [
          "Comprehensions win when the intent fits one line. Nested conditions, side effects or print statements belong in a normal loop.",
          "Readability is the feature. A clever one-liner nobody can parse is a bug waiting to happen.",
        ],
        code: 'nums = [1, 2, 3, 4]\n\n# clear\nevens = [n for n in nums if n % 2 == 0]\n\n# unclear\nweird = [n if n % 2 == 0 else n * -1 for n in nums]\nprint(evens, weird)',
        callout: "<b>Nested comprehensions</b> are almost always better as two lines with names.",
      },
      {
        k: "mcq",
        prompt: "When should you avoid a comprehension?",
        choices: [
          { t: "When it has side effects or gets hard to read", ok: true },
          { t: "When the list is long" },
          { t: "When it produces numbers" },
          { t: "Always — loops are faster" },
        ],
        explain: "Comprehensions are for building a value, not for doing things.",
      },
      {
        k: "type",
        prompt: "Count without building a list.",
        promptSub: "Given words, count how many are longer than three letters.",
        placeholder: "print(sum(...))",
        hint: "sum(1 for w in words if ...)",
        accept: [/^print\(\s*sum\(\s*1\s+for\s+w\s+in\s+words\s+if\s+len\(\s*w\s*\)\s*>\s*3\s*\)\s*\)$/],
        solution: "print(sum(1 for w in words if len(w) > 3))",
        explain: "A generator of ones inside sum() counts matches without allocating a list.",
      },
      {
        k: "teach",
        kicker: "done",
        title: "Comprehensions are a reading skill too.",
        prose: [
          "You will meet them constantly in other people's code, so being fluent matters more than being clever.",
          "When you write one, check that a stranger could read it out loud and get it right.",
        ],
        code: "names = ['ada', 'grace', 'alan']\nprint([n.title() for n in names if len(n) == 4])",
      },
    ],
  },

  /* ----------------------------------------------------------------- L15 */
  {
    id: "l15",
    n: 15,
    glyph: "@",
    title: "Talking to the internet",
    blurb: "Ask a server for data, read the JSON it sends back.",
    minutes: 11,
    finish: {
      title: "Your code can talk to other machines.",
      line: "Every dashboard, bot and price tracker you have used is this lesson in a loop.",
    },
    steps: [
      {
        k: "teach",
        kicker: "what an API is",
        title: "A URL that answers with data.",
        prose: [
          "An API is a web address that returns structured data instead of a web page. You request it, it answers in JSON.",
          "That is the whole concept: a URL in, data out. No browser, no clicking.",
        ],
        code: '# https://api.example.com/users/7\n# returns: {"id": 7, "name": "Ahas"}',
        callout: "<b>JSON looks like Python</b> because it borrowed the syntax. Once parsed it really is a dict.",
      },
      {
        k: "teach",
        kicker: "parsing",
        title: "Turn the response text into a dict.",
        prose: [
          "A response body is text. <code>json.loads</code> turns it into real Python objects you can index.",
          "The playground cannot make network calls, so this lesson uses a sample response — the parsing is identical.",
        ],
        code: 'import json\n\nraw = \'{"id": 7, "name": "Ahas", "tags": ["python"]}\'\ndata = json.loads(raw)\nprint(data["name"])\nprint(data["tags"][0])',
        callout: "<b>Always parse first.</b> Slicing or searching raw JSON text is how fragile scrapers are born.",
      },
      {
        k: "mcq",
        prompt: "What is data after that call?",
        code: 'import json\ndata = json.loads(\'{"a": [1, 2], "b": null}\')',
        choices: [
          { t: "A dictionary with keys a and b", ok: true },
          { t: "A string" },
          { t: "A list" },
          { t: "A file object" },
        ],
        explain: "JSON objects become dicts, arrays become lists, null becomes None.",
      },
      {
        k: "teach",
        kicker: "the request",
        title: "requests.get(url) does the work.",
        prose: [
          "<code>requests</code> is the standard third-party library for this: one call, then <code>.json()</code> parses the body for you.",
          "Install it once with <code>pip install requests</code> — it is not in the standard library.",
        ],
        code: 'import requests\n\nr = requests.get("https://api.github.com/repos/python/cpython", timeout=10)\nprint(r.status_code)\ndata = r.json()\nprint(data["stargazers_count"])',
        callout: "<b>timeout=10</b> is not optional in real code — without it a hung server hangs you too.",
      },
      {
        k: "mcq",
        prompt: "What does status 404 mean?",
        choices: [
          { t: "The address does not exist on that server", ok: true },
          { t: "You are not allowed in" },
          { t: "The server crashed" },
          { t: "Too many requests" },
        ],
        explain: "404 is not found, 401/403 is permission, 500 is the server's fault, 429 is rate limiting.",
      },
      {
        k: "teach",
        kicker: "headers",
        title: "Some servers want a key or a header.",
        prose: [
          "Pass query parameters with <code>params={...}</code> and secrets in the headers, never in the URL where they end up in logs.",
          "Read the key from an environment variable: <code>os.environ[\"API_KEY\"]</code>.",
        ],
        code: 'import os, requests\n\nkey = os.environ.get("API_KEY")\nr = requests.get(\n    "https://api.example.com/search",\n    params={"q": "python"},\n    headers={"Authorization": f"Bearer {key}"},\n    timeout=10,\n)',
        callout: "<b>Never hard-code a key</b> and never commit one. If it touches a public repo, rotate it immediately.",
      },
      {
        k: "mcq",
        prompt: "Where should an API key go?",
        choices: [
          { t: "In an environment variable, read at runtime", ok: true },
          { t: "Pasted into the source file" },
          { t: "In the URL query string" },
          { t: "In a comment above the request" },
        ],
        explain: "Environment variables keep secrets out of source control and out of logs.",
      },
      {
        k: "teach",
        kicker: "when it breaks",
        title: "The network fails. Plan for it.",
        prose: [
          "A request can time out, the server can 500, or the JSON can be malformed. All three should be recoverable.",
          "Catch <code>requests.RequestException</code> and check <code>status_code</code> before parsing.",
        ],
        code: 'import requests\n\ndef fetch(url):\n    try:\n        r = requests.get(url, timeout=10)\n        r.raise_for_status()\n        return r.json()\n    except requests.RequestException as err:\n        print("request failed:", err)\n        return None',
        callout: "<b>raise_for_status()</b> turns a 404 or 500 into a catchable exception instead of silently returning an error page.",
      },
      {
        k: "order",
        prompt: "Wrap the request.",
        promptSub: "Try the call, then handle a failure by returning None.",
        tokens: [
          { t: "try:" },
          { t: "r = requests.get(url, timeout=10)" },
          { t: "except requests.RequestException:" },
          { t: "return None" },
        ],
        join: "\n    ",
        explain: "The same shape as every try/except you have written — now around something that can fail for reasons outside your code.",
      },
      {
        k: "mcq",
        prompt: "What should fetch() do when the server returns 500?",
        code: 'r = requests.get(url, timeout=10)\nr.raise_for_status()',
        choices: [
          { t: "Raise, so the except block handles it", ok: true },
          { t: "Return an empty dict" },
          { t: "Retry forever" },
          { t: "Ignore it and parse anyway" },
        ],
        explain: "Parsing an error page as JSON is how you get confusing KeyErrors far from the real problem.",
      },
      {
        k: "teach",
        kicker: "politeness",
        title: "Pagination and rate limits are normal.",
        prose: [
          "Big result sets come in pages: the response includes a next URL or a page number you pass back in.",
          "429 means slow down. Read the <code>Retry-After</code> header rather than hammering the server.",
        ],
        code: 'page = 1\nwhile page <= 3:\n    r = requests.get(url, params={"page": page}, timeout=10)\n    batch = r.json()["items"]\n    if not batch:\n        break\n    print(page, len(batch))\n    page += 1',
        callout: "<b>Stop when a page comes back empty</b> — that is how you know you reached the end.",
      },
      {
        k: "mcq",
        prompt: "What does status 429 mean?",
        choices: [
          { t: "Too many requests — slow down", ok: true },
          { t: "Not found" },
          { t: "Unpaid account" },
          { t: "Wrong password" },
        ],
        explain: "Rate limiting protects the server. Back off and retry later, ideally with Retry-After.",
      },
      {
        k: "teach",
        kicker: "the whole script",
        title: "Fetch, parse, loop, save.",
        prose: [
          "That is every data script: get the data, turn it into Python, do something useful, write the result out.",
          "The four lines below are the skeleton of thousands of real tools.",
        ],
        code: 'import json, requests\n\nr = requests.get("https://api.example.com/posts", timeout=10)\nr.raise_for_status()\nposts = r.json()\n\nwith open("posts.json", "w") as f:\n    json.dump(posts, f, indent=2)\n\nprint(len(posts), "saved")',
        callout: "<b>Save the raw response too</b> while developing — replaying a file is faster and kinder than re-fetching.",
      },
      {
        k: "type",
        prompt: "Read one field.",
        promptSub: "data is already a dict. Print the value stored under the key name.",
        placeholder: "print(data...)",
        hint: "Square brackets with a quoted key.",
        accept: [/^print\(\s*data\[\s*["']name["']\s*\]\s*\)$/],
        solution: 'print(data["name"])',
        explain: "Once parsed, an API response is just a dict. Everything you know about dicts applies.",
      },
      {
        k: "teach",
        kicker: "before you ship",
        title: "Three habits that save projects.",
        prose: [
          "Read the docs for the exact field names, set a timeout on every call, and cache responses while you experiment.",
          "And check the API's terms — some forbid commercial use or require attribution.",
        ],
        code: 'import os\nkey = os.environ["API_KEY"]  # never print this\nprint("key loaded:", bool(key))',
        callout: "<b>If a key ever reaches a commit,</b> rotate it first and ask questions second.",
      },
    ],
  },

  /* ----------------------------------------------------------------- L16 */
  {
    id: "l16",
    n: 16,
    glyph: "~✓",
    title: "Testing and trusting code",
    blurb: "Prove the function works before your users find out.",
    minutes: 9,
    finish: {
      title: "You test like a professional now.",
      line: "Small tests, run often, are the cheapest insurance in software.",
    },
    steps: [
      {
        k: "teach",
        kicker: "why",
        title: "A test is a claim your code can check.",
        prose: [
          "You already run your code to see if it works. A test writes that check down so it runs every time, not just today.",
          "The payoff is not catching bugs you have — it is catching the ones you introduce next week.",
        ],
        code: "def double(n):\n    return n * 2\n\nprint(double(3) == 6)",
        callout: "<b>True is a test passing.</b> Everything else is bookkeeping around this idea.",
      },
      {
        k: "teach",
        kicker: "assert",
        title: "assert says “this must be true”.",
        prose: [
          "When the condition is false, assert stops the program with AssertionError and shows your message.",
          "A file of asserts is a test suite. No framework needed to start.",
        ],
        code: 'def double(n):\n    return n * 2\n\nassert double(3) == 6, "double(3) should be 6"\nassert double(0) == 0\nassert double(-2) == -4\nprint("all good")',
        callout: "<b>The message is for future-you</b> at 2am. Say what should have happened.",
      },
      {
        k: "mcq",
        prompt: "What happens when an assert fails?",
        choices: [
          { t: "AssertionError, and the program stops", ok: true },
          { t: "It prints False and carries on" },
          { t: "Nothing" },
          { t: "It retries" },
        ],
        explain: "Failing loudly is the point: a silent failure is worse than a crash.",
      },
      {
        k: "teach",
        kicker: "edge cases",
        title: "Test the boring inputs, not the happy one.",
        prose: [
          "Empty list, single item, zero, negative numbers, duplicate values, very long input. That is where bugs live.",
          "The happy path is the case you already tried by hand.",
        ],
        code: 'def average(nums):\n    return sum(nums) / len(nums)\n\nprint(average([2, 4]))\n# average([]) raises ZeroDivisionError',
        callout: "<b>Decide what empty should do</b> — return None, raise, or return 0 — and test that decision.",
      },
      {
        k: "mcq",
        prompt: "Which input catches the most bugs for average()?",
        choices: [
          { t: "An empty list", ok: true },
          { t: "[1, 2, 3]" },
          { t: "[10, 20]" },
          { t: "[1.5, 2.5]" },
        ],
        explain: "Empty input divides by zero — the most common crash in aggregation code.",
      },
      {
        k: "order",
        prompt: "Write the check.",
        promptSub: "Assert that double(3) is 6.",
        tokens: [{ t: "assert" }, { t: "double(3)" }, { t: "==" }, { t: "6" }],
        join: " ",
        explain: "assert, the call, the comparison, the expected value.",
      },
      {
        k: "teach",
        kicker: "unittest",
        title: "A framework is just organisation.",
        prose: [
          "<code>unittest</code> ships with Python: subclass TestCase, one method per case, run it with <code>python -m unittest</code>.",
          "<code>pytest</code> is the popular alternative — plain functions and a bare assert.",
        ],
        code: 'import unittest\n\ndef double(n):\n    return n * 2\n\nclass TestDouble(unittest.TestCase):\n    def test_positive(self):\n        self.assertEqual(double(3), 6)\n    def test_zero(self):\n        self.assertEqual(double(0), 0)',
        callout: "<b>Method names must start with test_</b> or the runner ignores them.",
      },
      {
        k: "mcq",
        prompt: "Which test method will unittest run?",
        choices: [
          { t: "test_total(self)", ok: true },
          { t: "check_total(self)" },
          { t: "Total(self)" },
          { t: "total_test(self)" },
        ],
        explain: "The runner discovers methods whose names begin with test.",
      },
      {
        k: "type",
        prompt: "Assert the sum.",
        promptSub: "Assert that sum([1, 2, 3]) equals 6.",
        placeholder: "assert ...",
        hint: "assert expression == value",
        accept: [/^assert\s+sum\(\s*\[\s*1\s*,\s*2\s*,\s*3\s*\]\s*\)\s*==\s*6$/],
        solution: "assert sum([1, 2, 3]) == 6",
        explain: "One line, no framework, and it will still be running in a year.",
      },
      {
        k: "teach",
        kicker: "red, green, refactor",
        title: "Write the failing test first.",
        prose: [
          "Red: write a test for behaviour that does not exist yet, and watch it fail — that proves the test can fail.",
          "Green: write the smallest code that passes. Refactor: tidy it while the test keeps you honest.",
        ],
        code: 'def slugify(text):\n    return text.lower().replace(" ", "-")\n\nassert slugify("Hello World") == "hello-world"\nprint("passes")',
        callout: "<b>A test you have never seen fail</b> is a test you cannot trust.",
      },
      {
        k: "mcq",
        prompt: "Why run the test before writing the code?",
        choices: [
          { t: "To prove the test can actually fail", ok: true },
          { t: "To make it faster" },
          { t: "Because Python requires it" },
          { t: "To generate documentation" },
        ],
        explain: "A test that passes no matter what proves nothing.",
      },
      {
        k: "teach",
        kicker: "what not to test",
        title: "Test behaviour, not implementation.",
        prose: [
          "Assert what a function returns, not how it does it. Tests that mock every internal detail break on every refactor.",
          "Skip testing library code you did not write. Test the edges of your own logic.",
        ],
        code: '# good: the contract\nassert slugify("A B") == "a-b"\n\n# brittle: the internals\n# assert slugify.__code__.co_consts == (...)',
        callout: "<b>If a test makes a refactor painful,</b> it is testing the wrong thing.",
      },
      {
        k: "mcq",
        prompt: "Which test survives a rewrite of the function's internals?",
        choices: [
          { t: "One that checks the return value", ok: true },
          { t: "One that checks internal variable names" },
          { t: "One that counts function calls" },
          { t: "One that reads the source file" },
        ],
        explain: "Behaviour is the contract; implementation is free to change.",
      },
      {
        k: "type",
        prompt: "One last assertion.",
        promptSub: "Assert that slugify('A B') equals 'a-b'.",
        placeholder: "assert slugify(...)",
        hint: "Compare with a string in quotes.",
        accept: [/^assert\s+slugify\(\s*["']A B["']\s*\)\s*==\s*["']a-b["']$/],
        solution: 'assert slugify("A B") == "a-b"',
        explain: "That is a test. Put twenty of them in a file and you have a suite worth trusting.",
      },
      {
        k: "teach",
        kicker: "the habit",
        title: "Run them on every save.",
        prose: [
          "Fast tests get run. Slow tests get skipped. Keep your suite under a few seconds and it becomes part of how you work.",
          "Go build something small, real and slightly boring — then test it.",
        ],
        code: 'print("16 lessons in. The habit is the point.")',
      },
    ],
  },

  {
    id: "l17",
    n: 17,
    glyph: "∞",
    title: "Generators and iterators",
    blurb: "Produce values one at a time, even from a sequence that never ends.",
    minutes: 10,
    finish: {
      title: "You can build lazy pipelines now.",
      line: "The cheapest value to compute is the one you never compute at all.",
    },
    steps: [
      {
        k: "teach",
        kicker: "why",
        title: "A for loop is driving an iterator.",
        prose: [
          "Anything a <code>for</code> loop can walk is an <b>iterable</b>: a string, a list, a file, a dictionary's keys.",
          "<code>iter()</code> asks an iterable for its iterator. <code>next()</code> pulls one value out of it.",
        ],
        code: 'letters = iter("abc")\nprint(next(letters))\nprint(next(letters))\nprint(next(letters))',
        callout: "<b>Under the hood</b>, every for loop is next() in a try block that stops at StopIteration.",
      },
      {
        k: "teach",
        kicker: "the end",
        title: "Running out is an exception.",
        prose: [
          "When an iterator has nothing left, <code>next()</code> raises <code>StopIteration</code>. A for loop catches that silently, which is why you never see it.",
          "<code>next(x, default)</code> returns a default instead — useful when reaching the end is normal, not exceptional.",
        ],
        code: 'letters = iter("a")\nprint(next(letters, "empty"))\nprint(next(letters, "empty"))',
        callout: "<b>Never wrap next() in a bare except.</b> You would swallow the end of the sequence along with real bugs.",
      },
      {
        k: "mcq",
        prompt: "What happens when you call next() on an exhausted iterator?",
        choices: [
          { t: "It raises StopIteration", ok: true },
          { t: "It returns None" },
          { t: "It returns the first value again" },
          { t: "It returns an empty string" },
        ],
        explain: "StopIteration is the signal a for loop uses to know it is done.",
      },
      {
        k: "teach",
        kicker: "yield",
        title: "yield makes a function a generator.",
        prose: [
          "A normal function returns once and dies. A function with <code>yield</code> returns a generator: calling it runs no code at all until you ask for a value.",
          "Each <code>next()</code> runs until the next <code>yield</code>, hands the value back, and freezes the function exactly where it was.",
        ],
        code: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nfor number in countdown(3):\n    print(number)',
        callout: "<b>State lives inside the paused function</b> — no list, no index variable, no bookkeeping.",
      },
      {
        k: "order",
        prompt: "Take the first value.",
        promptSub: "Call next() on countdown(3) and store it in first.",
        tokens: [{ t: "first" }, { t: "=" }, { t: "next(countdown(3))" }],
        join: " ",
        explain: "The call builds a generator, next() runs it up to the first yield, and 3 comes back.",
      },
      {
        k: "mcq",
        prompt: "What does calling a generator function do?",
        choices: [
          { t: "Returns a generator object without running the body", ok: true },
          { t: "Runs the body and returns the first value" },
          { t: "Runs the body and returns a list" },
          { t: "Raises TypeError" },
        ],
        explain: "Nothing runs until you iterate. That laziness is the whole feature.",
      },
      {
        k: "teach",
        kicker: "one line",
        title: "Generator expressions drop the brackets.",
        prose: [
          "Swap the square brackets of a list comprehension for round ones and you get values on demand instead of a whole list in memory.",
          "The syntax is identical otherwise, including the optional <code>if</code> filter.",
        ],
        code: "squares = (n * n for n in range(5))\nprint(squares)\nprint(list(squares))",
        callout: "<b>Only one value exists at a time.</b> A million items cost about as much memory as one.",
      },
      {
        k: "type",
        prompt: "Sum without a list.",
        promptSub: "Add the squares of 0, 1, 2 and 3 using a generator expression.",
        placeholder: "sum(... for ...)",
        hint: "sum(x ** 2 for x in range(4))",
        accept: [/^sum\(\s*x\s*\*\*\s*2\s+for\s+x\s+in\s+range\(\s*4\s*\)\s*\)$/],
        solution: "sum(x ** 2 for x in range(4))",
        explain: "No intermediate list is ever built. Same answer: 14.",
      },
      {
        k: "teach",
        kicker: "endless",
        title: "An infinite generator is fine.",
        prose: [
          "Because values are made on demand, a generator can run forever — as long as the consumer stops asking.",
          "Pair it with <code>break</code> or with <code>itertools.islice</code> to take a fixed number of items.",
        ],
        code: "from itertools import islice\n\ndef naturals():\n    n = 0\n    while True:\n        yield n\n        n += 1\n\nprint(list(islice(naturals(), 5)))",
        callout: "<b>list(naturals()) would hang forever.</b> Something downstream must decide when enough is enough.",
      },
      {
        k: "mcq",
        prompt: "Why is an infinite generator usable at all?",
        choices: [
          { t: "Values are produced only when asked for", ok: true },
          { t: "Python caps generators at 1000 values" },
          { t: "It stores everything on disk" },
          { t: "It runs in a background thread" },
        ],
        explain: "Laziness means the next value does not exist until someone requests it.",
      },
      {
        k: "teach",
        kicker: "itertools",
        title: "The standard library already wrote the odd ones.",
        prose: [
          "<code>count(start, step)</code> never stops. <code>cycle(seq)</code> loops a sequence forever. <code>chain(a, b)</code> glues iterables together.",
          "<code>islice(it, n)</code> takes the first n. Import them instead of hand-rolling the same generators.",
        ],
        code: "from itertools import count, cycle, islice\n\nprint(list(islice(count(10, 5), 3)))\nprint(list(islice(cycle(\"ab\"), 5)))",
        callout: "<b>Read the itertools docs once.</b> It is the highest value-per-minute page in the Python docs.",
      },
      {
        k: "mcq",
        prompt: "Which function takes the first n items from any iterable?",
        choices: [
          { t: "islice", ok: true },
          { t: "slice" },
          { t: "take" },
          { t: "head" },
        ],
        explain: "islice is slice for iterables that you cannot index.",
      },
      {
        k: "type",
        prompt: "Import the tool.",
        promptSub: "Import islice from itertools.",
        placeholder: "from ... import ...",
        hint: "from itertools import islice",
        accept: [/^from\s+itertools\s+import\s+islice$/],
        solution: "from itertools import islice",
        explain: "itertools is in the standard library; nothing to install.",
      },
      {
        k: "teach",
        kicker: "once only",
        title: "A generator is used up.",
        prose: [
          "It is a stream, not a container. Once the values are gone they are gone, and a second loop finds an empty generator.",
          "If you need to loop twice, sort, index or take <code>len()</code>, build a list instead.",
        ],
        code: "gen = (n for n in range(3))\nprint(list(gen))\nprint(list(gen))",
        callout: "<b>This is the bug</b> that bites everyone once: the second loop silently does nothing.",
      },
      {
        k: "mcq",
        prompt: "You looped over a generator once. What does a second loop print?",
        choices: [
          { t: "Nothing — it is already exhausted", ok: true },
          { t: "The same values again" },
          { t: "An error" },
          { t: "The values in reverse" },
        ],
        explain: "The stream has been consumed. Rebuild it, or keep a list if you need it twice.",
      },
      {
        k: "teach",
        kicker: "when to stop",
        title: "Lists are not the enemy.",
        prose: [
          "Generators win when the data is large, endless, or streamed from a file — or when you only need one pass.",
          "Lists win when you need to index, sort, count, or reuse. Choosing a generator for a five-item list is pure ceremony.",
        ],
        code: "def read_lines(path):\n    with open(path) as f:\n        for line in f:\n            yield line.strip()\n\n# one line in memory at a time, however big the file is",
        callout: "<b>A file object is already an iterator</b> — that is why reading a huge file line by line just works.",
      },
      {
        k: "teach",
        kicker: "the habit",
        title: "Think in pipelines.",
        prose: [
          "Generators compose: one produces, another filters, a third sums. Each stage pulls from the one before it, one value at a time.",
          "That is the same shape as a Unix pipe, and it is how you process data that does not fit in memory.",
        ],
        code: "def evens(nums):\n    for n in nums:\n        if n % 2 == 0:\n            yield n\n\ndef doubled(nums):\n    for n in nums:\n        yield n * 2\n\nprint(sum(doubled(evens(range(10)))))",
      },
    ],
  },
  {
    id: "l18",
    n: 18,
    glyph: "@",
    title: "Decorators and closures",
    blurb: "Wrap a function in behaviour without touching its code.",
    minutes: 10,
    finish: {
      title: "You can read other people's Python now.",
      line: "Decorators look like magic until you see that they are just functions calling functions.",
    },
    steps: [
      {
        k: "teach",
        kicker: "values",
        title: "A function is a value like any other.",
        prose: [
          "You can store a function in a variable, put it in a list, or pass it to another function. No parentheses means the function itself, not its result.",
          "This is the whole foundation of decorators, so it is worth seeing plainly.",
        ],
        code: "def greet():\n    print(\"hi\")\n\nsay = greet\nsay()\nprint(type(greet))",
        callout: "<b>greet() runs it. greet alone refers to it.</b> That single difference explains most decorator bugs.",
      },
      {
        k: "teach",
        kicker: "closures",
        title: "A function can remember where it was born.",
        prose: [
          "An inner function keeps access to the variables of the outer function, even after the outer one has returned.",
          "That remembered environment is called a <b>closure</b>.",
        ],
        code: "def make_adder(amount):\n    def add(n):\n        return n + amount\n    return add\n\nadd_five = make_adder(5)\nprint(add_five(10))",
        callout: "<b>amount is captured, not copied at call time.</b> Each call to make_adder creates its own.",
      },
      {
        k: "mcq",
        prompt: "What does a closure keep hold of?",
        choices: [
          { t: "Variables from the scope where it was defined", ok: true },
          { t: "A copy of the whole program" },
          { t: "Only its arguments" },
          { t: "Nothing — inner functions are isolated" },
        ],
        explain: "That captured scope is what makes both closures and decorators work.",
      },
      {
        k: "teach",
        kicker: "the shape",
        title: "A decorator takes a function and returns a function.",
        prose: [
          "Write an outer function that accepts <code>func</code>, defines a wrapper that does something extra and calls <code>func</code>, then returns the wrapper.",
          "Nothing about the original function changes. You are swapping the name for a wrapped version.",
        ],
        code: "def loud(func):\n    def wrapper():\n        print(\"before\")\n        func()\n        print(\"after\")\n    return wrapper\n\ndef hello():\n    print(\"hello\")\n\nhello = loud(hello)\nhello()",
        callout: "<b>loud(hello) returns wrapper</b>, and that is what the name hello now points at.",
      },
      {
        k: "order",
        prompt: "Wrap the function by hand.",
        promptSub: "Replace shout with a decorated copy of itself.",
        tokens: [{ t: "shout" }, { t: "=" }, { t: "loud(shout)" }],
        join: " ",
        explain: "This line is exactly what the @ syntax does for you.",
      },
      {
        k: "mcq",
        prompt: "What does a decorator return?",
        choices: [
          { t: "A function — usually a wrapper around the original", ok: true },
          { t: "The original function's result" },
          { t: "A string of source code" },
          { t: "A class" },
        ],
        explain: "It replaces the name with a new function. What that function returns is up to you.",
      },
      {
        k: "teach",
        kicker: "@ syntax",
        title: "@name is the same line, written above.",
        prose: [
          "Putting <code>@loud</code> above <code>def hello()</code> means exactly <code>hello = loud(hello)</code>.",
          "It is sugar. Everything a decorator can do, you can do by hand — the @ form is just easier to read.",
        ],
        code: "def loud(func):\n    def wrapper():\n        print(func.__name__.upper())\n        func()\n    return wrapper\n\n@loud\ndef hello():\n    print(\"hello\")\n\nhello()",
        callout: "<b>Decorators run at definition time</b>, once, when Python reads the def.",
      },
      {
        k: "type",
        prompt: "Decorate it.",
        promptSub: "Apply the loud decorator to a function using the @ syntax.",
        placeholder: "@...",
        hint: "One line, starting with @.",
        accept: [/^@loud$/],
        solution: "@loud",
        explain: "One line above the def, and every call is wrapped.",
      },
      {
        k: "teach",
        kicker: "arguments",
        title: "The wrapper must accept anything.",
        prose: [
          "A wrapper written as <code>def wrapper():</code> breaks the moment the decorated function takes arguments.",
          "Use <code>*args, **kwargs</code> to pass everything through untouched, whatever the signature is.",
        ],
        code: "def logged(func):\n    def wrapper(*args, **kwargs):\n        print(\"calling\", func.__name__)\n        return func(*args, **kwargs)\n    return wrapper\n\n@logged\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))",
        callout: "<b>return func(...)</b> matters — forgetting return turns every decorated function into one that returns None.",
      },
      {
        k: "mcq",
        prompt: "Why does the wrapper take *args, **kwargs?",
        choices: [
          { t: "So it works for any function it wraps", ok: true },
          { t: "To make it faster" },
          { t: "Because decorators require it" },
          { t: "To convert arguments to strings" },
        ],
        explain: "The wrapper does not know the real signature, so it forwards everything.",
      },
      {
        k: "teach",
        kicker: "functools.wraps",
        title: "Keep the name and docstring.",
        prose: [
          "After wrapping, <code>add.__name__</code> says <code>wrapper</code>. That confuses tracebacks, docs and debugging.",
          "<code>functools.wraps(func)</code> copies the metadata across. Always use it.",
        ],
        code: "import functools\n\ndef logged(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        return func(*args, **kwargs)\n    return wrapper\n\n@logged\ndef add(a, b):\n    \"\"\"Add two numbers.\"\"\"\n    return a + b\n\nprint(add.__name__)\nprint(add.__doc__)",
        callout: "<b>Two lines of politeness</b> that save you an hour the first time a traceback lies to you.",
      },
      {
        k: "type",
        prompt: "Copy the metadata.",
        promptSub: "Decorate the wrapper so it keeps the original function's name.",
        placeholder: "@...",
        hint: "functools.wraps(func)",
        accept: [/^@functools\.wraps\(\s*func\s*\)$/, /^@wraps\(\s*func\s*\)$/],
        solution: "@functools.wraps(func)",
        explain: "Placed directly above def wrapper.",
      },
      {
        k: "mcq",
        prompt: "With two decorators stacked, which applies first?",
        choices: [
          { t: "The one closest to the function", ok: true },
          { t: "The top one" },
          { t: "Alphabetical order" },
          { t: "They run in parallel" },
        ],
        explain: "@a above @b means a(b(func)) — the innermost, nearest def, is applied first.",
      },
      {
        k: "teach",
        kicker: "real uses",
        title: "Where you will actually meet them.",
        prose: [
          "Timing a function, retrying a flaky call, caching a slow result, checking that a user is logged in — all decorated, never copy-pasted into every function.",
          "Flask and FastAPI routes are decorators. <code>@property</code> is a decorator. Django's <code>@login_required</code> is one.",
        ],
        code: "import functools\n\n@functools.lru_cache(maxsize=None)\ndef slow_square(n):\n    print(\"computing\", n)\n    return n * n\n\nprint(slow_square(4))\nprint(slow_square(4))",
        callout: "<b>lru_cache</b> remembers results per argument — the second call never runs the body.",
      },
      {
        k: "mcq",
        prompt: "What does @functools.lru_cache do?",
        choices: [
          { t: "Remembers results and returns them for repeated arguments", ok: true },
          { t: "Makes the function run on another thread" },
          { t: "Deletes the function after one call" },
          { t: "Prints every call" },
        ],
        explain: "It is memoisation as a one-line decorator. The second call is a dictionary lookup.",
      },
      {
        k: "teach",
        kicker: "the habit",
        title: "You can read the magic now.",
        prose: [
          "A decorator is a function that takes a function and returns a function. The @ is punctuation. That is the entire trick.",
          "Next time a library shows you <code>@something</code>, unwrap it in your head: what does it wrap, and what does it return?",
        ],
        code: "print(\"18 lessons. Keep reading other people's code.\")",
      },
    ],
  },

  {
    id: "l19",
    n: 19,
    glyph: "⏳",
    title: "Async and await",
    blurb: "Wait for slow things without freezing everything else.",
    minutes: 9,
    finish: {
      title: "You know why async exists.",
      line: "Concurrency is not about doing more at once; it is about not wasting the waiting.",
    },
    steps: [
      {
        k: "teach",
        kicker: "why",
        title: "Waiting is most of a program's life.",
        prose: [
          "Fetching a web page, reading a slow disk, calling an API: the CPU sits idle for millions of cycles while it waits.",
          "Normal Python waits the whole time. Async Python lets the program do other work during that wait.",
        ],
        code: 'import time\n\nstart = time.time()\ntime.sleep(1)\ntime.sleep(1)\nprint(round(time.time() - start, 1), "seconds")',
        callout: "<b>Two seconds of doing nothing.</b> That is the problem async was invented for.",
      },
      {
        k: "teach",
        kicker: "async def",
        title: "Calling an async function returns a coroutine.",
        prose: [
          "Mark a function <code>async def</code> and calling it runs no code. You get a coroutine object: a recipe waiting to be run.",
          "<code>await</code> runs it, and is only legal inside another async function.",
        ],
        code: 'import asyncio\n\nasync def greet():\n    return "hello"\n\nprint(greet())\nprint(asyncio.run(greet()))',
        callout: "<b>Forgetting await</b> is the number one async bug: you print a coroutine object instead of an answer.",
      },
      {
        k: "mcq",
        prompt: "What does calling an async function without await give you?",
        choices: [
          { t: "A coroutine object that has not run yet", ok: true },
          { t: "The return value" },
          { t: "None" },
          { t: "An error every time" },
        ],
        explain: "The body only runs when something awaits it.",
      },
      {
        k: "teach",
        kicker: "await",
        title: "await means “pause me, not everyone”.",
        prose: [
          "At an <code>await</code> the function hands control back to the event loop, which runs whatever else is ready.",
          "When the thing you awaited finishes, your function resumes on the next line with the result.",
        ],
        code: 'import asyncio\n\nasync def fetch(name):\n    await asyncio.sleep(0.1)\n    return name + " done"\n\nasync def main():\n    print(await fetch("first"))\n\nasyncio.run(main())',
        callout: "<b>asyncio.run() starts the loop</b> once, at the top of your program. Everything async happens inside it.",
      },
      {
        k: "order",
        prompt: "Await the result.",
        promptSub: "Store what fetch_data() returns in data.",
        tokens: [{ t: "data" }, { t: "=" }, { t: "await fetch_data()" }],
        join: " ",
        explain: "Without await, data would hold a coroutine instead of the result.",
      },
      {
        k: "teach",
        kicker: "gather",
        title: "Run them at the same time.",
        prose: [
          "<code>asyncio.gather</code> starts several coroutines together and waits for all of them. Three one-second waits take one second, not three.",
          "The results come back in the order you passed them, whatever order they finish in.",
        ],
        code: 'import asyncio, time\n\nasync def slow(n):\n    await asyncio.sleep(1)\n    return n\n\nasync def main():\n    start = time.time()\n    print(await asyncio.gather(slow(1), slow(2), slow(3)))\n    print(round(time.time() - start, 1), "seconds")\n\nasyncio.run(main())',
        callout: "<b>Sequential awaits are not concurrency.</b> Three awaits in a row still take three seconds.",
      },
      {
        k: "mcq",
        prompt: "What does asyncio.gather do?",
        choices: [
          { t: "Runs coroutines concurrently and returns all results", ok: true },
          { t: "Runs them one after another" },
          { t: "Starts new threads" },
          { t: "Cancels the slowest one" },
        ],
        explain: "One event loop, many paused tasks — no threads involved.",
      },
      {
        k: "type",
        prompt: "Pause for a second.",
        promptSub: "Await asyncio.sleep for 1 second.",
        placeholder: "await ...",
        hint: "asyncio.sleep(1)",
        accept: [/^await\s+asyncio\.sleep\(\s*1\s*\)$/],
        solution: "await asyncio.sleep(1)",
        explain: "Inside async code, asyncio.sleep is the polite wait; time.sleep is not.",
      },
      {
        k: "teach",
        kicker: "slow code",
        title: "One blocking call stops the whole loop.",
        prose: [
          "Inside async code, <code>time.sleep</code> or a plain <code>requests.get</code> blocks the event loop: nothing else runs while it waits.",
          "Use the async version of the library instead — <code>aiohttp</code>, <code>httpx</code>, <code>asyncio.sleep</code> — or push the blocking call to a thread.",
        ],
        code: 'import asyncio, time\n\nasync def bad():\n    time.sleep(1)  # blocks everything\n\nasync def good():\n    await asyncio.sleep(1)  # yields\n\nprint("time.sleep inside async is the classic mistake")',
        callout: "<b>Async does not make CPU work faster.</b> It only helps while you wait.",
      },
      {
        k: "mcq",
        prompt: "Why is time.sleep dangerous inside an async function?",
        choices: [
          { t: "It blocks the event loop, so no other task runs", ok: true },
          { t: "It raises an error" },
          { t: "It is slower than asyncio.sleep" },
          { t: "It uses too much memory" },
        ],
        explain: "The loop is single-threaded; a blocking call freezes every task on it.",
      },
      {
        k: "teach",
        kicker: "real shape",
        title: "This is what fetching looks like.",
        prose: [
          "With an async HTTP client, the shape is: <code>async with</code> a session, <code>await</code> each request, gather them.",
          "One connection, many requests in flight — which is why async is the default in modern Python web code.",
        ],
        code: 'import asyncio, httpx\n\nasync def main():\n    async with httpx.AsyncClient(timeout=10) as client:\n        urls = ["https://example.com", "https://example.org"]\n        results = await asyncio.gather(*(client.get(u) for u in urls))\n        print([r.status_code for r in results])\n\n# asyncio.run(main())',
        callout: "<b>Always pass a timeout.</b> An async request with no timeout can wait forever.",
      },
      {
        k: "teach",
        kicker: "the habit",
        title: "Use async when you wait; use threads when you compute.",
        prose: [
          "Many slow network calls: async. Heavy number crunching: processes. A quick script: plain synchronous code, honestly.",
          "Adding async to code that never waits just adds ceremony.",
        ],
        code: 'print("wait a lot -> async\\ncompute a lot -> processes\\nneither -> keep it simple")',
      },
    ],
  },
  {
    id: "l20",
    n: 20,
    glyph: "📅",
    title: "Dates and times",
    blurb: "Stop storing dates as strings and hoping for the best.",
    minutes: 9,
    finish: {
      title: "Dates are data, not text.",
      line: "Store ISO, compute with datetime, convert to friendly text only at the edge.",
    },
    steps: [
      {
        k: "teach",
        kicker: "datetime",
        title: "One module, three words.",
        prose: [
          "<code>date</code> is a day. <code>datetime</code> is a day and a time. <code>timedelta</code> is a duration.",
          "<code>datetime.now()</code> gives the local clock; <code>datetime.now(timezone.utc)</code> gives the honest one.",
        ],
        code: 'from datetime import datetime, date\n\nnow = datetime.now()\nprint(now.year, now.month, now.day)\nprint(now.strftime("%H:%M"))\nprint(date.today())',
        callout: "<b>Never build dates with string concatenation.</b> Month lengths and leap years will find you.",
      },
      {
        k: "teach",
        kicker: "format",
        title: "strftime turns a date into text.",
        prose: [
          "<code>%Y</code> is a four-digit year, <code>%m</code> a zero-padded month, <code>%d</code> a day. <code>%H:%M:%S</code> is a clock.",
          "Choose a format once, write it down, and use it everywhere.",
        ],
        code: 'from datetime import datetime\n\nd = datetime(2026, 12, 7, 14, 30)\nprint(d.strftime("%Y-%m-%d"))\nprint(d.strftime("%d %B %Y"))\nprint(d.strftime("%H:%M"))',
        callout: "<b>%m is month, %M is minute.</b> Mixing them up is a rite of passage.",
      },
      {
        k: "mcq",
        prompt: "Which format gives 2026-12-07?",
        choices: [
          { t: '"%Y-%m-%d"', ok: true },
          { t: '"%d-%m-%Y"' },
          { t: '"%Y-%M-%d"' },
          { t: '"%y-%m-%d"' },
        ],
        explain: "%Y year, %m month, %d day — the ISO order that sorts correctly as text too.",
      },
      {
        k: "teach",
        kicker: "parse",
        title: "strptime turns text back into a date.",
        prose: [
          "The format string must match the input exactly, or you get a ValueError. That error is useful: it means the data is not what you promised.",
          "Wrap it in <code>try</code> when the input comes from a user or a file.",
        ],
        code: 'from datetime import datetime\n\ntext = "2026-12-07"\nd = datetime.strptime(text, "%Y-%m-%d")\nprint(d.year)\n\ntry:\n    datetime.strptime("07/12/2026", "%Y-%m-%d")\nexcept ValueError as err:\n    print("bad date:", err)',
        callout: "<b>strftime = format out. strptime = parse in.</b> The p is the only difference.",
      },
      {
        k: "order",
        prompt: "Add one day.",
        promptSub: "Store tomorrow in tomorrow.",
        tokens: [{ t: "tomorrow" }, { t: "=" }, { t: "today + timedelta(days=1)" }],
        join: " ",
        explain: "timedelta handles month ends and leap years for you.",
      },
      {
        k: "teach",
        kicker: "math",
        title: "Dates subtract into durations.",
        prose: [
          "Subtracting two dates gives a <code>timedelta</code>: days, seconds, and a total in seconds.",
          "Adding a timedelta to a date gives another date. That is the whole arithmetic model.",
        ],
        code: 'from datetime import date, timedelta\n\nstart = date(2026, 12, 1)\nend = date(2026, 12, 7)\nprint((end - start).days)\nprint(start + timedelta(weeks=2))\nprint((start + timedelta(days=30)) - start)',
        callout: "<b>Never add 30 days by editing the day number.</b> February exists.",
      },
      {
        k: "mcq",
        prompt: "What does end - start return for two dates?",
        choices: [
          { t: "A timedelta", ok: true },
          { t: "An int of days" },
          { t: "A string" },
          { t: "A float of seconds" },
        ],
        explain: "A timedelta — ask it for .days when you want a plain number.",
      },
      {
        k: "type",
        prompt: "Parse the date.",
        promptSub: "Turn the string \"2026-12-07\" into a datetime called d.",
        placeholder: "d = datetime.strptime(...)",
        hint: 'datetime.strptime("2026-12-07", "%Y-%m-%d")',
        accept: [/^d\s*=\s*datetime\.strptime\(\s*"2026-12-07"\s*,\s*"%Y-%m-%d"\s*\)$/, /^d\s*=\s*datetime\.strptime\(\s*'2026-12-07'\s*,\s*'%Y-%m-%d'\s*\)$/],
        solution: 'd = datetime.strptime("2026-12-07", "%Y-%m-%d")',
        explain: "The format string is a promise about the input. Break it and you get a ValueError.",
      },
      {
        k: "teach",
        kicker: "timezones",
        title: "Naive dates are a bug waiting for a flight.",
        prose: [
          "A datetime with no timezone is naive: it does not know where it is. Comparing naive and aware datetimes raises TypeError.",
          "Store UTC, convert to local only for display. People travel; servers do not.",
        ],
        code: 'from datetime import datetime, timezone, timedelta\n\nutc = datetime.now(timezone.utc)\nlocal = utc.astimezone()\nprint(utc.isoformat())\nprint(local.strftime("%H:%M local"))\nprint(utc.tzinfo is not None)',
        callout: "<b>“It worked on my machine”</b> is usually a timezone or a date format.",
      },
      {
        k: "mcq",
        prompt: "What is a naive datetime?",
        choices: [
          { t: "One with no timezone information", ok: true },
          { t: "One in the past" },
          { t: "One without a year" },
          { t: "One that is not a string" },
        ],
        explain: "No tzinfo means no fixed point in time — only a wall-clock reading.",
      },
      {
        k: "teach",
        kicker: "storage",
        title: "Save ISO 8601, always.",
        prose: [
          "A date written as <code>2026-12-07T14:30:00+00:00</code> is unambiguous, sorts correctly as text, and every language can parse it.",
          "Format for humans at the last moment, in the interface — never in the database.",
        ],
        code: 'from datetime import datetime, timezone\n\nstamp = datetime.now(timezone.utc).isoformat()\nprint(stamp)\nprint(datetime.fromisoformat(stamp).year)',
        callout: "<b>isoformat() and fromisoformat()</b> round-trip without a format string. Use them for anything you save.",
      },
      {
        k: "mcq",
        prompt: "Why store dates as ISO strings?",
        choices: [
          { t: "Unambiguous, sortable as text, parseable everywhere", ok: true },
          { t: "They take less memory than numbers" },
          { t: "Python requires it" },
          { t: "They are easier to read aloud" },
        ],
        explain: "One format, no guessing between 03/04 and 04/03.",
      },
      {
        k: "teach",
        kicker: "the habit",
        title: "Three rules and you are done.",
        prose: [
          "Parse early: turn input into datetime at the edge. Compute in datetime. Format late, for humans.",
          "Keep everything UTC until display, and write timestamps with isoformat().",
        ],
        code: 'print("parse early, compute in datetime, format late, store UTC")',
      },
    ],
  },
  {
    id: "l21",
    n: 21,
    glyph: "📦",
    title: "Sharing your code",
    blurb: "Turn a folder of scripts into something other people can install.",
    minutes: 9,
    finish: {
      title: "Your code is portable now.",
      line: "A module, a guard and a requirements file is already a real project.",
    },
    steps: [
      {
        k: "teach",
        kicker: "modules",
        title: "Every .py file is a module.",
        prose: [
          "Put <code>greet()</code> in <code>helpers.py</code> and any script in the same folder can <code>import helpers</code>.",
          "Python looks in the current folder, then in installed packages. That is the whole search order you need to know at first.",
        ],
        code: '# helpers.py\ndef greet(name):\n    return f"hi {name}"\n\n# main.py\n# from helpers import greet\n# print(greet("Pyi"))\nprint("two files, one import")',
        callout: "<b>Do not name a file after a library</b> — a local <code>random.py</code> will shadow the real one and confuse everything.",
      },
      {
        k: "teach",
        kicker: "main guard",
        title: "if __name__ == “__main__”:",
        prose: [
          "A file run directly has <code>__name__ == \"__main__\"</code>. A file imported has its own module name.",
          "Wrapping the demo code in that check means importing the file does not run the demo.",
        ],
        code: 'def greet(name):\n    return f"hi {name}"\n\nif __name__ == "__main__":\n    print(greet("Pyi"))',
        callout: "<b>This is why importing a library prints nothing.</b> Every well-behaved module does this.",
      },
      {
        k: "mcq",
        prompt: "What is __name__ inside a module that was imported?",
        choices: [
          { t: "The module's own name", ok: true },
          { t: '"__main__"' },
          { t: "None" },
          { t: "The file path" },
        ],
        explain: "Only the file you run directly gets __main__.",
      },
      {
        k: "type",
        prompt: "Import it.",
        promptSub: "Import greet from helpers.",
        placeholder: "from ... import ...",
        hint: "from helpers import greet",
        accept: [/^from\s+helpers\s+import\s+greet$/],
        solution: "from helpers import greet",
        explain: "Same folder, no install, no configuration.",
      },
      {
        k: "teach",
        kicker: "packages",
        title: "A folder with __init__.py is a package.",
        prose: [
          "Group related modules in a folder and importing becomes <code>from shapes.circle import area</code>.",
          "The <code>__init__.py</code> file marks the folder as a package; it can be empty, or it can re-export the useful names.",
        ],
        code: '# shapes/__init__.py\nfrom .circle import area\n\n# elsewhere\n# from shapes import area\nprint("a folder plus __init__.py is a package")',
        callout: "<b>Relative imports</b> (the leading dot) mean “inside this package”.",
      },
      {
        k: "mcq",
        prompt: "What does __init__.py do in a package?",
        choices: [
          { t: "Marks the folder as a package and can re-export names", ok: true },
          { t: "Runs the whole program" },
          { t: "Installs dependencies" },
          { t: "Nothing at all, ever" },
        ],
        explain: "It is the package's entry point, and often its public shop window.",
      },
      {
        k: "teach",
        kicker: "venv",
        title: "One project, one environment.",
        prose: [
          "A virtual environment is a private folder of packages. Installing something for one project cannot break another.",
          "Create it once per project, activate it in your shell, and keep the folder out of git.",
        ],
        code: '# in a terminal\npython -m venv .venv\nsource .venv/bin/activate     # Windows: .venv\\Scripts\\activate\npip install requests',
        callout: "<b>If pip says “externally managed environment”,</b> you forgot the venv. That message is a gift.",
      },
      {
        k: "order",
        prompt: "Create the environment.",
        promptSub: "Make a virtual environment in .venv.",
        tokens: [{ t: "python" }, { t: "-m" }, { t: "venv" }, { t: ".venv" }],
        join: " ",
        explain: "Running Python's own venv module, pointed at a folder name.",
      },
      {
        k: "teach",
        kicker: "requirements",
        title: "Write down what you installed.",
        prose: [
          "<code>pip freeze > requirements.txt</code> records exact versions. <code>pip install -r requirements.txt</code> recreates them.",
          "Exact versions matter: “it worked last month” is usually a dependency that moved.",
        ],
        code: '# requirements.txt\nrequests==2.32.3\nrich>=13.0\n\n# then, anywhere\n# pip install -r requirements.txt',
        callout: "<b>Pin exact versions</b> with == for apps; allow ranges for libraries other people install.",
      },
      {
        k: "mcq",
        prompt: "What is requirements.txt for?",
        choices: [
          { t: "Recording the packages a project needs", ok: true },
          { t: "Listing the project's Python files" },
          { t: "Storing secrets" },
          { t: "Describing the licence" },
        ],
        explain: "It is how another machine rebuilds your environment exactly.",
      },
      {
        k: "teach",
        kicker: "pyproject",
        title: "pyproject.toml is the modern front door.",
        prose: [
          "It declares the project name, version, dependencies and the command it installs — in one standard file.",
          "<code>pip install -e .</code> then makes your package importable from anywhere, while you keep editing it.",
        ],
        code: '[project]\nname = "idankal-helpers"\nversion = "0.1.0"\nrequires-python = ">=3.10"\ndependencies = ["requests>=2.32"]\n\n# pip install -e .',
        callout: "<b>-e means editable:</b> your edits apply immediately, no reinstall.",
      },
      {
        k: "mcq",
        prompt: "What does pip install -e . do?",
        choices: [
          { t: "Installs your project in editable mode", ok: true },
          { t: "Uninstalls everything" },
          { t: "Upgrades pip" },
          { t: "Runs your tests" },
        ],
        explain: "Editable installs link to your working copy instead of copying it.",
      },
      {
        k: "teach",
        kicker: "the habit",
        title: "You do not need PyPI yet.",
        prose: [
          "Publishing is <code>python -m build</code> then <code>twine upload</code> — but most code should stay a private module until someone else actually needs it.",
          "A clean folder, a main guard and a requirements file is a real, shareable project.",
          "You have finished the course: twenty-one lessons, real Python in your browser, and a project structure you can keep. Go build something small, real and slightly boring — then test it.",
        ],
        code: 'print("21 lessons. You did that.")\nprint("module + guard + requirements = a project somebody can run")',
      },
    ],
  },
];

const COMING_SOON = [
  "Building a web server",
  "Databases and SQLite",
  "Decorators with arguments",
];
