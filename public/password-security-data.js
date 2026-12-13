export const questions = [
  {
    question: "What is the main characteristic of a strong password?",
    options: [
      "It contains only numbers.",
      "It is short and easy to remember.",
      "It is long, unique, and difficult to guess.",
      "It contains the user's first name."
    ],
    answer: 2,
    explanation: "A strong password should be sufficiently long, unique, and difficult to predict."
  },
  {
    question: "Which of the following is the weakest password?",
    options: ["Blue!Tiger#92", "123456", "Coding@School2026", "River$Moon84"],
    answer: 1,
    explanation: "123456 is extremely predictable and commonly used."
  },
  {
    question: "Why is storing passwords in plain text dangerous?",
    options: [
      "It makes the website slower.",
      "It increases the password length.",
      "Anyone accessing the database could read the original passwords.",
      "It prevents users from logging in."
    ],
    answer: 2,
    explanation: "Plain-text storage exposes the original passwords if the database is compromised."
  },
  {
    question: "What is hashing?",
    options: [
      "A process that transforms data into a one-way digital representation.",
      "A process that deletes passwords.",
      "A method for reversing encrypted messages.",
      "A technique for creating user accounts."
    ],
    answer: 0,
    explanation: "Hashing transforms an input into a hash, which is designed to be difficult to reverse."
  },
  {
    question: "What happens when we hash the same input twice using SHA-256?",
    options: [
      "We obtain two different hashes.",
      "We obtain the same hash.",
      "The password disappears.",
      "The algorithm generates a random password."
    ],
    answer: 1,
    explanation: "SHA-256 is deterministic. The same input produces the same hash."
  },
  {
    question: "What is SHA-256?",
    options: [
      "The Python programming language.",
      "A database management system.",
      "A cryptographic hashing algorithm.",
      "A password recovery application."
    ],
    answer: 2,
    explanation: "SHA-256 is a cryptographic hash function that generates a 256-bit digest."
  },
  {
    question: "Which Python library can be used to generate a SHA-256 hash?",
    options: ["random", "hashlib", "turtle", "pygame"],
    answer: 1,
    explanation: "Python's hashlib library provides cryptographic hash functions, including SHA-256."
  },
  {
    question: "Consider the following Python code:",
    code: [
      "import hashlib",
      "",
      "password = \"Hello123\"",
      "",
      "hashed = hashlib.sha256(",
      "    password.encode()",
      ").hexdigest()",
      "",
      "print(hashed)"
    ].join("\n"),
    options: [
      "It encrypts the password using a secret key.",
      "It deletes the password.",
      "It generates a SHA-256 hash of the password and displays it.",
      "It checks whether the password is strong."
    ],
    answer: 2,
    explanation: "The program converts the password to bytes, generates its SHA-256 digest, and displays the hexadecimal representation."
  },
  {
    question: "What is the main difference between hashing and encryption?",
    options: [
      "Both are designed to be reversed using a key.",
      "Hashing is designed to be one-way, while encryption is reversible using the appropriate key.",
      "Hashing is only used for images.",
      "Encryption cannot protect information."
    ],
    answer: 1,
    explanation: "Encryption allows authorized recovery of the original data using a key. Hashing is designed as a one-way transformation."
  },
  {
    question: "Which approach is recommended for storing user passwords in a real application?",
    options: [
      "Store passwords directly in the database.",
      "Convert passwords to Base64.",
      "Use SHA-256 alone without additional protection.",
      "Use a dedicated password-hashing algorithm such as Argon2 or bcrypt, with appropriate salts and parameters."
    ],
    answer: 3,
    explanation: "Dedicated password-hashing algorithms are designed to make password guessing more expensive and support secure password storage."
  }
];
