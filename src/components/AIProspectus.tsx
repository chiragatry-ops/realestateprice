import React, { useState, useEffect } from 'react';
import { Locality } from '../types.ts';
import { Sparkles, Brain, FileText, AlertTriangle, Lightbulb, Map, ArrowRight, Layers, HelpCircle } from 'lucide-react';
import Markdown from 'react-markdown';

interface AIProspectusProps {
  selectedLocality: Locality | null;
  circleCenter: { x: number; y: number } | null;
  circleRadius: number;
  includedLocalities: Locality[];
}

export default function AIProspectus({
  selectedLocality,
  circleCenter,
  circleRadius,
  includedLocalities
}: AIProspectusProps) {
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // Loading steps list to make the wait extremely interactive and informative
  const loadingSteps = [
    'Synthesizing locality spatial coordinates...',
    'Aggregating GBDT pricing predictions...',
    'Analyzing municipal transport and development milestones...',
    'Querying Gemini AI urban economic algorithms...',
    'Formatting high-level executive report...'
  ];

  // Rotate loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingSteps.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerateReport = async () => {
    setLoading(true);
    setLoadingStep(0);
    setError(null);
    setReport(null);

    try {
      let payload = {};
      if (circleCenter && includedLocalities.length > 0) {
        // Aggregated metrics for custom drawn circle
        const avgPrice = Math.round(
          includedLocalities.reduce((sum, l) => sum + l.avgPricePerSqFt, 0) / includedLocalities.length
        );
        const avgMetro = Number(
          (includedLocalities.reduce((sum, l) => sum + l.metroProximity, 0) / includedLocalities.length).toFixed(2)
        );
        const avgSchool = Number(
          (includedLocalities.reduce((sum, l) => sum + l.schoolRating, 0) / includedLocalities.length).toFixed(1)
        );
        const avgCrime = Number(
          (includedLocalities.reduce((sum, l) => sum + l.crimeRate, 0) / includedLocalities.length).toFixed(1)
        );
        const futureProjectsCount = includedLocalities.reduce((sum, l) => sum + l.futureProjectsCount, 0);

        payload = {
          localityName: `${includedLocalities.length}-Neighborhood Custom Bound Circle`,
          type: 'circle',
          metrics: {
            avgPricePerSqFt: avgPrice,
            metroProximity: avgMetro,
            schoolRating: avgSchool,
            crimeRate: avgCrime,
            futureProjectsCount
          }
        };
      } else if (selectedLocality) {
        payload = {
          localityName: selectedLocality.name,
          type: 'locality',
          metrics: {
            avgPricePerSqFt: selectedLocality.avgPricePerSqFt,
            metroProximity: selectedLocality.metroProximity,
            schoolRating: selectedLocality.schoolRating,
            crimeRate: selectedLocality.crimeRate,
            futureProjects: selectedLocality.futureProjects
          }
        };
      } else {
        throw new Error('Please select a locality or draw a circle on the map first.');
      }

      const response = await fetch('/api/gemini/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('AI analysis server error');
      }

      const data = await response.json();
      setReport(data.report);
    } catch (err: any) {
      setError(err.message || 'An error occurred during report generation.');
    } finally {
      setLoading(false);
    }
  };

  const isCircleActive = Boolean(circleCenter && includedLocalities.length > 0);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col h-full" id="ai-prospectus-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl shadow-inner animate-pulse-slow">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg font-display">AI Investment Audit</h3>
            <p className="text-[10px] text-slate-400 font-medium font-mono uppercase tracking-wider">Spatial Risk Synthesis</p>
          </div>
        </div>
        <span className="px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-extrabold rounded-xl uppercase tracking-wider flex items-center gap-1 font-mono shadow-sm">
          <Sparkles className="w-3 h-3 text-purple-600 animate-spin-slow" /> Gemini LLM
        </span>
      </div>
      <p className="text-xs text-slate-500 font-medium mb-6">
        Generate customized professional real estate investment prospectuses, risk audits, and SWOT evaluations on-the-fly.
      </p>

      {/* Target Focus Panel */}
      <div className="mb-6 bg-slate-50 border border-slate-200/60 p-4.5 rounded-2xl">
        {isCircleActive ? (
          <div>
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5 mb-2 font-mono">
              <Layers className="w-3.5 h-3.5" /> Bounding Circle Analyzer Focus
            </span>
            <h4 className="text-sm font-extrabold text-slate-900 mb-2 font-display">
              Custom Selected Bounding Scanner Area
            </h4>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {includedLocalities.map((l) => (
                <span key={l.id} className="text-[10px] bg-white border border-slate-200 text-slate-700 py-1 px-2.5 rounded-lg font-bold shadow-sm">
                  {l.name}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              The circle contains <strong className="text-slate-800 font-bold">{includedLocalities.length}</strong> active urban sectors. The AI will synthesize aggregate metrics for custom investment recommendations.
            </p>
          </div>
        ) : selectedLocality ? (
          <div>
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5 mb-2 font-mono">
              <Map className="w-3.5 h-3.5" /> Locality Focus Node
            </span>
            <h4 className="text-sm font-extrabold text-slate-900 mb-1.5 font-display">{selectedLocality.name}</h4>
            <p className="text-xs text-slate-600 leading-relaxed mb-3 font-medium">
              {selectedLocality.description}
            </p>
            {selectedLocality.futureProjects.length > 0 && (
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-2">
                  Active Municipal Infrastructure Targets
                </span>
                <div className="space-y-1.5">
                  {selectedLocality.futureProjects.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[10px] text-slate-600 font-medium">
                      <ArrowRight className="w-3 h-3 text-amber-500" />
                      <span>
                        <strong className="text-slate-800 font-bold">{p.name}</strong> ({p.type.toUpperCase()}) - Est. {p.year}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6">
            <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed font-medium">
              Please click on a neighborhood on the map or toggle **Circle Draw** to focus your investment assessment boundaries.
            </p>
          </div>
        )}
      </div>

      {/* Main Analysis Execution Button */}
      {(selectedLocality || isCircleActive) && !loading && !report && (
        <button
          onClick={handleGenerateReport}
          className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-purple-600/15 hover:shadow-purple-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer font-display"
          id="btn-generate-prospectus"
        >
          <Brain className="w-4 h-4 text-purple-200" />
          Generate Professional AI Prospectus
        </button>
      )}

      {/* Dynamic Interactive Loading State */}
      {loading && (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center animate-pulse" id="ai-loading-indicator">
          <div className="relative mb-6">
            <div className="w-14 h-14 border-4 border-purple-100 border-t-purple-600 rounded-full animate-spin" />
            <Brain className="w-6 h-6 text-purple-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <h4 className="font-bold text-slate-800 text-sm mb-1 font-display">Consulting Real Estate Models</h4>
          <p className="text-xs text-slate-500 font-medium max-w-xs leading-relaxed">
            {loadingSteps[loadingStep]}
          </p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 mt-4 animate-fade-in">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-rose-700 font-display">Analysis Halted</h4>
            <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Render Generated Markdown Report */}
      {report && (
        <div className="flex-1 flex flex-col h-full overflow-hidden" id="ai-markdown-report-view">
          <div className="flex items-center justify-between mb-3.5 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-purple-600" />
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                Prospectus Report
              </span>
            </div>
            <button
              onClick={() => setReport(null)}
              className="text-[10px] text-slate-400 hover:text-slate-600 font-bold uppercase tracking-wider font-mono transition-colors cursor-pointer"
              id="btn-dismiss-report"
            >
              Reset Report
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto max-h-[420px] bg-slate-50/50 rounded-2xl border border-slate-100 p-5 text-slate-700 leading-relaxed text-sm scrollbar-thin font-medium prose prose-slate prose-sm max-w-none">
            <div className="markdown-body">
              <Markdown>{report}</Markdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
