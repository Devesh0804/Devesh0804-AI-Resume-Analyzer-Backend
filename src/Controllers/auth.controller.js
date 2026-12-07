import userModel from '../models/user.model.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import tokenBlackListModel from '../models/blacklist.model.js'

export const registerUserController = async (req, res) => {
    try {

        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Please Provide username,email,password"
            })
        }

        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ username }, { email }]
        })

        if (isUserAlreadyExists) {
            return res.status(400).json({ message: "user already exist with this useename and email address" })
        }


        const hashpassword = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username,
            email,
            password: hashpassword
        })

        const token = jwt.sign({ id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token")

        res.status(201).json({
            message: "user registerd successfully",
            id: user._id,
            username: user.username,
            email: user.email

        })

    } catch (error) {
        res.status(500).json({ message: "Internal server error", error })
        console.log(error);

    }
}


export const loginUserController = async (req, res) => {
    try {
        const { username, email, password } = req.body

        if ((!username || !email) && !password) {
            return res.status(400).json({
                message: "Please Provide username,email,password"
            })
        }

        const user = await userModel.findOne({
            $or: [{ username }, { email }]
        })
        if (!user) {
            return res.status(404).json({ message: "user does not exist" })
        }

        const isPassValid = await bcrypt.compare(password, user.password)

        if (!isPassValid) {
            return res.status(400).json({ message: "invalid password" })
        }

        const token = jwt.sign({ id: user._id, username: user.username, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )
     
        res.cookie("token", token)
        res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error })
        console.log(error);
    }
}



export const logoutUserController = async (req, res) => {
    try {
        const token = req.cookies.token
        if (token) {
            await tokenBlackListModel.create({ token })

        }

        res.clearCookie("token")

        res.status(200).json({
            message: "User logged out successfully"
        })
    } catch (error) {
        res.status(500).json({
            message: "user logging out failed",
            error
        })
        console.log(error);

    }
}


export const Getuser = async (req, res) => {
    try {
        

        const user = await userModel.findById(req.user.id).select("-password")
        
        

        res.status(201).json({message : "user found successfully" , user})

    } catch (error) {
        res.status(500).json({message :"Internal server error", error})
        console.log(error);
        
    }
}