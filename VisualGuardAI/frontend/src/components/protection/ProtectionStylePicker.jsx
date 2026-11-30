import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { CONCEALMENT_STYLES } from '../../utils/constants';
import { EyeOff, Grid, Square, Check } from 'lucide-react';

export default function ProtectionStylePicker() {
  const { protectionStyle, setProtectionStyle } = useWorkflow();

  const styles = [
    {
      id: CONCEALMENT_STYLES.BLUR,
      name: 'Blur',
      icon: EyeOff,
    },
    {
      id: CONCEALMENT_STYLES.PIXELATE,
      name: 'Pixelate',
      icon: Grid,
    },
    {
      id: CONCEALMENT_STYLES.SOLID_MASK,
      name: 'Mask',
      icon: Square,
    },
  ];

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3 shadow-xs space-y-1.5">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100">
        <div>
          <h3 className="text-xs sm:text-[13px] font-bold text-slate-900">1. Select Protection Style</h3>
          <p className="text-[10px] text-slate-500">Choose how to protect detected targets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
        {styles.map((style) => {
          const isSelected = protectionStyle === style.id;
          const Icon = style.icon;

          return (
            <button
              key={style.id}
              type="button"
              onClick={() => setProtectionStyle(style.id)}
              className={`p-3 rounded-xl border text-left transition-all duration-150 flex items-center justify-between cursor-pointer relative active:scale-98 ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs'
                  : 'border-slate-200/90 hover:border-slate-300 bg-white hover:bg-slate-50/60 shadow-2xs'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all shrink-0 ${
                    isSelected 
                      ? 'bg-blue-600 text-white shadow-xs' 
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">{style.name}</h4>
              </div>

              {isSelected && (
                <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
