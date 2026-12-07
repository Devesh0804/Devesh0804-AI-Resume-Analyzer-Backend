import mongoose, { mongo } from "mongoose";


const blackListTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "token is required to be added in blacklist "]

    }


}, { timestamps: true })


const tokenBlackListModel = mongoose.model('blacklistToken', blackListTokenSchema)



export default tokenBlackListModel