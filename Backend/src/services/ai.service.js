const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum(["low", "medium", "high"]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
function fixPreparationPlan(plan) {
    if (!Array.isArray(plan)) return []

    // 🔥 Case 1: Already correct
    if (typeof plan[0] === "object") return plan

    // 🔥 Case 2: Broken flat array → FIX IT
    const result = []
    let temp = {}

    for (let i = 0; i < plan.length; i += 2) {
        const key = plan[i]
        const value = plan[i + 1]

        if (key === "day") temp.day = value
        if (key === "focus") temp.focus = value
        if (key === "tasks") {
            // Ensure tasks is always array
            temp.tasks = Array.isArray(value) ? value : [value]

            // push complete object
            result.push(temp)
            temp = {}
        }
    }

    return result
}

    const prompt = `Generate a comprehensive and structured interview report for a candidate applying for the given job role.
    Input Data:

    * Resume: ${resume}
    * Self Description: ${selfDescription}
    * Job Description: ${jobDescription}
    Output Requirements:

    1. Candidate Overview

    * Provide a concise summary of the candidates background, education, experience, and career goals.
    * Highlight key strengths and unique selling points.

    2. Skills Analysis

    * Extract and categorize skills into:

    * Technical Skills
    * Soft Skills
    * Tools & Technologies
    * Clearly map these skills to the job requirements.

    3. Match Score (0-100)

    * Calculate an honest and data-driven match score based on:

    * Skill alignment
    * Experience relevance
    * Role readiness
    * Provide a brief justification for the score.

    4. Strengths & Weaknesses

    * List at least 4 &6 strengths relevant to the job.
    * Identify at least 4&6 weaknesses or missing competencies.

    5. Skill Gaps

    * Identify ALL gaps between the candidate profile and job description.
    * Be specific (e.g., “lack of experience in stakeholder management,” not vague statements).

    6. Technical Interview Questions

    Provide 5-8 technical interview questions.

    For EACH question, you MUST include:
    - question: the actual interview question
    - intention: explain WHY interviewer asks this question
    - answer: provide a strong, real-world sample answer with key points

    DO NOT use placeholder text like "Intention" or "Model Answer".
        Generate real, meaningful content.

    ---

    7. Behavioral Interview Questions

    Provide 5-8 behavioral questions.

    For EACH question, you MUST include:
    - question: the interview question
    - intention: what skill/trait interviewer is evaluating
    - answer: a structured answer using STAR method

    DO NOT use placeholder text.
    Generate realistic answers.
    

    8. 7-Day Preparation Plan

    Provide a STRICT 7-day preparation plan.

    You MUST return EXACTLY 7 items (Day 1 to Day 7).

    For EACH day, you MUST include:
    - day: number (1 to 7)
    - focus: main topic of the day
    - tasks: an array of specific actionable tasks

    Each day MUST include:
    - Topics to study
    - Practical tasks
    - Mock/practice activities

    STRICT RULES:
    - Output MUST be a JSON array of objects (NO STRINGS)
    - Each "tasks" field MUST be an array (minimum 3 tasks)
    - DO NOT return "Day 1:", "Day 2:" as text
    - DO NOT return paragraphs
    - DO NOT use placeholder text like "Task 1", "Example", "TBD"
    - DO NOT leave any field empty
    - Keep tasks short, clear, and actionable

    EXAMPLE FORMAT (follow strictly):
    [
     {
     "day": 1,
     "focus": "Recruitment Fundamentals",
     "tasks": [
       "Study end-to-end recruitment lifecycle",
           "Watch ATS introduction videos",
       "Practice explaining hiring stages aloud"
        ]
    }
    ]

    9. Final Recommendation

    * Clearly state whether the candidate is:

    * Strong Fit / Moderate Fit / Weak Fit
    * Include reasoning and improvement suggestions.`

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema),
        }
    })

    console.log(response.text)
    return JSON.parse(response.text)


}



async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch()
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" })

    const pdfBuffer = await page.pdf({
        format: "A4", margin: {
            top: "20mm",
            bottom: "20mm",
            left: "15mm",
            right: "15mm"
        }
    })

    await browser.close()

    return pdfBuffer
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate a professional, ATS-friendly resume in clean HTML format tailored specifically for the given job role.

### Input Data:

* Resume: ${resume}
* Self Description: ${selfDescription}
* Job Description: ${jobDescription}

---

### Output Requirements:

#### 1. Structure

The resume must include the following sections:

* Header (Name, Contact Information, LinkedIn/GitHub if available)
* Professional Summary (tailored to job role)
* Skills Section (categorized clearly)
* Work Experience (with quantified achievements)
* Projects (if applicable)
* Education
* Certifications (if applicable)
* Additional Sections (optional: leadership, achievements, etc.)

#### 2. Content Guidelines

* Tailor the resume specifically to the job description.
* Highlight relevant skills, tools, and experiences.
* Use strong action verbs and measurable achievements (e.g., “Increased efficiency by 20%”).
* Ensure the tone feels natural and human-written (not AI-like).
* Avoid fluff and unnecessary content.

#### 3. ATS Optimization

* Use standard headings (e.g., “Work Experience”, “Education”).
* Avoid complex layouts, tables, or graphics that ATS cannot parse.
* Ensure keyword alignment with the job description.

#### 4. HTML Design Requirements

* Use clean, semantic HTML (no unnecessary complexity).
* Inline CSS is allowed but keep styling minimal and professional.
* Use:

  * Subtle colors (e.g., dark blue, gray)
  * Proper spacing and margins
  * Readable fonts (e.g., Arial, Calibri, sans-serif)
* Ensure the resume looks good when converted to PDF (1&2 pages max).

#### 5. Formatting Expectations

* Use bullet points for experience and achievements.
* Keep sections well-organized and easy to scan.
* Maintain consistent spacing and typography.

---

### Important Constraints:

* Output ONLY valid HTML code (no explanations).
* Ensure the resume is concise but impactful.
* Do NOT include placeholder text (e.g., “your name here”).
* Avoid overly creative or complex designs—prioritize clarity and professionalism.
* The generated HTML should be ready for PDF conversion without requiring further modifications.`

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(resumePdfSchema),
            
        }
    })


    const jsonContent = JSON.parse(response.text)

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html)

    return pdfBuffer

}

module.exports = { generateInterviewReport, generateResumePdf }