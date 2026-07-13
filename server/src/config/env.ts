import dotenv from 'dotenv';
dotenv.config();

const env = {
    DB_URL:process.env.DB_URL,
    PORT:process.env.PORT,
    GMAIL_PASS:process.env.PORT,
    NODE_ENV:process.env.NODE_ENV,
    JWT_ACCESS_SECRET:process.env.JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET:process.env.JWT_REFRESH_SECRET,
    FRONTEND_URL:process.env.FRONTEND_URL,
    GEMINI_API_KEY:process.env.GEMINI_API_KEY,
    APIFY_API_TOKEN:process.env.APIFY_API_TOKEN,
}

export default env;