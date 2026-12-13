import assert from "node:assert/strict";
import test from "node:test";
import { questions } from "../public/password-security-data.js";
import { buildResultPdf, buildResultReport, calculateResults } from "../public/password-security-logic.js";

test("builds a downloadable report with the score and correct and incorrect answers", () => {
  const answers = questions.map(question => question.answer);
  answers[0] = 0;
  const result = calculateResults(questions, answers);
  const submittedAt = new Date("2026-12-13T12:00:00.000Z");
  const report = buildResultReport(questions, answers, "  Jamie   Student ", result, submittedAt);

  assert.match(report, /Student: Jamie Student/);
  assert.match(report, /Score: 9\/10 \(90%\)/);
  assert.match(report, /Your answer: A\. It contains only numbers\./);
  assert.match(report, /Correct answer: C\. It is long, unique, and difficult to guess\./);
  assert.match(report, /Result: INCORRECT/);
  assert.match(report, /Explanation: A strong password should be sufficiently long, unique, and difficult to predict\./);
  assert.match(report, /import hashlib/);
  assert.match(report, /Result: CORRECT/);
});

test("builds a valid multi-page PDF report", () => {
  const answers = questions.map(question => question.answer);
  const report = buildResultReport(
    questions,
    answers,
    "Jamie Student",
    calculateResults(questions, answers),
    new Date("2026-12-13T12:00:00.000Z")
  );
  const pdf = new TextDecoder().decode(buildResultPdf(report));

  assert.ok(pdf.startsWith("%PDF-1.4"));
  assert.match(pdf, /\/Type \/Pages/);
  assert.match(pdf, /Correct answer: D/);
  assert.match(pdf, /Explanation: Dedicated password-hashing algorithms/);
  assert.match(pdf, /%%EOF/);
});
