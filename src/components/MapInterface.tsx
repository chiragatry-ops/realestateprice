import React, { useState, useRef, useEffect } from 'react';
import { Locality } from '../types.ts';
import { MapPin, Landmark, Train, School, Sparkles, Compass, ZoomIn, ZoomOut, Eye } from 'lucide-react';

interface MapInterfaceProps {
  localities: Locality[];
  selectedLocality: Locality | null;
  onSelectLocality: (locality: Locality) => void;
  circleCenter: { x: number; y: number } | null;
  setCircleCenter: (center: { x: number; y: number } | null) => void;
  circleRadius: number;
  setCircleRadius: (radius: number) => void;
  onAnalyzeCircle: (includedLocalities: Locality[]) => void;
}

export default function MapInterface({
  localities,
  selectedLocality,
  onSelectLocality,
  circleCenter,
  setCircleCenter,
  circleRadius,
  setCircleRadius,
  onAnalyzeCircle,
}: MapInterfaceProps) {
  const [hoveredLoc, setHoveredLoc] = useState<Locality | null>(null);
  const [drawMode, setDrawMode] = useState<boolean>(true);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Map coordinates configuration
  // Grid size is 500 x 400
  const getCoords = (loc: Locality) => {
    // Map lat (0-100) and lng (0-100) to viewport coordinates
    const x = (loc.longitude / 100) * 440 + 30;
    const y = (loc.latitude / 100) * 340 + 30;
    return { x, y };
  };

  // Convert client cursor coords inside SVG
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!svgRef.current || !drawMode) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 500;
    const y = ((e.clientY - rect.top) / rect.height) * 400;
    setCircleCenter({ x, y });
  };

  // Recalculate which localities are inside the drawn circle
  useEffect(() => {
    if (!circleCenter) return;
    
    const included = localities.filter(loc => {
      const { x: lx, y: ly } = getCoords(loc);
      const dist = Math.sqrt(Math.pow(lx - circleCenter.x, 2) + Math.pow(ly - circleCenter.y, 2));
      return dist <= circleRadius;
    });
    
    onAnalyzeCircle(included);
  }, [circleCenter, circleRadius, localities]);

  // Clean circle draw
  const clearCircle = () => {
    setCircleCenter(null);
    onAnalyzeCircle([]);
  };

  // Define stylized SVG paths for visual boundaries (parcels) of each locality
  const getLocalityPath = (loc: Locality, cx: number, cy: number) => {
    // Return a procedural organic looking neighborhood shape centered around its coordinates
    switch (loc.id) {
      case 'loc-1': // Downtown Core
        return `M ${cx-35} ${cy-35} L ${cx+35} ${cy-35} L ${cx+40} ${cy+25} L ${cx-30} ${cy+40} Z`;
      case 'loc-2': // West Lake Heights
        return `M ${cx-40} ${cy-25} L ${cx+30} ${cy-35} L ${cx+40} ${cy+30} L ${cx-30} ${cy+35} Z`;
      case 'loc-3': // East River District
        return `M ${cx-30} ${cy-40} L ${cx+35} ${cy-25} L ${cx+25} ${cy+40} L ${cx-35} ${cy+20} Z`;
      case 'loc-4': // Tech Corridor
        return `M ${cx-35} ${cy-30} L ${cx+45} ${cy-25} L ${cx+30} ${cy+35} L ${cx-40} ${cy+25} Z`;
      case 'loc-5': // Metro South
        return `M ${cx-30} ${cy-30} L ${cx+40} ${cy-25} L ${cx+35} ${cy+35} L ${cx-35} ${cy+40} Z`;
      case 'loc-6': // North Suburbs
        return `M ${cx-45} ${cy-25} L ${cx+35} ${cy-30} L ${cx+30} ${cy+40} L ${cx-35} ${cy+30} Z`;
      case 'loc-7': // University District
        return `M ${cx-30} ${cy-35} L ${cx+35} ${cy-25} L ${cx+40} ${cy+30} L ${cx-35} ${cy+35} Z`;
      case 'loc-8': // Oakwood Valley
        return `M ${cx-35} ${cy-35} L ${cx+35} ${cy-30} L ${cx+45} ${cy+30} L ${cx-30} ${cy+40} Z`;
      default:
        return `M ${cx-30} ${cy-30} H ${cx+30} V ${cy+30} H ${cx-30} Z`;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col h-full" id="map-interface-container">
      {/* Top Map Controls */}
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm font-display">Interactive Investment Map</h3>
            <p className="text-[10px] text-slate-500 font-medium font-mono uppercase tracking-wider">Spatial Valuation Grid</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDrawMode(!drawMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-1.5 font-display ${
              drawMode 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15 border border-indigo-600' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
            title="Toggle circle drawing tool"
            id="btn-toggle-draw"
          >
            <div className={`w-2 h-2 rounded-full ${drawMode ? 'bg-white animate-pulse' : 'bg-slate-400'}`} />
            {drawMode ? 'Circle Draw Active' : 'Explore Mode'}
          </button>
          
          {circleCenter && (
            <button
              onClick={clearCircle}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100/80 rounded-xl text-xs font-bold transition-all duration-200 font-display"
              id="btn-clear-circle"
            >
              Clear Area
            </button>
          )}
        </div>
      </div>

      {/* SVG Map Section */}
      <div className="relative flex-1 bg-[#E5E2D0] flex items-center justify-center min-h-[350px]">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:20px_20px]" />
        
        <svg
          ref={svgRef}
          viewBox="0 0 500 400"
          className="w-full h-full max-h-[460px] select-none cursor-crosshair z-10 animate-fade-in"
          onClick={handleMapClick}
          id="metro-city-svg-map"
        >
          {/* MAP GLOW FILTERS */}
          <defs>
            <filter id="neon-glow-blue" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="neon-glow-emerald" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="orange-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* GEOGRAPHIC FEATURE: RIVER */}
          <path
            d="M -10 110 C 130 110, 200 180, 260 220 C 320 260, 390 310, 510 320 L 510 345 C 390 335, 305 285, 245 245 C 185 205, 120 135, -10 135 Z"
            fill="#a5b4fc"
            opacity="0.5"
          />
          <path
            d="M -10 122 C 130 122, 200 192, 260 232 C 320 272, 390 322, 510 332"
            fill="none"
            stroke="#818cf8"
            strokeWidth="1.5"
            opacity="0.3"
          />

          {/* TRANSIT SYSTEM (METRO LINES) */}
          {/* Blue Line: Subway Core */}
          <path
            d="M 175 60 Q 125 180, 225 200 T 175 320"
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.6"
            filter="url(#neon-glow-blue)"
          />
          {/* Emerald Line: Suburb-Waterfront Link */}
          <path
            d="M 100 140 Q 225 200, 350 260 T 425 220"
            fill="none"
            stroke="#059669"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.6"
            filter="url(#neon-glow-emerald)"
          />

          {/* DISTRICT SECTOR PARCELS */}
          {localities.map((loc) => {
            const { x, y } = getCoords(loc);
            const isSelected = selectedLocality?.id === loc.id;
            const isHovered = hoveredLoc?.id === loc.id;
            
            // Highlight color based on sector properties
            let fillCol = 'fill-white/45';
            let strokeCol = 'stroke-slate-500/30';
            
            if (isSelected) {
              fillCol = 'fill-indigo-600/15';
              strokeCol = 'stroke-indigo-600';
            } else if (isHovered) {
              fillCol = 'fill-white/80';
              strokeCol = 'stroke-indigo-400';
            }

            return (
              <g key={loc.id} className="transition-all duration-300">
                <path
                  d={getLocalityPath(loc, x, y)}
                  className={`${fillCol} ${strokeCol} stroke-[1.5] hover:stroke-[2.5] cursor-pointer transition-all duration-200`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectLocality(loc);
                  }}
                  onMouseEnter={() => setHoveredLoc(loc)}
                  onMouseLeave={() => setHoveredLoc(null)}
                />
                
                {/* Micro Icons or Flags on Map */}
                <circle cx={x} cy={y} r="4" className={isSelected ? 'fill-indigo-600' : 'fill-slate-600'} />
              </g>
            );
          })}

          {/* URBAN INFRASTRUCTURE SYMBOLS (FUTURE PROJECTS) */}
          {localities.map((loc) => {
            const { x, y } = getCoords(loc);
            return loc.futureProjects.map((p, idx) => {
              // Procedurally offset minor icons slightly from center
              const angle = (idx * Math.PI) / 1.5;
              const px = x + Math.cos(angle) * 18;
              const py = y + Math.sin(angle) * 18;

              return (
                <g key={`${loc.id}-proj-${idx}`} className="opacity-80 hover:opacity-100 transition-opacity">
                  <circle cx={px} cy={py} r="5" fill="#f97316" filter="url(#orange-glow)" className="animate-pulse" />
                  <line x1={x} y1={y} x2={px} y2={py} stroke="#f97316" strokeWidth="0.5" strokeDasharray="1 1" />
                </g>
              );
            });
          })}

          {/* CUSTOM DRAWN BOUNDING ANALYSIS CIRCLE */}
          {circleCenter && (
            <g className="pointer-events-none">
              {/* Glowing Outline */}
              <circle
                cx={circleCenter.x}
                cy={circleCenter.y}
                r={circleRadius}
                fill="rgba(79, 70, 229, 0.05)"
                stroke="#4f46e5"
                strokeWidth="2"
                strokeDasharray="4 3"
                className="transition-all duration-150 animate-pulse-slow"
              />
              {/* Outer boundary ring */}
              <circle
                cx={circleCenter.x}
                cy={circleCenter.y}
                r={circleRadius + 4}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="0.75"
                opacity="0.2"
              />
              {/* Center Anchor Pin */}
              <circle cx={circleCenter.x} cy={circleCenter.y} r="5" fill="#4f46e5" />
              <circle cx={circleCenter.x} cy={circleCenter.y} r="10" fill="none" stroke="#4f46e5" strokeWidth="1.5" className="animate-ping" />
            </g>
          )}

          {/* FLOATING TEXT LABELS */}
          {localities.map((loc) => {
            const { x, y } = getCoords(loc);
            const isSelected = selectedLocality?.id === loc.id;
            return (
              <text
                key={`label-${loc.id}`}
                x={x}
                y={y - 10}
                textAnchor="middle"
                className={`text-[10px] tracking-wide pointer-events-none transition-colors duration-200 font-display ${
                  isSelected ? 'fill-indigo-950 font-black' : 'fill-slate-700 font-bold opacity-80'
                }`}
              >
                {loc.name}
              </text>
            );
          })}
        </svg>

        {/* Dynamic Hover / Selection Tooltip */}
        {(hoveredLoc || selectedLocality) && (
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-lg rounded-2xl p-4.5 flex items-center justify-between z-20 pointer-events-none animate-fade-in text-slate-800">
            {(() => {
              const active = hoveredLoc || selectedLocality;
              if (!active) return null;
              return (
                <>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest font-mono">
                      {hoveredLoc ? 'Hovering Sector' : 'Selected Sector'}
                    </span>
                    <span className="text-sm font-bold text-slate-900 font-display">{active.name}</span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Metro Proximity: {active.metroProximity} mi | School Rating: {active.schoolRating}/10
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Avg Price/SqFt</span>
                    <span className="text-base font-black text-slate-900 font-display">${active.avgPricePerSqFt}</span>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      {/* Circle Radius Controller */}
      {circleCenter && (
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-600 flex items-center gap-1.5 font-display">
              <Sparkles className="w-4 h-4" /> Bounding Circle Radius
            </span>
            <span className="text-xs font-black text-slate-800 font-mono">
              {Math.round(circleRadius / 2.5)} km ({Math.round(circleRadius)}px)
            </span>
          </div>
          <input
            type="range"
            min="30"
            max="180"
            value={circleRadius}
            onChange={(e) => setCircleRadius(Number(e.target.value))}
            className="w-full accent-indigo-600 bg-slate-200 h-1 rounded-lg cursor-pointer"
            id="radius-slider"
          />
          <p className="text-[10px] text-slate-400 text-center font-medium">
            Click anywhere on the map grid to move the center coordinate of your circular bounding scanner.
          </p>
        </div>
      )}
    </div>
  );
}
