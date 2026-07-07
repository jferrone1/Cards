import React, { useState, useEffect, useRef } from "react";
import {
  Layers,
  Plus,
  Play,
  Check,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  X,
  ChevronRight,
  Clock,
  Sparkles,
  CheckCircle2,
  Video,
  Award,
  ListOrdered,
  AlertCircle,
  Eye,
  BookOpen,
  RotateCcw,
  Square
} from "lucide-react";
import { CardTrick, PracticeRoutine } from "../types";
import { getAllRoutines, saveRoutine, deleteRoutine, saveTrick, getAllTricks } from "../utils/db";
import { renderMarkdown } from "../utils/markdown";
import CameraRecorder from "./CameraRecorder";

interface PracticeRoutinesProps {
  tricks: CardTrick[];
  onRefreshTricks: () => void;
  videoObjectUrls: { [id: string]: string };
}

export default function PracticeRoutines({
  tricks,
  onRefreshTricks,
  videoObjectUrls
}: PracticeRoutinesProps) {
  // State
  const [routines, setRoutines] = useState<PracticeRoutine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Mode State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<PracticeRoutine | null>(null);
  const [routineTitle, setRoutineTitle] = useState("");
  const [routineDescription, setRoutineDescription] = useState("");
  const [selectedTrickIds, setSelectedTrickIds] = useState<string[]>([]);
  const [targetDuration, setTargetDuration] = useState<number>(15);

  // Active Practice Stepper State
  const [activePracticeRoutine, setActivePracticeRoutine] = useState<PracticeRoutine | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [practiceCompleted, setPracticeCompleted] = useState<boolean>(false);
  const [showCamera, setShowCamera] = useState<boolean>(false);
  const [cheatTab, setCheatTab] = useState<"effect" | "method" | "notes">("effect");

  // Multi-Stopwatches
  // Overall Timer
  const [overallSeconds, setOverallSeconds] = useState<number>(0);
  const [overallActive, setOverallActive] = useState<boolean>(false);
  const overallIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Per-Trick Timer
  const [trickSeconds, setTrickSeconds] = useState<number>(0);
  const [trickActive, setTrickActive] = useState<boolean>(false);
  const trickIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load routines
  const loadRoutines = async () => {
    try {
      setIsLoading(true);
      const data = await getAllRoutines();
      setRoutines(data);
    } catch (err) {
      console.error("Error fetching routines:", err);
      setError("Unable to open routines directory.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRoutines();
  }, []);

  // Overall Timer Effect
  useEffect(() => {
    if (overallActive) {
      overallIntervalRef.current = setInterval(() => {
        setOverallSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (overallIntervalRef.current) clearInterval(overallIntervalRef.current);
    }
    return () => {
      if (overallIntervalRef.current) clearInterval(overallIntervalRef.current);
    };
  }, [overallActive]);

  // Trick Timer Effect
  useEffect(() => {
    if (trickActive) {
      trickIntervalRef.current = setInterval(() => {
        setTrickSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (trickIntervalRef.current) clearInterval(trickIntervalRef.current);
    }
    return () => {
      if (trickIntervalRef.current) clearInterval(trickIntervalRef.current);
    };
  }, [trickActive]);

  // Start a Practice Routine Set
  const handleStartPractice = (routine: PracticeRoutine) => {
    setActivePracticeRoutine(routine);
    setCurrentStepIndex(0);
    setPracticeCompleted(false);
    setShowCamera(false);
    setCheatTab("effect");

    // Reset Stopwatches
    setOverallSeconds(0);
    setTrickSeconds(0);
    setOverallActive(true);
    setTrickActive(true);
  };

  // Close / Exit Practice
  const handleExitPractice = () => {
    if (overallIntervalRef.current) clearInterval(overallIntervalRef.current);
    if (trickIntervalRef.current) clearInterval(trickIntervalRef.current);
    setOverallActive(false);
    setTrickActive(false);
    setActivePracticeRoutine(null);
    setPracticeCompleted(false);
  };

  // Move between Trick steps in Stepper
  const handleNextStep = () => {
    if (!activePracticeRoutine) return;
    
    if (currentStepIndex < activePracticeRoutine.trickIds.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
      setTrickSeconds(0);
      setTrickActive(true);
      setShowCamera(false);
    } else {
      // Completed last step!
      setOverallActive(false);
      setTrickActive(false);
      setPracticeCompleted(true);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
      setTrickSeconds(0);
      setTrickActive(true);
      setShowCamera(false);
    }
  };

  // Trick Form management: adding checking items
  const handleToggleTrickSelection = (trickId: string) => {
    if (selectedTrickIds.includes(trickId)) {
      setSelectedTrickIds((prev) => prev.filter((id) => id !== trickId));
    } else {
      setSelectedTrickIds((prev) => [...prev, trickId]);
    }
  };

  const handleMoveUpInRoutine = (index: number) => {
    if (index === 0) return;
    setSelectedTrickIds((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index - 1];
      copy[index - 1] = temp;
      return copy;
    });
  };

  const handleMoveDownInRoutine = (index: number) => {
    if (index === selectedTrickIds.length - 1) return;
    setSelectedTrickIds((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index + 1];
      copy[index + 1] = temp;
      return copy;
    });
  };

  const openNewRoutineForm = () => {
    setEditingRoutine(null);
    setRoutineTitle("");
    setRoutineDescription("");
    setSelectedTrickIds([]);
    setTargetDuration(15);
    setIsFormOpen(true);
  };

  const openEditRoutineForm = (routine: PracticeRoutine) => {
    setEditingRoutine(routine);
    setRoutineTitle(routine.title);
    setRoutineDescription(routine.description);
    setSelectedTrickIds(routine.trickIds || []);
    setTargetDuration(routine.targetDurationMinutes || 15);
    setIsFormOpen(true);
  };

  const handleSaveRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineTitle.trim()) {
      alert("Please provide any title for your Practice Routine.");
      return;
    }
    if (selectedTrickIds.length === 0) {
      alert("Please choose at least 1 trick to include in this routine.");
      return;
    }

    const payload: PracticeRoutine = {
      id: editingRoutine ? editingRoutine.id : `routine-${Date.now()}`,
      title: routineTitle.trim(),
      description: routineDescription.trim(),
      trickIds: selectedTrickIds,
      createdAt: editingRoutine ? editingRoutine.createdAt : new Date().toISOString(),
      targetDurationMinutes: Number(targetDuration) || 15
    };

    try {
      await saveRoutine(payload);
      await loadRoutines();
      setIsFormOpen(false);
    } catch (err) {
      console.error(err);
      alert("Could not persist this routine in your directory.");
    }
  };

  const handleDeleteRoutine = async (id: string) => {
    if (window.confirm("Delete this practice routine? Your logged card tricks will not be hurt!")) {
      try {
        await deleteRoutine(id);
        await loadRoutines();
      } catch (err) {
        console.error(err);
        alert("Failed to delete routine.");
      }
    }
  };

  // Save Stepper Mode Captured Video directly to the trick!
  const onCameraFinishedInPractice = async (blob: Blob, url: string, currentTrick: CardTrick) => {
    const updatedTrick: CardTrick = {
      ...currentTrick,
      videoBlob: blob,
      videoUrl: url,
      videoName: `routine_practice_${currentTrick.title.toLowerCase().replace(/\s+/g, "_")}_${Date.now()}.webm`
    };
    try {
      await saveTrick(updatedTrick);
      onRefreshTricks(); // Let App reload its database list
      setShowCamera(false);
    } catch (err) {
      console.error("Failed to save performance recording to tick:", err);
      alert("Video performance file could not be attached.");
    }
  };

  // Time format helper
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Core Active Trick in Stepper details
  const activeTrickId = activePracticeRoutine?.trickIds[currentStepIndex];
  const activeTrickInstance = tricks.find((t) => t.id === activeTrickId) || null;

  return (
    <div className="w-full">
      {/* 1. IMMERSIVE ACTIVE PRACTICE OVERLAY / STEPPER VIEW */}
      {activePracticeRoutine && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col text-left">
          {/* Header */}
          <div className="p-4 sm:p-6 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-mono border border-amber-500/20 uppercase tracking-wider font-bold">
                Routine Practice Set
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-500" /> {activePracticeRoutine.title}
              </h2>
            </div>

            {/* Stepper Counters & Total Watcher */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">Total Practice Time</span>
                <span className="text-base font-mono font-bold text-emerald-400">
                  {formatTime(overallSeconds)}
                </span>
              </div>
              <button
                onClick={handleExitPractice}
                className="p-2 bg-slate-800 hover:bg-slate-700/80 text-rose-400 hover:text-rose-350 rounded-lg text-xs font-semibold cursor-pointer border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exit Session</span>
              </button>
            </div>
          </div>

          {/* Stepper Body */}
          {!practiceCompleted ? (
            <div className="p-4 sm:p-6 lg:p-8 space-y-6">
              {/* Progress and Sequence Bar */}
              <div>
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="font-medium text-slate-400">
                    Trick {currentStepIndex + 1} of {activePracticeRoutine.trickIds.length}
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {Math.round(((currentStepIndex + 1) / activePracticeRoutine.trickIds.length) * 100)}% Complete
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full transition-all duration-300"
                    style={{
                      width: `${((currentStepIndex + 1) / activePracticeRoutine.trickIds.length) * 100}%`
                    }}
                  ></div>
                </div>

                {/* Step List breadcrumbs */}
                <div className="mt-3 flex gap-1 bg-slate-950/40 p-1.5 rounded-lg border border-slate-850/60 overflow-x-auto text-[10px]">
                  {activePracticeRoutine.trickIds.map((tid, idx) => {
                    const match = tricks.find((t) => t.id === tid);
                    const isPassed = idx < currentStepIndex;
                    const isCurr = idx === currentStepIndex;
                    return (
                      <span
                        key={idx}
                        className={`px-2.5 py-1 rounded truncate shrink-0 ${
                          isCurr
                            ? "bg-amber-600 text-slate-950 font-bold"
                            : isPassed
                            ? "bg-slate-850/80 text-slate-400 line-through decoration-amber-500/50"
                            : "bg-slate-900/30 text-slate-500"
                        }`}
                      >
                        {idx + 1}. {match ? match.title : "Unknown Trick"}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Main Step Grid (Active Trick) */}
              {activeTrickInstance ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left component: Trick Description, Timer, Gaffs, Secrets Drawer */}
                  <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
                    <div className="space-y-4">
                      {/* Title and Category */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">
                            Now Practicing
                          </span>
                          <h3 className="text-lg font-bold text-amber-400">{activeTrickInstance.title}</h3>
                          <span className="text-[10px] text-slate-400 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-850/90 mt-1 inline-block">
                            {activeTrickInstance.category} • {activeTrickInstance.difficulty}
                          </span>
                        </div>

                        {/* Trick Specific Stopwatch */}
                        <div className="bg-slate-950 border border-slate-800 p-2 rounded-xl flex items-center gap-3">
                          <div className="text-left">
                            <span className="text-[9px] text-slate-500 uppercase tracking-wider block">Trick Timer</span>
                            <span className="font-mono text-sm font-bold text-yellow-400">
                              {formatTime(trickSeconds)}
                            </span>
                          </div>
                          <div className="flex gap-1.5 border-l border-slate-800/80 pl-2">
                            <button
                              onClick={() => setTrickActive(!trickActive)}
                              className={`p-1.5 rounded-md ${
                                trickActive ? "bg-slate-800 text-amber-400" : "bg-amber-500/10 text-amber-400"
                              }`}
                              title={trickActive ? "Pause Timer" : "Start Timer"}
                            >
                              <Clock className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setTrickSeconds(0)}
                              className="p-1.5 hover:bg-slate-850 text-slate-400 rounded-md"
                              title="Reset Timer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Required Gaffs Checklist */}
                      <div className="bg-slate-950/30 p-3 rounded-lg border border-slate-850 text-xs">
                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-2">
                          Required Gimmicks / Setup Checklist
                        </span>
                        {activeTrickInstance.gaffs && activeTrickInstance.gaffs.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {activeTrickInstance.gaffs.map((gaf, i) => (
                              <span
                                key={i}
                                className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs px-2.5 py-0.5 rounded flex items-center gap-1"
                              >
                                <Check className="w-3 h-3 text-rose-400" />
                                <span>{gaf}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-500 italic text-[11px]">
                            Pure impromptu! Ready directly from an ordinary deck of cards.
                          </p>
                        )}
                      </div>

                      {/* Secrets reference chest */}
                      <div className="bg-slate-950 border border-slate-850 rounded-xl overflow-hidden">
                        <div className="flex bg-slate-950/80 border-b border-slate-850/80">
                          {(["effect", "method", "notes"] as const).map((tab) => (
                            <button
                              key={tab}
                              onClick={() => setCheatTab(tab)}
                              className={`flex-1 py-2.5 text-center text-xs font-semibold border-b-2 transition-all capitalize cursor-pointer ${
                                cheatTab === tab
                                  ? "border-amber-500 text-amber-400 bg-slate-900/40"
                                  : "border-transparent text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              {tab === "method" ? "🤫 Method Code" : tab === "notes" ? "📖 Tips & Subtleties" : "✨ Effect View"}
                            </button>
                          ))}
                        </div>

                        <div className="p-4 bg-slate-950/20 text-xs text-slate-300 max-h-[160px] overflow-y-auto leading-relaxed scrollbar">
                          {cheatTab === "effect" ? (
                            <div>
                              <p className="text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-2">
                                Audience perspective
                              </p>
                              {renderMarkdown(activeTrickInstance.effect)}
                            </div>
                          ) : cheatTab === "method" ? (
                            <div>
                              <p className="text-[10px] text-red-400 uppercase font-mono tracking-wider mb-2 font-bold flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> Confidential mechanics
                              </p>
                              {renderMarkdown(activeTrickInstance.method)}
                            </div>
                          ) : (
                            <div>
                              <p className="text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-2">
                                Handling notes
                              </p>
                              {renderMarkdown(activeTrickInstance.additionalNotes)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Navigation step footer */}
                    <div className="flex items-center gap-3 pt-4 border-t border-slate-805">
                      <button
                        onClick={handlePrevStep}
                        disabled={currentStepIndex === 0}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700/80 transition-all text-slate-300 disabled:opacity-30 disabled:pointer-events-none cursor-pointer border border-slate-700"
                      >
                        Previous Trick
                      </button>
                      <button
                        onClick={handleNextStep}
                        className="flex-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold px-4 py-2.5 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-amber-955/20 cursor-pointer"
                      >
                        <Check className="w-4 h-4 font-bold" />
                        <span>
                          {currentStepIndex === activePracticeRoutine.trickIds.length - 1
                            ? "Complete Practice Routine"
                            : "Mark Polished & Next Trick"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Right components: Video Practicing & Practice uploads */}
                  <div className="lg:col-span-5 bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1">
                          <Video className="w-3.5 h-3.5 text-blue-400" /> Mirror camera practice
                        </span>
                        {!showCamera && (
                          <button
                            onClick={() => setShowCamera(true)}
                            className="bg-slate-800 hover:bg-slate-700/80 text-amber-500 font-semibold text-[10px] py-1 px-2.5 rounded border border-slate-700 cursor-pointer"
                          >
                            Turn On Camera
                          </button>
                        )}
                      </div>

                      {showCamera ? (
                        <CameraRecorder
                          onVideoCaptured={(blob, url) =>
                            onCameraFinishedInPractice(blob, url, activeTrickInstance)
                          }
                          onCancel={() => setShowCamera(false)}
                        />
                      ) : videoObjectUrls[activeTrickInstance.id] ? (
                        <div className="space-y-3">
                          <div className="relative aspect-video rounded-lg bg-black border border-slate-850 overflow-hidden shadow-inner">
                            <video
                              src={videoObjectUrls[activeTrickInstance.id]}
                              controls
                              playsInline
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] bg-slate-950/80 border border-slate-850 p-2 rounded">
                            <span className="text-slate-400 truncate max-w-[150px]">
                              File: {activeTrickInstance.videoName || "practice_performance.webm"}
                            </span>
                            <button
                              onClick={() => setShowCamera(true)}
                              className="text-amber-500 hover:text-amber-400 font-semibold"
                            >
                              Record new video
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-8 border border-dashed border-slate-800 rounded-lg text-center bg-slate-950/10 space-y-2">
                          <Video className="w-6 h-6 text-slate-600 mx-auto" />
                          <h4 className="text-xs font-semibold text-slate-400">Perfect your angles</h4>
                          <p className="text-[10px] text-slate-500 max-w-xs mx-auto">
                            No performance video loaded yet. Film your double lift, pass, or false deal directly to capture lapses!
                          </p>
                          <button
                            onClick={() => setShowCamera(true)}
                            className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-3 py-1.5 rounded text-[10px] cursor-pointer"
                          >
                            Launch Recorder
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg font-sans text-[11px] leading-relaxed text-slate-350">
                      <span className="font-semibold text-amber-400 block mb-0.5">Sleight Advice:</span>
                      Keep your shoulders resting casually, check that the cards don't scrape, and maintain natural conversational eye contact!
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center bg-slate-950/40 border border-slate-850 rounded-xl">
                  <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">Card trick detailed record is missing from your storage.</p>
                </div>
              )}
            </div>
          ) : (
            /* Practice Finished Screen */
            <div className="p-8 sm:p-12 text-center space-y-6 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-full bg-amber-600/10 border border-amber-500 text-amber-500 flex items-center justify-center mx-auto shadow-lg shadow-amber-900/10 animate-bounce">
                <Award className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white tracking-tight">The Set is Polished!</h3>
                <p className="text-xs text-slate-400">
                  Congratulations! You've successfully completed and rehearsed all elements of this set. Maintaining muscle memory is the key to true magic.
                </p>
              </div>

              {/* Statistics Card */}
              <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 grid grid-cols-2 gap-4 text-left">
                <div className="p-2 border-r border-slate-850">
                  <span className="text-[10px] text-slate-500 uppercase block">Total Duration</span>
                  <span className="text-lg font-mono font-bold text-emerald-400">
                    {formatTime(overallSeconds)}
                  </span>
                </div>
                <div className="p-2">
                  <span className="text-[10px] text-slate-500 uppercase block">Tricks Rehearsed</span>
                  <span className="text-lg font-mono font-bold text-amber-400">
                    {activePracticeRoutine.trickIds.length} Tricks
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => handleStartPractice(activePracticeRoutine)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Practice Again
                </button>
                <button
                  onClick={handleExitPractice}
                  className="flex-1 bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-extrabold py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Close Session
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. ROUTINE CREATOR / EDIT FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col text-left shadow-2xl">
            {/* Form Header */}
            <div className="p-5 border-b border-slate-850 bg-slate-950 flex justify-between items-center rounded-t-2xl">
              <div>
                <h3 className="font-bold text-white flex items-center gap-2">
                  <ListOrdered className="w-5 h-5 text-amber-550 text-amber-550" />
                  {editingRoutine ? "Modify Practice Routine" : "Build Practice Routine Set"}
                </h3>
                <p className="text-xs text-slate-400">Add titles, notes, select multiple secrets, and determine execution flow.</p>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSaveRoutine} className="p-6 space-y-5 flex-1">
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wide">Routine Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Closeup Opener Combo, Mentalism Set List..."
                    value={routineTitle}
                    onChange={(e) => setRoutineTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-amber-500 rounded-lg p-2.5 text-xs outline-none text-slate-100 transition-colors"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wide">Description / Focus Objective</label>
                  <textarea
                    rows={2}
                    placeholder="Describe the mood, target audience, angle considerations, or goals for this session..."
                    value={routineDescription}
                    onChange={(e) => setRoutineDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-amber-500 rounded-lg p-2.5 text-xs outline-none text-slate-100 transition-colors resize-none"
                  />
                </div>

                {/* Number target duration */}
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wide">Estimated Practice Duration (minutes)</label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={targetDuration}
                    onChange={(e) => setTargetDuration(Number(e.target.value) || 15)}
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-amber-500 rounded-lg p-2 text-xs outline-none text-slate-100 transition-colors inline-block"
                  />
                </div>

                {/* Card trick selector */}
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wide">
                    Select tricks for Routine ({tricks.length} available)
                  </label>
                  <p className="text-[10px] text-slate-500 mb-2">Check the boxes below to map card tricks onto this routine.</p>
                  
                  {tricks.length === 0 ? (
                    <div className="p-4 bg-slate-950 border border-dashed border-slate-850 rounded-lg text-center text-xs text-slate-500">
                      No card tricks exist inside your notebook. Create card tricks first!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto mb-4 bg-slate-950/40 p-2.5 rounded-lg border border-slate-850 scrollbar">
                      {tricks.map((trick) => {
                        const checked = selectedTrickIds.includes(trick.id);
                        return (
                          <label
                            key={trick.id}
                            className={`flex items-center gap-2 p-2 rounded border cursor-pointer text-xs justify-between transition-colors ${
                              checked
                                ? "bg-amber-600/10 border-amber-500/40 text-amber-300"
                                : "bg-slate-900 border-slate-850/60 text-slate-350 hover:bg-slate-850/50"
                            }`}
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleToggleTrickSelection(trick.id)}
                                className="rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-0"
                              />
                              <span className="truncate">{trick.title}</span>
                            </span>
                            <span className="text-[9px] bg-slate-950 text-slate-500 px-1 py-0.5 rounded border border-slate-850">
                              {trick.category}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* INTERACTIVE ROUTINE SETLIST ORDERING */}
                {selectedTrickIds.length > 0 && (
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wide">
                      Set Order Sequence (Re-order using arrows)
                    </label>
                    <div className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 space-y-1.5 max-h-[150px] overflow-y-auto scrollbar">
                      {selectedTrickIds.map((tid, idx) => {
                        const matchingTrick = tricks.find((t) => t.id === tid);
                        return (
                          <div
                            key={tid}
                            className="bg-slate-900 border border-slate-850/60 rounded p-1.5 px-3 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span className="font-mono text-amber-500 font-bold">{idx + 1}.</span>
                              <span className="text-slate-200 font-semibold truncate">
                                {matchingTrick ? matchingTrick.title : "Deleted Trick"}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveUpInRoutine(idx)}
                                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-amber-400 rounded disabled:opacity-20 disabled:pointer-events-none cursor-pointer"
                                title="Move up in routine opener order"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === selectedTrickIds.length - 1}
                                onClick={() => handleMoveDownInRoutine(idx)}
                                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-amber-400 rounded disabled:opacity-20 disabled:pointer-events-none cursor-pointer"
                                title="Move down in routine closer order"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleTrickSelection(tid)}
                                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-rose-400 rounded cursor-pointer ml-1"
                                title="Remove trick from set"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-850 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-800 hover:bg-slate-850 text-slate-350 hover:text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4 font-bold" />
                  <span>{editingRoutine ? "Apply Changes" : "Create Routine Set"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. PRIMARY ROUTINES LISTING VIEW (DASHBOARD) */}
      {!activePracticeRoutine && (
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <ListOrdered className="w-5 h-5 text-amber-500" /> Rehearsal & Routine Books
              </h2>
              <p className="text-xs text-slate-400">Map multiple secret card tricks into cohesive acts. Steer performance timers and angles in active sets.</p>
            </div>
            
            <button
              onClick={openNewRoutineForm}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-3.5 py-1.5 rounded-lg text-xs cursor-pointer shadow-lg shadow-amber-955/10 transition-colors"
            >
              <Plus className="w-4 h-4 text-white" />
              <span className="text-neutral-950">Add Routine Set</span>
            </button>
          </div>

          {/* List content */}
          {isLoading ? (
            <div className="p-12 text-center bg-slate-900/10 border border-slate-850 rounded-2xl">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto mb-3"></div>
              <p className="text-xs text-slate-500">Unlocking routines directory...</p>
            </div>
          ) : routines.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl max-w-lg mx-auto space-y-4">
              <Layers className="w-10 h-10 text-slate-700 mx-auto mb-1 animate-pulse" />
              <div>
                <h3 className="text-sm font-semibold text-slate-300">Assemble Your Act</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  A professional magician plans sets. Create a rehearsal routine, select which tricks to chain together, and step through them with a focus stopwatch!
                </p>
              </div>
              <button
                onClick={openNewRoutineForm}
                className="bg-amber-550 hover:bg-amber-500 bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-slate-950" /> Start First Set List
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {routines.map((routine) => {
                const trickCount = routine.trickIds?.length || 0;
                
                // Calculate estimated or combined tricks count
                return (
                  <div
                    key={routine.id}
                    className="bg-slate-900 hover:bg-slate-900/80 border border-slate-850 hover:border-slate-800 rounded-xl p-5 text-left flex flex-col justify-between gap-4 transition-all hover:shadow-lg shadow-amber-950/2"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-1 bg-amber-500/10 text-amber-500 text-[10px] px-2 py-0.5 rounded border border-amber-500/20 font-bold uppercase tracking-wider font-mono">
                          {trickCount} {trickCount === 1 ? "Trick" : "Tricks"}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Goal: {routine.targetDurationMinutes || 15}m
                        </div>
                      </div>

                      <h3 className="text-sm font-bold text-slate-100 font-sans tracking-tight leading-snug line-clamp-1">
                        {routine.title}
                      </h3>
                      
                      <p className="text-xs text-slate-400 line-clamp-2 h-8 leading-normal font-sans">
                        {routine.description || "No rehearsal notes or goals added."}
                      </p>

                      {/* Display first 3 trick pills */}
                      <div className="flex flex-col gap-1 pt-1">
                        {routine.trickIds.slice(0, 3).map((tid, idx) => {
                          const trickData = tricks.find((t) => t.id === tid);
                          return (
                            <div
                              key={tid}
                              className="text-[10px] p-1 px-1.5 rounded bg-slate-950/60 border border-slate-855 text-slate-350 truncate flex items-center justify-between"
                            >
                              <span className="truncate">
                                <span className="font-bold text-amber-500/70 mr-1">{idx + 1}.</span>
                                {trickData ? trickData.title : "Unknown Trick"}
                              </span>
                              <span className="text-[9px] text-slate-500 shrink-0 capitalize">
                                {trickData ? trickData.category : "Sleight"}
                              </span>
                            </div>
                          );
                        })}
                        {trickCount > 3 && (
                          <div className="text-[9px] text-slate-500 text-center italic pt-0.5">
                            + {trickCount - 3} more tricks in set
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 border-t border-slate-850 pt-3.5 mt-1 items-center justify-between">
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEditRoutineForm(routine)}
                          className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                          title="Modify set details"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                        <button
                          onClick={() => handleDeleteRoutine(routine.id)}
                          className="p-2 hover:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-lg cursor-pointer"
                          title="Delete routine set"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleStartPractice(routine)}
                        className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer shadow-md transition-colors"
                      >
                        <Play className="w-3 h-3 fill-slate-950" />
                        <span className="text-neutral-950">Practice Set</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
