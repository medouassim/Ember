// Manual quality check for the written-answer evaluator.
//
//   npm run eval:written                     # all fixtures
//   npm run eval:written -- --fixture fr-variables --verbose
//
// Calls the REAL Groq API (GROQ_API_KEY / EVAL_MODEL from .env) and costs
// tokens, so it is deliberately not part of any default test command.
// Fixtures live in scripts/evalFixtures/*.json; each answer carries the
// score range a fair grader should land in. `reviewed: false` marks text a
// native speaker hasn't checked yet — treat those results as provisional.
import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod/v4";
import { RateLimitError } from "groq-sdk";
import { evaluateWritten, evalModel, type ModelCallUsage } from "../src/lib/evaluateWritten.js";
import { scoreWritten } from "../src/lib/writtenScoring.js";

const FIXTURE_DIR = join(dirname(fileURLToPath(import.meta.url)), "evalFixtures");
// One case at a time: Groq's per-minute token limit on lower tiers (8k TPM
// for gpt-oss-120b on_demand) is only ~8 evaluations a minute.
const CONCURRENCY = 1;

const fixtureSchema = z.object({
  id: z.string().min(1),
  language: z.string().min(2),
  reviewed: z.boolean(),
  question: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).min(1).max(8),
  referenceAnswer: z.string().optional(),
  answers: z
    .array(
      z.object({
        label: z.string().min(1),
        language: z.string().min(2),
        reviewed: z.boolean(),
        text: z.string().min(1).max(2000),
        expected: z
          .object({ min: z.number().min(0).max(100), max: z.number().min(0).max(100) })
          .refine((r) => r.min <= r.max, "expected.min must be <= expected.max"),
      })
    )
    .min(1),
});
type Fixture = z.infer<typeof fixtureSchema>;

type CaseResult = {
  fixture: Fixture;
  answer: Fixture["answers"][number];
  score?: number;
  statuses?: string;
  feedback?: string;
  error?: string;
  pass: boolean;
};

function parseArgs(argv: string[]) {
  const fixtureIdx = argv.indexOf("--fixture");
  return {
    only: fixtureIdx >= 0 ? argv[fixtureIdx + 1] : undefined,
    verbose: argv.includes("--verbose"),
  };
}

async function loadFixtures(only?: string): Promise<Fixture[]> {
  const files = (await readdir(FIXTURE_DIR)).filter((f) => f.endsWith(".json")).sort();
  const fixtures: Fixture[] = [];
  for (const file of files) {
    const parsed = fixtureSchema.safeParse(JSON.parse(await readFile(join(FIXTURE_DIR, file), "utf8")));
    if (!parsed.success) {
      throw new Error(`Invalid fixture ${file}:\n${z.prettifyError(parsed.error)}`);
    }
    if (!only || parsed.data.id === only) fixtures.push(parsed.data);
  }
  if (fixtures.length === 0) throw new Error(only ? `No fixture with id "${only}"` : "No fixtures found");
  return fixtures;
}

const STATUS_MARK: Record<string, string> = { covered: "C", partial: "P", missed: "-" };
// A case that still hits the per-minute token cap after the evaluator's own
// retry gets one more go once the window has moved on.
const RATE_LIMIT_CASE_RETRY_MS = 20_000;

function isRateLimited(err: unknown): boolean {
  return err instanceof RateLimitError || (err as { cause?: unknown })?.cause instanceof RateLimitError;
}

async function runCase(
  fixture: Fixture,
  answer: Fixture["answers"][number],
  usage: ModelCallUsage[],
  allowRateLimitRetry = true
): Promise<CaseResult> {
  try {
    const { results } = await evaluateWritten({
      lessonId: `eval:${fixture.id}`,
      questions: [
        { questionId: `${fixture.id}:${answer.label}`, prompt: fixture.question, keyPoints: fixture.keyPoints, answer: answer.text },
      ],
      onModelCall: async (u) => {
        usage.push(u);
      },
    });
    const { score } = scoreWritten(results);
    return {
      fixture,
      answer,
      score,
      statuses: results[0].keyPoints.map((kp) => STATUS_MARK[kp.status]).join(""),
      feedback: results[0].feedback,
      pass: score >= answer.expected.min && score <= answer.expected.max,
    };
  } catch (err) {
    if (allowRateLimitRetry && isRateLimited(err)) {
      console.log(`   (rate limited on ${fixture.id} / ${answer.label} — retrying in ${RATE_LIMIT_CASE_RETRY_MS / 1000}s)`);
      await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_CASE_RETRY_MS));
      return runCase(fixture, answer, usage, false);
    }
    const cause = (err as { cause?: unknown }).cause;
    const message = err instanceof Error ? err.message : String(err);
    return {
      fixture,
      answer,
      // The underlying cause (API error, Zod issue, abort) is what's actionable.
      error: cause ? `${message} — ${cause instanceof Error ? cause.message : String(cause)}` : message,
      pass: false,
    };
  }
}

async function main() {
  const { only, verbose } = parseArgs(process.argv.slice(2));
  const fixtures = await loadFixtures(only);
  const cases = fixtures.flatMap((fixture) => fixture.answers.map((answer) => ({ fixture, answer })));
  const usage: ModelCallUsage[] = [];

  console.log(`Evaluator model: ${evalModel()}   cases: ${cases.length}   (C covered, P partial, - missed)\n`);

  const results: CaseResult[] = new Array(cases.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, cases.length) }, async () => {
      while (next < cases.length) {
        const i = next++;
        results[i] = await runCase(cases[i].fixture, cases[i].answer, usage);
      }
    })
  );

  let currentFixture = "";
  for (const r of results) {
    if (r.fixture.id !== currentFixture) {
      currentFixture = r.fixture.id;
      console.log(`━━ ${r.fixture.id} (${r.fixture.language})${r.fixture.reviewed ? "" : "  [rubric unreviewed]"}`);
      console.log(`   ${r.fixture.question}`);
    }
    const unreviewed = !r.fixture.reviewed || !r.answer.reviewed;
    const expected = `${r.answer.expected.min}-${r.answer.expected.max}`.padEnd(7);
    const actual = r.error ? "ERR" : String(r.score).padStart(3);
    console.log(
      `   ${r.pass ? "PASS" : "FAIL"}  ${r.answer.label.padEnd(34)} ${r.answer.language}  expected ${expected} actual ${actual}  ${r.statuses ?? ""}${unreviewed ? "  [unreviewed]" : ""}`
    );
    if (r.error) console.log(`         error: ${r.error}`);
    if (verbose && r.feedback) console.log(`         feedback: ${r.feedback}`);
  }

  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass);
  const unreviewedCount = results.filter((r) => !r.fixture.reviewed || !r.answer.reviewed).length;
  const tokens = usage.reduce(
    (acc, u) => ({ prompt: acc.prompt + (u.promptTokens ?? 0), completion: acc.completion + (u.completionTokens ?? 0) }),
    { prompt: 0, completion: 0 }
  );

  console.log(`\nSummary: ${passed}/${results.length} passed, ${failed.length} failed`);
  if (failed.length > 0) {
    console.log("Failed:");
    for (const r of failed) {
      console.log(`  - ${r.fixture.id} / ${r.answer.label}: expected ${r.answer.expected.min}-${r.answer.expected.max}, got ${r.error ? "error" : r.score}`);
    }
  }
  console.log(`${unreviewedCount} case(s) use unreviewed rubrics or answers — results there are provisional.`);
  console.log(`Model calls: ${usage.length}, prompt tokens ${tokens.prompt}, completion tokens ${tokens.completion}`);

  process.exitCode = failed.length > 0 ? 1 : 0;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
