import bcrypt from "bcrypt"
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from 'crypto'
import Session from "../models/Session.js";

const ACCESS_TOKEN_TTL = '30m';
const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 60 * 1000; //14 ngay
const signUp = async (req, res) => {
    try {
        const { username, password, email, firstName, lastName } = req.body;
        if (!username || !password || !email || !firstName || !lastName) {
            return res.status(400).json({ message: "Không được để trống các thông tin." });
        }
        //Kiem tra username ton tai hay chua
        const duplicate = await User.findOne({ username });

        if (duplicate) {
            return res.status(409).json({ message: "Username đã tồn tại!" })
        }

        //ma hoa password
        const hashedPassword = await bcrypt.hash(password, 10);  //salt=10
        //tao user moi

        await User.create({
            username,
            hashedPassword,
            email,
            displayName: `${firstName} ${lastName}`
        });

        //return
        return res.sendStatus(204);
    } catch (error) {
        console.error("Lỗi khi gọi signup", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    };
}

const signIn = async (req, res) => {
    try {
        //lấy input
        const { username, password } = req.body;

        if (!username || !password) {
            res.status(400).json({ message: "Thiếu username hoặc password." })
        }
        //so sánh hashedpass với pass nhập vào
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "username hoặc password không chính xác." })
        }
        //Kiểm tra password
        const passwordCorrect = await bcrypt.compare(password, user.hashedPassword)
        if (!passwordCorrect) {
            return res.status(401).json({ message: "username hoặc password không chính xác." })
        }
        //Nếu khớp tạo access token với JWT
        const accessToken = jwt.sign({ userId: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_TTL })
        //Tạo refresh token
        const refreshToken = crypto.randomBytes(64).toString('hex');
        //tạo session mới để lưu refresh token
        await Session.create({
            userId: user._id,
            refreshToken,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL),
        })
        //trả refresh token về trong cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none', //BE, FE deploy rieng
            maxAge: REFRESH_TOKEN_TTL,
        })
        //trả access token về trong res
        return res.status(200).json({ message: `User ${user.displayName} đã login`, accessToken })
    } catch (error) {
        console.error("Lỗi khi gọi signIn", error);
        return res.status(500).json({ message: "Lỗi hệ thống!" });
    }

}

const signOut = async (req, res) => {
    try {
        //lay refresh token tu cookie
        const token = req.cookie?.refreshToken;

        if (token) {
            //xoa refresh token trong session
            await Session.deleteOne({ refreshToken: token });
            //xoa cookie
            res.clearCookie("refreshToken");
        }

        return res.sendStatus(204);
    } catch (error) {
        console.error("Lỗi khi gọi signIn", error);
        return res.status(500).json({ message: "Lỗi hệ thống!" });
    }
}

//tạo accecc token mới từ refresh token
const refreshToken = async (req, res) => {
    try {
        //Lấy refresh token từ cookie
        const token = req.cookies?.refreshToken;
        if (!token) {
            return res.status(401).json({ message: "Token không tồn tại." })
        }
        //so với refresh token trong db
        const session = await Session.findOne({ refreshToken: token });
        if (!session) {
            return res.status(403).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
        }
        //Kiểm tra hết hạn chưa
        if (session.expiresAt < new Date()) {
            return res.status(403).json({ message: 'Token đã hết hạn' })
        }
        //tạo access token mới
        const accessToken = jwt.sign({
            userId: session.userId
        }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
        // return
        return res.status(200).json({ accessToken })

    } catch (error) {
        console.error("Lỗi khi gọi đến refreshToken", error);
        return res.status(500).json({ message: 'Lỗi hệ thống.' })
    }
}
export { signUp, signIn, signOut, refreshToken }