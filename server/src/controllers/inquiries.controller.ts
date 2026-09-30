import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import Inquiry from "../models/Inquiry.js";
import Academy from "../models/Academy.js";
import User from "../models/User.js";
import { getInquiriesQuerySchema } from "../validation/inquiries.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { generateUniqueSlug, slugify } from "../utils/slug.js";
import { sendEmail } from "../config/resend.js";
import { email } from "zod";

// Escapes regex metacharacters so search input is matched literally —
// otherwise a search term like "a(b" would throw an invalid-regex error.
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 16 chars, guaranteed at least one of each class, from a set that's a
// subset of what registerSchema itself accepts for symbols — so it would
// pass that validation too, even though this path bypasses it.
function generateTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no O/I — avoids look-alike confusion
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%^&*";
  const all = upper + lower + digits + symbols;

  const pick = (charset: string) => charset[crypto.randomInt(charset.length)];

  const chars = [
    pick(upper),
    pick(lower),
    pick(digits),
    pick(symbols),
    ...Array.from({ length: 12 }, () => pick(all)),
  ];

  // Fisher-Yates shuffle so the guaranteed characters aren't always up front.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

// Usernames need 3-20 chars from [a-zA-Z0-9_-] — pad short names, truncate
// long ones, leaving room for a uniqueness suffix.
function usernameBaseFromName(name: string): string {
  const base = slugify(name, "owner").slice(0, 16);
  return base.length >= 3 ? base : `${base}-owner`.slice(0, 16);
}

export async function createInquiry(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const inquiry = await Inquiry.create(req.body);

    // Only echo back what the submitter already typed — this is a public
    // endpoint, so there's nothing to gain from returning the stored document.
    successResponse(
      res,
      { name: inquiry.name, academyName: inquiry.academyName },
      "Inquiry received",
      StatusCodes.CREATED
    );
  } catch (error) {
    next(error);
  }
}

export async function getInquiries(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Best-effort parse — an unrecognized filter value just falls back to
    // "no filter" rather than 400ing an admin dashboard load.
    const { status, search, sort } = getInquiriesQuerySchema
      .safeParse(req.query)
      .data ?? {};

    const query: Record<string, unknown> = {};
    if (status) {
      query.status = status;
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      query.$or = [{ name: regex }, { email: regex }, { academyName: regex }];
    }

    const inquiries = await Inquiry.find(query).sort({
      createdAt: sort === "oldest" ? 1 : -1,
    });

    successResponse(res, inquiries, "Inquiries fetched");
  } catch (error) {
    next(error);
  }
}

export async function updateInquiryStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const inquiry = await Inquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!inquiry) {
      errorResponse(res, "Inquiry not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, inquiry, "Inquiry status updated");
  } catch (error) {
    next(error);
  }
}

export async function acceptInquiry(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    const inquiry = await Inquiry.findById(id);
    if (!inquiry) {
      errorResponse(res, "Inquiry not found", StatusCodes.NOT_FOUND);
      return;
    }

    // Idempotency guard — an inquiry can only ever spin up one academy.
    if (inquiry.status === "accepted" || inquiry.createdAcademyId) {
      errorResponse(
        res,
        "This inquiry has already been accepted",
        StatusCodes.CONFLICT
      );
      return;
    }

    // No email-collision check: identity is per-academy now, and the academy
    // provisioned below is brand new, so it has no users to collide with. The
    // same person can legitimately own accounts on several academies.

    const slug = await generateUniqueSlug(
      slugify(inquiry.academyName),
      async (candidate) => !!(await Academy.findOne({ slug: candidate }))
    );
    // Academy slugs are still globally unique, so that lookup stays global.
    // Usernames are not — and inside a brand-new academy every username is
    // free, so the base needs no uniqueness suffix.
    const username = usernameBaseFromName(inquiry.name);

    const temporaryPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(temporaryPassword, 10);

    // Same two-step dance as seedAcademy.ts: Academy.ownerId and
    // User.academyId are both required refs, so one side has to be created
    // first and patched in afterward.
    const owner = new User({
      username,
      email: inquiry.email,
      passwordHash,
      role: "owner",
    });

    const academy = await Academy.create({
      name: inquiry.academyName,
      slug,
      ownerId: owner._id,
      // pathName falls back to the schema default ("coding")
    });

    owner.academyId = academy._id;
    await owner.save({ validateBeforeSave: false });

    inquiry.status = "accepted";
    inquiry.createdAcademyId = academy._id;
    await inquiry.save();
    await sendEmail({
      to: inquiry.email,
      subject: "Your academy is accepted at Ember",
      html: `
        <h1>Welcome to Ember, ${username}!</h1>
        <p>Your owner account has been created. Here are your login details:</p>
        <p><strong>Email:</strong> ${inquiry.email}</p>
        <p><strong>Password:</strong> ${temporaryPassword}</p>
        <p>Log in here: <a href="http://localhost:3001/academies/cood/login">Ember Login</a></p>
      `,
    })
    successResponse(
      res,
      {
        academy: {
          _id: academy._id,
          name: academy.name,
          slug: academy.slug,
          pathName: academy.pathName,
        },
        owner: {
          _id: owner._id,
          username: owner.username,
          email: owner.email,
          temporaryPassword,
        },
      },
      "Inquiry accepted — academy created",
      StatusCodes.CREATED
    );
  } catch (error) {
    next(error);
  }
}

export async function deleteInquiry(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    const inquiry = await Inquiry.findByIdAndDelete(id);

    if (!inquiry) {
      errorResponse(res, "Inquiry not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, null, "Inquiry deleted");
  } catch (error) {
    next(error);
  }
}
