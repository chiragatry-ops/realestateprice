import React from 'react';
import { Cpu, Activity, TrendingDown, Target, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface GBDTConsoleProps {
  modelMetrics: {
    mse: number;
    rmse: number;
    iterations: number;
    learningRate: number;
    lossHistory: number[];
    totalTransactions: number;
  } | null;
}

export default function GBDTConsole({ modelMetrics }: GBDTConsoleProps) {
  if (!modelMetrics) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex items-center justify-center h-full min-h-[350px]">
        <div className="text-center animate-pulse">
          <Cpu className="w-8 h-8 text-indigo-600 mx-auto mb-2 animate-spin-slow" />
          <p className="text-xs text-slate-400 font-medium">Loading algorithmic parameters from Express node...</p>
        </div>
      </div>
    );
  }

  // Format historical loss for chart rendering
  const chartData = modelMetrics.lossHistory.map((loss, idx) => ({
    iteration: idx,
    rmse: Number(loss.toFixed(2))
  }));

  const features = [
    { index: 0, name: 'Sizing Rate (SqFt)', importance: 'Critical', desc: 'Determines the baseline density price modifier' },
    { index: 1, name: 'Bedroom Volume', importance: 'High', desc: 'Adds family-living premium weights' },
    { index: 2, name: 'Bathroom Volume', importance: 'Medium', desc: 'Adds high-end residential adjustments' },
    { index: 3, name: 'Build Epoch (Age)', importance: 'High', desc: 'Models physical depreciation curves' },
    { index: 4, name: 'Transit Link Proximity', importance: 'Critical', desc: 'Trains spatial proximity premium splits' },
    { index: 5, name: 'District Educational Grade', importance: 'Critical', desc: 'Determines high-end residential limits' },
    { index: 6, name: 'District Public Safety Code', importance: 'High', desc: 'Sets lower boundary risk penalisations' },
    { index: 7, name: 'Municipal Pipeline Projects', importance: 'High', desc: 'Injects dynamic appreciation factors' }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col h-full" id="gbdt-console-panel">
      <div className="flex items-center gap-3.5 mb-4">
        <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shadow-inner">
          <Cpu className="w-5 h-5 animate-pulse-slow" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg font-display">GBDT Machine Learning Diagnostic</h3>
          <p className="text-[10px] text-slate-400 font-medium font-mono uppercase tracking-wider">Ensemble Hyperparameters</p>
        </div>
      </div>
      <p className="text-xs text-slate-500 font-medium mb-6">
        View live diagnostic feedback of our TypeScript-native Gradient Boosting Decision Tree (GBDT) ensemble.
      </p>

      {/* Model Parameters Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex items-center gap-2.5">
          <div className="p-2 bg-rose-50 text-rose-600 rounded-xl shadow-sm">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider font-mono">Train Accuracy</span>
            <span className="text-xs font-extrabold text-slate-800">
              RMSE: ${modelMetrics.rmse.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex items-center gap-2.5">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-xl shadow-sm">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider font-mono">Ensemble Trees</span>
            <span className="text-xs font-extrabold text-slate-800">
              {modelMetrics.iterations} weak learners
            </span>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl shadow-sm">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider font-mono">Learning Rate</span>
            <span className="text-xs font-extrabold text-slate-800">
              {modelMetrics.learningRate} (eta)
            </span>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl shadow-sm">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider font-mono">Data Matrix</span>
            <span className="text-xs font-extrabold text-slate-800">
              {modelMetrics.totalTransactions.toLocaleString()} rows
            </span>
          </div>
        </div>
      </div>

      {/* Training Loss Curve */}
      <div className="mb-6 bg-slate-50/60 border border-slate-100 rounded-2xl p-4 flex flex-col h-[180px]">
        <span className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5 font-display">
          <TrendingDown className="w-4 h-4 text-rose-500" /> Model Loss Convergence (Training RMSE)
        </span>
        <div className="flex-1 w-full" id="gbdt-loss-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
              <XAxis dataKey="iteration" stroke="#94a3b8" fontSize={9} fontWeight="bold" />
              <YAxis stroke="#94a3b8" fontSize={9} fontWeight="bold" />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                labelStyle={{ color: '#1e293b', fontSize: '10px', fontWeight: 'bold' }}
                itemStyle={{ fontSize: '10px', fontWeight: 'semibold' }}
              />
              <Line type="monotone" dataKey="rmse" name="RMSE ($/SqFt)" stroke="#4f46e5" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feature Split Details */}
      <div className="flex-1 overflow-y-auto max-h-[180px] border border-slate-200/80 rounded-2xl bg-white shadow-sm scrollbar-thin">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[9px] uppercase font-bold text-slate-500 tracking-wider font-mono">
              <th className="py-2 px-4 text-center">F_ID</th>
              <th className="py-2 px-3">Ensemble Feature</th>
              <th className="py-2 px-3">Split Weight</th>
              <th className="py-2 px-4">Algorithmic Function</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {features.map((f) => (
              <tr key={f.index} className="hover:bg-slate-50/30 transition-colors">
                <td className="py-2.5 px-4 text-center font-bold text-slate-400 font-mono">x{f.index}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-800">{f.name}</td>
                <td className="py-2.5 px-3">
                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border ${
                    f.importance === 'Critical' 
                      ? 'bg-rose-50 text-rose-700 border-rose-100' 
                      : f.importance === 'High' 
                        ? 'bg-amber-50 text-amber-700 border-amber-100' 
                        : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                  }`}>
                    {f.importance}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-slate-500 text-[11px] font-medium">{f.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
