import { CookieOptions, NextFunction, Request, Response } from "express";
import env from "../../config/env.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { User } from "./auth.model.js";
import { generateTokens } from "../../utils/token.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/apiError.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export class AuthController {
  register = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { name, email, phone, password } = req.body;
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new ApiError(400, "Email already registered.");
      }
      const newUser = new User({ name, email, phone, password });
      await newUser.save();
      return new ApiResponse(res, 201, {}, "User Created Successfully");
    },
  );
  login = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) throw new ApiError(400, "Invalid credentials.");

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new ApiError(400, "Invalid credentials.");
      }

      const { accessToken, refreshToken } = generateTokens(user._id.toString());
      user.refreshToken = refreshToken;
      await user.save();

      res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);
      res.cookie("accessToken", accessToken, COOKIE_OPTIONS);
      return new ApiResponse(
        res,
        200,
        { user: { id: user._id, name: user.name, email: user.email } },
        "User login Successfully",
      );
    },
  );
  resetToken = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const tokenFromCookie = req.cookies.refreshToken;
      if (!tokenFromCookie) {
        throw new ApiError(401, "Unauthorized token state.");
      }
      const decoded = jwt.verify(tokenFromCookie, env.JWT_REFRESH_SECRET!) as {
        userId: string;
      };
      const user = await User.findById(decoded.userId);
      if (!user || user.refreshToken !== tokenFromCookie) {
        throw new ApiError(401, "Invalid session metadata token state.");
      }
      const tokens = generateTokens(user._id.toString());
      user.refreshToken = tokens.refreshToken;
      await user.save();
      res.cookie("refreshToken", tokens.refreshToken, COOKIE_OPTIONS);
      res.cookie("accessToken", tokens.accessToken, COOKIE_OPTIONS);
      return new ApiResponse(
        res,
        200,
        { user: { id: user._id, name: user.name, email: user.email } },
        "Token Refreshed successfully",
      );
    },
  );
  restPassword = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { oldPassword, newPassword } = req.body;

      const id = req.userId;
      if (!id) {
        return new ApiError(401, "Invalid user");
      }
      const user = await User.findById(id);
      if (!user) throw new ApiError(400, "Invalid credentials.");
      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        throw new ApiError(400, "Invalid credentials.");
      }
      user.password = newPassword;
      await user.save();
      return new ApiResponse(res, 200, {}, "Password Rest successfully");
    },
  );
  forgetPassword = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { email } = req.body;
      const user = await User.findOne({ email });
      if (!user)
        return new ApiResponse(
          res,
          200,
          {},
          "If the email is verified, a link was sent.",
        );
      const resetToken = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
      user.resetPasswordExpires = new Date(Date.now() + 3600000);
      await user.save();
      const resetLink = `${env.FRONTEND_URL}/?auth=reset-password&token=${resetToken}`;
      console.log(resetLink);

      return new ApiResponse(res, 200, {}, "Recovery email has been queued.");
    },
  );
  resetPasswordViaLink = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { token, newPassword } = req.body;
      const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

      const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() },
      });

      if (!user)
        return res
          .status(400)
          .json({
            message: "Invalid or expired verification parameter window token.",
          });
      user.password = newPassword;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.refreshToken = undefined;
      await user.save();
      return new ApiResponse(res,200,{},"Password updated successfully");
    },
  );
  getCurrentUser=asyncHandler(async (req: Request, res: Response) => {
 
  const user = await User.findById(req.userId).select("-password"); // Hide the password hash
  
  if (!user) {
    res.status(404);
    throw new Error("User profile not found.");
  }

  return new ApiResponse(res, 200, { user: { id: user._id, name: user.name, email: user.email } }, "User session retrieved successfully.");
});
logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.userId) {
    await User.findByIdAndUpdate(req.userId, { $unset: { refreshToken: 1 } });
  }


  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
  };

  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);


  return new ApiResponse(res, 200, null, "User logged out successfully.");
});
}
