import tokenBlackListModel from "../models/blacklist.model.js";
import jwt from 'jsonwebtoken'

const userAuth = async(req,res,next) =>{

try{
    const token = req.cookies?.token
    if(!token) return res.status(401).json({ message: "Please log in to continue." })
    // ADDED: Treat blacklist database failures as a controlled service error.
    const blacklistToken = await tokenBlackListModel.findOne({ token })
    if(blacklistToken) return res.status(401).json({ message: "Your session has ended. Please log in again." })
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()

   } catch (error) {
      // ADDED: Invalid or expired sessions are client auth errors; never expose internals.
      res.status(error.name === "JsonWebTokenError" || error.name === "TokenExpiredError" ? 401 : 500).json({
        message: error.name === "JsonWebTokenError" || error.name === "TokenExpiredError"
          ? "Your session is invalid or expired. Please log in again."
          : "Could not verify your session. Please try again."
      })
   }

}

export default userAuth
