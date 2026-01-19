import WaterQuality from "../models/Water.js"

const getAllThing = async (req, res) => {
    try {
        const waterQuality = await WaterQuality.find();

        res.status(200).json(waterQuality)
    } catch (error) {
        console.error("Lỗi khi gọi getAllThing", error);
        res.status(500).json({ message: "Lỗi hệ thống!" })
    }
}



export { getAllThing }