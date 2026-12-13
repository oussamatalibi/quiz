export function countAnswered(answers) {
  return answers.filter(answer => answer !== null).length;
}

export function calculateResults(questions, answers) {
  const correctCount = questions.reduce(
    (score, question, index) => score + (answers[index] === question.answer ? 1 : 0),
    0
  );
  const percentage = Math.round((correctCount / questions.length) * 100);
  let message;

  if (correctCount <= 3) {
    message = "Keep practicing! Every review will help you improve.";
  } else if (correctCount <= 6) {
    message = "Good effort! Keep learning—you’re on the right track.";
  } else if (correctCount <= 8) {
    message = "Very good! You already understand many of these concepts.";
  } else {
    message = "Excellent work! You have a strong understanding of security.";
  }

  return {
    correctCount,
    incorrectCount: questions.length - correctCount,
    percentage,
    message
  };
}

export function buildResultReport(questions, answers, studentName, result, submittedAt = new Date()) {
  const lines = [
    "Authentication & Security – Password Security Quiz",
    `Student: ${studentName.replace(/\s+/g, " ").trim()}`,
    `Submitted: ${submittedAt.toISOString()}`,
    `Score: ${result.correctCount}/${questions.length} (${result.percentage}%)`,
    `Correct answers: ${result.correctCount}`,
    `Incorrect answers: ${result.incorrectCount}`,
    `Performance: ${result.message}`,
    ""
  ];

  questions.forEach((question, index) => {
    const selected = answers[index];
    const correct = selected === question.answer;
    lines.push(
      `Question ${index + 1}: ${question.question}`,
      ...(question.code ? [`Code:\n${question.code}`] : []),
      `Your answer: ${"ABCD"[selected]}. ${question.options[selected]}`,
      `Correct answer: ${"ABCD"[question.answer]}. ${question.options[question.answer]}`,
      `Result: ${correct ? "CORRECT" : "INCORRECT"}`,
      `Explanation: ${question.explanation}`,
      ""
    );
  });

  return lines.join("\n");
}
