import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";

interface JwtPayload {
  userId: string;
}

export const protect = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
 


    const token = req.cookies.accessToken;
  

  if (!token) {
     
    throw  new ApiError(401,"Not authorized, no session token found.")
  }

  try {
  
    const decoded = jwt.verify(
      token, 
      process.env.JWT_ACCESS_SECRET || "access_secret_123"
    ) as JwtPayload;

  
    req.userId = decoded.userId;
    
   
    next();
  } catch (error) {
   
    res.status(401);
    throw new Error("Not authorized, token verification failed or expired.");
  }
});