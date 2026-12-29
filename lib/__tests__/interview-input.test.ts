import assert from "node:assert/strict";
import test from "node:test";

import { parseInterviewInput } from "../interview-input.ts";

test("accepts a full body and normalises the tech stack", () => {
  const result = parseInterviewInput({
    role: "Frontend Developer",
    level: "Junior",
    type: "Technical",
    techstack: "React, TypeScript, react",
    amount: "7",
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.deepEqual(result.value, {
    role: "Frontend Developer",
    level: "Junior",
    type: "Technical",
    techstack: ["React", "TypeScript", "react"],
    amount: 7,
  });
});

test("accepts a tech stack array and clamps the amount", () => {
  const result = parseInterviewInput({
    role: "Backend Engineer",
    level: "Senior",
    type: "Mixed",
    techstack: ["Node.js", "MongoDB"],
    amount: 999,
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.deepEqual(result.value.techstack, ["Node.js", "MongoDB"]);
  assert.equal(result.value.amount, 20);
});

test("defaults the amount when it is missing or not a number", () => {
  const result = parseInterviewInput({
    role: "Data Engineer",
    level: "Mid",
    type: "Technical",
    techstack: ["Python"],
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.amount, 5);
});

test("rejects a body with no role", () => {
  const result = parseInterviewInput({ level: "Mid", type: "Technical", techstack: ["React"] });
  assert.equal(result.ok, false);
});

test("rejects an empty tech stack", () => {
  const result = parseInterviewInput({
    role: "Frontend Developer",
    level: "Mid",
    type: "Technical",
    techstack: " , ",
  });
  assert.equal(result.ok, false);
});

test("rejects a non-object body", () => {
  assert.equal(parseInterviewInput(null).ok, false);
  assert.equal(parseInterviewInput("role=dev").ok, false);
  assert.equal(parseInterviewInput(["dev"]).ok, false);
});

test("ignores any userId supplied by the caller", () => {
  const result = parseInterviewInput({
    role: "Frontend Developer",
    level: "Mid",
    type: "Technical",
    techstack: ["React"],
    userId: "someone-else",
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal("userId" in result.value, false);
});
