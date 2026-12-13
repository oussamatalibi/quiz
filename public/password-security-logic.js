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

export function buildResultPdf(reportText) {
  const encoder = new TextEncoder();
  const maxLinesPerPage = 50;
  const lines = reportText.split(/\r?\n/).flatMap(line => {
    if (line.length <= 88) return [line];
    const wrapped = [];
    let current = "";
    for (const word of line.split(/\s+/)) {
      if (current && `${current} ${word}`.length > 88) {
        wrapped.push(current);
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) wrapped.push(current);
    return wrapped;
  });
  const pages = [];
  for (let index = 0; index < lines.length; index += maxLinesPerPage) {
    pages.push(lines.slice(index, index + maxLinesPerPage));
  }

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pages.map((_, index) => `${3 + index * 2} 0 R`).join(" ")}] /Count ${pages.length} >>`
  ];

  pages.forEach((pageLines, index) => {
    const pageObject = 3 + index * 2;
    const contentObject = pageObject + 1;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> >> >> /Contents ${contentObject} 0 R >>`
    );

    const textCommands = pageLines.map((line, lineIndex) =>
      `${lineIndex === 0 ? "50 790 Td" : "T*"}\n(${encodePdfText(line)}) Tj`
    ).join("\n");
    const pageNumber = encodePdfText(`Page ${index + 1} of ${pages.length}`);
    const stream = `BT\n/F1 10 Tf\n14 TL\n${textCommands}\nET\nBT\n/F1 8 Tf\n500 30 Td\n(${pageNumber}) Tj\nET\n`;
    const streamLength = encoder.encode(stream).length;
    objects.push(`<< /Length ${streamLength} >>\nstream\n${stream}endstream`);
  });

  const parts = ["%PDF-1.4\n"];
  const offsets = [0];
  let byteLength = encoder.encode(parts[0]).length;
  objects.forEach((object, index) => {
    offsets.push(byteLength);
    const serialized = `${index + 1} 0 obj\n${object}\nendobj\n`;
    parts.push(serialized);
    byteLength += encoder.encode(serialized).length;
  });

  const xrefOffset = byteLength;
  parts.push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (const offset of offsets.slice(1)) {
    parts.push(`${String(offset).padStart(10, "0")} 00000 n \n`);
  }
  parts.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );
  return encoder.encode(parts.join(""));
}

function encodePdfText(value) {
  const winAnsi = {
    "€": 0x80, "‚": 0x82, "ƒ": 0x83, "„": 0x84, "…": 0x85, "†": 0x86,
    "‡": 0x87, "ˆ": 0x88, "‰": 0x89, "Š": 0x8a, "‹": 0x8b, "Œ": 0x8c,
    "Ž": 0x8e, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95,
    "–": 0x96, "—": 0x97, "˜": 0x98, "™": 0x99, "š": 0x9a, "›": 0x9b,
    "œ": 0x9c, "ž": 0x9e, "Ÿ": 0x9f
  };
  return Array.from(value, character => {
    const code = character.codePointAt(0);
    const byte = winAnsi[character] ?? (
      (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)
        ? code
        : null
    );
    if (byte === null) return "?";
    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) {
      return `\\${String.fromCharCode(byte)}`;
    }
    if (byte < 0x20 || byte > 0x7e) {
      return `\\${byte.toString(8).padStart(3, "0")}`;
    }
    return String.fromCharCode(byte);
  }).join("");
}
