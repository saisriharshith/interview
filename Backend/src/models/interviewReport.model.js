const mongoose = require('mongoose');

const technicalQuestionSchema = new mongoose.Schema({
    question: { type: String, required: [true, "Technical question is required"] },
    intention: { type: String, default: "" },   // ✅ not required — Gemini doesn't return this
    answer:    { type: String, default: "" }    // ✅ not required — Gemini doesn't return this
}, { _id: false })

const behavioralQuestionSchema = new mongoose.Schema({
    question: { type: String, required: [true, "Behavioral question is required"] },
    intention: { type: String, default: "" },   // ✅ not required
    answer:    { type: String, default: "" }    // ✅ not required
}, { _id: false })

const skillGapSchema = new mongoose.Schema({
    skill:    { type: String, required: [true, "Skill is required"] },
    severity: { type: String, enum: ["low", "medium", "high"], default: "medium" }  // ✅ not required
}, { _id: false })

const preparationPlanSchema = new mongoose.Schema({
    day:   { type: Number, required: [true, "Day is required"] },
    focus: { type: String, required: [true, "Focus is required"] },
    tasks: [{ type: String }]
}, { _id: false })  // ✅ added _id: false for consistency

const interviewReportSchema = new mongoose.Schema({
    jobDescription:      { type: String, required: [true, "Job description is required"] },
    resume:              { type: String },
    selfDescription:     { type: String },
    title:               { type: String },
    matchScore:          { type: Number, min: 0, max: 100 },
    technicalQuestions:  [technicalQuestionSchema],
    behavioralQuestions: [behavioralQuestionSchema],
    skillGaps:           [skillGapSchema],
    preparationPlan:     [preparationPlanSchema],
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
}, { timestamps: true })

const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema);
module.exports = interviewReportModel;
