import React from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { WORKFLOW_STEPS, TARGET_CATEGORIES } from '../../utils/constants';
import { formatBytes } from '../../utils/formatters';
import { 
  ShieldCheck, 
  Check, 
  RotateCcw, 
  FileText, 
  Monitor, 
  Image as ImageIcon, 
  Video, 
  ArrowLeft, 
  ArrowRight,
  User,
  Car,
  Layers
} from 'lucide-react';

export default function ValidationCard() {
  const { 
    activeMedia, 
    mediaType, 
    setCurrentStep, 
    loadDetections,
    unlockStage,
    resetAll,
    targetCategory,
    setTargetCategory
  } = useWorkflow();

  if (!activeMedia) {
    return (
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 text-center space-y-3 max-w-lg mx-auto shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">No Valid Media Selected</h3>
        <p className="text-xs text-slate-500">
          Please upload or choose a valid media file (JPEG, PNG, MP4, etc.) to proceed with validation.
        </p>
        <button
          type="button"
          onClick={() => setCurrentStep(WORKFLOW_STEPS.UPLOAD)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs cursor-pointer transition-all active:scale-98"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Stage 1 (Upload)</span>
        </button>
      </div>
    );
  }

  const metadata = activeMedia.metadata || {};

  const handleProceedToDetection = async () => {
    if (unlockStage) unlockStage(3);
    setCurrentStep(WORKFLOW_STEPS.DETECT);
    loadDetections();
  };

  const handleBack = () => {
    setCurrentStep(WORKFLOW_STEPS.UPLOAD);
  };

  const targetOptions = [
    {
      id: TARGET_CATEGORIES.BOTH,
      title: 'All Targets',
      subtitle: 'Faces & Vehicle Number Plates',
      icon: Layers,
    },
    {
      id: TARGET_CATEGORIES.FACES,
      title: 'Human Faces Only',
      subtitle: 'Pedestrians & Individuals',
      icon: User,
    },
    {
      id: TARGET_CATEGORIES.NUMBER_PLATES,
      title: 'Vehicle Plates Only',
      subtitle: 'Registered Vehicle Plates',
      icon: Car,
    },
  ];

  return (
    <div className="space-y-2.5">
      {/* Centered Stage Header Badge */}
      <div className="text-center space-y-0.5">
        <div className="inline-flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Review your media
          </h2>
        </div>
        <p className="text-[11px] text-slate-500 max-w-md mx-auto leading-tight">
          Check file details and choose target category before continuing to detection.
        </p>
      </div>

      {/* Main Validation Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-2.5">
        {/* Top File Summary Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Check className="w-3.5 h-3.5 stroke-[2.8]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                {activeMedia.file_name}
              </h3>
              <p className="text-[10px] text-slate-500 flex items-center gap-1">
                <span className="capitalize">{mediaType === 'video' ? 'Video' : 'Image'}</span>
                <span>•</span>
                <span className="text-emerald-600 font-semibold">Validated</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAll}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold shadow-2xs transition-colors shrink-0 cursor-pointer"
            title="Choose a different media file"
          >
            <RotateCcw className="w-3 h-3 text-slate-500" />
            <span>Change file</span>
          </button>
        </div>

        {/* 3-Column Metadata Specification Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* File Size */}
          <div className="bg-slate-50/90 py-1.5 px-2.5 rounded-lg border border-slate-100 flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/80">
              <FileText className="w-3 h-3" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-500 font-medium leading-none">File size</p>
              <p className="text-xs font-bold text-slate-900 mt-0.5 font-mono truncate leading-none">
                {formatBytes(metadata.file_size || 0)}
              </p>
            </div>
          </div>

          {/* Resolution */}
          <div className="bg-slate-50/90 py-1.5 px-2.5 rounded-lg border border-slate-100 flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/80">
              <Monitor className="w-3 h-3" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-500 font-medium leading-none">Resolution</p>
              <p className="text-xs font-bold text-slate-900 mt-0.5 font-mono truncate leading-none">
                {metadata.width && metadata.height ? `${metadata.width} × ${metadata.height}` : '1920 × 1080'}
              </p>
            </div>
          </div>

          {/* Format */}
          <div className="bg-slate-50/90 py-1.5 px-2.5 rounded-lg border border-slate-100 flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/80">
              {mediaType === 'video' ? (
                <Video className="w-3 h-3" />
              ) : (
                <ImageIcon className="w-3 h-3" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-500 font-medium leading-none">Format</p>
              <p className="text-xs font-bold text-slate-900 mt-0.5 font-mono uppercase truncate leading-none">
                {metadata.format || (mediaType === 'video' ? 'MP4' : 'JPEG')}
              </p>
            </div>
          </div>
        </div>

        {/* Target Scope Selection */}
        <div className="space-y-1.5 pt-1.5 border-t border-slate-100">
          <div>
            <h4 className="text-xs font-bold text-slate-900">
              Target Category: What should VisualGuard AI detect?
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {targetOptions.map((option) => {
              const isSelected = targetCategory === option.id;
              const Icon = option.icon;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTargetCategory(option.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all duration-150 flex items-center justify-between cursor-pointer active:scale-98 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20 shadow-xs'
                      : 'border-slate-200/90 hover:border-slate-300 bg-slate-50/40 hover:bg-white shadow-2xs'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                        isSelected ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-900 block leading-tight truncate">
                        {option.title}
                      </span>
                      <span className="text-[9.5px] text-slate-400 font-medium truncate block mt-0.5">
                        {option.subtitle}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs ml-1">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Action Area: Back & Continue */}
      <div className="flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={handleProceedToDetection}
          className="flex items-center gap-1.5 px-4.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-sm shadow-blue-600/20 cursor-pointer transition-all"
        >
          <span>Continue to detection</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
