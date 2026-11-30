import React, { useState } from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { SELECTION_MODES, TARGET_CATEGORIES } from '../../utils/constants';
import { 
  Shield, 
  ShieldAlert, 
  User, 
  Car, 
  Sparkles, 
  Info, 
  Eye,
  EyeOff,
  Film,
  Play,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import Badge from '../common/Badge';

export default function DetectionViewer() {
  const {
    activeMedia,
    localFile,
    localPreviewUrl,
    mediaType,
    detectedEntities,
    selectedEntityIds,
    toggleEntitySelection,
    selectionMode,
    targetCategory,
    isDemoDetections,
    getConcealedEntities,
    isEntityConcealed,
    scanResolution,
    isDeepScanning,
    deepScanCompleted,
    detectionError,
    isLoadingDetections,
  } = useWorkflow();

  const [hoveredEntityId, setHoveredEntityId] = useState(null);

  // Check if media is an actual uploaded video binary
  const isActualVideoFile = Boolean(localFile?.type?.startsWith('video/'));

  // Filter entities according to category
  const filteredEntities = detectedEntities.filter((entity) => {
    if (targetCategory === TARGET_CATEGORIES.FACES) return entity.entity_type === 'face';
    if (targetCategory === TARGET_CATEGORIES.NUMBER_PLATES) return entity.entity_type === 'license_plate';
    return true;
  });



  const concealedEntities = getConcealedEntities();

  return (
    <div className="space-y-2">
      {/* AI Backend Connection / Inference Diagnostic Alert */}
      {detectionError && (
        <div className="bg-rose-50 border border-rose-300 text-rose-950 rounded-xl p-3 flex items-start gap-3 shadow-xs animate-in fade-in">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-rose-950 text-xs">AI Backend Connection Notice</p>
            <p className="text-[11px] text-rose-900 leading-relaxed">{detectionError}</p>
          </div>
        </div>
      )}

      {/* Detection In-Progress Loading Banner */}
      {isLoadingDetections && !isDeepScanning && (
        <div className="bg-blue-50 border border-blue-200 text-blue-950 rounded-xl py-2.5 px-3 flex items-center gap-2.5 shadow-2xs animate-in fade-in">
          <Loader2 className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
          <p className="font-semibold text-blue-950 text-xs">Detection is in progress, please wait...</p>
        </div>
      )}

      {/* Detection Completed Success Banner */}
      {!isLoadingDetections && !isDeepScanning && !deepScanCompleted && !detectionError && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-xl py-2 px-3 flex items-center gap-2.5 shadow-2xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="font-semibold text-emerald-950 text-xs">Detection completed, now you can continue to Protection Style</p>
        </div>
      )}

      {/* Deep Scan Loading Notification Banner */}
      {isDeepScanning && (
        <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-xl py-2.5 px-3 flex items-center gap-2.5 shadow-2xs animate-in fade-in">
          <Loader2 className="w-4 h-4 text-amber-600 animate-spin shrink-0" />
          <p className="font-semibold text-amber-950 text-xs">Deep Scan Detection is in Progress , it may take some time, please wait...</p>
        </div>
      )}

      {/* Deep Scan Success Confirmation Banner */}
      {deepScanCompleted && !isDeepScanning && !isLoadingDetections && !detectionError && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-xl py-2 px-3 flex items-center gap-2.5 shadow-2xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="font-semibold text-emerald-950 text-xs">Deep Scan Detection completed, now you can continue to Protection Style</p>
        </div>
      )}

      {/* Media Canvas with Interactive Bounding Boxes */}
      <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-md min-h-[220px] max-h-[285px] sm:max-h-[310px] flex items-center justify-center select-none group p-1">
        {localPreviewUrl ? (
          <div className="relative inline-flex items-center justify-center max-h-[275px] sm:max-h-[300px] max-w-full">
            {isActualVideoFile ? (
              <video
                src={localPreviewUrl}
                controls
                className="max-h-[275px] sm:max-h-[300px] w-auto h-auto max-w-full object-contain rounded-lg block pointer-events-auto"
              />
            ) : (
              <img
                src={localPreviewUrl}
                alt="Media Preview"
                className="max-h-[275px] sm:max-h-[300px] w-auto h-auto max-w-full object-contain rounded-lg block"
              />
            )}

            {/* Simulated Surveillance CCTV HUD for preset video */}
            {mediaType === 'video' && !isActualVideoFile && (
              <div className="absolute bottom-2 left-3 right-3 bg-slate-900/85 backdrop-blur-xs text-white text-[10px] px-3 py-1.5 rounded-lg flex items-center justify-between pointer-events-auto border border-white/10 z-10">
                <div className="flex items-center gap-2 font-mono text-emerald-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span>CAM-04 [REC]</span>
                  <span className="text-white font-normal">00:04 / 00:18</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 font-mono text-[9px]">
                  <span className="text-slate-300 bg-black/60 px-1.5 py-0.5 rounded">30.0 FPS</span>
                  <span className="hidden sm:inline">PROGRESSIVE VIDEO FEED</span>
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="text-center p-8 text-slate-500 text-xs">
            No local preview stream available.
          </div>
        )}
      </div>
    </div>
  );
}
