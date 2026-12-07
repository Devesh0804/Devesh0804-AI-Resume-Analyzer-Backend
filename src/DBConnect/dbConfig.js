import mongoose, { mongo } from "mongoose";


const connectDB = async()=>{
    try {
       await mongoose.connect(process.env.MONGO_URI)
       console.log("database connected successfully")
    } catch (error) {
         // ADDED: Stop startup when persistence is unavailable instead of serving broken requests.
         console.error("Database connection failed:", error.message)
         throw new Error("Database connection failed. Check the database connection settings.", { cause: error })
    }
}


export default connectDB;
