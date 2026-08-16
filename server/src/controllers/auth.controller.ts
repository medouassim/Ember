import { NextFunction, Request, Response } from "express";
import  User  from "../models/User.js";
import jwt from "jsonwebtoken";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import bcrypt from "bcrypt";

export async function login(req: Request, res: Response, next: NextFunction) {
  const { password, email } = req.body;

  try {

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      errorResponse(res, "Invalid email or password", StatusCodes.UNAUTHORIZED);
      return;
    }

    // Compare password
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      errorResponse(res, "Invalid email or password", StatusCodes.UNAUTHORIZED);
      return;
    }

    // Sign JWT token

    const token = jwt.sign(
      { id: user._id.toString() },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.TOKEN_EXPIRY || "7d" } as jwt.SignOptions
    );

    const userObj = user.toObject() as unknown as Record<string, unknown>;
    delete userObj.passwordHash;

    successResponse(res, userObj, "Login successful", StatusCodes.OK, token);
  } catch (error) {
    next(error);
  }
}
export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { username, email, password } = req.body;

    // Does user already exist?
  try {
    if (!username || !email || !password) {
      errorResponse(
        res,
        "username, email, and password are required",
        StatusCodes.BAD_REQUEST,
      );
      return;
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      errorResponse(res, "username or email already in use", StatusCodes.CONFLICT);
      return;
    }

    // hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create User
    const createdUser = await User.create({ username, email, passwordHash });

    // Sing JWT token
    const token = jwt.sign({id: createdUser._id.toString(), isAdmin: createdUser.isAdmin}, process.env.JWT_SECRET!, 
    {
      expiresIn: process.env.TOKEN_EXPIRY || "7d",
    } as jwt.SignOptions);

    // Remove passwordHash from response
    const userObj = createdUser.toObject() as unknown as Record<string, unknown>;
    delete userObj.passwordHash;

    successResponse(
      res,
      userObj,
      "Registration successful",
      StatusCodes.CREATED,
      token
    );
  } catch (error) {
    next(error);
  }
}

export async function checkUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const user = req.user;
  try {
    if (!user) {
      throw new Error("User not found");
    }
    successResponse(res, user, "User is authenticated");
  } catch (error) {
    next(error);
  }
}
