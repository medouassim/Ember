import Groq from "groq-sdk";
if(!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY is not set in environment variables")
}
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export default groq;

// Model used by the AI tutor; also the fallback for the written-answer
// evaluator when EVAL_MODEL isn't set.
export const TUTOR_MODEL = "openai/gpt-oss-120b";
