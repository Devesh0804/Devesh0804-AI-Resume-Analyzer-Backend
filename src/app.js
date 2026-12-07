import express from "express"
import AuthRouter from "./routes/auth.routes.js"
import InterviewRouter from './routes/interview.routes.js'
import cookieParser from "cookie-parser"
import cors from 'cors'
import { generateResumePdf } from "./AI-Services/ai.service.js"
import router from "./routes/interview.routes.js"


const app = express()




// Middlewares
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())
app.use(cors({
    origin : "https://ai-resume-analyze-frontend.vercel.app",  /*http://localhost:5173 */
    credentials:true
}))



//using all routes here 
app.use("/api/auth",AuthRouter)
app.use("/api/interview",InterviewRouter)





export default app



