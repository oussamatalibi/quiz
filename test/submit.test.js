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
