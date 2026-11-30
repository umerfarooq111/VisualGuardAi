import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { WORKFLOW_STEPS } from '../../utils/constants';

const STEPS_CONFIG = [
  { step: WORKFLOW_STEPS.UPLOAD, number: 1, title: 'Upload Media' },
  { step: WORKFLOW_STEPS.VALIDATE, number: 2, title: 'Media validation' },
  { step: WORKFLOW_STEPS.DETECT, number: 3, title: 'Detect & select' },
  { step: WORKFLOW_STEPS.PROTECTION_STYLE, number: 4, title: 'Protection style' },
  { step: WORKFLOW_STEPS.PROCESS, number: 5, title: 'Processing' },
  { step: WORKFLOW_STEPS.PREVIEW, number: 6, title: 'Preview & export' },
];

export default function WorkflowStepper() {
  const { 
    currentStep, 
    localFile, 
    activeMedia,
    isLoadingDetections,
    isDeepScanning,
    processingStatus,
    processingProgress
  } = useWorkflow();

  const currentConfig = STEPS_CONFIG.find((s) => s.step === currentStep) || STEPS_CONFIG[0];
  const currentStepNumber = currentConfig.number;
  const totalSteps = STEPS_CONFIG.length;

  const hasSelectedMedia = Boolean(localFile || activeMedia);
  const isDetecting = Boolean(isLoadingDetections || isDeepScanning);
  const isProcessing = processingStatus === 'processing' || (processingProgress > 0 && processingProgress < 100);

  // Dynamic progress calculation respecting milestone completion:
  // - Stage 1: 0% until file is chosen, then 17%
  // - Stage 2: 33% (validation ready)
  // - Stage 3: 33% while detection is in progress, updates to 50% once completed
  // - Stage 4: 67% (style configuration ready)
  // - Stage 5: 67% while processing is in progress, updates to 83% once completed
  // - Stage 6: 100% (preview & export ready)
  let progressPercentage = 0;
  if (currentStep === WORKFLOW_STEPS.UPLOAD) {
    progressPercentage = hasSelectedMedia ? 17 : 0;
  } else if (currentStep === WORKFLOW_STEPS.VALIDATE) {
    progressPercentage = 33;
  } else if (currentStep === WORKFLOW_STEPS.DETECT) {
    progressPercentage = isDetecting ? 33 : 50;
  } else if (currentStep === WORKFLOW_STEPS.PROTECTION_STYLE) {
    progressPercentage = 67;
  } else if (currentStep === WORKFLOW_STEPS.PROCESS) {
    progressPercentage = isProcessing ? 67 : 83;
  } else if (currentStep === WORKFLOW_STEPS.PREVIEW) {
    progressPercentage = 100;
  } else {
    progressPercentage = Math.round((currentStepNumber / totalSteps) * 100);
  }

  return (
    <div className="bg-white border-b border-slate-200/90 shadow-2xs sticky top-13 z-40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-2.5">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Step label and Current Title */}
          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Step {currentStepNumber} of {totalSteps}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
              {currentConfig.title}
            </h2>
          </div>

          {/* Right: Horizontal Progress Bar & Percentage */}
          <div className="flex items-center gap-3">
            <div className="w-40 sm:w-56 md:w-72 h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <span className="text-[11px] font-mono font-bold text-slate-600 min-w-[2.2rem] text-right">
              {progressPercentage}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
