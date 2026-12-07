import { Router } from 'express'
import userAuth from '../middleware/AuthMiddleware.js'
import upload from '../middleware/file.middleware.js'
import { generateInterviewReportController ,generateInterviewReportByIdController ,getAllInterviewReport, generateResumePdfController} from '../Controllers/interview.controller.js'

const router = Router()


router.post('/',userAuth,upload.single("resume"),generateInterviewReportController)
router.get("/report/:interviewId",userAuth,generateInterviewReportByIdController)
router.get("/",userAuth,getAllInterviewReport)
router.post("/resume/pdf/:interviewReportId",userAuth,generateResumePdfController)


export default router