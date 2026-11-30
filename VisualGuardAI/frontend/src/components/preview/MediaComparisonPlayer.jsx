import React, { useState, useEffect, useRef } from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { CONCEALMENT_STYLES } from '../../utils/constants';
import { renderProtectedCanvas } from '../../utils/canvasProtection';
import { Eye, ShieldCheck } from 'lucide-react';

export default function MediaComparisonPlayer() {
  const {
    activeMedia,
    localFile,
    localPreviewUrl,
    mediaType,
    protectionStyle,
    intensity,
    getConcealedEntities,
    detectedEntities,
    processedOutputUrl,
  } = useWorkflow();

  const isActualVideoFile = Boolean(localFile?.type?.startsWith('video/'));
  const concealedEntities = getConcealedEntities();
  const protectedCanvasRef = useRef(null);
  const [protectedImageUrl, setProtectedImageUrl] = useState(null);

  /**
   * Render real privacy protection onto HTML5 Canvas
   * Works for both static images and demonstration preset feeds
   */
  useEffect(() => {
    if (isActualVideoFile || !localPreviewUrl) return;

    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const draw = () => {
      if (!active || !protectedCanvasRef.current) return;
      const canvas = protectedCanvasRef.current;
      canvas.width = img.naturalWidth || 1280;
      canvas.height = img.naturalHeight || 720;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }
      renderProtectedCanvas(canvas, img, concealedEntities, protectionStyle, intensity);
      try {
        const dataUrl = canvas.toDataURL('image/png');
        if (active) {
          setProtectedImageUrl(dataUrl);
        }
      } catch {
        // Fallback handled by direct canvas
      }
    };

    img.onload = draw;
    img.src = localPreviewUrl;
    if (img.complete && img.naturalWidth > 0) {
      draw();
    }

    return () => {
      active = false;
    };
  }, [localPreviewUrl, isActualVideoFile, concealedEntities, protectionStyle, intensity]);

  const getVideoConcealmentStyle = () => {
    if (protectionStyle === CONCEALMENT_STYLES.BLUR) {
      const px = Math.max(4, Math.round((intensity / 100) * 24));
      return {
        backdropFilter: `blur(${px}px)`,
        WebkitBackdropFilter: `blur(${px}px)`,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
      };
    }
    if (protectionStyle === CONCEALMENT_STYLES.PIXELATE) {
      return {
        backdropFilter: 'blur(10px) contrast(150%)',
        backgroundImage: 'radial-gradient(rgba(0,0,0,0.7) 25%, transparent 25%)',
        backgroundSize: `${Math.max(4, Math.round((intensity / 100) * 16))}px ${Math.max(4, Math.round((intensity / 100) * 16))}px`,
        backgroundColor: 'rgba(100, 116, 139, 0.35)',
      };
    }
    if (protectionStyle === CONCEALMENT_STYLES.SOLID_MASK) {
      return {
        backgroundColor: '#0f172a',
      };
    }
    return {};
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6">
      {/* Top Header */}
      <div className="pb-3 border-b border-slate-100">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
          Protected Media Preview
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Compare original vs. protected media ({protectionStyle === 'blur' ? 'Blur' : protectionStyle === 'pixelate' ? 'Pixelate' : 'Mask'}, {intensity.toFixed(0)}% strength)
        </p>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left: Original Media */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 px-1">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <Eye className="w-3.5 h-3.5 text-slate-400" /> Source Media (Unprotected)
              </span>
            </div>

            <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-md aspect-video max-h-[190px] sm:max-h-[210px] flex items-center justify-center ring-1 ring-black/5">
              {localPreviewUrl ? (
                isActualVideoFile ? (
                  <video src={localPreviewUrl} controls className="w-full h-full object-contain" />
                ) : (
                  <img src={localPreviewUrl} alt="Original" className="w-full h-full object-contain" />
                )
              ) : (
                <div className="text-slate-500 text-xs font-mono">No media stream loaded</div>
              )}
              <div className="absolute top-3 left-3 bg-slate-950/85 backdrop-blur-md text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border border-white/10 shadow-xs">
                ORIGINAL
              </div>
            </div>
          </div>

          {/* Right: Protected Media */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-indigo-700 px-1">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Protected Media ({protectionStyle === 'blur' ? 'Blur' : protectionStyle === 'pixelate' ? 'Pixelate' : 'Mask'})
              </span>
            </div>

            <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-indigo-950 shadow-md aspect-video max-h-[190px] sm:max-h-[210px] flex items-center justify-center ring-1 ring-indigo-500/20">
              {isActualVideoFile ? (
                processedOutputUrl && protectionStyle === CONCEALMENT_STYLES.BLUR ? (
                  <video src={processedOutputUrl} controls className="w-full h-full object-contain" />
                ) : (
                  <div className="relative w-full h-full">
                    <video src={localPreviewUrl} controls className="w-full h-full object-contain" />
                    {concealedEntities.map((entity) => (
                      <div
                        key={entity.entity_id}
                        style={{
                          position: 'absolute',
                          left: `${entity.bbox.x}%`,
                          top: `${entity.bbox.y}%`,
                          width: `${entity.bbox.width}%`,
                          height: `${entity.bbox.height}%`,
                          ...getVideoConcealmentStyle(),
                        }}
                        className="rounded-md border border-white/20 pointer-events-none"
                      />
                    ))}
                  </div>
                )
              ) : (
                <>
                  {protectedImageUrl ? (
                    <img
                      src={protectedImageUrl}
                      alt="Protected"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-slate-500 text-xs font-mono">Generating preview...</div>
                  )}
                  <canvas
                    id="protected-preview-canvas"
                    ref={protectedCanvasRef}
                    className="hidden"
                  />
                </>
              )}
              <div className="absolute top-3 left-3 bg-indigo-600/90 backdrop-blur-md text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg shadow-sm border border-indigo-400/30">
                PROTECTED
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
