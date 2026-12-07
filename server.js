import app from './src/app.js'
import dotenv from 'dotenv'
import connectDB from './src/DBConnect/dbConfig.js'




dotenv.config()
// ADDED: Start listening only after the database is ready; fail startup with a clear log otherwise.
connectDB().then(() => {
    app.listen(3000,()=>{
        console.log("server started successfully")
    })
}).catch((error) => {
    console.error(error.message)
    process.exit(1)
})
