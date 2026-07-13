
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/apiError.js"
import {  NextFunction, Request, Response } from "express";
export class JobProfileController {
   getAllJobProfile=asyncHandler(async(req: Request, res: Response, next: NextFunction)=>{
   });
   createJobProfile=asyncHandler(async(req: Request, res: Response, next: NextFunction)=>{
   });
   updateJobProfile=asyncHandler(async(req: Request, res: Response, next: NextFunction)=>{
   });
   deleteJobProfile=asyncHandler(async(req: Request, res: Response, next: NextFunction)=>{
   });
   getJobProfile=asyncHandler(async(req: Request, res: Response, next: NextFunction)=>{
   });
}