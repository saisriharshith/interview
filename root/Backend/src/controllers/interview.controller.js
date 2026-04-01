// const pdfParse = require("pdf-parse")
// const { generateInterviewReport, generateResumePdf } = require("../services/ai.service.js")
// const interviewReportModel = require("../models/interviewReport.model.js")




// /**
//  * @description Controller to generate interview report based on user self description, resume and job description.
//  */

// async function generateInterViewReportController(req, res) {

//     const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
//     const { selfDescription, jobDescription } = req.body

//     const interViewReportByAi = await generateInterviewReport({
//         resume: resumeContent.text,
//         selfDescription,
//         jobDescription
//     })

//     const interviewReport = await interviewReportModel.create({
//         user: req.user.id,
//         resume: resumeContent.text,
//         selfDescription,
//         jobDescription,
//         ...interViewReportByAi
//     })

//     res.status(201).json({
//         message: "Interview report generated successfully.",
//         interviewReport
//     })

// }

// /**
//  * @description Controller to get interview report by interviewId.
//  */
// async function getInterviewReportByIdController(req, res) {

//     const { interviewId } = req.params

//     const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

//     if (!interviewReport) {
//         return res.status(404).json({
//             message: "Interview report not found."
//         })
//     }

//     res.status(200).json({
//         message: "Interview report fetched successfully.",
//         interviewReport
//     })
// }


// /** 
//  * @description Controller to get all interview reports of logged in user.
//  */
// async function getAllInterviewReportsController(req, res) {
//     const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

//     res.status(200).json({
//         message: "Interview reports fetched successfully.",
//         interviewReports
//     })
// }


// /**
//  * @description Controller to generate resume PDF based on user self description, resume and job description.
//  */
// async function generateResumePdfController(req, res) {
//     const { interviewReportId } = req.params

//     const interviewReport = await interviewReportModel.findById(interviewReportId)

//     if (!interviewReport) {
//         return res.status(404).json({
//             message: "Interview report not found."
//         })
//     }

//     const { resume, jobDescription, selfDescription } = interviewReport

//     const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

//     res.set({
//         "Content-Type": "application/pdf",
//         "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
//     })

//     res.send(pdfBuffer)
// }

// module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController } 





// const pdfParse = require("pdf-parse")
// const { generateInterviewReport, generateResumePdf } = require("../services/ai.service.js")
// const interviewReportModel = require("../models/interviewReport.model.js")


// /**
//  * @description Controller to generate interview report based on user self description, resume and job description.
//  */
// async function generateInterViewReportController(req, res) {

//     const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
//     const { selfDescription, jobDescription } = req.body

//     const ai = await generateInterviewReport({
//         resume: resumeContent.text,
//         selfDescription,
//         jobDescription
//     })

//     // ✅ Gemini returns snake_case keys — map them to Mongoose camelCase schema fields
//     const interviewReport = await interviewReportModel.create({
//         user: req.user.id,
//         resume: resumeContent.text,
//         selfDescription,
//         jobDescription,
//         title:               ai.title,
//         matchScore:          ai.matchScore          ?? ai.match_score,
//         technicalQuestions:  ai.technicalQuestions  ?? ai.technical_interview_questions  ?? [],
//         behavioralQuestions: ai.behavioralQuestions ?? ai.behavioral_interview_questions ?? [],
//         skillGaps:           ai.skillGaps           ?? ai.skill_gaps                     ?? [],
//         preparationPlan:     ai.preparationPlan     ?? ai.preparation_plan_7_days        ?? [],
//     })

//     res.status(201).json({
//         message: "Interview report generated successfully.",
//         interviewReport
//     })
// }

// /**
//  * @description Controller to get interview report by interviewId.
//  */
// async function getInterviewReportByIdController(req, res) {

//     const { interviewId } = req.params

//     const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

//     if (!interviewReport) {
//         return res.status(404).json({
//             message: "Interview report not found."
//         })
//     }

//     res.status(200).json({
//         message: "Interview report fetched successfully.",
//         interviewReport
//     })
// }


// /** 
//  * @description Controller to get all interview reports of logged in user.
//  */
// async function getAllInterviewReportsController(req, res) {
//     const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

//     res.status(200).json({
//         message: "Interview reports fetched successfully.",
//         interviewReports
//     })
// }


// /**
//  * @description Controller to generate resume PDF based on user self description, resume and job description.
//  */
// async function generateResumePdfController(req, res) {
//     const { interviewReportId } = req.params

//     const interviewReport = await interviewReportModel.findById(interviewReportId)

//     if (!interviewReport) {
//         return res.status(404).json({
//             message: "Interview report not found."
//         })
//     }

//     const { resume, jobDescription, selfDescription } = interviewReport

//     const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

//     res.set({
//         "Content-Type": "application/pdf",
//         "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
//     })

//     res.send(pdfBuffer)
// }

// module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }




const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service.js")
const interviewReportModel = require("../models/interviewReport.model.js")


/**
 * @description Helper to normalize skillGaps — Gemini may return strings or objects
 */
function normalizeSkillGaps(skillGaps) {
    if (!Array.isArray(skillGaps)) return []
    return skillGaps.map(item => {
        if (typeof item === "string") {
            // Gemini returned a plain string — convert to required {skill, severity} shape
            return { skill: item, severity: "medium" }
        }
        return item
    })
}

/**
 * @description Helper to normalize preparationPlan — Gemini may return strings or objects
 */
function normalizePreparationPlan(plan) {
    if (!Array.isArray(plan)) return []

    const result = []

    let currentDay = null

    plan.forEach((item, index) => {

        // ✅ Case 1: STRING (most common Gemini issue)
        if (typeof item === "string") {

            // Detect "Day X"
            const dayMatch = item.match(/day\s*(\d+)/i)

            if (dayMatch) {
                // Start new day
                if (currentDay) result.push(currentDay)

                currentDay = {
                    day: parseInt(dayMatch[1]),
                    focus: item.replace(/day\s*\d+[:\-]*/i, "").trim(),
                    tasks: []
                }
            } else if (currentDay) {
                // Add as task
                currentDay.tasks.push(item)
            }

        }

        // ✅ Case 2: OBJECT (ideal case)
        else if (typeof item === "object" && item !== null) {

            result.push({
                day: item.day || index + 1,
                focus: item.focus || "Preparation",
                tasks: Array.isArray(item.tasks) ? item.tasks : []
            })
        }
    })

    // push last day
    if (currentDay) result.push(currentDay)

    return result
}

/**
 * @description Helper to normalize technical/behavioral questions — Gemini may return strings or objects
 */
function normalizeQuestions(questions) {
    if (!Array.isArray(questions)) return []
    return questions.map(item => {
        if (typeof item === "string") {
            return { question: item, intention: "", answer: "" }
        }
        return item
    })
}
function normalizeMatchScore(val) {
    if (typeof val === "number") return val
    if (typeof val === "string") {
        const match = val.match(/(\d+)/)
        return match ? parseInt(match[1]) : 0
    }
    return 0
}


/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {

    const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
    const { selfDescription, jobDescription } = req.body

    const ai = await generateInterviewReport({
        resume: resumeContent.text,
        selfDescription,
        jobDescription
    })

    // ✅ Map Gemini snake_case → Mongoose camelCase + normalize array shapes
    const interviewReport = await interviewReportModel.create({
        user:               req.user.id,
        resume:             resumeContent.text,
        selfDescription,
        jobDescription,
        title:              ai.title,
        matchScore:normalizeMatchScore(ai["matchScore"]      ?? ai["Match Score"]         ?? ai["match_score"] ?? 0
        ),
        technicalQuestions: normalizeQuestions(
    ai.technicalQuestions ||
    ai.technicalInterviewQuestions ||
    ai.technical_interview_questions
),

behavioralQuestions: normalizeQuestions(
    ai.behavioralQuestions ||
    ai.behavioralInterviewQuestions ||
    ai.behavioral_interview_questions
),

skillGaps: normalizeSkillGaps(
    ai.skillGaps ||
    ai.skill_gaps ||
    ai.SkillGaps
),

preparationPlan: normalizePreparationPlan(
    ai.preparationPlan ||
    ai.sevenDayPreparationPlan ||
    ai.preparation_plan_7_days
),
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    const interviewReport = await interviewReportModel.findById(interviewReportId)

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }

