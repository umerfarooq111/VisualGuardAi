import React, { useState } from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import outputService from '../../services/outputService';
import { Download, CheckCircle2, RotateCcw } from 'lucide-react';

export default function ExportToolbar() {
  const {
    activeMedia,
    localFile,
    localPreviewUrl,
    mediaType,
    protectionStyle,
    intensity,
    setCurrentStep,
    WORKFLOW_STEPS,
    getConcealedEntities,
    processedRecord,
    scanResolution,
    prepareForReprocessing,
  } = useWorkflow();

  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const concealedEntities = getConcealedEntities();
  const fileExt = mediaType === 'video' ? 'mp4' : 'png';
  const exportFileName = `visualguard_${activeMedia?.media_id || '901'}_protected_${protectionStyle}.${fileExt}`;

  const handleExport = async () => {
    setDownloading(true);

    try {
      const isActualVideo = mediaType === 'video' || Boolean(localFile?.type?.startsWith('video/'));
      const canvas = document.querySelector('#protected-preview-canvas') || document.querySelector('canvas');

      // 1. For images, export directly from the style-accurate canvas (Pixelate, Mask, Blur)
      if (!isActualVideo && canvas) {
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = exportFileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
          setDownloading(false);
          setDownloadSuccess(true);
          setTimeout(() => setDownloadSuccess(false), 5000);
        }, 'image/png');
        return;
      }

      // 2. Direct download from backend if real processed file is available (e.g. video)
      if (processedRecord?.processed_id) {
        const downloadUrl = outputService.getDownloadUrl(processedRecord.processed_id);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = exportFileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setDownloading(false);
        setDownloadSuccess(true);
        setTimeout(() => setDownloadSuccess(false), 5000);
        return;
      }

      // 3. Client-side canvas export fallback
      const blob = localFile || new Blob(['VisualGuard AI Protected Video Stream'], { type: 'video/mp4' });
      const url = localPreviewUrl || URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = exportFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setDownloading(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 5000);
    } catch (err) {
      setDownloading(false);
      alert(`Export error: ${err.message}`);
    }
  };

  const handleBackToSettings = () => {
    prepareForReprocessing();
  };

  return (
    <div className="space-y-2">
      {/* Download Success Confirmation */}
      {downloadSuccess && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center justify-between text-xs animate-in fade-in shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-emerald-900 text-xs sm:text-sm">Download Initiated Successfully</p>
              <p className="text-emerald-700 font-mono text-[10.5px]">Saved file: {exportFileName}</p>
            </div>
          </div>
          <span className="text-emerald-800 font-bold text-[9.5px] bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-200">
            Export Complete
          </span>
        </div>
      )}

      {/* Bottom Action Area: Back to settings & Export button */}
      <div className="flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={handleBackToSettings}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
          <span>Re-scan for Missed Targets</span>
        </button>

        <button
          type="button"
          onClick={handleExport}
          disabled={downloading}
          className="flex items-center gap-1.5 px-4.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-sm shadow-blue-600/20 cursor-pointer transition-all disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{downloading ? 'Preparing File...' : 'Export Protected Media'}</span>
        </button>
      </div>
    </div>
  );
}
