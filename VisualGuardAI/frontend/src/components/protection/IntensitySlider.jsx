import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { Sliders } from 'lucide-react';

export default function IntensitySlider() {
  const { 
    intensity, 
    setIntensity, 
  } = useWorkflow();

  const presets = [
    { label: 'Light', value: 15 },
    { label: 'Medium', value: 40 },
    { label: 'Heavy', value: 75 },
    { label: 'Maximum', value: 100 },
  ];

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3 shadow-xs space-y-2">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-5 h-5 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0">
            <Sliders className="w-3 h-3" />
          </div>
          <div>
            <h4 className="text-xs sm:text-[13px] font-bold text-slate-900">
              2. Adjust Protection Strength
            </h4>
            <p className="text-[10px] text-slate-500">Choose how strong the blur or masking should be</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-medium text-slate-400">Strength:</span>
          <span className="font-mono font-bold text-[10.5px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 shadow-2xs">
            {intensity.toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Range Slider */}
      <div className="space-y-1 pt-0">
        <input
          type="range"
          min="5"
          max="100"
          step="1"
          value={intensity}
          onChange={(e) => setIntensity(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600 border border-slate-200 focus:outline-none"
        />
        <div className="flex justify-between text-[9.5px] text-slate-400 font-mono font-medium">
          <span>15% (Light)</span>
          <span>40% (Medium)</span>
          <span>75% (Heavy)</span>
          <span>100% (Maximum)</span>
        </div>
      </div>

      {/* Quick presets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setIntensity(preset.value)}
            className={`py-1.5 px-2 rounded-lg border text-left transition-all duration-150 cursor-pointer ${
              intensity === preset.value
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20'
                : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold">{preset.label}</span>
              <span className={`text-[10px] font-mono font-bold ${intensity === preset.value ? 'text-blue-200' : 'text-slate-400'}`}>
                {preset.value}%
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
