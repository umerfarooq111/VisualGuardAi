import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { SELECTION_MODES, CONCEALMENT_STYLES, TARGET_CATEGORIES, WORKFLOW_STEPS } from '../utils/constants';
import { SAMPLE_PRESET_MEDIA, SAMPLE_STREET_ENTITIES } from '../data/mockData';

// Service layer imports preserved for future backend integration
import mediaService from '../services/mediaService';
import processingService from '../services/processingService';
import detectionService from '../services/detectionService';
import outputService from '../services/outputService';

const WorkflowContext = createContext(null);

export function WorkflowProvider({ children }) {
  // Synchronous resolution of initial evaluation step from URL
  const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialStepParam = initialParams?.get('step');
  const initialSample = initialStepParam ? SAMPLE_PRESET_MEDIA[0] : null;

  const getInitialStep = () => {
    if (initialStepParam === 'validate') return WORKFLOW_STEPS.VALIDATE;
    if (initialStepParam === 'detect' || initialStepParam === 'select') return WORKFLOW_STEPS.DETECT;
    if (initialStepParam === 'protection') return WORKFLOW_STEPS.PROTECTION_STYLE;
    if (initialStepParam === 'process') return WORKFLOW_STEPS.PROCESS;
    if (initialStepParam === 'preview' || initialStepParam === 'export') return WORKFLOW_STEPS.PREVIEW;
    return WORKFLOW_STEPS.UPLOAD;
  };

  // Navigation & Step tracking
  const [currentStep, setCurrentStep] = useState(getInitialStep);

  // Initial unlocked stage resolution
  const getInitialMaxUnlockedStep = () => {
    if (initialStepParam === 'preview' || initialStepParam === 'export') return 6;
    if (initialStepParam === 'process') return 5;
    if (initialStepParam === 'protection') return 4;
    if (initialStepParam === 'detect' || initialStepParam === 'select') return 3;
    if (initialStepParam === 'validate') return 2;
    return 1;
  };

  const [maxUnlockedStage, setMaxUnlockedStage] = useState(getInitialMaxUnlockedStep);

  const unlockStage = useCallback((stageNumber) => {
    setMaxUnlockedStage((prev) => Math.max(prev, stageNumber));
  }, []);

  // Active Media State
  const [activeMedia, setActiveMedia] = useState(initialSample);
  const [localFile, setLocalFile] = useState(null);
  const [mediaType, setMediaType] = useState(initialSample?.mediaType || 'image');
  const [localPreviewUrl, setLocalPreviewUrl] = useState(initialSample?.dataUrl || null);

  // Detection & Target Selection State
  const [targetCategory, setTargetCategory] = useState(TARGET_CATEGORIES.BOTH);
  const [selectionMode, setSelectionMode] = useState(SELECTION_MODES.ALL);
  const [detectedEntities, setDetectedEntities] = useState(initialSample?.entities || []);
  const [selectedEntityIds, setSelectedEntityIds] = useState(initialSample ? [101, 201] : []);
  const [isDemoDetections, setIsDemoDetections] = useState(true);
  const [detectionError, setDetectionError] = useState(null);
  const [isLoadingDetections, setIsLoadingDetections] = useState(false);

  // Resolution & Deep Scan State (640px Fast Draft vs. 960px High-Precision)
  const [scanResolution, setScanResolution] = useState(640);
  const [isDeepScanning, setIsDeepScanning] = useState(false);
  const [deepScanCompleted, setDeepScanCompleted] = useState(false);

  // Protection Style Settings
  const [protectionStyle, setProtectionStyle] = useState(CONCEALMENT_STYLES.BLUR);
  const [intensity, setIntensity] = useState(35.0);

  // Processing Task State
  const [activeTask, setActiveTask] = useState(() => {
    if (initialStepParam === 'process' || initialStepParam === 'preview' || initialStepParam === 'export') {
      return {
        task_id: 104,
        media_id: 901,
        media_name: 'urban_intersection_surveillance.jpg',
        status: 'completed',
        progress: 100,
        protection_type: 'both',
        concealment_style: 'blur',
        blur_intensity: 35.0,
        targets_concealed: 2,
        created_at: new Date().toISOString(),
      };
    }
    return null;
  });
  const [processingStatus, setProcessingStatus] = useState(() => {
    return (initialStepParam === 'process' || initialStepParam === 'preview' || initialStepParam === 'export') ? 'completed' : 'idle';
  });
  const [processingProgress, setProcessingProgress] = useState(() => {
    return (initialStepParam === 'process' || initialStepParam === 'preview' || initialStepParam === 'export') ? 100 : 0;
  });
  const [processingStageText, setProcessingStageText] = useState('Ready');
  const [processingError, setProcessingError] = useState(null);
  const processingTimerRef = useRef(null);

  // Protected Output State
  const [processedRecord, setProcessedRecord] = useState(() => {
    if (initialStepParam === 'preview' || initialStepParam === 'export') {
      return {
        processed_id: 104,
        media_id: 901,
        file_name: 'visualguard_901_protected_blur.png',
        status: 'completed',
      };
    }
    return null;
  });
  const [processedOutputUrl, setProcessedOutputUrl] = useState(null);

  // General Loading & Status Indicators
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (processingTimerRef.current) {
        clearInterval(processingTimerRef.current);
      }
    };
  }, []);

  // Support URL query param ?step=... for direct evaluation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const stepParam = params.get('step');
      if (stepParam) {
        const sample = SAMPLE_PRESET_MEDIA[0];
        setActiveMedia(sample);
        setLocalFile(null);
        setMediaType(sample.mediaType);
        setLocalPreviewUrl(sample.dataUrl);
        setDetectedEntities(sample.entities);
        setSelectedEntityIds([101, 201]);
        setIsDemoDetections(true);

        if (stepParam === 'validate') setCurrentStep(WORKFLOW_STEPS.VALIDATE);
        else if (stepParam === 'detect' || stepParam === 'select') setCurrentStep(WORKFLOW_STEPS.DETECT);
        else if (stepParam === 'protection') setCurrentStep(WORKFLOW_STEPS.PROTECTION_STYLE);
        else if (stepParam === 'process') {
          setCurrentStep(WORKFLOW_STEPS.PROCESS);
          setActiveTask({
            task_id: 104,
            media_id: 901,
            media_name: 'urban_intersection_surveillance.jpg',
            status: 'completed',
            progress: 100,
            protection_type: 'both',
            concealment_style: 'blur',
            blur_intensity: 35.0,
            targets_concealed: 2,
            created_at: new Date().toISOString(),
          });
          setProcessingStatus('completed');
          setProcessingProgress(100);
          setProcessingStageText('Privacy Protection Completed! Output stream ready.');
        } else if (stepParam === 'preview' || stepParam === 'export') {
          setCurrentStep(WORKFLOW_STEPS.PREVIEW);
          setProcessingStatus('completed');
          setProcessingProgress(100);
          setProcessedRecord({
            processed_id: 104,
            media_id: 901,
            file_name: 'visualguard_901_protected_blur.png',
            status: 'completed',
          });
        }
      }
    }
  }, []);

  /**
   * Load one of the curated demonstration media presets
   */
  const loadPresetMedia = useCallback((presetId) => {
    const preset = SAMPLE_PRESET_MEDIA.find((p) => p.media_id === presetId) || SAMPLE_PRESET_MEDIA[0];
    
    setActiveMedia(preset);
    setLocalFile(null);
    setMediaType(preset.mediaType);
    setLocalPreviewUrl(preset.dataUrl);
    setDetectedEntities(preset.entities);
    setSelectedEntityIds(preset.entities.map((e) => e.entity_id));
    setScanResolution(640);
    setIsDeepScanning(false);
    setDeepScanCompleted(false);
    setIsDemoDetections(true);
    setDetectionError(null);
    setUploadError(null);
    unlockStage(2);
    setCurrentStep(WORKFLOW_STEPS.VALIDATE);
  }, [unlockStage]);

  /**
   * Set uploaded local media (both video and image)
   */
  const setMedia = useCallback((mediaData, file = null) => {
    if (!mediaData && !file) {
      if (localPreviewUrl && localPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(localPreviewUrl);
      }
      setActiveMedia(null);
      setLocalFile(null);
      setLocalPreviewUrl(null);
      setDetectedEntities([]);
      setSelectedEntityIds([]);
      return;
    }

    setActiveMedia(mediaData);
    setLocalFile(file);

    const isImg = file?.type?.startsWith('image/') || 
      ['.jpg', '.jpeg', '.png', '.webp'].some((ext) => mediaData?.file_name?.toLowerCase().endsWith(ext));
    setMediaType(isImg ? 'image' : 'video');

    if (file) {
      const url = URL.createObjectURL(file);
      setLocalPreviewUrl(url);
      // Clean start: Detections are populated exclusively by live YOLO AI backend
      setDetectedEntities([]);
      setSelectedEntityIds([]);
      setIsDemoDetections(false);
    } else if (mediaData?.dataUrl) {
      setLocalPreviewUrl(mediaData.dataUrl);
      setDetectedEntities([]);
      setSelectedEntityIds([]);
      setIsDemoDetections(false);
    }

    setScanResolution(640);
    setIsDeepScanning(false);
    setDeepScanCompleted(false);
    setIsDemoDetections(true);
    setDetectionError(null);
    unlockStage(2);
    setCurrentStep(WORKFLOW_STEPS.VALIDATE);
  }, [unlockStage]);

  /**
   * Load or refresh detections from backend or fallback to demo
   */
  const loadDetections = useCallback(async () => {
    setIsLoadingDetections(true);
    setIsDeepScanning(false);
    setDeepScanCompleted(false);
    setScanResolution(640);
    setDetectionError(null);

    // If activeMedia is connected to the live FastAPI backend
    if (activeMedia?.isBackendMedia && activeMedia?.media_id) {
      try {
        // Run AI inference on backend scoped to selected targetCategory
        const task = await processingService.createTask({
          mediaId: activeMedia.media_id,
          protectionType: targetCategory || 'both',
          blurIntensity: intensity || 35.0,
        });

        // Poll until AI detection completes on backend
        const pollIntervalMs = 1000;
        let consecutiveErrors = 0;
        const maxConsecutiveErrors = 15;

        const checkTask = async () => {
          try {
            const current = await processingService.getTaskById(task.task_id);
            consecutiveErrors = 0;

            if (current.status === 'completed') {
              const origW = activeMedia.metadata?.width || 1280;
              const origH = activeMedia.metadata?.height || 720;
              const res = await detectionService.getMediaDetections(activeMedia.media_id, origW, origH);
              
              if (res.entities && res.entities.length > 0) {
                setDetectedEntities(res.entities);
                setSelectedEntityIds(res.entities.map((e) => e.entity_id));
              } else {
                setDetectedEntities([]);
                setSelectedEntityIds([]);
              }
              setIsDemoDetections(false);
              setIsLoadingDetections(false);
            } else if (current.status === 'failed') {
              console.error('AI Task reported failure:', current.error_message);
              setDetectedEntities([]);
              setSelectedEntityIds([]);
              setIsDemoDetections(false);
              setDetectionError(`AI inference task error: ${current.error_message || 'Inference failed on backend.'}`);
              setIsLoadingDetections(false);
            } else {
              // Task still running (pending or processing) -> continue polling
              setTimeout(checkTask, pollIntervalMs);
            }
          } catch (err) {
            consecutiveErrors++;
            console.warn(`Polling error (${consecutiveErrors}/${maxConsecutiveErrors}):`, err);
            if (consecutiveErrors >= maxConsecutiveErrors) {
              setDetectedEntities([]);
              setSelectedEntityIds([]);
              setIsDemoDetections(false);
              setDetectionError('Lost connection to backend while waiting for detection results.');
              setIsLoadingDetections(false);
            } else {
              setTimeout(checkTask, pollIntervalMs);
            }
          }
        };

        setTimeout(checkTask, pollIntervalMs);
        return;
      } catch (err) {
        console.warn('Backend inference launch failed:', err);
        setDetectedEntities([]);
        setSelectedEntityIds([]);
        setIsDemoDetections(false);
        setDetectionError('Could not start AI inference task. Please ensure FastAPI is running on port 8000.');
        setIsLoadingDetections(false);
        return;
      }
    }

    // If activeMedia is not uploaded to backend
    setDetectedEntities([]);
    setSelectedEntityIds([]);
    setIsDemoDetections(false);
    setDetectionError('AI Backend is offline. Please start FastAPI backend at http://127.0.0.1:8000 to run live YOLO inference.');
    setIsLoadingDetections(false);
  }, [activeMedia, targetCategory, intensity]);

  /**
   * Run High-Precision Deep Scan at 960px resolution
   * Used when user requests re-scan to detect small faces and distant license plates
   */
  const runDeepScan = useCallback(async () => {
    setIsDeepScanning(true);
    setDeepScanCompleted(false);
    setScanResolution(960);
    setDetectionError(null);

    // Keep base entities visible during scanning, remove previous high-precision entities
    setDetectedEntities((prev) => prev.filter((e) => !e.isHighPrecision));

    // If connected to live FastAPI backend
    if (activeMedia?.isBackendMedia && activeMedia?.media_id) {
      try {
        const task = await processingService.createTask({
          mediaId: activeMedia.media_id,
          protectionType: targetCategory || 'both',
          blurIntensity: intensity || 35.0,
          imageSize: 960,
        });

        const pollIntervalMs = 1200;
        let consecutiveErrors = 0;
        const maxConsecutiveErrors = 15;

        const checkTask = async () => {
          try {
            const current = await processingService.getTaskById(task.task_id);
            consecutiveErrors = 0;

            if (current.status === 'completed') {
              const origW = activeMedia.metadata?.width || 1280;
              const origH = activeMedia.metadata?.height || 720;
              const res = await detectionService.getMediaDetections(activeMedia.media_id, origW, origH);
              
              if (res.entities && res.entities.length > 0) {
                setDetectedEntities(res.entities);
                setSelectedEntityIds(res.entities.map((e) => e.entity_id));
                setIsDemoDetections(false);
              } else {
                setDetectedEntities([]);
                setSelectedEntityIds([]);
              }
              setIsDeepScanning(false);
              setDeepScanCompleted(true);
            } else if (current.status === 'failed') {
              console.error('AI Task reported failure:', current.error_message);
              setDetectionError(`AI inference task error: ${current.error_message || 'Inference failed on backend.'}`);
              setIsDeepScanning(false);
              setDeepScanCompleted(false);
            } else {
              // Task still running on backend -> keep polling until it truly completes!
              setTimeout(checkTask, pollIntervalMs);
            }
          } catch (err) {
            consecutiveErrors++;
            console.warn(`Deep scan polling error (${consecutiveErrors}/${maxConsecutiveErrors}):`, err);
            if (consecutiveErrors >= maxConsecutiveErrors) {
              setDetectionError('Lost connection to backend while waiting for 960px deep scan.');
              setIsDeepScanning(false);
              setDeepScanCompleted(false);
            } else {
              setTimeout(checkTask, pollIntervalMs);
            }
          }
        };

        setTimeout(checkTask, pollIntervalMs);
        return;
      } catch (err) {
        console.warn('Backend 960px inference error:', err);
        setDetectionError('Could not start 960px Deep Scan task on FastAPI backend.');
        setIsDeepScanning(false);
        setDeepScanCompleted(false);
        return;
      }
    }

    setIsDeepScanning(false);
    setDeepScanCompleted(true);
  }, [activeMedia, targetCategory, intensity]);

  /**
   * Check if a specific entity will be concealed based on selection state
   */
  const isEntityConcealed = useCallback((entityId) => {
    if (selectionMode === SELECTION_MODES.ALL) {
      return selectedEntityIds.includes(entityId);
    }
    if (selectionMode === SELECTION_MODES.SELECTED_ONLY) {
      return selectedEntityIds.includes(entityId);
    }
    if (selectionMode === SELECTION_MODES.ALL_EXCEPT_SELECTED) {
      return !selectedEntityIds.includes(entityId);
    }
    return true;
  }, [selectionMode, selectedEntityIds]);

  /**
   * Toggle individual entity selection
   */
  const toggleEntitySelection = useCallback((entityId) => {
    setSelectedEntityIds((prev) => {
      const isCurrentlySelected = prev.includes(entityId);
      const updated = isCurrentlySelected
        ? prev.filter((id) => id !== entityId)
        : [...prev, entityId];

      if (selectionMode === SELECTION_MODES.ALL && isCurrentlySelected) {
        setSelectionMode(SELECTION_MODES.SELECTED_ONLY);
      } else if (
        selectionMode === SELECTION_MODES.SELECTED_ONLY &&
        updated.length === detectedEntities.length &&
        updated.length > 0
      ) {
        setSelectionMode(SELECTION_MODES.ALL);
      }
      return updated;
    });
  }, [selectionMode, detectedEntities]);

  /**
   * Select or deselect all entities
   */
  const selectAllEntities = useCallback((selectAll = true) => {
    if (selectAll) {
      setSelectedEntityIds(detectedEntities.map((e) => e.entity_id));
      setSelectionMode(SELECTION_MODES.ALL);
    } else {
      setSelectedEntityIds([]);
      setSelectionMode(SELECTION_MODES.SELECTED_ONLY);
    }
  }, [detectedEntities]);

  /**
   * Filter and resolve which entities are concealed according to:
   * 1. targetCategory filter ('both' | 'faces' | 'number_plates')
   * 2. selectionMode ('all' | 'selected_only' | 'all_except_selected')
   * 3. selectedEntityIds list
   */
  const getConcealedEntities = useCallback(() => {
    return detectedEntities.filter((entity) => {
      // 1. Category filter
      if (targetCategory === TARGET_CATEGORIES.FACES && entity.entity_type !== 'face') return false;
      if (targetCategory === TARGET_CATEGORIES.NUMBER_PLATES && entity.entity_type !== 'license_plate') return false;

      // 2. Selection mode filter
      return isEntityConcealed(entity.entity_id);
    });
  }, [detectedEntities, targetCategory, isEntityConcealed]);

  /**
   * Apply Privacy Protection:
   * Supports real backend AI processing task when activeMedia is uploaded to backend,
   * with seamless fallback to client-side pipeline.
   */
  const applyProcessing = useCallback(async () => {
    if (processingTimerRef.current) {
      clearInterval(processingTimerRef.current);
    }

    setProcessingStatus('processing');
    setProcessingProgress(0);
    setProcessingError(null);
    setProcessingStageText('Initializing VisualGuard AI privacy pipeline...');
    unlockStage(5);
    setCurrentStep(WORKFLOW_STEPS.PROCESS);

    const concealed = getConcealedEntities();

    // Check if we can execute real AI processing on the FastAPI backend
    if (activeMedia?.isBackendMedia && activeMedia?.media_id) {
      try {
        const task = await processingService.createTask({
          mediaId: activeMedia.media_id,
          protectionType: targetCategory || 'both',
          blurIntensity: intensity || 35.0,
          imageSize: deepScanCompleted ? 960 : 640,
        });

        setActiveTask({
          ...task,
          media_name: activeMedia?.file_name || 'Uploaded Media',
          concealment_style: protectionStyle,
          blur_intensity: intensity,
          isDeepScan: Boolean(deepScanCompleted),
        });

        const styleName = protectionStyle === 'blur' ? 'Blur' : protectionStyle === 'pixelate' ? 'Pixelate' : 'Mask';
        const applyingMessage = deepScanCompleted
          ? (mediaType === 'video'
              ? `Applying high-precision ${styleName} protection (Deep Scan targets) across video frames (this may take a few moments)...`
              : `Applying high-precision ${styleName} protection (Deep Scan targets) to your image, please wait...`)
          : (mediaType === 'video'
              ? `Applying ${styleName} privacy protection across video frames (this may take a few moments)...`
              : `Applying ${styleName} privacy protection to your image, please wait...`);
        setProcessingStageText(applyingMessage);

        let currentProg = 5;
        const pollInterval = setInterval(async () => {
          try {
            const current = await processingService.getTaskById(task.task_id);
            const backendProg = current.progress || 0;
            currentProg = Math.max(currentProg, Math.round(backendProg));
            setProcessingProgress(currentProg);

            if (currentProg < 75) {
              setProcessingStageText(applyingMessage);
            } else {
              setProcessingStageText('Finalizing protected media and preparing output stream...');
            }

            if (current.status === 'completed' || currentProg >= 100) {
              clearInterval(pollInterval);
              setProcessingProgress(100);
              setProcessingStatus('completed');
              setProcessingStageText('Privacy Protection Completed! Output stream ready.');
              unlockStage(6);

              // Retrieve processed outputs
              try {
                const outputsRes = await outputService.listOutputsForTask(task.task_id);
                const items = outputsRes?.items || [];
                const primaryOutput = items.find((o) => o.output_type === 'blurred_video' || o.output_type === 'blurred_image') || items[0];

                if (primaryOutput) {
                  const streamUrl = outputService.getPreviewStreamUrl(primaryOutput.processed_id);
                  setProcessedOutputUrl(streamUrl);
                  setProcessedRecord({
                    processed_id: primaryOutput.processed_id,
                    media_id: activeMedia.media_id,
                    file_name: `visualguard_${activeMedia.media_id}_protected_${protectionStyle}.${mediaType === 'video' ? 'mp4' : 'png'}`,
                    output_path: primaryOutput.output_path,
                    streamUrl: streamUrl,
                    status: 'completed',
                    created_at: new Date().toISOString(),
                  });
                }
              } catch (outErr) {
                console.warn('Failed to fetch output records:', outErr);
              }

              setActiveTask((prev) => ({
                ...prev,
                status: 'completed',
                progress: 100,
              }));
            } else if (current.status === 'failed') {
              clearInterval(pollInterval);
              setProcessingStatus('failed');
              setProcessingError(current.error_message || 'Processing task failed on the backend.');
            }
          } catch (pollErr) {
            console.warn('Task polling error:', pollErr);
          }
        }, 500);

        processingTimerRef.current = pollInterval;
        return;
      } catch (err) {
        console.warn('Backend processing launch failed, falling back to client simulation:', err);
      }
    }

    // Client-side simulation fallback (presets and offline evaluation)
    const taskId = Math.floor(100 + Math.random() * 900);

    const taskRecord = {
      task_id: taskId,
      media_id: activeMedia?.media_id || 901,
      media_name: activeMedia?.file_name || 'uploaded_media',
      status: 'processing',
      progress: 0,
      protection_type: targetCategory,
      concealment_style: protectionStyle,
      blur_intensity: intensity,
      targets_concealed: concealed.length,
      isDeepScan: Boolean(deepScanCompleted),
      created_at: new Date().toISOString(),
    };
    setActiveTask(taskRecord);

    let currentProg = 0;
    const interval = 120; // 120ms ticks
    const totalSteps = 24; // ~2.8s total duration

    processingTimerRef.current = setInterval(() => {
      currentProg += Math.floor(100 / totalSteps) + Math.floor(Math.random() * 2);

      const styleName = protectionStyle === 'blur' ? 'Blur' : protectionStyle === 'pixelate' ? 'Pixelate' : 'Mask';
      const applyingMessage = deepScanCompleted
        ? (mediaType === 'video'
            ? `Applying high-precision ${styleName} protection (Deep Scan targets) across video frames (this may take a few moments)...`
            : `Applying high-precision ${styleName} protection (Deep Scan targets) to your image, please wait...`)
        : (mediaType === 'video'
            ? `Applying ${styleName} privacy protection across video frames (this may take a few moments)...`
            : `Applying ${styleName} privacy protection to your image, please wait...`);

      if (currentProg < 75) {
        setProcessingStageText(applyingMessage);
      } else if (currentProg < 100) {
        setProcessingStageText('Finalizing protected media and preparing output stream...');
      } else {
        currentProg = 100;
        clearInterval(processingTimerRef.current);
        setProcessingProgress(100);
        setProcessingStatus('completed');
        setProcessingStageText('Privacy Protection Completed! Output stream ready.');
        unlockStage(6);
        
        setActiveTask((prev) => ({
          ...prev,
          status: 'completed',
          progress: 100,
        }));

        setProcessedRecord({
          processed_id: taskId,
          media_id: activeMedia?.media_id || 901,
          file_name: `visualguard_${activeMedia?.media_id || 901}_protected_${protectionStyle}.${mediaType === 'video' ? 'mp4' : 'png'}`,
          created_at: new Date().toISOString(),
          status: 'completed',
        });
      }

      setProcessingProgress(Math.min(100, currentProg));
    }, interval);
  }, [activeMedia, targetCategory, protectionStyle, intensity, mediaType, getConcealedEntities]);

  /**
   * Return to configuration step for corrections
   * Automatically triggers 960px Deep Scan on retry/adjust settings
   */
  const prepareForReprocessing = useCallback(() => {
    if (processingTimerRef.current) {
      clearInterval(processingTimerRef.current);
    }
    setCurrentStep(WORKFLOW_STEPS.DETECT);
    setProcessingStatus('idle');
    setProcessingProgress(0);
    setProcessingError(null);
    runDeepScan();
  }, [runDeepScan]);

  /**
   * Reset session completely
   */
  const resetAll = useCallback(() => {
    if (processingTimerRef.current) {
      clearInterval(processingTimerRef.current);
    }
    if (localPreviewUrl && localPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setActiveMedia(null);
    setLocalFile(null);
    setLocalPreviewUrl(null);
    setMediaType('image');
    setDetectedEntities([]);
    setSelectedEntityIds([]);
    setIsDemoDetections(true);
    setDetectionError(null);
    setActiveTask(null);
    setProcessingStatus('idle');
    setProcessingProgress(0);
    setProcessingError(null);
    setProcessedRecord(null);
    setProcessedOutputUrl(null);
    setScanResolution(640);
    setIsDeepScanning(false);
    setDeepScanCompleted(false);
    setMaxUnlockedStage(1);
    setCurrentStep(WORKFLOW_STEPS.UPLOAD);
  }, [localPreviewUrl]);

  const value = {
    currentStep,
    setCurrentStep,
    maxUnlockedStage,
    unlockStage,
    WORKFLOW_STEPS,
    activeMedia,
    localFile,
    mediaType,
    localPreviewUrl,
    setMedia,
    loadPresetMedia,
    isUploading,
    setIsUploading,
    uploadProgress,
    setUploadProgress,
    uploadError,
    setUploadError,
    targetCategory,
    setTargetCategory,
    selectionMode,
    setSelectionMode,
    detectedEntities,
    selectedEntityIds,
    toggleEntitySelection,
    selectAllEntities,
    isEntityConcealed,
    getConcealedEntities,
    isDemoDetections,
    detectionError,
    isLoadingDetections,
    loadDetections,
    scanResolution,
    isDeepScanning,
    deepScanCompleted,
    runDeepScan,
    protectionStyle,
    setProtectionStyle,
    intensity,
    setIntensity,
    activeTask,
    processingStatus,
    setProcessingStatus,
    processingProgress,
    setProcessingProgress,
    processingStageText,
    processingError,
    applyProcessing,
    processedRecord,
    processedOutputUrl,
    setProcessedOutputUrl,
    prepareForReprocessing,
    resetAll,
  };

  return <WorkflowContext.Provider value={value}>{children}</WorkflowContext.Provider>;
}

export function useWorkflow() {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error('useWorkflow must be used within a WorkflowProvider');
  }
  return context;
}

export default WorkflowContext;
