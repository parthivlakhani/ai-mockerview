export type InterviewInput = {
  role: string;
  level: string;
  type: string;
  techstack: string[];
  amount: number;
};

export type ParseInterviewInputResult =
  | { ok: true; value: InterviewInput }
  | { ok: false; error: string };

const MAX_AMOUNT = 20;
const DEFAULT_AMOUNT = 5;

const cleanString = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const cleanTechstack = (value: unknown): string[] => {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  const techstack = raw
    .map((item) => cleanString(item, 40))
    .filter(Boolean);

  return Array.from(new Set(techstack)).slice(0, 10);
};

const cleanAmount = (value: unknown): number => {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number.parseInt(value, 10)
        : Number.NaN;

  if (!Number.isFinite(parsed)) return DEFAULT_AMOUNT;

  return Math.min(Math.max(Math.trunc(parsed), 1), MAX_AMOUNT);
};

/**
 * Validate and normalise the body of a generate request.
 * The caller's identity is deliberately not read from here: it comes from the
 * session, never from the request body.
 */
export function parseInterviewInput(body: unknown): ParseInterviewInputResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const raw = body as Record<string, unknown>;

  const role = cleanString(raw.role, 80);
  if (role.length < 2) {
    return { ok: false, error: "role is required (at least 2 characters)." };
  }

  const level = cleanString(raw.level, 40);
  if (!level) {
    return { ok: false, error: "level is required." };
  }

  const type = cleanString(raw.type, 40);
  if (!type) {
    return { ok: false, error: "type is required." };
  }

  const techstack = cleanTechstack(raw.techstack);
  if (!techstack.length) {
    return { ok: false, error: "techstack is required." };
  }

  return {
    ok: true,
    value: { role, level, type, techstack, amount: cleanAmount(raw.amount) },
  };
}
