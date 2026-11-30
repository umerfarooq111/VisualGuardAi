import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { TARGET_CATEGORIES } from '../../utils/constants';
import { User, Car, Layers } from 'lucide-react';

export default function TargetCategoryFilter() {
  const { targetCategory, setTargetCategory, detectedEntities } = useWorkflow();

  const faceCount = detectedEntities.filter((e) => e.entity_type === 'face').length;
  const plateCount = detectedEntities.filter((e) => e.entity_type === 'license_plate').length;

  const filters = [
    {
      id: TARGET_CATEGORIES.BOTH,
      label: 'All Targets (Faces & Plates)',
      count: detectedEntities.length,
      icon: Layers,
    },
    {
      id: TARGET_CATEGORIES.FACES,
      label: 'Human Faces Only',
      count: faceCount,
      icon: User,
    },
    {
      id: TARGET_CATEGORIES.NUMBER_PLATES,
      label: 'Vehicle Plates Only',
      count: plateCount,
      icon: Car,
    },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
      <div className="flex items-center space-x-2">
        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
          Target Category:
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filters.map((filter) => {
          const isSelected = targetCategory === filter.id;
          const Icon = filter.icon;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setTargetCategory(filter.id)}
              className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer select-none border ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20'
                  : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{filter.label}</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                  isSelected ? 'bg-blue-700 text-blue-100' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {filter.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
