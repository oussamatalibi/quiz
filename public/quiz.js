const questions = [
  {
    question: "What is the main purpose of an API?",
    options: ["To design the visual appearance of a website.", "To allow different software applications to communicate.", "To store files permanently on a computer.", "To replace the operating system."]
  },
  {
    question: "In a REST API, what is an endpoint?",
    options: ["A specific URL or route used to access a resource or operation.", "The programming language used by the backend.", "The database password.", "The frontend application's homepage."]
  },
  {
    question: "Which part of this URL identifies the resource route? http://127.0.0.1:8000/students",
    options: ["http", "127.0.0.1", "8000", "/students"]
  },
  {
    question: "What is HTTP?",
    options: ["A database management system.", "A protocol for communication between clients and servers.", "A Python web framework.", "A JavaScript library."]
  },
  {
    question: "Which HTTP method is normally used to retrieve all students?",
    options: ["POST", "PUT", "GET", "DELETE"]
  },
  {
    question: "Which HTTP method is used to add a new student?",
    options: ["GET", "POST", "DELETE", "PUT"]
  },
  {
    question: "In the endpoint /students/{name}, what does {name} represent?",
    options: ["A query parameter.", "A database table.", "A path parameter.", "An HTTP header."]
  },
  {
    question: "Which URL uses a query parameter to search for a student named Ahmed?",
    options: ["/students/Ahmed", "/students?name=Ahmed", "/students/{Ahmed}", "/students#Ahmed"]
  },
  {
    question: "What is FastAPI?",
    options: ["A Python framework for building APIs.", "A database management system.", "A frontend programming language.", "An operating system."]
  },
  {
    question: "What is the purpose of Uvicorn in our FastAPI project?",
    options: ["To create the HTML interface.", "To serve and run the FastAPI application.", "To manage the MySQL database.", "To replace Python."]
  },
  {
    question: "Which command starts our FastAPI application with automatic reloading?",
    options: ["python main.py --reload", "uvicorn main:app --reload", "fastapi start database", "npm run dev"]
  },
  {
    question: "What does @app.get(\"/students\") do?",
    options: ["Creates a database table named students.", "Defines an endpoint that responds to GET requests.", "Deletes all students.", "Starts the Uvicorn server."]
  },
  {
    question: "In our project, where are the students stored?",
    options: ["In a Python list of dictionaries.", "In a JavaScript array.", "In a permanent MySQL table.", "In a text file."]
  },
  {
    question: "What does students.append(new_student) do?",
    options: ["Removes a student from the list.", "Adds a new dictionary to the end of the list.", "Sorts students alphabetically.", "Returns the complete student list."]
  },
  {
    question: "Which HTTP status code indicates that a resource has been successfully created?",
    options: ["200 OK", "404 Not Found", "500 Internal Server Error", "201 Created"]
  },
  {
    question: "Which HTTP method is used to update an existing student's information in our project?",
    options: ["GET", "POST", "PUT", "DELETE"]
  },
  {
    question: "What is the purpose of the DELETE method?",
    options: ["Retrieve a student.", "Add a new student.", "Modify a student's information.", "Remove a student."]
  },
  {
    question: "Which tool did we choose to test our API requests during the workshop?",
    options: ["Photoshop", "Apidog", "Excel", "PowerPoint"]
  },
  {
    question: "What is the main purpose of Apidog in our project?",
    options: ["To design the frontend interface.", "To create Python lists.", "To send API requests and inspect responses.", "To replace FastAPI."]
  },
  {
    question: "Which URL provides the automatic interactive Swagger documentation in FastAPI?",
    options: ["/students", "/admin", "/docs", "/database"]
  },
  {
    question: "What does the JavaScript function fetch() allow us to do?",
    options: ["Start the Uvicorn server.", "Send HTTP requests to an API.", "Create Python dictionaries.", "Automatically create MySQL tables."]
  },
  {
    question: "Why do we use await in the expression await fetch(url)?",
    options: ["To execute the request twice.", "To wait for the asynchronous operation to finish before continuing.", "To convert Python code into JavaScript.", "To delete the HTTP response."]
  },
  {
    question: "What is the purpose of res.json() in JavaScript?",
    options: ["To convert JSON into HTML automatically.", "To send a POST request.", "To read and parse the response body as JSON.", "To restart the API."]
  },
  {
    question: "What does the following instruction do? const students = await res.json();",
    options: ["Stores the parsed JSON response in the students variable.", "Sends the students to the database.", "Deletes the students variable.", "Starts a new HTTP request."]
  }
];

const form = document.getElementById("quiz-form");
const questionsContainer = document.getElementById("questions");
const message = document.getElementById("message");
const submitButton = document.getElementById("submit-quiz");
const letters = ["A", "B", "C", "D", "IDK"];

questions.forEach((item, index) => {
  const fieldset = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = `${index + 1}. ${item.question}`;
  fieldset.appendChild(legend);

  [...item.options, "I don't know"].forEach((option, optionIndex) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    const text = document.createElement("span");
    label.className = "option";
    input.type = "radio";
    input.name = `question-${index}`;
    input.value = letters[optionIndex];
    input.required = true;
    text.textContent = optionIndex === 4 ? option : `${letters[optionIndex]}. ${option}`;
    label.append(input, text);
    fieldset.appendChild(label);
  });
  questionsContainer.appendChild(fieldset);
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const nameInput = document.getElementById("student-name");
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.setCustomValidity("Please enter your name.");
    nameInput.reportValidity();
    nameInput.setCustomValidity("");
    return;
  }

  const formData = new FormData(form);
  const answers = questions.map((_, index) => formData.get(`question-${index}`));
  submitButton.disabled = true;
  message.textContent = "Submitting your answers...";

  try {
    const response = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, answers })
    });
    if (!response.ok) {
      throw new Error(`The server returned error ${response.status}.`);
    }
    form.hidden = true;
    message.textContent = "Your answers have been submitted. Thank you!";
  } catch (error) {
    console.error("Quiz submission failed:", error);
    message.textContent = "Your answers could not be saved. Please try again.";
    submitButton.disabled = false;
  }
});
