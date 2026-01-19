import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import ChartTab from "../common/ChartTab";
import { io } from "socket.io-client";

const socket = io("http://localhost:5001");

interface ChartSeries {
  name: string;
  data: number[];
}

export default function StatisticsChart() {
  const [tempSeries, setTempSeries] = useState<ChartSeries[]>([{ name: "Temperature", data: [] }]);
  const [tdsSeries, setTdsSeries] = useState<ChartSeries[]>([{ name: "TDS", data: [] }]);
  const [phSeries, setPhSeries] = useState<ChartSeries[]>([{ name: "pH", data: [] }]);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    socket.on("waterDataUpdate", (savedData: any) => {
      const timeLabel = new Date(savedData.createdAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      const MAX_POINTS = 50;

      setTempSeries(prev => [{
        ...prev[0],
        data: [...prev[0].data, savedData.temperature].slice(-MAX_POINTS)
      }]);

      setTdsSeries(prev => [{
        ...prev[0],
        data: [...prev[0].data, savedData.tds].slice(-MAX_POINTS)
      }]);

      setPhSeries(prev => [{
        ...prev[0],
        data: [...prev[0].data, savedData.pH || savedData.ph].slice(-MAX_POINTS)
      }]);

      setCategories(prev => [...prev, timeLabel].slice(-MAX_POINTS));
    });

    return () => { socket.off("waterDataUpdate"); };
  }, []);

  const commonOptions: ApexOptions = {
    chart: {
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
      animations: {
        enabled: true,
        dynamicAnimation: { speed: 400 }
      },
    },
    stroke: { curve: "smooth", width: 1.5 },
    fill: { type: "gradient", gradient: { opacityFrom: 0.45, opacityTo: 0 } },
    grid: {
      yaxis: { lines: { show: true } },
      xaxis: { lines: { show: false } },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      tickAmount: 10,
      labels: {
        show: true,
        rotate: -45,
        hideOverlappingLabels: true,
        style: { fontSize: '10px' },
      },
      tooltip: { enabled: false }
    },
    markers: { size: 0, hover: { size: 5 } }
  };

  const tempOptions: ApexOptions = {
    ...commonOptions,
    colors: ["#CB4335"],
    yaxis: { min: 0, max: 100, tickAmount: 5, labels: { style: { colors: ["#6B7280"] } } },
  };

  const tdsOptions: ApexOptions = {
    ...commonOptions,
    colors: ["#2E59A8"],
    yaxis: { min: 0, max: 1500, tickAmount: 5, labels: { style: { colors: ["#6B7280"] } } },
  };

  const phOptions: ApexOptions = {
    ...commonOptions,
    colors: ["#10B981"],
    yaxis: { min: 0, max: 14, tickAmount: 7, labels: { style: { colors: ["#6B7280"] } } },
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
        <div className="flex justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Nhiệt độ (°C)</h3>
        </div>
        <div className="w-full overflow-hidden">
          <Chart options={tempOptions} series={tempSeries} type="area" height={280} />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Chỉ số TDS (ppm)</h3>
        </div>
        <div className="w-full overflow-hidden">
          <Chart options={tdsOptions} series={tdsSeries} type="area" height={280} />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Độ pH</h3>
        </div>
        <div className="w-full overflow-hidden">
          <Chart options={phOptions} series={phSeries} type="area" height={280} />
        </div>
      </div>
    </div>
  );
}