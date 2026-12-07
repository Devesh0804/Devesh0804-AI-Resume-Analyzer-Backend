import { PDFParse } from 'pdf-parse';
import generateInterviewReport, { generateResumePdf } from '../AI-Services/ai.service.js'
import interviewReportModel from '../models/report.model.js'
import fs from 'fs'






export const generateInterviewReportController = async (req, res) => {
    try {
        const resumeFile = req.file
        if (!resumeFile) {
            return res.status(401).json({ message: "resume file must required" })
        }

        // const dataBuffer = fs.readFileSync("req.file");


        const parser = new PDFParse({
            data: resumeFile.buffer
        });

        const pdfData = await parser.getText()

        const resumeContent = pdfData.text;
        const { selfDescription, jobDescription } = req.body

        const interviewReportByAi = await generateInterviewReport({
            resume: resumeContent,
            selfDescription,
            jobDescription
        })




        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeContent,
            self_description: selfDescription,
            jobDescription: jobDescription,
            ...interviewReportByAi

        })




        res.status(201).json({ message: "Interview report generated successfully", interviewReport })
    } catch (error) {
        console.log(error);

        res.status(500).json({ message: "Internal server Error", error })
    }
}

export const generateInterviewReportByIdController = async (req, res) => {
    try {
        const { interviewId } = req.params
        const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

        if (!interviewId) {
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

        res.status(500).json({ message: "Internal server Error", error })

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

        res.status(500).json({ message: "Internal server Error", error })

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

        const pdfBuffer = await generateResumePdf({resume,self_description,jobDescription})
       
        
        res.set({
            "Content-type":"application/pdf",
            "Content-Disposition" :`attachment; filename=resume_${interviewReportId}.pdf`,
            "Content-Length": pdfBuffer.length
        })

        return res.status(200).send(Buffer.from(pdfBuffer));
    } catch (error) {
        res.status(500).json({
            message :"Internal Server error",
            error
        })
    }
}