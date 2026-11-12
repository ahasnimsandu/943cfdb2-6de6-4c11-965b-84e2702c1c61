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
];

const COMING_SOON = [
  "Classes and objects",
  "Files and error handling",
  "Your first real project",
];
