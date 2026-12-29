import assert from "node:assert/strict";
import test from "node:test";

import { extractQuestions } from "../questions.ts";

test("reads a plain JSON array", () => {
  assert.deepEqual(extractQuestions('["What is React?", "Explain closures"]'), [
    "What is React?",
    "Explain closures",
  ]);
});

test("ignores a code fence and a leading sentence", () => {
  const raw = 'Here are the questions:\n```json\n["Q1", "Q2"]\n```';
  assert.deepEqual(extractQuestions(raw), ["Q1", "Q2"]);
});

test("falls back to a bulleted list when the model ignores the format", () => {
  const raw = "1. Tell me about yourself\n2. Why this role?\n- What is a closure?";
  assert.deepEqual(extractQuestions(raw), [
    "Tell me about yourself",
    "Why this role?",
    "What is a closure?",
  ]);
});

test("drops non-string entries and blank questions", () => {
  assert.deepEqual(extractQuestions('["Q1", 42, null, "  ", "Q2"]'), ["Q1", "Q2"]);
});

test("returns an empty list for an empty response", () => {
  assert.deepEqual(extractQuestions("   "), []);
  assert.deepEqual(extractQuestions("[]"), []);
});
