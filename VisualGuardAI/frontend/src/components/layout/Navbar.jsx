import React from 'react';
import { Shield, Eye, Plus } from 'lucide-react';
import { useWorkflow } from '../../context/WorkflowContext';

export default function Navbar() {
  const { resetAll, currentStep, WORKFLOW_STEPS } = useWorkflow();

  return (
    <header className="bg-[#0B1528] text-white border-b border-slate-800/80 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-13 flex items-center justify-between">
        {/* Brand Logo & Title */}
        <div 
          className="flex items-center space-x-2.5 cursor-pointer select-none group" 
          onClick={resetAll} 
          title="VisualGuard AI - Start New Session"
        >
          {/* Stylized Privacy Shield Logo */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-blue-500 to-blue-700 p-0.5 shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/35 transition-all duration-200">
            <div className="w-full h-full bg-[#0B1528] rounded-[6px] flex items-center justify-center relative overflow-hidden">
              <Shield className="w-4 h-4 text-blue-400" />
              <Eye className="w-2 h-2 text-blue-200 absolute" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-sm sm:text-base text-white tracking-tight leading-none font-sans">
              VisualGuard AI
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5 leading-none">
              Visual Privacy Protection
            </p>
          </div>
        </div>

        {/* Right Action: Clean + New Session Button (Only shown on Stage 2 and beyond) */}
        <div>
          {currentStep !== WORKFLOW_STEPS.UPLOAD && (
            <button
              type="button"
              onClick={resetAll}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-700/80 hover:border-slate-500 bg-slate-900/60 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-medium transition-colors shadow-2xs cursor-pointer active:scale-98 animate-in fade-in"
              title="Reset workflow and start a new session"
            >
              <Plus className="w-3.5 h-3.5 text-slate-300" />
              <span>New Session</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
