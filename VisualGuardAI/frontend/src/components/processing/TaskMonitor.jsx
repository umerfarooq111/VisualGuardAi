import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { WORKFLOW_STEPS } from '../../utils/constants';
import { 
  Cpu, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Loader2 
} from 'lucide-react';
import ProgressBar from '../common/ProgressBar';

export default function TaskMonitor() {
  const {
    activeTask,
    processingStatus,
    processingProgress,
    processingStageText,
    setCurrentStep,
    unlockStage,
    prepareForReprocessing,
    protectionStyle,
  } = useWorkflow();

  const isCompleted = processingStatus === 'completed' || processingProgress >= 100;
  const isProcessing = processingStatus === 'processing' && !isCompleted;

  const handleProceedToPreview = () => {
    if (unlockStage) unlockStage(6);
    setCurrentStep(WORKFLOW_STEPS.PREVIEW);
  };

  const handleBack = () => {
    setCurrentStep(WORKFLOW_STEPS.PROTECTION_STYLE);
  };

  return (
    <div className="space-y-2.5">
      {/* Centered Stage Header Badge */}
      <div className="text-center space-y-0.5">
        <div className="inline-flex items-center gap-2">
          <div className={`w-6 h-6 rounded-lg text-white flex items-center justify-center shadow-2xs transition-colors ${
            isCompleted 
              ? 'bg-emerald-600 shadow-emerald-500/20' 
              : 'bg-blue-600 shadow-blue-500/20'
          }`}>
            {isCompleted ? (
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
            ) : (
              <Cpu className="w-3.5 h-3.5 animate-pulse" />
            )}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            {isCompleted ? 'Privacy protection complete' : 'Processing media'}
          </h2>
        </div>
        <p className="text-[11px] text-slate-500 max-w-md mx-auto leading-tight">
          {isCompleted 
            ? 'Your media file has been protected and is ready for preview and export.' 
            : 'VisualGuard AI is applying privacy protection to your media.'}
        </p>
      </div>

      {/* Main Task Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
        {/* Top Status Row */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-xs sm:text-sm text-slate-900">
                {isCompleted ? 'Privacy Protection Applied' : 'Active Privacy Processing'}
              </h3>
              <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full border ${
                isCompleted 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                {isCompleted ? 'Completed' : 'Processing'}
              </span>
              {activeTask?.isDeepScan ? (
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full border bg-amber-50 text-amber-800 border-amber-300 flex items-center gap-1 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  Deep Scan (960px)
                </span>
              ) : (
                <span className="text-[9.5px] font-medium px-1.5 py-0.5 rounded-full border bg-slate-50 text-slate-600 border-slate-200">
                  Standard (640px)
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
              File: {activeTask?.media_name || 'Uploaded Media'}
            </p>
          </div>

          <div className="text-right">
            <span className="text-base sm:text-lg font-bold font-mono text-slate-900">
              {processingProgress}%
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <ProgressBar
            progress={processingProgress}
            label={processingStageText || 'Executing privacy protection pipeline...'}
            showPercent={false}
            size="lg"
            status={isCompleted ? 'success' : 'default'}
          />
        </div>

        {/* Diagnostics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
          <div className="p-2 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-medium font-mono uppercase">Technique</span>
            <p className="text-xs font-bold text-slate-900 capitalize mt-0.5 truncate">
              {protectionStyle === 'blur' ? 'Blur' : protectionStyle === 'pixelate' ? 'Pixelate' : 'Mask'}
            </p>
          </div>

          <div className="p-2 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-medium font-mono uppercase">Filter Strength</span>
            <p className="text-xs font-bold text-slate-900 font-mono mt-0.5">
              {activeTask?.blur_intensity?.toFixed(0) || 35}%
            </p>
          </div>

          <div className="p-2 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-medium font-mono uppercase">Status</span>
            <p className="text-xs font-bold text-slate-900 font-mono mt-0.5">
              {isCompleted ? 'Verified' : 'In Progress'}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Action Area */}
      <div className="flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={handleBack}
          disabled={isProcessing}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={handleProceedToPreview}
          disabled={!isCompleted}
          className="flex items-center gap-1.5 px-4.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-sm shadow-blue-600/20 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Processing media...</span>
            </>
          ) : (
            <>
              <span>Continue to preview & export</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
