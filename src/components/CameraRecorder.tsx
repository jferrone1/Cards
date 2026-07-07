import React, { useState, useRef } from "react";
import { Video, Square, Play, RotateCcw, Camera, AlertCircle } from "lucide-react";

interface CameraRecorderProps {
  onVideoCaptured: (blob: Blob, url: string) => void;
  onCancel?: () => void;
}

export default function CameraRecorder({ onVideoCaptured, onCancel }: CameraRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const startCamera = async () => {
    try {
      setPermissionError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: true
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setPermissionError(
        "Could not access camera or microphone. Please verify you granted permissions in your browser bar."
      );
    }
  };

  const startRecording = () => {
    if (!stream) return;
    setRecordedChunks([]);
    setPreviewUrl(null);

    const options = { mimeType: "video/webm;codecs=vp9,opus" };
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, options);
    } catch (e) {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        setRecordedChunks((prev) => [...prev, event.data]);
      }
    };

    recorder.onstop = () => {
      // Gather chunks
    };

    mediaRecorderRef.current = recorder;
    recorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);

      // Stop camera streams
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      
      setTimeout(() => {
        // Build video blob on slight delay for final chunks
        setRecordedChunks((chunks) => {
          if (chunks.length > 0) {
            const videoBlob = new Blob(chunks, { type: "video/webm" });
            const videoUrl = URL.createObjectURL(videoBlob);
            setPreviewUrl(videoUrl);
            onVideoCaptured(videoBlob, videoUrl);
          }
          return chunks;
        });
        setStream(null);
      }, 300);
    }
  };

  const resetRecorder = () => {
    setPreviewUrl(null);
    setRecordedChunks([]);
    startCamera();
  };

  const shutdown = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    if (onCancel) onCancel();
  };

  React.useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl flex flex-col gap-4 text-slate-200">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-amber-500 flex items-center gap-1.5">
          <Camera className="w-4 h-4" /> Sleight Video Practice & Recorder
        </h4>
        <button
          onClick={shutdown}
          className="text-xs text-slate-400 hover:text-slate-100 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded"
        >
          Cancel
        </button>
      </div>

      {permissionError && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{permissionError}</span>
        </div>
      )}

      <div className="relative aspect-video w-full max-w-md mx-auto bg-black rounded-lg overflow-hidden border border-slate-800">
        {!previewUrl ? (
          <video
            ref={videoRef}
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <video
            src={previewUrl}
            controls
            playsInline
            className="w-full h-full object-cover"
          />
        )}

        {recording && (
          <div className="absolute top-3 left-3 bg-red-600/90 text-white font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
            <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
            REC
          </div>
        )}
      </div>

      <div className="flex justify-center items-center gap-3">
        {!stream && !previewUrl ? (
          <button
            onClick={startCamera}
            className="flex items-center gap-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-medium px-4 py-1.5 rounded-lg text-xs"
          >
            <Camera className="w-3.5 h-3.5" /> Activate Camera
          </button>
        ) : stream && !recording ? (
          <button
            onClick={startRecording}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-lg shadow-red-900/30 cursor-pointer"
          >
            <Video className="w-4 h-4" /> Start Shuffler Record
          </button>
        ) : recording ? (
          <button
            onClick={stopRecording}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-white text-slate-950 font-bold px-4 py-2 rounded-lg text-xs anim-pulse cursor-pointer"
          >
            <Square className="w-4 h-4" /> Stop & Capture
          </button>
        ) : (
          <button
            onClick={resetRecorder}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Re-record Performance
          </button>
        )}
      </div>
      <p className="text-[10px] text-center text-slate-500">
        Videos are captured locally and saved inside your secure local database. Perfect for examining angles!
      </p>
    </div>
  );
}
