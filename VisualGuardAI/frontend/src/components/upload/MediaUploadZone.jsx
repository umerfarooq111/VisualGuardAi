import React, { useState, useRef } from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { validateMediaFile, formatBytes } from '../../utils/formatters';
import { 
  CloudUpload, 
  Folder, 
  ArrowRight, 
  Check, 
  X,
  FileCheck,
  Shield
} from 'lucide-react';
import ProgressBar from '../common/ProgressBar';
import Alert from '../common/Alert';
import { WORKFLOW_STEPS } from '../../utils/constants';
import mediaService from '../../services/mediaService';

export default function MediaUploadZone() {
  const { 
    setMedia, 
    activeMedia,
    localFile,
    setCurrentStep,
    unlockStage,
    isUploading, 
    setIsUploading, 
    uploadProgress, 
    setUploadProgress, 
    uploadError, 
    setUploadError 
  } = useWorkflow();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(localFile || null);
  const [validationResult, setValidationResult] = useState(null);
  const [extractedMeta, setExtractedMeta] = useState(null);
  const fileInputRef = useRef(null);

  /**
   * Extract technical metadata client-side using HTML5 Image or Video elements
   */
  const extractClientMetadata = (file, type) => {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);

      if (type === 'image') {
        const img = new Image();
        img.onload = () => {
          const meta = {
            file_size: file.size,
            width: img.naturalWidth || 1920,
            height: img.naturalHeight || 1080,
            aspect_ratio: `${img.naturalWidth || 16}:${img.naturalHeight || 9}`,
            duration_seconds: null,
            fps: null,
            format: file.type || 'image/jpeg',
            codec: 'Still Image Bitmap',
          };
          URL.revokeObjectURL(url);
          resolve(meta);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve({
            file_size: file.size,
            width: 1920,
            height: 1080,
            aspect_ratio: '16:9',
            duration_seconds: null,
            fps: null,
            format: file.type || 'image/jpeg',
            codec: 'Still Image Bitmap',
          });
        };
        img.src = url;
      } else {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          const meta = {
            file_size: file.size,
            width: video.videoWidth || 1920,
            height: video.videoHeight || 1080,
            aspect_ratio: `${video.videoWidth || 16}:${video.videoHeight || 9}`,
            duration_seconds: video.duration || 12.0,
            fps: 30.0,
            format: file.type || 'video/mp4',
            codec: 'H.264 / AVC Container',
          };
          URL.revokeObjectURL(url);
          resolve(meta);
        };
        video.onerror = () => {
          URL.revokeObjectURL(url);
          resolve({
            file_size: file.size,
            width: 1920,
            height: 1080,
            aspect_ratio: '16:9',
            duration_seconds: 14.5,
            fps: 30.0,
            format: file.type || 'video/mp4',
            codec: 'H.264 / AVC Container',
          });
        };
        video.src = url;
      }
    });
  };

  const handleFileSelect = async (file) => {
    if (!file) return;
    setUploadError(null);
    setSelectedFile(file);

    const validation = validateMediaFile(file);
    setValidationResult(validation);

    if (!validation.isValid) {
      setUploadError(validation.error);
      setMedia(null, null);
      return;
    }

    const maxVideoBytes = 100 * 1024 * 1024; // 100MB
    const maxImageBytes = 25 * 1024 * 1024;  // 25MB

    if (validation.type === 'video' && file.size > maxVideoBytes) {
      setValidationResult({ isValid: false, type: 'video' });
      setUploadError(`Video exceeds maximum 100MB limit (${formatBytes(file.size)}).`);
      setMedia(null, null);
      return;
    }

    if (validation.type === 'image' && file.size > maxImageBytes) {
      setValidationResult({ isValid: false, type: 'image' });
      setUploadError(`Image exceeds maximum 25MB limit (${formatBytes(file.size)}).`);
      setMedia(null, null);
      return;
    }

    const meta = await extractClientMetadata(file, validation.type);
    setExtractedMeta(meta);

    // Upload to FastAPI Backend with live progress
    setIsUploading(true);
    setUploadProgress(15);
    try {
      const backendRes = await mediaService.uploadVideo(file, 1, (pct) => {
        setUploadProgress(Math.max(15, Math.min(95, pct)));
      });
      const mediaRecord = {
        media_id: backendRes.media_id,
        file_name: backendRes.file_name,
        file_path: backendRes.file_path,
        mediaType: validation.type,
        status: 'ready',
        isBackendMedia: true,
        metadata: {
          file_size: backendRes.metadata?.file_size || file.size,
          width: backendRes.metadata?.width || meta.width,
          height: backendRes.metadata?.height || meta.height,
          aspect_ratio: `${backendRes.metadata?.width || 16}:${backendRes.metadata?.height || 9}`,
          duration_seconds: backendRes.metadata?.duration_seconds ?? (validation.type === 'video' ? 12.0 : null),
          fps: backendRes.metadata?.fps ?? (validation.type === 'video' ? 30.0 : null),
          format: file.type,
        },
      };
      setMedia(mediaRecord, file);
      setUploadProgress(100);
      setUploadError(null);
    } catch (apiErr) {
      console.warn('Backend upload unavailable or error, falling back to local session:', apiErr);
      const detailMsg = apiErr.response?.data?.detail 
        || apiErr.userFriendlyMessage 
        || apiErr.message 
        || 'Upload to FastAPI backend failed.';
      const formattedDetail = typeof detailMsg === 'string' ? detailMsg : JSON.stringify(detailMsg);
      setUploadError(`Backend Upload Notice (${apiErr.response?.status || 'Error'}): ${formattedDetail}`);

      const mediaRecord = {
        media_id: Math.floor(1000 + Math.random() * 9000),
        file_name: file.name,
        file_path: 'local_session',
        mediaType: validation.type,
        status: 'ready',
        isBackendMedia: false,
        metadata: meta || {
          file_size: file.size,
          width: 1920,
          height: 1080,
          aspect_ratio: '16:9',
          duration_seconds: validation.type === 'video' ? 12.0 : null,
          fps: validation.type === 'video' ? 30.0 : null,
          format: file.type,
        },
      };
      setMedia(mediaRecord, file);
    } finally {
      setIsUploading(false);
    }
    // Stay on Step 1 so user can see selection and click Continue to Validation
    setCurrentStep(WORKFLOW_STEPS.UPLOAD);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const isMediaApproved = Boolean(
    activeMedia && 
    validationResult?.isValid !== false && 
    !uploadError && 
    !isUploading
  );

  const handleContinue = () => {
    if (!isMediaApproved) return;
    if (unlockStage) unlockStage(2);
    setCurrentStep(WORKFLOW_STEPS.VALIDATE);
  };

  return (
    <div className="space-y-2.5">
      {/* Centered Stage Header Badge & Welcome Message */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-2xs">
            <Shield className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Welcome to VisualGuard AI
          </h2>
        </div>
        <p className="text-xs text-slate-600 max-w-lg mx-auto font-medium leading-relaxed">
          Protect sensitive visual information by automatically concealing human faces and vehicle license plates in your images and videos.
        </p>
      </div>

      {/* Main Drag & Drop Zone Card */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 sm:py-8 sm:px-6 text-center transition-all duration-200 cursor-pointer ${
          dragActive
            ? 'border-blue-600 bg-blue-50/50 scale-[0.99] shadow-md'
            : 'border-blue-200/90 hover:border-blue-400 bg-white/90 hover:bg-slate-50/60 shadow-xs'
        } ${isUploading ? 'pointer-events-none opacity-80' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".mp4,.avi,.mov,.mkv,.webm,.jpg,.jpeg,.png,.webp"
          onChange={(e) => handleFileSelect(e.target.files?.[0])}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-3 max-w-md mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100 shadow-2xs">
            <CloudUpload className="w-6 h-6 stroke-[2]" />
          </div>

          <div className="text-center min-w-0">
            <p className="text-sm sm:text-base font-bold text-slate-900">
              Drag & drop media file here, or browse from device
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supports JPEG, PNG, WEBP images (up to 25 MB) & MP4, AVI, MOV videos (up to 100 MB)
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="mt-1 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold px-4.5 py-2 rounded-xl shadow-xs inline-flex items-center gap-2 cursor-pointer transition-all shrink-0 active:scale-98"
          >
            <Folder className="w-4 h-4 fill-white/20" />
            <span>Browse Files</span>
          </button>
        </div>
      </div>

      {/* Uploading Progress Indicator */}
      {isUploading && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Uploading media to VisualGuard AI...</span>
            <span className="font-mono text-blue-600 font-bold">{uploadProgress}%</span>
          </div>
          <ProgressBar progress={uploadProgress} variant="primary" />
        </div>
      )}

      {/* Uploaded File Selected Feedback Box */}
      {selectedFile && (
        <div className={`bg-white border rounded-2xl p-4 shadow-xs flex items-center justify-between ${
          validationResult?.isValid === false || uploadError ? 'border-rose-200 bg-rose-50/30' : 'border-slate-200/90'
        }`}>
          <div className="flex items-center space-x-3 truncate">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              validationResult?.isValid === false || uploadError
                ? 'bg-rose-50 text-rose-600 border-rose-200'
                : 'bg-blue-50 text-blue-600 border-blue-100'
            }`}>
              {validationResult?.isValid === false || uploadError ? (
                <X className="w-4 h-4" />
              ) : (
                <FileCheck className="w-4 h-4" />
              )}
            </div>
            <div className="truncate">
              <div className="flex items-center space-x-2">
                <p className="text-xs font-bold text-slate-900 truncate">{selectedFile.name}</p>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${
                  validationResult?.isValid === false || uploadError
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {validationResult?.isValid === false || uploadError ? 'Rejected' : 'Ready'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {formatBytes(selectedFile.size)} • {selectedFile.type || 'Media file'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              setValidationResult(null);
              setExtractedMeta(null);
              setUploadError(null);
              setMedia(null, null);
            }}
            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
            title="Remove selected file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error Alert */}
      {uploadError && (
        <Alert variant="error" title="Validation Diagnostic Notice">
          {uploadError}
        </Alert>
      )}

      {/* Bottom Action Area: Continue to Validation */}
      <div className="flex items-center justify-end pt-0.5">
        <button
          type="button"
          onClick={handleContinue}
          disabled={!isMediaApproved}
          className={`flex items-center gap-1.5 px-4.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all select-none ${
            isMediaApproved
              ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-xs hover:shadow-sm shadow-blue-600/20 cursor-pointer active:scale-98'
              : 'bg-slate-200/90 text-slate-400 border border-slate-300/60 cursor-not-allowed opacity-60 shadow-none'
          }`}
        >
          <span>Continue to Validation</span>
          <ArrowRight className={`w-3.5 h-3.5 ${isMediaApproved ? 'text-white' : 'text-slate-400'}`} />
        </button>
      </div>
    </div>
  );
}
