# AI Mockerview

Mock interviews by voice. Pick a role, a level and a stack, and the app writes the questions and has a voice agent ask them out loud.

Live: https://ai-mockerview.vercel.app (email sign-up)

## How it works

1. Create an interview: role, level (junior, mid, senior), focus (technical, behavioural, mixed), stack and how many questions.
2. `POST /api/vapi/generate` asks Gemini for the questions, parses them and saves the interview to Firestore against your account.
3. On the interview page a Vapi voice agent asks the questions, and the newest line of the transcript appears as it talks.
4. The home page lists your interviews and the newest interviews other users have created.

## Stack

Next.js (App Router) with TypeScript, Tailwind and shadcn/ui, Firebase Auth and Firestore with the admin SDK on the server, Vapi for the call, Gemini through the Vercel AI SDK.

## What works, and what does not

Working: email sign-up and sign-in, question generation, saved interviews, the voice call, and two unit test files for question parsing and input validation (`npm test`).

Not built yet: feedback. The home page promises "instant feedback" and the cards show a score placeholder, but nothing is graded and the transcript is not saved after the call. It is a practice caller, not a graded mock interview.

## Run it locally

```bash
npm install
npm run dev
```

Environment: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` for Firestore, `NEXT_PUBLIC_VAPI_WEB_TOKEN` and `NEXT_PUBLIC_VAPI_ASSISTANT_ID` for the voice agent. Without the Vapi keys the interview page lists the questions as text instead of starting a call.
