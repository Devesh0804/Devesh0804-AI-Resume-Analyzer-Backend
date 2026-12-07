import app from './src/app.js'
import dotenv from 'dotenv'
import connectDB from './src/DBConnect/dbConfig.js'




dotenv.config()
connectDB()



app.listen(3000,()=>{
    console.log("server started successfully")
})