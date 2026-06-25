import React, { useState } from 'react';
import { Locality, DealScoreResult } from '../types.ts';
import { AlertCircle, ArrowUpRight, ArrowDownRight, Percent, Building2, HelpCircle, Star, Sparkles, Send } from 'lucide-react';

interface DealScorerProps {
  localities: Locality[];
  selectedLocality: Locality | null;
  onSendToProjector: (price: number, rent: number, localityName: string) => void;
}

export default function DealScorer({ localities, selectedLocality, onSendToProjector }: DealScorerProps) {
  // Inputs
  const [localityId, setLocalityId] = useState<string>(selectedLocality?.id || localities[0]?.id || '');
  const [sqFt, setSqFt] = useState<number>(1200);
  const [bedrooms, setBedrooms] = useState<number>(2);
  const [bathrooms, setBathrooms] = useState<number>(2);
  const [askingPrice, setAskingPrice] = useState<number>(680000);
  const [yearBuilt, setYearBuilt] = useState<number>(2015);
  
  // Loading and results
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<DealScoreResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Sync locality selection from parent map
  React.useEffect(() => {
    if (selectedLocality) {
      setLocalityId(selectedLocality.id);
      
      // Auto-set standard defaults for the locality to make UX perfect
      const basePrice = selectedLocality.avgPricePerSqFt * sqFt;
      setAskingPrice(Math.round(basePrice));
    }
  }, [selectedLocality]);

  const handleAssessDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/score-deal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          localityId,
          sqFt,
          bedrooms,
          bathrooms,
          askingPrice,
          yearBuilt
        }),
      });

      if (!response.ok) {
        throw new Error('Assessing deal failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Server calculation error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Preset templates for quick testing
  const applyTemplate = (type: 'bargain' | 'overpriced' | 'premium') => {
    const currentLoc = localities.find(l => l.id === localityId) || localities[0];
    if (!currentLoc) return;

    if (type === 'bargain') {
      setSqFt(1500);
      setBedrooms(3);
      setBathrooms(2);
      setYearBuilt(2018);
      // Underprice it relative to average price per sqft
      setAskingPrice(Math.round(currentLoc.avgPricePerSqFt * 1500 * 0.82));
    } else if (type === 'overpriced') {
      setSqFt(1000);
      setBedrooms(2);
      setBathrooms(1);
      setYearBuilt(1998);
      // Overprice it
      setAskingPrice(Math.round(currentLoc.avgPricePerSqFt * 1000 * 1.25));
    } else {
      setSqFt(2200);
      setBedrooms(4);
      setBathrooms(3);
      setYearBuilt(2022);
      setAskingPrice(Math.round(currentLoc.avgPricePerSqFt * 2200 * 0.98));
    }
  };

  const getScoreBadgeStyles = (score: string) => {
    switch (score) {
      case 'undervalued':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'overpriced':
        return 'bg-rose-100 text-rose-800 border border-rose-200';
      default:
        return 'bg-amber-100 text-amber-800 border border-amber-200';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col h-full" id="deal-scorer-card">
      <div className="flex items-center gap-3.5 mb-4">
        <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shadow-inner">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg font-display">Listing Deal Scorer</h3>
          <p className="text-[10px] text-slate-400 font-medium font-mono uppercase tracking-wider">GBDT Validation Engine</p>
        </div>
      </div>
      <p className="text-xs text-slate-500 font-medium mb-6">
        Assess property listing prices against our Gradient Boosting Decision Tree (GBDT) model's fair valuation of the locality.
      </p>

      {/* Templates Row */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-1">Templates:</span>
        <button
          type="button"
          onClick={() => applyTemplate('bargain')}
          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-700 border border-emerald-100/60 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer"
          id="btn-template-bargain"
        >
          Undervalued Listing
        </button>
        <button
          type="button"
          onClick={() => applyTemplate('overpriced')}
          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100/80 text-rose-700 border border-rose-100/60 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer"
          id="btn-template-overpriced"
        >
          Overpriced Listing
        </button>
        <button
          type="button"
          onClick={() => applyTemplate('premium')}
          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-100/60 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer"
          id="btn-template-fair"
        >
          Fairly Priced Listing
        </button>
      </div>

      <form onSubmit={handleAssessDeal} className="space-y-4 flex-1">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Locality Sector</label>
            <select
              value={localityId}
              onChange={(e) => setLocalityId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold cursor-pointer"
              required
              id="input-locality-select"
            >
              {localities.map(l => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Size (SqFt)</label>
            <input
              type="number"
              min="200"
              max="10000"
              value={sqFt}
              onChange={(e) => setSqFt(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
              required
              id="input-sqft"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Asking Price ($)</label>
            <input
              type="number"
              min="10000"
              max="50000000"
              value={askingPrice}
              onChange={(e) => setAskingPrice(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-bold"
              required
              id="input-asking-price"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Bedrooms</label>
            <input
              type="number"
              min="1"
              max="10"
              value={bedrooms}
              onChange={(e) => setBedrooms(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
              required
              id="input-bedrooms"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Bathrooms</label>
            <input
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={bathrooms}
              onChange={(e) => setBathrooms(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
              required
              id="input-bathrooms"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Year Built</label>
            <input
              type="number"
              min="1900"
              max="2026"
              value={yearBuilt}
              onChange={(e) => setYearBuilt(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
              required
              id="input-year-built"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer font-display disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed"
          id="btn-assess-deal"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-slate-300 border-t-indigo-600 rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-white/90" />
              Assess Property Deal
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-3.5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
          <p className="text-xs text-rose-700 font-bold">{error}</p>
        </div>
      )}

      {/* RENDER COMPREHENSIVE DEAL RATING RESULTS */}
      {result && (
        <div className="mt-6 border-t border-slate-100 pt-6 animate-fade-in" id="deal-scoring-result-panel">
          <div className="flex flex-col gap-4">
            
            {/* Metric Overview Row */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Deal Valuation Grade</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full capitalize border ${getScoreBadgeStyles(result.score)}`}>
                    {result.score.replace('_', ' ')}
                  </span>
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < result.ratingStars ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Model Fair Assessment</span>
                <div className="text-xl font-black text-slate-900 mt-0.5 font-display">
                  ${result.predictedValue.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Price Deviation Panel */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${result.differencePercent < 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {result.differencePercent < 0 ? (
                    <ArrowDownRight className="w-5 h-5" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Price Deviation</span>
                  <span className={`text-sm font-black font-display ${result.differencePercent < 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {result.differencePercent < 0 ? '' : '+'}
                    {result.differencePercent}%
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Percent className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Rental Yield</span>
                  <span className="text-sm font-black text-indigo-600 font-display">{result.rentalYield}%</span>
                </div>
              </div>
            </div>

            {/* Micro Details paragraph */}
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
              {result.details}
            </p>

            {/* Action Buttons */}
            <button
              type="button"
              onClick={() => {
                // Calculate monthly rent
                const monthlyRent = Math.round((result.askingPrice * (result.rentalYield / 100)) / 12);
                const localityName = localities.find(l => l.id === localityId)?.name || 'Local Sector';
                onSendToProjector(result.askingPrice, monthlyRent, localityName);
              }}
              className="py-3 px-3 bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 mt-1 font-display cursor-pointer shadow-sm"
              id="btn-send-to-projector"
            >
              <Send className="w-3.5 h-3.5" />
              Transfer to Return Projector
            </button>

          </div>
        </div>
      )}
    </div>
  );
}
