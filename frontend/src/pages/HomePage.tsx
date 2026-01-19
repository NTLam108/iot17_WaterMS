import PageMeta from "@/components/common/PageMeta";
import MonthlyTarget from "@/components/ecommerce/MonthlyTarget";
import StatisticsChart from "@/components/ecommerce/StatisticsChart";
import React from "react";

const HomePage = () => {
    return (
        <>
            <PageMeta
                title="React.js Ecommerce Dashboard | TailAdmin - React.js Admin Dashboard Template"
                description="This is React.js Ecommerce Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
            />
            {/* <div className="grid grid-cols-12 gap-4 md:gap-6"> */}
            <div className="col-span-12 xl:col-span-4">
                <MonthlyTarget />
            </div>
            <div className="mt-5">
                <div className="col-span-12 space-y-6 xl:col-span-8">
                    <StatisticsChart />
                </div>
            </div>
            {/* </div> */}
        </>
    )
}

export default HomePage