import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";

const answers = ["B", "A", "D", "B", "C", "B", "C", "B", "A", "B", "B", "B", "A", "B", "D", "C", "D", "B", "C", "C", "B", "B", "C", "A"];

export async function handleSubmission(request, save = put) {
  if (request.method !== "POST") {
    return new Response("Method not allowed.", { status: 405 });
  }

  let submission;
  try {
    submission = await request.json();
  } catch {
    return new Response("Invalid JSON.", { status: 400 });
  }

  if (!submission || typeof submission.name !== "string" ||
      !submission.name.trim() || submission.name.trim().length > 100 ||
      !Array.isArray(submission.answers) || submission.answers.length !== answers.length ||
      !submission.answers.every(answer => ["A", "B", "C", "D", "IDK"].includes(answer))) {
    return new Response("Please provide a name and an answer for every question.", { status: 400 });
  }

  const score = submission.answers.filter((answer, index) => answer === answers[index]).length;
  const result = {
    name: submission.name.trim(),
    answers: submission.answers,
    score,
    total: answers.length,
    submittedAt: new Date().toISOString()
  };

  try {
    await save(`submissions/${randomUUID()}.json`, JSON.stringify(result), {
      access: "private",
      contentType: "application/json"
    });
    return new Response("Submission saved.", { status: 200 });
  } catch (error) {
    console.error("Could not save submission:", error);
    return new Response("Could not save submission.", { status: 500 });
  }
}

export default {
  fetch(request) {
    return handleSubmission(request);
  }
};
