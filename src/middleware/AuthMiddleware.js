import tokenBlackListModel from "../models/blacklist.model.js";
import jwt from 'jsonwebtoken'

const userAuth = async(req,res,next) =>{

     const token = req.cookies.token
     
     
    const blacklistToken = await tokenBlackListModel.findOne({token : token})
    

    if(blacklistToken && (blacklistToken.token === token)){
        return res.status(401).json({message :"token blackListed"})
    }
    
    if(!token){
        return res.status(401).json({
            message : "Token not provided"
        })
    }

try{
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()

   } catch (error) {
      res.status(500).json({
        message :"Invalid token",
        error
      })
   }

}

export default userAuth