import React, { useEffect, useRef, useState } from 'react';
import { Camera, ScanLine, StopCircle, Zap, SlidersHorizontal, X } from 'lucide-react';
import { analyzeLiveFrame, preprocessForOcr } from '../utils/cvPipeline';

export default function LiveCvCamera({ onCapture, onClose }) {
  const [autoCapture, setAutoCapture] = useState(false);
  const [filterMode, setFilterMode] = useState('contrast');
  const [liveHud, setLiveHud] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const videoRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const scratchCanvasRef = useRef(null);
  const streamRef = useRef(null);
  const stableFramesRef = useRef(0);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    let active = true;
    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMsg('Live camera API unavailable. Use the regular Camera Photo button.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch {
        setErrorMsg('Camera permission denied. Allow camera access or upload a photo.');
      }
    };
    start();
    return () => {
      active = false;
      stopCamera();
    };
  }, []);

  const captureFrame = async () => {
    const videoEl = videoRef.current;
    if (!videoEl || processing) return;

    const w = videoEl.videoWidth;
    const h = videoEl.videoHeight;
    if (!w || !h) {
      setErrorMsg('Camera frame not ready yet. Wait a second and tap Capture again.');
      return;
    }

    setProcessing(true);
    setErrorMsg('');

    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = w;
    frameCanvas.height = h;
    frameCanvas.getContext('2d').drawImage(videoEl, 0, 0, w, h);
    stopCamera();

    try {
      console.log('1. Frame captured:', w, 'x', h);
      const cvResult = await preprocessForOcr(frameCanvas, {
        autoCrop: true,
        rotation: 0,
        filterMode,
      });
      console.log('2. CV processed:', cvResult.metrics);

      const blob = await new Promise((resolve) =>
        cvResult.processedCanvas.toBlob(resolve, 'image/jpeg', 0.9)
      );
      cvResult.cleanup();
      frameCanvas.width = 0;
      frameCanvas.height = 0;

      if (!blob) {
        throw new Error('Could not convert captured frame to JPEG.');
      }

      const file = new File([blob], `cv_scan_${Date.now()}.jpg`, { type: 'image/jpeg' });
      console.log('3. Sending file to onCapture:', file.size, 'bytes');
      onCapture(file);
    } catch (err) {
      console.error('LiveCvCamera capture error:', err);
      setErrorMsg(err?.message || 'CV processing failed.');
      setProcessing(false);
    }
  };

  useEffect(() => {
    if (processing || errorMsg) return;
    if (!scratchCanvasRef.current) scratchCanvasRef.current = document.createElement('canvas');

    const startedAt = Date.now();
    const timer = setInterval(() => {
      const videoEl = videoRef.current;
      const overlay = overlayCanvasRef.current;
      if (!videoEl || !overlay || videoEl.readyState < 2) return;

      const analysis = analyzeLiveFrame(videoEl, scratchCanvasRef.current);
      if (!analysis) return;
      setLiveHud(analysis);

      if (overlay.width !== videoEl.clientWidth || overlay.height !== videoEl.clientHeight) {
        overlay.width = videoEl.clientWidth || 640;
        overlay.height = videoEl.clientHeight || 360;
      }

      const ctx = overlay.getContext('2d');
      ctx.clearRect(0, 0, overlay.width, overlay.height);

      const { x, y, w, h } = analysis.bounds;
      const rx = x * overlay.width;
      const ry = y * overlay.height;
      const rw = w * overlay.width;
      const rh = h * overlay.height;

      const color = analysis.readyToCapture ? '#10b981' : analysis.detected ? '#f59e0b' : '#64748b';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash(analysis.readyToCapture ? [] : [8, 6]);
      ctx.strokeRect(rx, ry, rw, rh);

      if (autoCapture && analysis.readyToCapture && Date.now() - startedAt > 1500) {
        stableFramesRef.current += 1;
        if (stableFramesRef.current >= 5) {
          stableFramesRef.current = 0;
          captureFrame();
        }
      } else {
        stableFramesRef.current = 0;
      }
    }, 180);

    return () => clearInterval(timer);
  }, [autoCapture, filterMode, processing, errorMsg]);

  const filterModes = [
    { id: 'contrast', label: 'High Contrast' },
    { id: 'adaptive', label: 'Adaptive B&W' },
    { id: 'raw', label: 'Original' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-4 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <ScanLine className="w-4 h-4 text-indigo-400" /> Live CV Edge-Lock Scanner
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-400 flex items-center gap-1 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" /> Filter:
          </span>
          {filterModes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setFilterMode(m.id)}
              className={`px-2 py-1 rounded-md border transition ${
                filterMode === m.id
                  ? 'bg-indigo-600 border-indigo-500 text-white font-semibold'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {errorMsg ? (
          <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs text-rose-300 text-center">
            {errorMsg}
          </div>
        ) : (
          <div className="relative w-full aspect-[4/3] bg-black rounded-xl overflow-hidden">
            <video ref={videoRef} playsInline muted autoPlay className="w-full h-full object-cover" />
            <canvas ref={overlayCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
            <div className="absolute top-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border ${
                  liveHud?.readyToCapture
                    ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-950/80 border-slate-700 text-amber-300'
                }`}
              >
                {processing ? 'Enhancing & cropping...' : liveHud?.statusText || 'Align document...'}
              </span>
              {liveHud && (
                <span className="px-2 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[10px] font-mono text-slate-300">
                  Sharp: {liveHud.sharpness} • Light: {liveHud.brightness}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={autoCapture}
              onChange={(e) => setAutoCapture(e.target.checked)}
              className="rounded accent-indigo-500"
            />
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Auto-capture when locked
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 flex items-center gap-1.5"
            >
              <StopCircle className="w-4 h-4" /> Cancel
            </button>
            <button
              type="button"
              onClick={captureFrame}
              disabled={processing || Boolean(errorMsg)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 disabled:opacity-50"
            >
              <Camera className="w-4 h-4" /> Capture
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}