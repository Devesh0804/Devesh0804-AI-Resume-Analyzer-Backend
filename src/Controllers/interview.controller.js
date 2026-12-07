import { PDFParse } from 'pdf-parse';
import generateInterviewReport, { generateResumePdf } from '../AI-Services/ai.service.js'
import interviewReportModel from '../models/report.model.js'
import fs from 'fs'






export const generateInterviewReportController = async (req, res) => {
    let failureStage = "resume"
    try {
        const resumeFile = req.file
        if (!resumeFile) {
            return res.status(400).json({ message: "Please upload a PDF resume before generating the report." })
        }
        const { self_description: selfDescription, jobDescription } = req.body
        // ADDED: Reject missing role context before spending an AI request.
        if (!jobDescription?.trim() || !selfDescription?.trim()) {
            return res.status(400).json({ message: "Please provide both the job description and your self description." })
        }

        // const dataBuffer = fs.readFileSync("req.file");


        const parser = new PDFParse({
            data: resumeFile.buffer
        });

        const pdfData = await parser.getText()

        const resumeContent = pdfData.text;
        failureStage = "ai"
        const interviewReportByAi = await generateInterviewReport({
            resume: resumeContent,
            selfdescribe: selfDescription,
            jobDescription
        })




        failureStage = "database"
        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeContent,
            self_description: selfDescription,
            jobDescription: jobDescription,
            ...interviewReportByAi

        })




        res.status(201).json({ message: "Interview report generated successfully", interviewReport })
    } catch (error) {
        // ADDED: Distinguish AI/PDF parsing failures from persistence failures with safe messages.
        console.error("Interview report generation failed:", error.message)
        if (failureStage === "ai" || error.name === "ZodError" || error.status || error.code?.startsWith?.("rate_limit")) {
            return res.status(502).json({ message: "The AI service could not generate a valid report right now. Please try again shortly." })
        }
        if (failureStage === "database" || error.name === "MongoServerError" || error.name === "MongooseError" || error.name === "ValidationError") {
            return res.status(503).json({ message: "Your report could not be saved because the database is temporarily unavailable. Please try again." })
        }
        if (failureStage === "resume" || error.message?.toLowerCase().includes("pdf")) {
            return res.status(400).json({ message: "The resume PDF could not be read. Please try another PDF file." })
        }
        return res.status(500).json({ message: "The report could not be generated. Please try again." })
    }
}

export const generateInterviewReportByIdController = async (req, res) => {
    try {
        const { interviewId } = req.params
        const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

        if (!interviewReport) {
            return res.status(404).json({
                message: "interview report not found"
            })
        }
        res.status(200).json({
            message: "Interview report fetched successfully",
            interviewReport
        })
    } catch (error) {
        console.log(error);

        // ADDED: Handle invalid report IDs and database lookup errors distinctly.
        console.error("Interview report lookup failed:", error.message)
        res.status(error.name === "CastError" ? 400 : 503).json({ message: error.name === "CastError" ? "This report link is invalid." : "The report could not be loaded. Please try again." })

    }
}


export const getAllInterviewReport = async (req, res) => {
    try {

        const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -self_description -jobDescription -__v -preparationPlan -skillGaps,-technicalQuestions ")


        res.status(200).json({
            message: "Interview reports fetched successfully",
            interviewReports
        })
    } catch (error) {
        console.log(error);

        // ADDED: Return a clear message if report history cannot be read.
        console.error("Interview history lookup failed:", error.message)
        res.status(503).json({ message: "Your report history could not be loaded. Please try again." })

    }
}


export const generateResumePdfController = async (req, res) => {
    try {
        const { interviewReportId } = req.params

        const interviewReport = await interviewReportModel.findById(interviewReportId)

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }
        const { resume, self_description, jobDescription } = interviewReport

        const pdfBuffer = await generateResumePdf({resume,selfdescribe:self_description,jobDescription})
       
        
        res.set({
            "Content-type":"application/pdf",
            "Content-Disposition" :`attachment; filename=resume_${interviewReportId}.pdf`,
            "Content-Length": pdfBuffer.length
        })

        return res.status(200).send(Buffer.from(pdfBuffer));
    } catch (error) {
        // ADDED: Keep AI and PDF rendering errors readable without exposing internals.
        console.error("Resume PDF generation failed:", error.message)
        if (error.status || error.name === "ZodError") {
            return res.status(502).json({ message: "The AI service could not prepare your resume right now. Please try again shortly." })
        }
        if (error.name === "CastError") return res.status(400).json({ message: "This report link is invalid." })
        if (error.name === "MongoServerError" || error.name === "MongooseError") {
            return res.status(503).json({ message: "The report could not be read from the database. Please try again." })
        }
        return res.status(500).json({ message: "The resume PDF could not be created right now. Please try again." ,error})
    }
}
