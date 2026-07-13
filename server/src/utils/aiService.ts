import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({});

interface ResumeData {
  text: string;
  link: string[];
}

interface GeneratedTemplate {
  subject: string;
  body: string;
}

export async function generateEmailTemplate(
  resumeData: ResumeData, 
  targetRole: string
): Promise<GeneratedTemplate> {
  try {
    const { text, link } = resumeData;
    
    const professionalLinks = link.filter(url => 
      url.includes('linkedin.com') || 
      url.includes('github.com') || 
      url.includes('vercel.app')
    );

    const prompt = `
      You are an elite cold-email copywriter.
      Your task is to write a highly personalized, ready-to-send outreach email for a candidate applying to a "${targetRole}" position.

      CRITICAL CONSTRAINTS:
      1. SUBJECT LINE: Must be short, punchy, and modern (maximum 5-7 words). Focus on value/role. Example: "Backend Engineer (Node.js/MySQL) - Durgesh Kumar" or "Experienced Backend Developer looking for roles".
      2. REUSABILITY RULE: DO NOT use placeholders like "[Company Name]" or mention a specific company name in the body. Write the email text in a generic yet professional way so the candidate can send the exact same email body to ANY company hiring for this role.
      3. CANDIDATE CREDENTIALS: You must extract the candidate's real name (Durgesh Kumar), phone, and professional links from the context below and place them cleanly at the end. DO NOT use generic placeholders like "[Your Name]" or "[Your Links]".
      4. REAL METRICS: Natively highlight specific technical wins from the text (e.g., 2.5+ years experience, building multi-tenant SaaS architectures, AES encryption layers, or optimizing SQL/Knex.js queries to reduce API response times by 20%).
      5. PLACEHOLDERS: The ONLY placeholder allowed in the entire email is "[Hiring Manager Name]" in the greeting (e.g., "Hi [Hiring Manager Name]," or "Dear Hiring Team,").
      6. Return the output STRICTLY as a raw JSON object with two keys: "subject" and "body". Do not use markdown backticks.

      Candidate Profile Context:
      """
      Resume Text:
      ${text}

      Available Contact Links:
      ${professionalLinks.join('\n')}
      """

      JSON Output Format:
      {
        "subject": "Short, punchy subject line",
        "body": "The complete reusable pitch text ending with Durgesh Kumar's real credentials and links."
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1 Flash-Lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text;
    if (!responseText) throw new Error("Empty response from Gemini.");

    return JSON.parse(responseText);
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return {
      subject: `${targetRole} Application - Durgesh Kumar`,
      body: `Hi [Hiring Manager Name],\n\nI am reaching out to express my interest in joining the team as a ${targetRole}...`
    };
  }
}