import React, { useState, useEffect } from 'react';
import { InvestmentProjections } from '../types.ts';
import { TrendingUp, Percent, DollarSign, Calendar, Calculator, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface InvestmentReturnProjectorProps {
  initialPrice?: number;
  initialRent?: number;
  localityName?: string;
}

export default function InvestmentReturnProjector({
  initialPrice = 650000,
  initialRent = 2800,
  localityName = 'Metro City'
}: InvestmentReturnProjectorProps) {
  // Calculator inputs
  const [purchasePrice, setPurchasePrice] = useState<number>(initialPrice);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(6.5);
  const [loanTerm, setLoanTerm] = useState<number>(30);
  const [monthlyRent, setMonthlyRent] = useState<number>(initialRent);
  const [maintenancePct, setMaintenancePct] = useState<number>(1.2); // annual % of property price
  const [appreciationPct, setAppreciationPct] = useState<number>(4.8); // annual value appreciation
  const [rentGrowthPct, setRentGrowthPct] = useState<number>(3.0); // annual rent hike

  // Projection state
  const [data, setData] = useState<InvestmentProjections | null>(null);

  // Sync when parent transfers a listing
  useEffect(() => {
    if (initialPrice) setPurchasePrice(initialPrice);
    if (initialRent) setMonthlyRent(initialRent);
  }, [initialPrice, initialRent]);

  // Recalculate everything when inputs modify
  useEffect(() => {
    const downPayment = purchasePrice * (downPaymentPct / 100);
    const loanAmount = purchasePrice - downPayment;
    
    // Mortgage Math
    const r = interestRate / 100 / 12; // monthly rate
    const n = loanTerm * 12; // total monthly payments
    let monthlyMortgage = 0;
    
    if (loanAmount > 0 && r > 0) {
      monthlyMortgage = loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    } else if (loanAmount > 0) {
      monthlyMortgage = loanAmount / n; // 0% interest fallback
    }

    // Amortization tracking and year-by-year projections
    const projectionsList = [];
    let currentVal = purchasePrice;
    let currentRent = monthlyRent;
    let cumRent = 0;
    let cumExpenses = 0;
    let initialEquity = downPayment; // down payment is initial capital

    for (let year = 1; year <= 10; year++) {
      // Appreciation
      currentVal = currentVal * (1 + appreciationPct / 100);
      
      // Annual rent and expenses
      const annualRentEarned = currentRent * 12;
      const annualMaintenance = currentVal * (maintenancePct / 100);
      const annualInsuranceTax = purchasePrice * 0.008; // fixed tax/insurance estimate (0.8%)
      const annualOperatingExpenses = annualMaintenance + annualInsuranceTax;
      
      // Accumulate totals
      cumRent += annualRentEarned;
      cumExpenses += annualOperatingExpenses;
      
      // Amortization balance remaining after k months
      const k = year * 12;
      let outstandingLoan = 0;
      if (loanAmount > 0 && r > 0) {
        outstandingLoan = loanAmount * (Math.pow(1 + r, n) - Math.pow(1 + r, k)) / (Math.pow(1 + r, n) - 1);
        outstandingLoan = Math.max(0, outstandingLoan);
      }

      // Net Equity = current property value - outstanding debt
      const netEquity = currentVal - outstandingLoan;
      
      // ROI Calculation: Total Equity + Accumulated Cash Flow minus Initial Investment
      const annualMortgageExpense = monthlyMortgage * 12;
      const annualCashFlow = annualRentEarned - annualOperatingExpenses - annualMortgageExpense;
      
      // Cumulative Cash Flow over the years
      const totalCashSpent = downPayment + (annualMortgageExpense + annualOperatingExpenses) * year;
      const totalInflows = cumRent + netEquity;
      const profit = totalInflows - totalCashSpent;
      const roi = totalCashSpent > 0 ? (profit / totalCashSpent) * 100 : 0;

      projectionsList.push({
        year,
        propertyValue: Math.round(currentVal),
        outstandingLoan: Math.round(outstandingLoan),
        cumulativeRent: Math.round(cumRent),
        cumulativeExpenses: Math.round(cumExpenses),
        netEquity: Math.round(netEquity),
        roi: Number(roi.toFixed(1))
      });

      // Increase rent for next cycle
      currentRent = currentRent * (1 + rentGrowthPct / 100);
    }

    const calculatedYield = (monthlyRent * 12) / purchasePrice * 100;

    setData({
      purchasePrice,
      downPayment,
      loanAmount,
      monthlyMortgage: Math.round(monthlyMortgage),
      monthlyRent,
      rentalYield: Number(calculatedYield.toFixed(2)),
      projections: projectionsList
    });
  }, [
    purchasePrice,
    downPaymentPct,
    interestRate,
    loanTerm,
    monthlyRent,
    maintenancePct,
    appreciationPct,
    rentGrowthPct
  ]);

  if (!data) return null;

  // Format currencies for charts
  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
    return `$${val}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col h-full" id="investment-return-projector-panel">
      <div className="flex items-center gap-3.5 mb-4">
        <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shadow-inner">
          <Calculator className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg font-display">Investment Return Projector</h3>
          <p className="text-[10px] text-slate-400 font-medium font-mono uppercase tracking-wider">Compounded Cashflow Simulator</p>
        </div>
      </div>
      <p className="text-xs text-slate-500 font-medium mb-6">
        Model mortgage leveraging, maintenance reserves, rent escalations, and compounding capital appreciation over a 10-year span.
      </p>

      {/* Grid Inputs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Purchase Price ($)</label>
          <input
            type="number"
            value={purchasePrice}
            onChange={(e) => setPurchasePrice(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-bold"
            id="proj-purchase-price"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Down Payment %</label>
          <input
            type="number"
            value={downPaymentPct}
            onChange={(e) => setDownPaymentPct(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
            id="proj-down-payment"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Interest Rate %</label>
          <input
            type="number"
            step="0.1"
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
            id="proj-interest-rate"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Loan Term (Yrs)</label>
          <input
            type="number"
            value={loanTerm}
            onChange={(e) => setLoanTerm(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
            id="proj-loan-term"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Initial Monthly Rent ($)</label>
          <input
            type="number"
            value={monthlyRent}
            onChange={(e) => setMonthlyRent(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-bold"
            id="proj-monthly-rent"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Maintenance % (Annual)</label>
          <input
            type="number"
            step="0.1"
            value={maintenancePct}
            onChange={(e) => setMaintenancePct(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
            id="proj-maintenance-pct"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Appreciation % (Annual)</label>
          <input
            type="number"
            step="0.1"
            value={appreciationPct}
            onChange={(e) => setAppreciationPct(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
            id="proj-appreciation-pct"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Rent Growth % (Annual)</label>
          <input
            type="number"
            step="0.1"
            value={rentGrowthPct}
            onChange={(e) => setRentGrowthPct(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
            id="proj-rent-growth"
          />
        </div>
      </div>

      {/* Summary Amortization Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Down Payment</span>
          <span className="text-sm font-black text-slate-900 mt-1 block font-display">
            ${data.downPayment.toLocaleString()} <span className="text-[10px] text-slate-400 font-medium font-sans">({downPaymentPct}%)</span>
          </span>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Total Financed</span>
          <span className="text-sm font-black text-slate-900 mt-1 block font-display">
            ${data.loanAmount.toLocaleString()}
          </span>
        </div>

        <div className="bg-indigo-50 border border-indigo-100/60 p-4 rounded-2xl shadow-inner">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block font-mono">Monthly Mortgage</span>
          <span className="text-sm font-black text-indigo-700 mt-1 block font-display">
            ${data.monthlyMortgage.toLocaleString()}/mo
          </span>
        </div>

        <div className="bg-emerald-50 border border-emerald-100/60 p-4 rounded-2xl shadow-inner">
          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider block font-mono">Gross Rental Yield</span>
          <span className="text-sm font-black text-emerald-700 mt-1 block font-display">
            {data.rentalYield}%
          </span>
        </div>
      </div>

      {/* Visual Chart Section */}
      <div className="mb-6 bg-slate-50/60 border border-slate-100 rounded-2xl p-5 flex flex-col h-[280px]">
        <span className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1.5 font-display">
          <TrendingUp className="w-4 h-4 text-indigo-600" /> Capital Growth & Outstanding Debt Curve
        </span>
        <div className="flex-1 w-full" id="return-projector-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.projections} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
              <XAxis dataKey="year" stroke="#94a3b8" tickFormatter={(v) => `Yr ${v}`} fontSize={10} fontWeight="bold" />
              <YAxis stroke="#94a3b8" tickFormatter={formatCurrency} fontSize={10} fontWeight="bold" />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                labelStyle={{ color: '#1e293b', fontSize: '11px', fontWeight: 'bold' }}
                itemStyle={{ fontSize: '11px', fontWeight: 'semibold' }}
              />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px', fontWeight: 'semibold' }} />
              <Area type="monotone" dataKey="propertyValue" name="Asset Value" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
              <Area type="monotone" dataKey="netEquity" name="Net Equity" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorEquity)" />
              <Area type="monotone" dataKey="outstandingLoan" name="Remaining Debt" stroke="#ef4444" strokeWidth={1.5} fillOpacity={0} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Balance Sheet Table */}
      <div className="overflow-x-auto border border-slate-200/80 rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left border-collapse min-w-[500px]">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-500 tracking-wider font-mono">
              <th className="py-2.5 px-4 text-center">Year</th>
              <th className="py-2.5 px-3">Property Value</th>
              <th className="py-2.5 px-3">Remaining Debt</th>
              <th className="py-2.5 px-3">Net Equity</th>
              <th className="py-2.5 px-3">Total Income</th>
              <th className="py-2.5 px-4 text-right">ROI %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {data.projections.map((p) => (
              <tr key={p.year} className="hover:bg-slate-50/30 transition-colors">
                <td className="py-2.5 px-4 text-center font-bold text-slate-400 font-mono">Yr {p.year}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">${p.propertyValue.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-rose-600 font-medium">${p.outstandingLoan.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-emerald-600 font-bold">${p.netEquity.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-indigo-600 font-semibold">${p.cumulativeRent.toLocaleString()}</td>
                <td className="py-2.5 px-4 text-right">
                  <span className="px-2.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg text-[10px] font-extrabold font-mono">
                    {p.roi}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
