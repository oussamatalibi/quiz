import { questions } from "./password-security-data.js";
import { buildResultReport, calculateResults, countAnswered } from "./password-security-logic.js";

const letters = ["A", "B", "C", "D"];
const answers = Array(questions.length).fill(null);
let currentQuestion = 0;
let submitted = false;
let submitting = false;

const quizPanel = document.getElementById("quiz-panel");
const resultsPanel = document.getElementById("results-panel");
const questionNav = document.getElementById("question-nav");
const questionNumber = document.getElementById("question-number");
const questionTitle = document.getElementById("question-title");
const answersContainer = document.getElementById("answers");
const answeredCount = document.getElementById("answered-count");
const progressBar = document.getElementById("progress-bar");
const progressFill = document.getElementById("progress-fill");
const previousButton = document.getElementById("previous-button");
const nextButton = document.getElementById("next-button");
const finishButton = document.getElementById("finish-button");
const submitHint = document.getElementById("submit-hint");
const confirmDialog = document.getElementById("confirm-dialog");
const studentNameInput = document.getElementById("student-name");
const saveMessage = document.getElementById("save-message");
const dialogSaveMessage = document.getElementById("dialog-save-message");
const confirmSubmitButton = document.getElementById("confirm-submit");

function renderNavigation() {
  questionNav.replaceChildren();
  questions.forEach((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "question-dot";
    button.textContent = String(index + 1);
    button.setAttribute("aria-label", `Go to question ${index + 1}`);
    button.setAttribute("aria-current", index === currentQuestion ? "step" : "false");
    if (answers[index] !== null) button.classList.add("is-answered");
    if (index === currentQuestion) button.classList.add("is-current");
    button.addEventListener("click", () => {
      currentQuestion = index;
      render();
    });
    questionNav.appendChild(button);
  });
}

function renderQuestion() {
  const item = questions[currentQuestion];
  questionNumber.textContent = `Question ${currentQuestion + 1} / ${questions.length}`;
  questionTitle.textContent = item.question;
  answersContainer.replaceChildren();

  if (item.code) {
    const code = document.createElement("pre");
    code.className = "question-code";
    const codeContent = document.createElement("code");
    codeContent.textContent = item.code;
    code.appendChild(codeContent);
    answersContainer.appendChild(code);
  }

  item.options.forEach((option, optionIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-option";
    button.setAttribute("aria-pressed", String(answers[currentQuestion] === optionIndex));
    if (answers[currentQuestion] === optionIndex) button.classList.add("is-selected");

    const letter = document.createElement("span");
    letter.className = "answer-letter";
    letter.textContent = letters[optionIndex];
    const text = document.createElement("span");
    text.className = "answer-text";
    text.textContent = option;
    button.append(letter, text);
    button.addEventListener("click", () => {
      if (submitted) return;
      answers[currentQuestion] = optionIndex;
      render();
    });
    answersContainer.appendChild(button);
  });
}

function renderProgress() {
  const answered = countAnswered(answers);
  answeredCount.textContent = `${answered} / ${questions.length} answered`;
  progressBar.setAttribute("aria-valuenow", String(answered));
  progressFill.style.width = `${(answered / questions.length) * 100}%`;
  finishButton.disabled = answered !== questions.length || !studentNameInput.value.trim() || submitted || submitting;
  submitHint.textContent = answered === questions.length
    ? (studentNameInput.value.trim()
      ? "All questions are answered. You can finish the quiz."
      : "Enter your name to finish the quiz.")
    : `Answer ${questions.length - answered} more question${questions.length - answered > 1 ? "s" : ""} to finish the quiz.`;
}

function render() {
  renderNavigation();
  renderQuestion();
  renderProgress();
  previousButton.disabled = currentQuestion === 0;
  nextButton.disabled = currentQuestion === questions.length - 1;
}

async function submitQuiz() {
  if (submitted || submitting || countAnswered(answers) !== questions.length) return;
  const name = studentNameInput.value.trim();
  if (!name) {
    confirmDialog.close();
    studentNameInput.setCustomValidity("Please enter your name.");
    studentNameInput.focus();
    studentNameInput.reportValidity();
    return;
  }

  submitting = true;
  confirmSubmitButton.disabled = true;
  confirmSubmitButton.textContent = "Saving…";
  dialogSaveMessage.textContent = "";
  saveMessage.textContent = "";
  renderProgress();

  try {
    const response = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        quizId: "password-security",
        answers: answers.map(answer => letters[answer])
      })
    });
    if (!response.ok) {
      const errorMessage = await response.text();
      throw new Error(errorMessage || `The server returned error ${response.status}.`);
    }

    submitted = true;
    const result = calculateResults(questions, answers);
    quizPanel.hidden = true;
    confirmDialog.close();
    resultsPanel.hidden = false;
    renderResults(result, name, new Date());
    resultsPanel.focus();
  } catch (error) {
    console.error("Quiz submission failed:", error);
    dialogSaveMessage.textContent = "Your answers could not be saved. Check your connection and try again.";
  } finally {
    submitting = false;
    confirmSubmitButton.disabled = false;
    confirmSubmitButton.textContent = "Yes, finish";
    renderProgress();
  }
}

function renderResults(result, name, submittedAt) {
  resultsPanel.replaceChildren();

  const summary = document.createElement("div");
  summary.className = "results-summary";
  const resultEyebrow = document.createElement("p");
  resultEyebrow.className = "eyebrow";
  resultEyebrow.textContent = "YOUR SESSION RESULTS";
  const title = document.createElement("h2");
  title.id = "results-title";
  title.textContent = "Quiz complete!";
  const student = document.createElement("p");
  student.className = "performance-message";
  student.textContent = `Student: ${name}`;
  const score = document.createElement("p");
  score.className = "score";
  score.innerHTML = `<strong>${result.correctCount}<span>/${questions.length}</span></strong><span class="score-percent">${result.percentage}%</span>`;
  const message = document.createElement("p");
  message.className = "performance-message";
  message.textContent = result.message;
  const stats = document.createElement("div");
  stats.className = "result-stats";
  stats.innerHTML = `<div><strong>${result.correctCount}</strong><span>Correct answers</span></div><div><strong>${result.incorrectCount}</strong><span>Incorrect answers</span></div>`;
  const restart = document.createElement("button");
  restart.type = "button";
  restart.className = "button button-primary restart-button";
  restart.textContent = "↻ Try again";
  restart.addEventListener("click", restartQuiz);
  const download = document.createElement("button");
  download.type = "button";
  download.className = "button button-download";
  download.textContent = "↓ Download results & answer review";
  download.addEventListener("click", () => downloadResults(result, name, submittedAt));
  summary.append(resultEyebrow, title, student, score, message, stats, download, restart);

  const reviewHeading = document.createElement("h3");
  reviewHeading.className = "review-heading";
  reviewHeading.textContent = "Answer review";
  const reviewList = document.createElement("div");
  reviewList.className = "review-list";

  questions.forEach((item, index) => {
    const selected = answers[index];
    const isCorrect = selected === item.answer;
    const card = document.createElement("article");
    card.className = `review-card ${isCorrect ? "is-correct" : "is-incorrect"}`;
    const heading = document.createElement("div");
    heading.className = "review-question-heading";
    const number = document.createElement("span");
    number.className = "review-number";
    number.textContent = `Question ${index + 1}`;
    const status = document.createElement("span");
    status.className = "review-status";
    status.textContent = isCorrect ? "✓ Correct" : "✕ Incorrect";
    const prompt = document.createElement("h4");
    prompt.textContent = item.question;
    heading.append(number, status);
    card.append(heading, prompt);

    if (item.code) {
      const code = document.createElement("pre");
      code.className = "question-code review-code";
      const codeContent = document.createElement("code");
      codeContent.textContent = item.code;
      code.appendChild(codeContent);
      card.appendChild(code);
    }

    const choices = document.createElement("div");
    choices.className = "review-choices";
    item.options.forEach((option, optionIndex) => {
      const choice = document.createElement("p");
      choice.className = "review-choice";
      if (optionIndex === item.answer) choice.classList.add("is-answer");
      if (optionIndex === selected && !isCorrect) choice.classList.add("is-wrong-selection");
      choice.textContent = `${letters[optionIndex]}. ${option}`;
      choices.appendChild(choice);
    });
    const explanation = document.createElement("p");
    explanation.className = "explanation";
    explanation.innerHTML = `<strong>Explanation:</strong> `;
    explanation.appendChild(document.createTextNode(item.explanation));
    card.append(choices, explanation);
    reviewList.appendChild(card);
  });

  resultsPanel.append(summary, reviewHeading, reviewList);
}

function downloadResults(result, name, submittedAt) {
  const report = buildResultReport(questions, answers, name, result, submittedAt);
  const file = new Blob([report], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student";
  link.href = url;
  link.download = `password-security-quiz-${safeName}-${submittedAt.toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function restartQuiz() {
  answers.fill(null);
  currentQuestion = 0;
  submitted = false;
  submitting = false;
  saveMessage.textContent = "";
  dialogSaveMessage.textContent = "";
  resultsPanel.hidden = true;
  quizPanel.hidden = false;
  render();
  document.getElementById("quiz-app").scrollIntoView({ behavior: "smooth" });
}

previousButton.addEventListener("click", () => {
  if (currentQuestion > 0) {
    currentQuestion -= 1;
    render();
  }
});

nextButton.addEventListener("click", () => {
  if (currentQuestion < questions.length - 1) {
    currentQuestion += 1;
    render();
  }
});

finishButton.addEventListener("click", () => {
  if (!finishButton.disabled && !submitted) confirmDialog.showModal();
});

document.getElementById("cancel-submit").addEventListener("click", () => confirmDialog.close());
confirmSubmitButton.addEventListener("click", submitQuiz);
studentNameInput.addEventListener("input", () => {
  studentNameInput.setCustomValidity("");
  renderProgress();
});

render();
