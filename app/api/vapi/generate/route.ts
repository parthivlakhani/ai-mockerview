import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { getRandomInterviewCover } from "@/lib/utils";
import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { extractQuestions } from "@/lib/questions";
import { parseInterviewInput } from "@/lib/interview-input";

export async function POST(request: Request) {
  // Only a signed-in user may spend generation quota or write to Firestore.
  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ success: false, error: "Not authenticated." }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = parseInterviewInput(body);

  if (!parsed.ok) {
    return Response.json({ success: false, error: parsed.error }, { status: 400 });
  }

  const { role, level, type, techstack, amount } = parsed.value;

  try {
    const { text: questions } = await generateText({
      model: google('gemini-2.0-flash-001'),
      prompt: `Prepare questions for a job interview.
                The job role is ${role}.
                The job experience level is ${level}.
                The tech stack used in the job is: ${techstack.join(', ')}.
                The focus between behavioural and technical questions should lean towards: ${type}.
                The amount of questions required is: ${amount}.
                Please return only the questions, without any additional text.
                The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
                Return the questions formatted like this:
                ["Question 1", "Question 2", "Question 3"]
            `,
    });

    const parsedQuestions = extractQuestions(questions);

    if (!parsedQuestions.length) {
      console.error('Question generation returned no usable questions', questions);
      return Response.json(
        { success: false, error: "The questions could not be generated. Please try again." },
        { status: 502 }
      );
    }

    const interview = {
      role,
      type,
      level,
      techstack,
      questions: parsedQuestions,
      userId: user.id,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const record = await db.collection('interviews').add(interview);

    return Response.json({ success: true, id: record.id }, { status: 200 });
  } catch (error) {
    console.error('Interview generation failed', error);

    return Response.json(
      { success: false, error: "The interview could not be generated. Please try again." },
      { status: 500 }
    );
  }
}
