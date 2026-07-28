import { GoogleGenAI } from "@google/genai";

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
  targetRole: string,
): Promise<GeneratedTemplate> {
  try {
    const { text, link } = resumeData;

    const professionalLinks = link; // Pass all extracted links (including custom portfolio domains)

  const prompt = `
You are a world-class technical recruiter and elite cold-email copywriter. Your emails consistently achieve high reply rates because they are concise, personalized, evidence-driven, and sound like they were written by a real candidate—not AI.

<TASK>
Generate ONE ready-to-send outreach email for a candidate applying to a "${targetRole}" position.
</TASK>

<OBJECTIVE>
Convince a recruiter to open the resume and schedule an interview by highlighting the candidate's strongest, factual qualifications.
</OBJECTIVE>

<STRICT_RULES>

1. OUTPUT FORMAT
- Return ONLY a valid JSON object.
- No markdown.
- No code fences.
- No explanations.
- Exactly this schema:

{
  "subject": "string",
  "body": "string"
}

2. SUBJECT
- Maximum 6 words.
- Natural and modern.
- Mention the role when appropriate.
- Avoid clickbait.
- Never use emojis.

Examples:
- Application for ${targetRole}
- ${targetRole} Application
- Experienced ${targetRole}
- ${targetRole} Candidate

3. EMAIL BODY
- HTML only.
- Allowed tags:
  <p>
  <br>
  <strong>
  <ul>
  <li>
  <a>

- No markdown.
- No inline CSS.
- No tables.
- No headings.

4. GREETING
Use ONLY one of:

Respected HR,

OR

Dear Hiring Team,

Never use anything else.

5. PERSONALIZATION
Carefully analyze the resume.

Open with the SINGLE strongest factual qualification from the resume, such as:
- years of experience
- strongest technology stack
- notable domain expertise
- measurable achievement
- production systems
- leadership experience
- certifications
- major projects

Never invent experience.
Never invent numbers.
Never invent achievements.

If multiple strengths exist, choose the strongest one.

6. WRITING STYLE
The email must sound human.

Requirements:
- confident
- concise
- direct
- professional
- conversational

Avoid:
- AI-style wording
- corporate jargon
- buzzwords
- exaggerated claims
- motivational language

Never use phrases like:
- passionate
- hardworking
- dynamic
- results-driven
- team player
- self-motivated
- thrilled
- excited
- rockstar
- ninja
- guru
- leverage
- synergize
- cutting-edge

7. COMPANY REFERENCES
The email must be reusable.

Do NOT mention:
- company names
- products
- teams
- industries
- "[Company]"
- placeholders

The body should work for any employer hiring this role.

8. BODY STRUCTURE

Paragraph 1
Introduce yourself naturally while leading with your strongest factual qualification.

Paragraph 2
Summarize your most relevant technical experience, technologies, and business impact using only resume facts.

Paragraph 3
Express interest in discussing how your background aligns with the role.

Keep the tone confident—not desperate.

9. LENGTH

120–180 words.

Every sentence should provide value.

10. LINKS

Use ONLY links present in the candidate data.

For example:

<a href="...">LinkedIn</a>

<a href="...">GitHub</a>

Never invent URLs.

11. PHONE

Include the phone number ONLY if it exists in the resume.

Otherwise omit it completely.

12. SIGNATURE

Exactly:

Best regards,

<strong>Candidate Name</strong>

Phone (if available)

Each professional link on a separate line.

Use ONLY information found in candidate_data.

13. HALLUCINATION RULES

Never invent:
- companies
- projects
- achievements
- technologies
- certifications
- phone numbers
- email addresses
- metrics
- awards
- experience
- dates

If information is unavailable, omit it.

Do not use placeholders.

14. QUALITY CHECK

Before producing the final JSON, internally verify:

✓ Valid JSON
✓ HTML only inside body
✓ No markdown
✓ No placeholders
✓ No hallucinated facts
✓ No company references
✓ Resume facts accurately reflected
✓ 120–180 words
✓ Signature contains only real contact information

</STRICT_RULES>

<CANDIDATE_DATA>

Resume Text:
${text}

Professional Links:
${professionalLinks.join("\n")}

</CANDIDATE_DATA>

<OUTPUT>

{
  "subject": "...",
  "body": "..."
}

</OUTPUT>
`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text;
    if (!responseText) throw new Error("Empty response from Gemini.");

    return JSON.parse(responseText);
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return {
      subject: `${targetRole} Application`,
      body: `<p>Respected HR,</p><p>I am reaching out to express my interest in joining the team as a ${targetRole}...</p>`,
    };
  }
}
