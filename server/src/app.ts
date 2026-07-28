import express from 'express';
import cors from 'cors';
import { errorMiddleware } from './middleware/error.middleware.js';

import cookieParser from "cookie-parser";
import env from './config/env.js';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';


import authRoute from "../src/modules/auth/auth.routes.js"
import profileRoute from '../src/modules/jobProfile/jobProfile.route.js'
import emailRoute from '../src/modules/email/email.route.js'
import emailCredentialRoute from '../src/modules/emailCredential/emailCredential.route.js'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { extractLinksFromPdf, extractTextFromDocx, extractTextFromPdf, extractTextFromResume } from './utils/extarctTextFromDoc.js';
import { generateEmailTemplate } from './utils/aiService.js';
import { fetchLinkedInJobs, fetchPost } from './utils/apifyService.js';

const app = express();



app.use(express.json());
app.use(express.static(path.join(process.cwd(), 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: env.FRONTEND_URL!,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running smoothly' });
});

app.use("/api/auth",authRoute);
app.use("/api/profiles",profileRoute);
app.use("/api/emails",emailRoute);
app.use("/api/email-credentials", emailCredentialRoute);

app.use(errorMiddleware);

// async function test(){
// // const filePath = path.join(__dirname, 'Durgesh_Backend.pdf');
// // const fileBuffer = fs.readFileSync(filePath);
// // const text  = await extractTextFromPdf(fileBuffer);
// // const link = await extractLinksFromPdf(fileBuffer);

// // const payload = {text,link};

// // const result = await generateEmailTemplate(payload,"backend_developer")

// // const result = await fetchLinkedInJobs("https://www.linkedin.com/in/mr-durgesh-kumar");
// // Pass the parameters cleanly
// console.log("Searching for fresh hiring posts from today...");
//     const hiringPosts = await fetchPost("Backend Engineer", "Jaipur");
    
//     console.log(`Found ${hiringPosts.length} matches:`, hiringPosts);
// }

// test()
export { app };