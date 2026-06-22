import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, X, AlertCircle } from "lucide-react";

interface CameraViewfinderProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

export default function CameraViewfinder({ onCapture, onClose }: CameraViewfinderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [isInitializing, setIsInitializing] = useState(true);

  // Initialize camera stream
  useEffect(() => {
    let activeStream: MediaStream | null = null;

    async function startCamera() {
      setIsInitializing(true);
      setError(null);

      // Clean up previous stream before starting a new one
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      try {
        const constraints = {
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1024 },
            height: { ideal: 768 }
          },
          audio: false
        };

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        activeStream = mediaStream;
        setStream(mediaStream);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err: any) {
        console.error("Camera access failed:", err);
        setError(
          "Could not access your device's camera. This might be due to security permissions or iframe restrictions. Please use the 'Upload Image / Snap' option below."
        );
      } finally {
        setIsInitializing(false);
      }
    }

    startCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode]);

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  const handleSnap = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      if (context) {
        // Set canvas dimensions to match the actual video stream
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;

        // Horizontally flip captured picture if using the front/user camera
        if (facingMode === "user") {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Reset transform if it was scaled for front-camera flip
        if (facingMode === "user") {
          context.setTransform(1, 0, 0, 1, 0, 0);
        }

        // Extract base64 image data
        const base64Data = canvas.toDataURL("image/jpeg", 0.9);
        onCapture(base64Data);

        // Stop camera tracks
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
        }
        onClose();
      }
    }
  };

  return (
    <div className="relative bg-black rounded-3xl overflow-hidden aspect-[4/3] w-full max-w-md mx-auto shadow-2xl border border-emerald-800/20">
      {/* Hidden layout canvas for snapping frames */}
      <canvas ref={canvasRef} className="hidden" />

      {isInitializing && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 text-white z-10 gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
          <p className="font-sans text-sm font-medium text-emerald-100">Initializing plant viewfinder...</p>
        </div>
      )}

      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 p-6 text-center z-10 gap-4">
          <div className="bg-amber-500/10 p-3 rounded-full border border-amber-500/30">
            <AlertCircle className="w-10 h-10 text-amber-400" />
          </div>
          <p className="font-sans text-sm text-zinc-300 leading-relaxed font-medium">{error}</p>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-md transition-all duration-200"
          >
            Use File Upload Instead
          </button>
        </div>
      ) : (
        <>
          <video
            id="plant-camera-preview"
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
          />

          {/* Camera overlay actions */}
          <div className="absolute bottom-4 left-0 right-0 flex items-center justify-between px-6 z-10">
            <button
              onClick={onClose}
              id="camera-close-btn"
              className="w-11 h-11 flex items-center justify-center bg-black/60 hover:bg-black/80 text-white rounded-full border border-white/20 hover:scale-105 transition-all duration-200"
              title="Close Camera"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              onClick={handleSnap}
              id="camera-shutter-btn"
              className="w-16 h-16 flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-white rounded-full hover:scale-105 transition-all duration-200 shadow-lg border-4 border-white"
              title="Capture Plant"
            >
              <Camera className="w-7 h-7" />
            </button>

            <button
              onClick={toggleCamera}
              id="camera-flip-btn"
              className="w-11 h-11 flex items-center justify-center bg-black/60 hover:bg-black/80 text-white rounded-full border border-white/20 hover:scale-105 transition-all duration-200"
              title="Flip Camera"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
