import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { useState, useEffect } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { MoreDotIcon } from "../../icons";
import { io } from "socket.io-client";

const socket = io("http://localhost:5001");

export default function WaterQualityRadialCharts() {
  // 1. Thêm status vào state
  const [data, setData] = useState({
    temperature: 0,
    tds: 0,
    pH: 7,
    status: "Ổn định", // Giá trị mặc định
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    socket.on("waterDataUpdate", (savedData: any) => {
      setData({
        temperature: savedData.temperature || 0,
        tds: savedData.tds || 0,
        pH: savedData.pH || 0,
        status: savedData.status || "Chưa có dữ liệu", // Lấy từ DB
      });
    });
    return () => {
      socket.off("waterDataUpdate");
    };
  }, []);

  // 2. Hàm định nghĩa màu sắc và nội dung dựa trên status
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "Uống được":
        return { color: "bg-green-500", textColor: "text-green-600", label: "Uống được" };
      case "Không sử dụng":
        return { color: "bg-red-500", textColor: "text-red-600", label: "Không sử dụng" };
      case "Uống sau lọc":
        return { color: "bg-yellow-500", textColor: "text-yellow-600", label: "Uống sau lọc" };
      case "Chỉ sinh hoạt":
        return { color: "bg-blue-500", textColor: "text-blue-600", label: "Chỉ sinh hoạt" };
      default:
        return { color: "bg-gray-400", textColor: "text-gray-500", label: status };
    }
  };

  const statusConfig = getStatusConfig(data.status);

  const MAX_TDS = 1000;

  const getOptions = (color: string, max: number, unit: string): ApexOptions => ({
    colors: [color],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "radialBar",
      sparkline: { enabled: true },
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: { size: "65%" },
        track: { background: "#E4E7EC", strokeWidth: "100%", margin: 5 },
        dataLabels: {
          name: { show: false },
          value: {
            fontSize: "20px",
            fontWeight: "600",
            offsetY: -20,
            color: "#1D2939",
            formatter: (val) => `${((val * max) / 100).toFixed(1)} ${unit}`,
          },
        },
      },
    },
    fill: { type: "solid" },
    stroke: { lineCap: "round" },
  });

  const tempPercent = (data.temperature / 100) * 100;
  const tdsPercent = (data.tds / MAX_TDS) * 100;
  const phPercent = (data.pH / 14) * 100;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="px-5 pt-5 pb-6 sm:px-6 sm:pt-6">
        <div className="flex justify-between mb-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Chỉ số nước thời gian thực
            </h3>
            <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
              Dữ liệu cập nhật từ sensor
            </p>
          </div>
          <div className="relative inline-block">
            <button onClick={() => setIsOpen(!isOpen)}>
              <MoreDotIcon className="text-gray-400 size-6" />
            </button>
            <Dropdown isOpen={isOpen} onClose={() => setIsOpen(false)} className="w-40 p-2">
              <DropdownItem onItemClick={() => setIsOpen(false)}>Làm mới</DropdownItem>
            </Dropdown>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Nhiệt độ */}
          <div className="flex flex-col items-center">
            <Chart
              options={getOptions("#465FFF", 100, "°C")}
              series={[tempPercent]}
              type="radialBar"
              height={200}
            />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Nhiệt độ</p>
          </div>

          {/* TDS - Max 1000 */}
          <div className="flex flex-col items-center border-x border-gray-100 dark:border-gray-800">
            <Chart
              options={getOptions("#9CB9FF", MAX_TDS, "ppm")}
              series={[tdsPercent]}
              type="radialBar"
              height={200}
            />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">TDS</p>
          </div>

          {/* pH */}
          <div className="flex flex-col items-center">
            <Chart
              options={getOptions("#10B981", 14, "pH")}
              series={[phPercent]}
              type="radialBar"
              height={200}
            />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Độ pH</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-10 px-6 py-4 bg-gray-50 dark:bg-white/5 rounded-b-2xl border-t border-gray-100 dark:border-gray-800">
        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase mb-1">Trạng thái nước</p>
          <div className="flex items-center justify-center gap-2">
            {/* Chấm tròn báo hiệu */}
            <span className={`size-3 rounded-full animate-pulse ${statusConfig.color}`}></span>
            <p className={`text-sm font-bold ${statusConfig.textColor}`}>
              {statusConfig.label}
            </p>
          </div>
        </div>

        <div className="w-px h-8 bg-gray-200 dark:bg-gray-700"></div>

        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase mb-1">Đã kết nối</p>
          <div className="flex items-center gap-1.5 justify-center">
            <span className="size-2 bg-green-500 rounded-full"></span>
            <p className="text-sm font-bold text-green-600">Socket Live</p>
          </div>
        </div>
      </div>
    </div>
  );
}