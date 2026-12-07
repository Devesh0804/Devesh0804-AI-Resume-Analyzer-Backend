// import express from 'express'
import { Router } from 'express'
import { loginUserController, registerUserController ,logoutUserController ,Getuser} from '../Controllers/auth.controller.js'
import userAuth from '../middleware/AuthMiddleware.js'
const router = Router()



router.post("/register",registerUserController)
router.post("/login",loginUserController)
router.get("/logout",logoutUserController)

router.get('/get-user',userAuth,Getuser)

export default router