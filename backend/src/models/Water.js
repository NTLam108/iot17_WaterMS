import mongoose from "mongoose";

const waterSchema = new mongoose.Schema({

    // Các thông số cảm biến
    pH: {
        type: Number,
        require: true,
        min: 0,
        max: 14
    },
    temperature: {
        type: Number,  //Độ C
        require: true
    },
    tds: {
        type: Number,
        require: true
    },

    //Đánh giá tự động
    status: {
        type: String,
        enum: ['Uống được', 'Không sử dụng', 'Uống sau lọc', "Chỉ sinh hoạt"],
        default: 'Clean'
    },

    //Thời gian ghi nhận
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true //createAt, updateAt
}
);

const WaterQuality = mongoose.model('WaterQuality', waterSchema);

export default WaterQuality;