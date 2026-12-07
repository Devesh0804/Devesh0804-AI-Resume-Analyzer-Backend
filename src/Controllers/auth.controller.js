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
        // ADDED: Give duplicate registration and database failures actionable, safe messages.
        console.error("Registration failed:", error.message)
        if (error.code === 11000) return res.status(409).json({ message: "That username or email is already registered. Please use another." })
        if (error.name === "ValidationError") return res.status(400).json({ message: "Please check the registration details and try again." })
        return res.status(500).json({ message: "Registration could not be completed. Please try again later." })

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
        // ADDED: This login form uses email; validate its submitted credentials explicitly.
        if (!email || !password) return res.status(400).json({ message: "Please enter your email and password." })

        const user = await userModel.findOne({
            $or: [{ username }, { email }]
        })
        if (!user) {
            return res.status(401).json({ message: "No account was found for that email. Check it or register first." })
        }

        const isPassValid = await bcrypt.compare(password, user.password)

        if (!isPassValid) {
            return res.status(401).json({ message: "The password is incorrect. Please try again." })
        }

        const token = jwt.sign({ id: user._id, username: user.username, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000
        });
        res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (error) {
        // ADDED: Avoid exposing authentication internals while explaining recoverable failures.
        console.error("Login failed:", error.message)
        res.status(500).json({ message: "Login could not be completed. Please try again later." })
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
        // ADDED: Keep logout failures safe and understandable to the client.
        console.error("Logout failed:", error.message)
        res.status(500).json({
            message: "Logout could not be completed. Please try again."
        })
        console.log(error);

    }
}


export const Getuser = async (req, res) => {
    try {


        const user = await userModel.findById(req.user.id).select("-password")



        res.status(201).json({ message: "user found successfully", user })

    } catch (error) {
        // ADDED: Report database lookup failures without returning database details.
        console.error("User lookup failed:", error.message)
        res.status(500).json({ message: "Your account information could not be loaded. Please try again." })

    }
}
