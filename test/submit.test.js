import assert from "node:assert/strict";
import test from "node:test";
import { handleSubmission } from "../api/submit.js";

test("saves I don't know answers without awarding points", async () => {
  const answers = ["IDK", "A", "D", "B", "C", "B", "C", "B", "A", "B", "B", "B", "A", "B", "D", "C", "D", "B", "C", "C", "B", "B", "C", "A"];
  const request = new Request("http://localhost/api/submit", {
    method: "POST",
    body: JSON.stringify({ name: "Test Student", answers })
  });
  let saved;
  const response = await handleSubmission(request, async (path, body) => {
    saved = JSON.parse(body);
  });

  assert.equal(response.status, 200);
  assert.equal(saved.answers[0], "IDK");
  assert.equal(saved.score, 23);
});

test("accepts I don't know for every question", async () => {
  const request = new Request("http://localhost/api/submit", {
    method: "POST",
    body: JSON.stringify({ name: "Test Student", answers: Array(24).fill("IDK") })
  });
  let saved;
  const response = await handleSubmission(request, async (path, body) => {
    saved = JSON.parse(body);
  });

  assert.equal(response.status, 200);
  assert.equal(saved.score, 0);
});

test("saves password-security quiz answers and score", async () => {
  const answers = ["C", "B", "C", "A", "B", "C", "B", "C", "B", "D"];
  const request = new Request("http://localhost/api/submit", {
    method: "POST",
    body: JSON.stringify({
      name: " Password Quiz Student ",
      quizId: "password-security",
      answers
    })
  });
  let saved;
  const response = await handleSubmission(request, async (path, body, options) => {
    saved = JSON.parse(body);
    assert.match(path, /^submissions\/.+\.json$/);
    assert.equal(options.access, "private");
  });

  assert.equal(response.status, 200);
  assert.equal(saved.name, "Password Quiz Student");
  assert.equal(saved.quizId, "password-security");
  assert.equal(saved.score, 10);
  assert.equal(saved.total, 10);
});

test("rejects password-security submissions with the wrong number of answers", async () => {
  const request = new Request("http://localhost/api/submit", {
    method: "POST",
    body: JSON.stringify({
      name: "Test Student",
      quizId: "password-security",
      answers: Array(24).fill("A")
    })
  });
  const response = await handleSubmission(request, async () => {
    assert.fail("Invalid submission must not be saved.");
  });

  assert.equal(response.status, 400);
});
