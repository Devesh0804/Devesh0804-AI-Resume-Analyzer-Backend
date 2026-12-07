import multer from "multer";


const upload = multer({
    storage:multer.memoryStorage(),
    // ADDED: Reject non-PDF uploads before PDF parsing; the frontend enforces the same limit.
    fileFilter: (req, file, callback) => {
        if (file.mimetype !== "application/pdf") {
            const error = new Error("Please upload your resume as a PDF file.")
            error.statusCode = 400
            return callback(error)
        }
        callback(null, true)
    },
    limits:{
        fileSize:3*1024*1024 //3MB
    }
})


export default upload
