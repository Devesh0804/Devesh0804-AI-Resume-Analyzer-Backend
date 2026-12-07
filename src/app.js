import express from "express"
import AuthRouter from "./routes/auth.routes.js"
import InterviewRouter from './routes/interview.routes.js'
import cookieParser from "cookie-parser"
import cors from 'cors'


const app = express()




// Middlewares
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())
app.use(cors({
    origin : "https://ai-resume-analyze-frontend.vercel.app",  /*http://localhost:5173  https://ai-resume-analyze-frontend.vercel.app"*/
    credentials:true
}))



//using all routes here 
app.use("/api/auth",AuthRouter)
app.use("/api/interview",InterviewRouter)

// ADDED: Convert upload and unexpected route failures into safe, readable API messages.
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    if (err instanceof Error && err.name === "MulterError") {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? "The resume file is too large. Please upload a PDF smaller than 3 MB."
            : "The resume upload could not be processed. Please choose a PDF and try again."
        return res.status(400).json({ message })
    }
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message })
    console.error("Unhandled request error:", err)
    return res.status(500).json({ message: "Something went wrong on the server. Please try again." })
})

// ADDED: Return a consistent message for unknown API URLs.
app.use((req, res) => res.status(404).json({ message: "The requested service could not be found." }))




export default app



