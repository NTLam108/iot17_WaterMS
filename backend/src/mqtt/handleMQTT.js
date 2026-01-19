import mqtt from "mqtt"
import WaterQuality from "../models/Water.js"

const currentData = {
    pH: null,
    temperature: null,
    tds: null
};

const connectMQTT = (io) => {
    const options = {
        clean: true,
        connectTimeout: 5000,
        username: "esp32",
        password: "Password1"
    };

    // process.env.MQTT_BROKER_URL phải có dạng mqtts://...
    const client = mqtt.connect(process.env.MQTT_BROKER_URL, options);

    client.on('connect', () => {
        console.log("Đã kết nối thành công tới MQTT Broker (HiveMQ)");

        // Subscribe dùng wildcard # để nhận tất cả sensor
        client.subscribe('esp32/sensor/#', (err) => {
            if (!err) {
                console.log("Đang lắng nghe dữ liệu từ thiết bị qua topic: esp32/sensor/#");
            }
        });
    });

    client.on('message', async (topic, message) => {
        try {
            // Chuyển message từ Buffer sang String và parse
            const payload = message.toString();
            const value = isNaN(payload) ? JSON.parse(payload) : parseFloat(payload);

            console.log(`Nhận dữ liệu từ topic: [${topic}]`, value);

            // Cập nhật giá trị tương ứng vào biến tạm
            if (topic === 'esp32/sensor/temperature') {
                currentData.temperature = value;
            } else if (topic === 'esp32/sensor/tds') {
                currentData.tds = value;
            } else if (topic === 'esp32/sensor/ph') {
                currentData.pH = value;
            }

            let waterStatus = "";
            // 1. KIỂM TRA ĐIỀU KIỆN "KHÔNG SỬ DỤNG" 
            if (currentData.pH < 5.0 || currentData.pH > 9.0 || currentData.tds > 1200) {
                waterStatus = "Không sử dụng";
            }
            // 2. KIỂM TRA ĐIỀU KIỆN "CHỈ SINH HOẠT"
            else if ((currentData.pH >= 5.0 && currentData.pH < 6.0) || (currentData.pH > 8.5 && currentData.pH <= 9.0 && currentData.tds > 600)) {
                waterStatus = "Chỉ sinh hoạt";
            }
            // 3. KIỂM TRA ĐIỀU KIỆN "UỐNG SAU XỬ LÝ" 
            else if (
                (currentData.pH >= 6.0 && currentData.pH < 6.5) ||
                (currentData.pH > 8.5 && currentData.pH <= 9.0) ||
                (currentData.tds < 150) ||
                (currentData.tds > 300 && currentData.tds <= 1200)
            ) {
                waterStatus = "Uống sau lọc";
            }
            // 4. MẶC ĐỊNH LÀ "UỐNG ĐƯỢC" 
            else {
                waterStatus = "Uống được";
            }
            // CHỈ LƯU VÀO DATABASE KHI ĐÃ CÓ ĐỦ CẢ 2 THÔNG SỐ
            if (currentData.temperature !== null && currentData.tds !== null && currentData.pH !== null) {
                const newData = new WaterQuality({
                    pH: currentData.pH,
                    temperature: currentData.temperature,
                    tds: currentData.tds,
                    status: waterStatus
                });

                const savedData = await newData.save();
                console.log("Đã lưu dữ liệu vào database thành công.");

                if (io) {
                    io.emit('waterDataUpdate', savedData);
                }

                // SAU KHI LƯU XONG, RESET BIẾN TẠM ĐỂ CHỜ ĐỢT DỮ LIỆU MỚI
                currentData.pH = null;
                currentData.temperature = null;
                currentData.tds = null;
            }

        } catch (error) {
            console.error("Lỗi khi xử lý dữ liệu từ MQTTBroker: ", error.message);
        }
    });

    client.on('error', (err) => {
        console.error("Lỗi kết nối MQTT: ", err);
        // Không nên client.end() ngay lập tức để thư viện tự động reconnect
    });

    return client;
}

export default connectMQTT;