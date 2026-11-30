import React from 'react';
import { useWorkflow } from './context/WorkflowContext';
import { WORKFLOW_STEPS } from './utils/constants';

// Layout & Navigation
import Navbar from './components/layout/Navbar';
import WorkflowStepper from './components/navigation/WorkflowStepper';

// Upload & Validation
import MediaUploadZone from './components/upload/MediaUploadZone';
import ValidationCard from './components/upload/ValidationCard';

// Detection & Target Selection
import SelectionModeControls from './components/detection/SelectionModeControls';
import DetectionViewer from './components/detection/DetectionViewer';
import EntityList from './components/detection/EntityList';

// Protection Settings
import ProtectionStylePicker from './components/protection/ProtectionStylePicker';
import IntensitySlider from './components/protection/IntensitySlider';

// Processing Monitor
import TaskMonitor from './components/processing/TaskMonitor';

// Preview & Export
import MediaComparisonPlayer from './components/preview/MediaComparisonPlayer';
import ExportToolbar from './components/preview/ExportToolbar';

// Icons
import { Target, Sliders, Eye, ArrowLeft, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';

export default function App() {
  const { 
    currentStep, 
    setCurrentStep, 
    unlockStage, 
    applyProcessing, 
    processingStatus,
    isLoadingDetections,
    isDeepScanning,
    deepScanCompleted
  } = useWorkflow();

  const isDetecting = Boolean(isLoadingDetections || isDeepScanning);
  const isRescanWorkflow = Boolean(isDeepScanning || deepScanCompleted);

  const handleStep3Back = () => {
    setCurrentStep(WORKFLOW_STEPS.VALIDATE);
  };

  const handleStep3Proceed = () => {
    if (unlockStage) unlockStage(4);
    setCurrentStep(WORKFLOW_STEPS.PROTECTION_STYLE);
  };

  const handleStep4Back = () => {
    setCurrentStep(WORKFLOW_STEPS.DETECT);
  };

  const handleStep4Apply = async () => {
    try {
      await applyProcessing();
    } catch {
      // Handled in context
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <Navbar />
      <WorkflowStepper />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-2.5">
        {/* Step 1: Upload Media */}
        {currentStep === WORKFLOW_STEPS.UPLOAD && (
          <MediaUploadZone />
        )}

        {/* Step 2: Validate Media */}
        {currentStep === WORKFLOW_STEPS.VALIDATE && (
          <ValidationCard />
        )}

        {/* Step 3: Detect & Select Targets */}
        {currentStep === WORKFLOW_STEPS.DETECT && (
          <div className="space-y-2.5">
            {/* Centered Stage Header Badge */}
            <div className="text-center space-y-0.5">
              <div className="inline-flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-2xs">
                  <Target className="w-3.5 h-3.5 stroke-[2.2]" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Detect & review targets
                </h2>
              </div>
              <p className="text-[11px] text-slate-500 max-w-md mx-auto leading-tight">
                Review detection status and proceed to choose your privacy protection style.
              </p>
            </div>

            {/* Selection Strategy (Above Media Viewport) */}
            <SelectionModeControls />

            {/* Main Detection Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3 shadow-xs space-y-1.5">
              <DetectionViewer />
            </div>

            {/* Bottom Action Area: Back & Continue */}
            <div className={`flex items-center pt-0.5 ${isRescanWorkflow ? 'justify-end' : 'justify-between'}`}>
              {!isRescanWorkflow && (
                <button
                  type="button"
                  onClick={handleStep3Back}
                  disabled={isDetecting}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleStep3Proceed}
                disabled={isDetecting}
                className={`flex items-center gap-1.5 px-4.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  isDetecting
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-80 shadow-none'
                    : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-xs hover:shadow-sm shadow-blue-600/20 cursor-pointer'
                }`}
              >
                {isDetecting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Detecting targets, please wait...</span>
                  </>
                ) : (
                  <>
                    <span>Continue to protection style</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Choose Protection Style */}
        {currentStep === WORKFLOW_STEPS.PROTECTION_STYLE && (
          <div className="space-y-2.5">
            {/* Centered Stage Header Badge */}
            <div className="text-center space-y-0.5">
              <div className="inline-flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-2xs">
                  <Sliders className="w-3.5 h-3.5 stroke-[2.2]" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Choose protection style
                </h2>
              </div>
              <p className="text-[11px] text-slate-500 max-w-md mx-auto leading-tight">
                Select your privacy protection style and adjust strength.
              </p>
            </div>

            <div className="space-y-2">
              <ProtectionStylePicker />
              <IntensitySlider />
            </div>

            {/* Bottom Action Area: Back & Apply */}
            <div className="flex items-center justify-between pt-0.5">
              <button
                type="button"
                onClick={handleStep4Back}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleStep4Apply}
                disabled={processingStatus === 'processing'}
                className="flex items-center gap-1.5 px-4.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-sm shadow-blue-600/20 cursor-pointer transition-all disabled:opacity-50"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Apply protection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Processing Task Monitor */}
        {currentStep === WORKFLOW_STEPS.PROCESS && (
          <TaskMonitor />
        )}

        {/* Step 6: Preview & Export */}
        {currentStep === WORKFLOW_STEPS.PREVIEW && (
          <div className="space-y-2">
            {/* Centered Stage Header Badge */}
            <div className="text-center space-y-0.5">
              <div className="inline-flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-2xs">
                  <Eye className="w-3.5 h-3.5 stroke-[2.2]" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Preview & export protected media
                </h2>
              </div>
              <p className="text-[11px] text-slate-500 max-w-md mx-auto leading-tight">
                Compare original and protected media, then export your protected file.
              </p>
            </div>

            <MediaComparisonPlayer />
            <ExportToolbar />
          </div>
        )}
      </main>
    </div>
  );
}
