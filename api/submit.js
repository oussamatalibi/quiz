import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";

const quizzes = {
  "rest-api": {
    title: "REST API Quiz",
    answers: ["B", "A", "D", "B", "C", "B", "C", "B", "A", "B", "B", "B", "A", "B", "D", "C", "D", "B", "C", "C", "B", "B", "C", "A"],
    allowUnknown: true
  },
  "password-security": {
    title: "Authentication & Security – Passwords & Password Security",
    answers: ["C", "B", "C", "A", "B", "C", "B", "C", "B", "D"],
    allowUnknown: false
  }
};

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

  const quizId = submission?.quizId ?? "rest-api";
  const quiz = quizzes[quizId];
  if (!submission || typeof submission.name !== "string" ||
      !submission.name.trim() || submission.name.trim().length > 100 ||
      !quiz || !Array.isArray(submission.answers) ||
      submission.answers.length !== quiz.answers.length ||
      !submission.answers.every(answer =>
        ["A", "B", "C", "D"].includes(answer) || (quiz.allowUnknown && answer === "IDK"))) {
    return new Response("Please provide a name and an answer for every question.", { status: 400 });
  }

  const score = submission.answers.filter((answer, index) => answer === quiz.answers[index]).length;
  const result = {
    name: submission.name.trim(),
    quizId,
    quizTitle: quiz.title,
    answers: submission.answers,
    score,
    total: quiz.answers.length,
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
