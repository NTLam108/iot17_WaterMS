import express from "express"
import { authMe } from "../controllers/userController.js";
import { protectedRoute } from "../middlewares/authMiddleware.js";

const router = express.Router();
const userRoute = (app) => {
    app.use(protectedRoute)
    router.get("/me", authMe)
    app.use("/api/users", router)
}

export default userRoute;