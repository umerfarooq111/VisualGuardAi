import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { SELECTION_MODES, TARGET_CATEGORIES } from '../../utils/constants';
import { CheckCheck, CheckSquare, XSquare, Lock } from 'lucide-react';

export default function SelectionModeControls() {
  const { targetCategory } = useWorkflow();

  const getTargetDescription = () => {
    if (targetCategory === TARGET_CATEGORIES.FACES) return 'human faces';
    if (targetCategory === TARGET_CATEGORIES.NUMBER_PLATES) return 'vehicle license plates';
    return 'faces and vehicle plates';
  };

  const modes = [
    {
      id: SELECTION_MODES.ALL,
      title: 'All Objects',
      subtitle: `Protect all detected ${getTargetDescription()}`,
      icon: CheckCheck,
      isAvailable: true,
      badgeText: 'Active',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      id: SELECTION_MODES.SELECTED_ONLY,
      title: 'Selected Only',
      subtitle: 'Target-specific protection',
      icon: CheckSquare,
      isAvailable: false,
      badgeText: 'Coming Soon',
      badgeClass: 'bg-amber-100/90 text-amber-900 border-amber-300 font-extrabold',
    },
    {
      id: SELECTION_MODES.ALL_EXCEPT_SELECTED,
      title: 'All Except Selected',
      subtitle: 'Exemption list protection',
      icon: XSquare,
      isAvailable: false,
      badgeText: 'Coming Soon',
      badgeClass: 'bg-amber-100/90 text-amber-900 border-amber-300 font-extrabold',
    },
  ];

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3 shadow-xs space-y-1.5">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100">
        <div>
          <h4 className="text-xs font-bold text-slate-900">
            Selection Strategy: Choose which detected {getTargetDescription()} should be protected
          </h4>
          <p className="text-[10px] text-slate-500">
            All detected targets are automatically protected in FYP-1
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {modes.map((mode) => {
          const isAll = mode.isAvailable;
          const Icon = mode.icon;

          return (
            <div
              key={mode.id}
              className={`p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                isAll
                  ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20 shadow-xs cursor-default'
                  : 'border-slate-200/70 bg-slate-50/50 opacity-65 cursor-not-allowed select-none'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isAll ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 truncate block leading-tight">
                      {mode.title}
                    </span>
                    {!isAll && <Lock className="w-2.5 h-2.5 text-slate-400 shrink-0" />}
                  </div>
                  <span className="text-[9.5px] text-slate-500 font-medium truncate block mt-0.5">
                    {mode.subtitle}
                  </span>
                </div>
              </div>

              <span
                className={`text-xs sm:text-[12.5px] font-bold px-3 py-1 rounded-lg border shrink-0 tracking-tight shadow-2xs ${mode.badgeClass}`}
              >
                {mode.badgeText}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
