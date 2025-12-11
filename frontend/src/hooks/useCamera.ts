import { useState, useEffect, useRef, useCallback } from 'preact/hooks';
import type { CameraError } from '../types';
import { canvasToBlob } from '../utils/imageCompressor';

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  isReady: boolean;
  error: CameraError | null;
  capture: () => Promise<Blob | null>;
  restart: () => void;
}

const CAMERA_TIMEOUT_MS = 2000;

export const useCamera = (): UseCameraReturn => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<CameraError | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);
    setIsReady(false);

    // Set up timeout
    const timeoutId = setTimeout(() => {
      console.warn('[Camera] Init timeout');
      setError('camera_timeout');
      stopCamera();
    }, CAMERA_TIMEOUT_MS);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      clearTimeout(timeoutId);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        // Wait for video to be ready
        await new Promise<void>((resolve) => {
          if (videoRef.current) {
            videoRef.current.onloadedmetadata = () => {
              videoRef.current?.play();
              resolve();
            };
          }
        });

        setIsReady(true);
        console.log('[Camera] Ready');
      }
    } catch (err) {
      clearTimeout(timeoutId);
      const errorName = (err as Error).name as CameraError;
      console.error('[Camera] Error:', errorName);
      setError(errorName || 'unknown');
      stopCamera();
    }
  }, [stopCamera]);

  const restart = useCallback(() => {
    stopCamera();
    startCamera();
  }, [stopCamera, startCamera]);

  const capture = useCallback(async (): Promise<Blob | null> => {
    if (!videoRef.current || !isReady) {
      console.warn('[Camera] Cannot capture - not ready');
      return null;
    }

    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Mirror the image (selfie mode)
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0);

      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.8);
      console.log('[Camera] Captured:', blob?.size, 'bytes');
      return blob;
    } catch (err) {
      console.error('[Camera] Capture error:', err);
      return null;
    }
  }, [isReady]);

  // Start camera on mount
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  return {
    videoRef,
    isReady,
    error,
    capture,
    restart,
  };
};

