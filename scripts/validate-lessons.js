/* Checks the lesson data before anything is deployed.
   Usage: node scripts/validate-lessons.js */

const fs = require("fs");
const vm = require("vm");

const src = fs.readFileSync("public/lessons.js", "utf8");
const ctx = vm.createContext({ console });
vm.runInContext(src + "\n;globalThis.L = LESSONS; globalThis.S = COMING_SOON;", ctx);

const lessons = ctx.L;
const problems = [];
const seen = new Set();
let steps = 0;
let minutes = 0;

lessons.forEach((lesson, index) => {
  if (seen.has(lesson.id)) problems.push(`duplicate id ${lesson.id}`);
  seen.add(lesson.id);
  if (lesson.n !== index + 1) problems.push(`${lesson.id}: n is ${lesson.n}, expected ${index + 1}`);
  ["id", "title", "blurb", "glyph"].forEach((key) => {
    if (!lesson[key]) problems.push(`${lesson.id}: missing ${key}`);
  });
  if (!lesson.finish || !lesson.finish.title || !lesson.finish.line) {
    problems.push(`${lesson.id}: finish incomplete`);
  }

  minutes += lesson.minutes || 0;

  lesson.steps.forEach((step, i) => {
    steps++;
    const at = `${lesson.id}[${i}] ${step.k}`;

    if (step.k === "teach") {
      if (!step.title) problems.push(`${at}: no title`);
      if (!Array.isArray(step.prose) || !step.prose.length) problems.push(`${at}: no prose`);
      if (typeof step.code !== "string" || !step.code.trim()) problems.push(`${at}: no code`);
    } else if (step.k === "mcq") {
      if (!step.prompt) problems.push(`${at}: no prompt`);
      if ((step.choices || []).length < 3) problems.push(`${at}: fewer than 3 choices`);
      if ((step.choices || []).filter((c) => c.ok).length !== 1) problems.push(`${at}: needs exactly one correct choice`);
      if (!step.explain) problems.push(`${at}: no explain`);
    } else if (step.k === "order") {
      if (!step.tokens || step.tokens.length < 2) problems.push(`${at}: tokens`);
      if (!step.prompt || !step.explain) problems.push(`${at}: prompt/explain`);
    } else if (step.k === "type") {
      if (!step.prompt || !step.solution) problems.push(`${at}: prompt/solution`);
      if (!Array.isArray(step.accept) || !step.accept.length) problems.push(`${at}: accept`);
      let matches = false;
      (step.accept || []).forEach((re) => {
        // regexes come from another vm context, so instanceof would lie
        if (Object.prototype.toString.call(re) !== "[object RegExp]") {
          problems.push(`${at}: accept is not a regex`);
        } else if (re.test(step.solution)) {
          matches = true;
        }
      });
      if (!matches) problems.push(`${at}: solution does not match its own accept`);
    } else {
      problems.push(`${at}: unknown kind ${step.k}`);
    }
  });
});

console.log(`lessons: ${lessons.length} | steps: ${steps} | minutes: ${minutes}`);
console.log("per lesson: " + lessons.map((l) => `${l.id}:${l.steps.length}`).join(" "));
console.log("coming soon: " + ctx.S.join(", "));
console.log(problems.length ? "problems:\n  " + problems.join("\n  ") : "problems: none");
if (problems.length) process.exit(1);
