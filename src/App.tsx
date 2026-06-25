import React, { useState, useEffect } from 'react';
import { Locality, AppreciationProjections } from './types.ts';
import MapInterface from './components/MapInterface.tsx';
import DealScorer from './components/DealScorer.tsx';
import InvestmentReturnProjector from './components/InvestmentReturnProjector.tsx';
import AIProspectus from './components/AIProspectus.tsx';
import GBDTConsole from './components/GBDTConsole.tsx';
import { Building2, TrendingUp, Cpu, Brain, Sparkles, MapPin, Layers, Percent, HelpCircle, ArrowRight, ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function App() {
  // Global States
  const [localities, setLocalities] = useState<Locality[]>([]);
  const [modelMetrics, setModelMetrics] = useState<any>(null);
  const [selectedLocality, setSelectedLocality] = useState<Locality | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Circle drawing states
  const [circleCenter, setCircleCenter] = useState<{ x: number; y: number } | null>(null);
  const [circleRadius, setCircleRadius] = useState<number>(85); // pixel radius
  const [includedLocalities, setIncludedLocalities] = useState<Locality[]>([]);
  const [circleAppreciation, setCircleAppreciation] = useState<AppreciationProjections | null>(null);

  // Tab Control: 'scorer' | 'projector' | 'ai' | 'diagnostics'
  const [activeTab, setActiveTab] = useState<'scorer' | 'projector' | 'ai' | 'diagnostics'>('scorer');

  // Parameters to transfer to Return Projector from Scorer
  const [projectorPrice, setProjectorPrice] = useState<number>(650000);
  const [projectorRent, setProjectorRent] = useState<number>(2800);
  const [projectorLocality, setProjectorLocality] = useState<string>('Metro City');

  // Fetch localities and GBDT model status on start
  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch('/api/localities');
        if (!response.ok) {
          throw new Error('Failed to load locality data');
        }
        const data = await response.json();
        setLocalities(data.localities);
        setModelMetrics(data.modelMetrics);
        
        // Default select first locality
        if (data.localities?.length > 0) {
          setSelectedLocality(data.localities[0]);
        }
      } catch (err) {
        console.error('Error fetching baseline localities:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Compute aggregated real mathematical appreciation for the drawn circle
  const handleAnalyzeCircle = (included: Locality[]) => {
    setIncludedLocalities(included);

    if (included.length === 0) {
      setCircleAppreciation(null);
      return;
    }

    // Determine capital appreciation rate from variables inside the circle
    // 1. Base appreciation rate: 4.6% annual
    let annualRate = 4.6;

    // 2. Future projects increase rate (e.g. +0.7% annual premium per project)
    const totalProjects = included.reduce((sum, loc) => sum + loc.futureProjectsCount, 0);
    const projectsPremium = (totalProjects / included.length) * 0.75;
    annualRate += projectsPremium;

    // 3. School ratings premium (+0.25% per rating above 6)
    const avgSchool = included.reduce((sum, loc) => sum + loc.schoolRating, 0) / included.length;
    if (avgSchool > 6) {
      annualRate += (avgSchool - 6) * 0.3;
    }

    // 4. Crime penalty (-0.08% per incident count above 12)
    const avgCrime = included.reduce((sum, loc) => sum + loc.crimeRate, 0) / included.length;
    if (avgCrime > 12) {
      annualRate -= (avgCrime - 12) * 0.08;
    }

    // Stabilize rate boundaries between 2.5% and 11%
    annualRate = Math.max(2.5, Math.min(11.0, annualRate));

    // Project values compounding
    const cagr = annualRate / 100;
    const year1Pct = Number((cagr * 100).toFixed(1));
    const year3Pct = Number(( (Math.pow(1 + cagr, 3) - 1) * 100 ).toFixed(1));
    const year5Pct = Number(( (Math.pow(1 + cagr, 5) - 1) * 100 ).toFixed(1));

    // Formulate key contributing factors dynamically
    const contributingFactors = [];
    if (projectsPremium > 0.8) {
      contributingFactors.push({
        factor: 'Infrastructure Influx',
        impact: 'positive' as const,
        description: `High density of municipal expansion projects adds +${projectsPremium.toFixed(1)}% annual capital appreciation premium.`
      });
    }
    if (avgSchool > 7.5) {
      contributingFactors.push({
        factor: 'School Catchments',
        impact: 'positive' as const,
        description: `Exceptional school district ratings buffer property values against cyclical downturns.`
      });
    }
    if (avgCrime > 24) {
      contributingFactors.push({
        factor: 'Public Safety Headwinds',
        impact: 'negative' as const,
        description: 'Elevated crime incidence slows growth trajectories and limits retail tenant demand.'
      });
    } else {
      contributingFactors.push({
        factor: 'Safe-Haven Suburbs',
        impact: 'positive' as const,
        description: 'Low crime rates maintain high occupancy rates and premium family demographics.'
      });
    }

    setCircleAppreciation({
      year1: year1Pct,
      year3: year3Pct,
      year5: year5Pct,
      compoundedGrowthRate: Number(annualRate.toFixed(2)),
      contributingFactors
    });
  };

  // Callback to move listings from Scorer directly into Projector
  const handleSendToProjector = (price: number, rent: number, localityName: string) => {
    setProjectorPrice(price);
    setProjectorRent(rent);
    setProjectorLocality(localityName);
    setActiveTab('projector');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900" id="applet-viewport">
      {/* HEADER SECTION */}
      <header className="bg-white border-b border-slate-200/80 py-4.5 px-6 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-md shadow-indigo-600/15">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black font-display text-slate-900 tracking-tight flex items-center gap-2">
                NexusProphet AI <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full font-mono uppercase">V2.4</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Real Estate GBDT price Predictor, ROI Analyzer, and Interactive Investment Map.
              </p>
            </div>
          </div>

          {/* Model Status badge */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-slate-100 border border-slate-200 rounded-xl py-1.5 px-3.5 flex items-center gap-2 shadow-inner">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] text-slate-600 font-bold uppercase tracking-wider font-mono">
                GBDT Core Active
              </span>
            </div>
            
            {modelMetrics && (
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl py-1.5 px-3.5 text-[11px] font-bold text-indigo-600 uppercase tracking-wider font-mono">
                RMSE: ${modelMetrics.rmse.toFixed(1)}/SqFt
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN SCREEN GRID */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="main-grid-layout">
        
        {/* LEFT COLUMN: SPATIAL MAP VIEW & PROJECTIONS (5 columns) */}
        <section className="lg:col-span-5 flex flex-col gap-6 h-full min-h-[500px]">
          <div className="flex-1 min-h-[400px]">
            <MapInterface
              localities={localities}
              selectedLocality={selectedLocality}
              onSelectLocality={setSelectedLocality}
              circleCenter={circleCenter}
              setCircleCenter={setCircleCenter}
              circleRadius={circleRadius}
              setCircleRadius={setCircleRadius}
              onAnalyzeCircle={handleAnalyzeCircle}
            />
          </div>

          {/* CIRCLE ANALYSIS PANEL */}
          {circleCenter && circleAppreciation && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all duration-300 animate-fade-in flex flex-col" id="circle-analysis-panel">
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm font-display">Circle Appreciation Projection</h4>
                  <p className="text-[10px] text-slate-400">Synthesized forecast based on bounded metrics</p>
                </div>
              </div>

              {/* Projections percentages */}
              <div className="grid grid-cols-3 gap-3 mb-4.5">
                <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">1-Year</span>
                  <span className="text-lg font-black text-slate-800 block font-display">+{circleAppreciation.year1}%</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">3-Year</span>
                  <span className="text-lg font-black text-indigo-600 block font-display">+{circleAppreciation.year3}%</span>
                </div>
                <div className="bg-indigo-50 border border-indigo-100/60 p-3 rounded-2xl text-center shadow-sm">
                  <span className="text-[10px] text-indigo-600 uppercase font-bold block mb-1">5-Year</span>
                  <span className="text-lg font-black text-indigo-700 block font-display">+{circleAppreciation.year5}%</span>
                </div>
              </div>

              {/* Factors list */}
              <div className="space-y-2 mb-5">
                {circleAppreciation.contributingFactors.map((f, idx) => (
                  <div key={idx} className="text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-start gap-2.5">
                    {f.impact === 'positive' ? (
                      <span className="p-1 bg-emerald-100 rounded text-emerald-700 shrink-0 mt-0.5">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="p-1 bg-rose-100 rounded text-rose-700 shrink-0 mt-0.5">
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <div>
                      <strong className="text-slate-800 block text-[11px] font-bold">{f.factor}</strong>
                      <p className="text-[10px] text-slate-500 leading-normal mt-0.5">{f.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setActiveTab('ai');
                }}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer font-display"
                id="btn-trigger-ai-audit"
              >
                <Brain className="w-4 h-4 text-white/90" />
                Analyze Circle with Gemini AI
              </button>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: DETAILED WORKFLOW PANELS (7 columns) */}
        <section className="lg:col-span-7 flex flex-col gap-6 h-full">
          {/* Navigation Tabs */}
          <div className="bg-white border border-slate-200/80 p-2 rounded-2xl flex items-center gap-1 shadow-sm">
            <button
              onClick={() => setActiveTab('scorer')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 font-display ${
                activeTab === 'scorer'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                  : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50'
              }`}
              id="tab-scorer"
            >
              <Building2 className="w-3.5 h-3.5" />
              Listing Scorer
            </button>
            
            <button
              onClick={() => setActiveTab('projector')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 font-display ${
                activeTab === 'projector'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                  : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50'
              }`}
              id="tab-projector"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              ROI Projector
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 font-display ${
                activeTab === 'ai'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                  : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50'
              }`}
              id="tab-ai"
            >
              <Brain className="w-3.5 h-3.5" />
              AI Prospectus
            </button>

            <button
              onClick={() => setActiveTab('diagnostics')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 font-display ${
                activeTab === 'diagnostics'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                  : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50'
              }`}
              id="tab-diagnostics"
            >
              <Cpu className="w-3.5 h-3.5" />
              GBDT Diagnostics
            </button>
          </div>

          {/* ACTIVE WORKFLOW CARD */}
          <div className="flex-1 min-h-[460px]">
            {activeTab === 'scorer' && (
              <DealScorer
                localities={localities}
                selectedLocality={selectedLocality}
                onSendToProjector={handleSendToProjector}
              />
            )}
            
            {activeTab === 'projector' && (
              <InvestmentReturnProjector
                initialPrice={projectorPrice}
                initialRent={projectorRent}
                localityName={projectorLocality}
              />
            )}

            {activeTab === 'ai' && (
              <AIProspectus
                selectedLocality={selectedLocality}
                circleCenter={circleCenter}
                circleRadius={circleRadius}
                includedLocalities={includedLocalities}
              />
            )}

            {activeTab === 'diagnostics' && (
              <GBDTConsole modelMetrics={modelMetrics} />
            )}
          </div>
        </section>

      </main>

      {/* FOOTER BAR */}
      <footer className="bg-white border-t border-slate-200/60 py-5 text-center mt-12 text-xs text-slate-500 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-medium text-slate-400">NexusProphet AI • Trained GBDT Regression Ensemble</span>
          <span className="flex items-center gap-1.5 font-semibold text-slate-500">
            <div className="w-2 h-2 rounded-full bg-emerald-500" /> Dedicated Real Estate Data Analytics Server
          </span>
        </div>
      </footer>
    </div>
  );
}
