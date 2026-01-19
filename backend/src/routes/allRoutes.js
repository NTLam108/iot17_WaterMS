import express from "express"
import { refreshToken, signIn, signOut, signUp } from "../controllers/authController.js";

const router = express.Router();

const webRoutes = (app) => {
    router.post("/signup", signUp)
    router.post("/signin", signIn)
    router.post("/signout", signOut)
    router.post("/refresh", refreshToken)

    //public root
    app.use("/api/auth", router)
}

export default webRoutes;