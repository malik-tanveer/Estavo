import React, { useState } from 'react';
import { Calculator, ArrowRight, TrendingUp, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RentYieldCalculator() {
  const [totalUnits, setTotalUnits] = useState(33); // 25 residential + 8 shops
  const [avgRent, setAvgRent] = useState(38000); // PKR
  const [occupancy, setOccupancy] = useState(90); // %
  const [expensePercent, setExpensePercent] = useState(12); // %

  const occupiedUnits = Math.round(totalUnits * (occupancy / 100));
  const monthlyGrossRent = occupiedUnits * avgRent;
  const monthlyExpenses = Math.round(monthlyGrossRent * (expensePercent / 100));
  const monthlyNetIncome = monthlyGrossRent - monthlyExpenses;
  const annualNetIncome = monthlyNetIncome * 12;
  const potentialLateRentRisk = Math.round(monthlyGrossRent * 0.18); // 18% typical uncollected/delayed
  const hoursSavedPerMonth = Math.round(totalUnits * 1.2);

  return (
    <div className="bg-gradient-to-br from-[#072428] via-[#0b2e33] to-[#123e44] rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-white/10">
      <div className="max-w-3xl mb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-[#8fe2eb] uppercase tracking-wider mb-3">
          <Calculator size={14} /> Pakistani Landlord Rent & Yield Estimator
        </span>
        <h2 className="font-['Manrope'] text-2xl sm:text-4xl font-extrabold tracking-tight">
          See how much rental income & time ESTAVO organizes for you.
        </h2>
        <p className="text-[#b2d1d4] text-sm sm:text-base mt-2">
          Whether you own 3 buildings in Gulshan or 25 flats and 8 shops across Karachi, see your exact numbers live.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Sliders Column */}
        <div className="lg:col-span-7 space-y-6 bg-white/[0.04] p-6 rounded-2xl border border-white/10">
          <div>
            <div className="flex justify-between items-center text-sm mb-2">
              <span className="text-[#cde5e7] font-semibold">Total Rental Units (Flats & Shops)</span>
              <span className="font-['Manrope'] font-extrabold text-lg text-[#95e4ec]">{totalUnits} Units</span>
            </div>
            <input
              type="range"
              min="2"
              max="150"
              value={totalUnits}
              onChange={(e) => setTotalUnits(Number(e.target.value))}
              className="w-full accent-[#95e4ec] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#7ea1a5] mt-1">
              <span>2 Units (Individual)</span>
              <span>150 Units (Large Portfolio)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-sm mb-2">
              <span className="text-[#cde5e7] font-semibold">Average Monthly Rent per Unit</span>
              <span className="font-['Manrope'] font-extrabold text-lg text-[#95e4ec]">Rs. {avgRent.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="250000"
              step="2000"
              value={avgRent}
              onChange={(e) => setAvgRent(Number(e.target.value))}
              className="w-full accent-[#95e4ec] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#7ea1a5] mt-1">
              <span>Rs. 10,000 / mo</span>
              <span>Rs. 250,000 / mo</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#cde5e7]">Occupancy Rate</span>
                <span className="font-bold text-[#95e4ec]">{occupancy}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={occupancy}
                onChange={(e) => setOccupancy(Number(e.target.value))}
                className="w-full accent-[#95e4ec]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#cde5e7]">Operating Expense %</span>
                <span className="font-bold text-[#95e4ec]">{expensePercent}%</span>
              </div>
              <input
                type="range"
                min="3"
                max="30"
                value={expensePercent}
                onChange={(e) => setExpensePercent(Number(e.target.value))}
                className="w-full accent-[#95e4ec]"
              />
            </div>
          </div>
        </div>

        {/* Output Cards Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#87c4cb]">Estimated Monthly Gross Rent</span>
            <div className="font-['Manrope'] text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Rs. {monthlyGrossRent.toLocaleString()}
            </div>
            <p className="text-xs text-[#a9ced2] mt-1">
              Based on {occupiedUnits} occupied units @ Rs. {avgRent.toLocaleString()} / mo
            </p>

            <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-xs">
              <span className="text-[#b7d5d8]">Est. Net Annual Operating Income:</span>
              <span className="font-bold text-[#95e4ec] text-sm">Rs. {annualNetIncome.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/[0.06] rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-[#f7b764]">
                <AlertTriangle size={15} /> Uncollected Risk Saved
              </div>
              <div className="font-['Manrope'] text-lg font-bold text-white mt-1">
                Rs. {potentialLateRentRisk.toLocaleString()}
              </div>
              <p className="text-[10px] text-[#91b2b5] mt-1">Prevented via automated receipts</p>
            </div>

            <div className="bg-white/[0.06] rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-[#70d4de]">
                <Clock size={15} /> Admin Hours Saved
              </div>
              <div className="font-['Manrope'] text-lg font-bold text-white mt-1">
                ~{hoursSavedPerMonth} Hours / mo
              </div>
              <p className="text-[10px] text-[#91b2b5] mt-1">No more manual paper receipts</p>
            </div>
          </div>

          <Link
            to="/signup"
            className="w-full py-3.5 px-6 rounded-xl bg-[#92dce4] text-[#072428] font-bold text-sm hover:bg-white transition flex items-center justify-center gap-2 shadow-lg"
          >
            Start Managing Your Portfolio Free <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
