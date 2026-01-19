import mongoose from "mongoose"

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_CONNECTION_STRING);
        console.log("Liên kết database thành công!")
    } catch (error) {
        console.error("Lỗi khi kết nối database: ", error)
        process.exit(1); //exit with error
    }

}

export { connectDB }