# Quiz site

## Deploy to Vercel

1. Import the `quiz-vercel` folder as a Vercel project. If importing the
   containing repository, set its Root Directory to `quiz-vercel`.
2. In the project's Storage tab, create a **private** Blob store and connect it
   to the project. Redeploy after connecting it.
3. Share the deployment URL with students. The REST API quiz and the Password
   Security quiz both save submissions privately, one JSON file per attempt.
   Each record includes the student's name, quiz ID, answers, score, and
   submission time. Students are not shown their scores until the quiz is
   submitted.

## Local development

Run `npm run dev` to serve the quizzes at `http://localhost:3000`. To save
submissions locally, make the Vercel Blob `BLOB_READ_WRITE_TOKEN` available in
the shell before starting the server. On Vercel, the connected private Blob
store provides this token automatically.

The quiz endpoint is public: anyone with the URL can submit answers. Do not
rely on names as proof of identity.

## Read results

From this folder, install dependencies and use the Vercel CLI to log in and
link the project. Pull its environment variables, then download the results:

```powershell
npm install
npx vercel login
npx vercel link
npx vercel env pull .env.local
node --env-file=.env.local scripts\results.js > results.jsonl
```

Keep the environment file and results private. The result file contains one
JSON object per line, including the student's name, quiz ID, answers, and score.
An `IDK` answer on the REST API quiz means the student selected "I don't know"
and earns no point.
