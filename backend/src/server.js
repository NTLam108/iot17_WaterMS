import express from "express";
import webRoutes from "./routes/allRoutes.js"
import { connectDB } from "./config/db.js";
import dotenv from "dotenv"
import cookieParser from "cookie-parser";
import userRoute from "./routes/userRoute.js";
import connectMQTT from "./mqtt/handleMQTT.js";
import { Server } from 'socket.io'
import http from 'http'
import cors from "cors"

dotenv.config();
const PORT = process.env.PORT || 5001;

const app = express();
const server = http.createServer(app);

// 1. Cấu hình Socket.io với đúng origin của Vite (thường là 5173)
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
        methods: ["GET", "POST"]
    }
});

connectDB();
connectMQTT(io);

app.use(express.json());
app.use(cookieParser());
// 2. Đảm bảo cors của express đồng bộ với socket
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

webRoutes(app);
userRoute(app);

// 3. QUAN TRỌNG: Phải dùng server.listen thay vì app.listen
server.listen(PORT, () => {
    console.log(`Server và Socket.io đang chạy trên cổng ${PORT}.`);
});