import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";

// Piston supported language IDs
const LANGUAGE_MAP: Record<string, { language: string; version: string }> = {
  javascript: { language: "javascript", version: "18.15.0" },
  python: { language: "python", version: "3.10.0" },
  typescript: { language: "typescript", version: "5.0.3" },
};

export async function runCode(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { code, language = "javascript" } = req.body;

    if (!code) {
      errorResponse(res, "Code is required", StatusCodes.BAD_REQUEST);
      return;
    }

    const lang = LANGUAGE_MAP[language];
    if (!lang) {
      errorResponse(res, "Unsupported language", StatusCodes.BAD_REQUEST);
      return;
    }

    // Call Piston API
    const response = await fetch("https://emkc.org/api/v2/piston/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: lang.language,
        version: lang.version,
        files: [{ content: code }],
      }),
    });
    console.log("Piston status:", response.status);
    console.log("Piston ok:", response.ok); 
    if (!response.ok) {
      errorResponse(res, "Code execution failed", StatusCodes.INTERNAL_SERVER_ERROR);
      return;
    }

    const result = await response.json() as {
      run: {
        stdout: string;
        stderr: string;
        code: number;
        signal: string | null;
      }
    };
    console.log("Piston result:", JSON.stringify(result, null, 2));
    const output = result.run.stdout;
    const error = result.run.stderr;
    const exitCode = result.run.code;

    successResponse(res, {
      output: output || "",
      error: error || "",
      exitCode,
      success: exitCode === 0 && !error,
    }, "Code executed");

  } catch (error) {
    next(error);
  }
}