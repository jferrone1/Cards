import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Search,
  Filter,
  Plus,
  Heart,
  Video as VideoIcon,
  BookOpen,
  Trash2,
  Tag,
  AlertTriangle,
  Play,
  Upload,
  Info,
  Layers,
  ChevronRight,
  Edit2,
  X,
  MessageSquare,
  Check,
  Star,
  ListOrdered,
  User
} from "lucide-react";
import { CardTrick, TrickCategory, TrickDifficulty, SleightDefinition } from "./types";
import { getAllTricks, saveTrick, deleteTrick } from "./utils/db";
import { INITIAL_TRICKS } from "./utils/initialTricks";
import { SLEIGHT_DEFINITIONS } from "./utils/sleightDefinitions";
import { renderMarkdown } from "./utils/markdown";
import SleightCoach from "./components/SleightCoach";
import CameraRecorder from "./components/CameraRecorder";
import PracticeRoutines from "./components/PracticeRoutines";

const CATEGORIES: TrickCategory[] = [
  "Sleight of Hand",
  "Self-Working",
  "Mentalism",
  "Setup / Stack",
  "Gaff / Gimmick",
  "Impromptu"
];

const DIFFICULTIES: TrickDifficulty[] = ["Beginner", "Intermediate", "Advanced", "Master"];

export default function App() {
  // State
  const [tricks, setTricks] = useState<CardTrick[]>([]);
  const [selectedTrickId, setSelectedTrickId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<TrickCategory | "All">("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<TrickDifficulty | "All">("All");
  const [selectedTag, setSelectedTag] = useState<string | "All">("All");
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [currentTab, setCurrentTab] = useState<"library" | "routines">("library");

  // Coach sidebar
  const [isCoachOpen, setIsCoachOpen] = useState(false);

  // Reference library viewing
  const [selectedSleight, setSelectedSleight] = useState<SleightDefinition | null>(null);

  // Modal State for Adding/Editing
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTrick, setEditingTrick] = useState<CardTrick | null>(null);

  // Camera record panel toggle in the active trick view
  const [showCameraInView, setShowCameraInView] = useState(false);

  // Active view tab state ("effect" | "method" | "notes" | "video")
  const [activeTab, setActiveTab] = useState<"effect" | "method" | "notes" | "video">("effect");

  // Form Field State
  const [formTitle, setFormTitle] = useState("");
  const [formCreator, setFormCreator] = useState("");
  const [formCategory, setFormCategory] = useState<TrickCategory>("Sleight of Hand");
  const [formDifficulty, setFormDifficulty] = useState<TrickDifficulty>("Intermediate");
  const [formEffect, setFormEffect] = useState("");
  const [formMethod, setFormMethod] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formGaffInput, setFormGaffInput] = useState("");
  const [formGaffs, setFormGaffs] = useState<string[]>([]);
  const [formTagInput, setFormTagInput] = useState("");
  const [formTags, setFormTags] = useState<string[]>([]);
  const [formVideoUrl, setFormVideoUrl] = useState("");
  const [formVideoBlob, setFormVideoBlob] = useState<Blob | null>(null);
  const [formVideoName, setFormVideoName] = useState("");

  // AI draft generating helper state
  const [aiIdeaPrompt, setAiIdeaPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Load tricks on start
  useEffect(() => {
    async function loadData() {
      try {
        let list = await getAllTricks();
        if (list.length === 0) {
          // Initialize DB with preset tricks if empty
          console.log("Populating initial card tricks...");
          for (const trick of INITIAL_TRICKS) {
            await saveTrick(trick);
          }
          list = await getAllTricks();
        }
        setTricks(list);
        if (list.length > 0) {
          setSelectedTrickId(list[0].id);
        }
      } catch (err) {
        console.error("Error loading tricks:", err);
        // Fallback to static in memory if IndexedDB is failing
        setTricks(INITIAL_TRICKS);
        if (INITIAL_TRICKS.length > 0) {
          setSelectedTrickId(INITIAL_TRICKS[0].id);
        }
      }
    }
    loadData();
  }, []);

  // Sync Video Blobs to loaded state if they are saved
  const [videoObjectUrls, setVideoObjectUrls] = useState<{ [id: string]: string }>({});
  useEffect(() => {
    // Generate object URLs for cached trick videos
    const newUrls: { [id: string]: string } = {};
    tricks.forEach((t) => {
      if (t.videoBlob) {
        newUrls[t.id] = URL.createObjectURL(t.videoBlob);
      } else if (t.videoUrl) {
        newUrls[t.id] = t.videoUrl;
      }
    });
    setVideoObjectUrls(newUrls);

    // Clean up urls on dismantle
    return () => {
      Object.values(newUrls).forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [tricks]);

  // Derived filter tags
  const allUniqueTags = Array.from(
    new Set(tricks.flatMap((t) => t.tags || []).filter(Boolean))
  ).sort();

  // Selected Trick
  const activeTrick = tricks.find((t) => t.id === selectedTrickId) || null;

  // Filtered tricks list
  const filteredTricks = tricks.filter((trick) => {
    const matchesSearch =
      trick.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trick.effect.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trick.method.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || trick.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === "All" || trick.difficulty === selectedDifficulty;
    const matchesTag = selectedTag === "All" || (trick.tags && trick.tags.includes(selectedTag));
    const matchesFavorite = !showOnlyFavorites || trick.isFavorite;

    return matchesSearch && matchesCategory && matchesDifficulty && matchesTag && matchesFavorite;
  });

  // Toggle Favorite
  const handleToggleFavorite = async (id: string) => {
    const trick = tricks.find((t) => t.id === id);
    if (!trick) return;

    const updated = { ...trick, isFavorite: !trick.isFavorite };
    await saveTrick(updated);
    setTricks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  // Open Form modal for creation or edit
  const openFormModal = (trickToEdit: CardTrick | null = null) => {
    setAiError(null);
    setAiIdeaPrompt("");
    if (trickToEdit) {
      setEditingTrick(trickToEdit);
      setFormTitle(trickToEdit.title);
      setFormCreator(trickToEdit.creator || "");
      setFormCategory(trickToEdit.category);
      setFormDifficulty(trickToEdit.difficulty);
      setFormEffect(trickToEdit.effect);
      setFormMethod(trickToEdit.method);
      setFormNotes(trickToEdit.additionalNotes);
      setFormGaffs(trickToEdit.gaffs || []);
      setFormTags(trickToEdit.tags || []);
      setFormVideoUrl(trickToEdit.videoUrl || "");
      setFormVideoBlob(trickToEdit.videoBlob || null);
      setFormVideoName(trickToEdit.videoName || "");
    } else {
      setEditingTrick(null);
      setFormTitle("");
      setFormCreator("");
      setFormCategory("Sleight of Hand");
      setFormDifficulty("Intermediate");
      setFormEffect("");
      setFormMethod("");
      setFormNotes("");
      setFormGaffs([]);
      setFormTags([]);
      setFormVideoUrl("");
      setFormVideoBlob(null);
      setFormVideoName("");
    }
    setIsFormModalOpen(true);
  };

  // Safe delete
  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this magic trick writeup from your database?")) {
      await deleteTrick(id);
      const remaining = tricks.filter((t) => t.id !== id);
      setTricks(remaining);
      if (selectedTrickId === id) {
        setSelectedTrickId(remaining.length > 0 ? remaining[0].id : null);
      }
    }
  };

  // AI draft filler
  const handleAiGenerate = async () => {
    if (!aiIdeaPrompt.trim()) return;
    setAiGenerating(true);
    setAiError(null);

    try {
      const response = await fetch("/api/gemini/suggest-trick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: aiIdeaPrompt })
      });

      if (!response.ok) {
        throw new Error("Gemini API was unable to build layout. Verify your GEMINI_API_KEY.");
      }

      const parsed = await response.json();
      setFormTitle(parsed.title || "The Mysterious Trick");
      setFormCreator(parsed.creator || "");
      setFormCategory(parsed.category || "Sleight of Hand");
      setFormDifficulty(parsed.difficulty || "Intermediate");
      setFormEffect(parsed.effect || "");
      setFormMethod(parsed.method || "");
      setFormNotes(parsed.additionalNotes || "");
      setFormGaffs(parsed.gaffs || []);
      
      // Auto tag based on category and info
      const autoTags = ["ai-drafted"];
      if (parsed.category) autoTags.push(parsed.category.toLowerCase().replace(/\s+/g, "-"));
      setFormTags(autoTags);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Something went wrong drafting with AI.");
    } finally {
      setAiGenerating(false);
    }
  };

  // Gaff & Tag dynamic list builders
  const handleAddGaff = () => {
    if (formGaffInput.trim() && !formGaffs.includes(formGaffInput.trim())) {
      setFormGaffs([...formGaffs, formGaffInput.trim()]);
      setFormGaffInput("");
    }
  };

  const handleAddTag = () => {
    if (formTagInput.trim() && !formTags.includes(formTagInput.trim())) {
      setFormTags([...formTags, formTagInput.trim().toLowerCase()]);
      setFormTagInput("");
    }
  };

  // Video capture/upload handling
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormVideoBlob(file);
      setFormVideoName(file.name);
      setFormVideoUrl(URL.createObjectURL(file));
    }
  };

  const handleVideoCaptured = (blob: Blob, url: string) => {
    setFormVideoBlob(blob);
    setFormVideoName(`recorded_${Date.now()}.webm`);
    setFormVideoUrl(url);
  };

  // Submit main card trick edit/creation
  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      alert("Please provide any title or prompt for your card trick.");
      return;
    }

    const targetId = editingTrick ? editingTrick.id : `trick-${Date.now()}`;
    const trickData: CardTrick = {
      id: targetId,
      title: formTitle,
      creator: formCreator.trim() || undefined,
      category: formCategory,
      difficulty: formDifficulty,
      effect: formEffect,
      method: formMethod,
      additionalNotes: formNotes,
      gaffs: formGaffs,
      tags: formTags.map(t => t.trim().toLowerCase()),
      videoBlob: formVideoBlob,
      videoUrl: formVideoUrl,
      videoName: formVideoName,
      isFavorite: editingTrick ? editingTrick.isFavorite : false,
      createdAt: editingTrick ? editingTrick.createdAt : new Date().toISOString()
    };

    try {
      await saveTrick(trickData);
      
      // Refresh list
      const freshTricks = await getAllTricks();
      setTricks(freshTricks);
      setSelectedTrickId(targetId);
      setIsFormModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Could not save to local IndexedDB library.");
    }
  };

  // Direct quick trick recorder helper for the active view
  const onCameraFinishedForActive = async (blob: Blob, url: string) => {
    if (!activeTrick) return;
    const updated: CardTrick = {
      ...activeTrick,
      videoBlob: blob,
      videoUrl: url,
      videoName: `practice_${idFriendly(activeTrick.title)}_${Date.now()}.webm`
    };
    await saveTrick(updated);
    setTricks((prev) => prev.map((t) => (t.id === activeTrick.id ? updated : t)));
    setShowCameraInView(false);
    setActiveTab("video");
  };

  // Helper colors
  const getCategoryColor = (category: TrickCategory) => {
    switch (category) {
      case "Sleight of Hand":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/30";
      case "Self-Working":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30";
      case "Mentalism":
        return "bg-purple-500/10 text-purple-400 border border-purple-500/30";
      case "Setup / Stack":
        return "bg-blue-500/10 text-blue-400 border border-blue-500/30";
      case "Gaff / Gimmick":
        return "bg-rose-500/10 text-rose-400 border border-rose-500/30";
      case "Impromptu":
        return "bg-teal-500/10 text-teal-400 border border-teal-500/30";
    }
  };

  const getDifficultyStars = (diff: TrickDifficulty) => {
    const starCount = { Beginner: 1, Intermediate: 2, Advanced: 3, Master: 4 }[diff];
    return (
      <div className="flex gap-0.5 text-yellow-500" title={diff}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${i < starCount ? "fill-yellow-500" : "text-slate-700"}`}
          />
        ))}
      </div>
    );
  };

  const idFriendly = (text: string) => text.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Professional Magic Header bar */}
      <header className="bg-slate-900/95 border-b border-slate-800/80 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-900/20">
              <Layers className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg tracking-tight text-white">Prestige</h1>
                <span className="bg-amber-500/10 text-amber-500 text-[10px] uppercase px-1.5 py-0.5 rounded font-mono border border-amber-500/20">
                  Notebook
                </span>
              </div>
              <p className="text-xs text-slate-400">Magician's Secret Repertory & Sleight Tracker</p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-3 border-l border-slate-800 pl-4 py-1">
              <div>
                <span className="text-slate-500 block">Total Tricks</span>
                <span className="font-mono font-bold text-slate-200">{tricks.length}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Starred</span>
                <span className="font-mono font-bold text-red-400">
                  {tricks.filter((t) => t.isFavorite).length}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Video Practice</span>
                <span className="font-mono font-bold text-blue-400">
                  {tricks.filter((t) => t.videoBlob || t.videoUrl).length}
                </span>
              </div>
            </div>

            <button
              id="coach-toggle-btn"
              onClick={() => setIsCoachOpen(!isCoachOpen)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                isCoachOpen
                  ? "bg-amber-600 text-slate-950"
                  : "bg-slate-800 hover:bg-slate-700/80 text-amber-400 border border-amber-500/20"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Sleight Coach AI</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tab Switcher Sub-Header Bar */}
      <div className="bg-slate-900/40 border-b border-slate-800/80 py-2.5">
        <div className="max-w-7xl mx-auto px-4 flex gap-2">
          <button
            onClick={() => setCurrentTab("library")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              currentTab === "library"
                ? "bg-amber-600 text-slate-950 font-extrabold shadow-md shadow-amber-950/10"
                : "bg-slate-800 hover:bg-slate-700/80 text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Tricks Library</span>
          </button>
          <button
            onClick={() => setCurrentTab("routines")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              currentTab === "routines"
                ? "bg-amber-600 text-slate-950 font-extrabold shadow-md shadow-amber-955/10"
                : "bg-slate-800 hover:bg-slate-700/80 text-slate-400 hover:text-slate-200"
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Practice Routines</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4">
        {currentTab === "library" ? (
          <div className="flex flex-col lg:flex-row gap-6 font-sans">
            {/* LEFT COLUMN: Library Filter & Trick List (Sidebar) */}
        <div className="w-full lg:w-80 flex flex-col gap-4 shrink-0">
          {/* Controls Box */}
          <div className="bg-slate-900/60 border border-slate-850 p-4 rounded-xl flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">REPERTORY FILTERS</span>
              <button
                id="add-trick-btn"
                onClick={() => openFormModal(null)}
                className="flex items-center gap-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
                <span className="text-white">New Trick</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                id="search-tricks-input"
                type="text"
                placeholder="Search effect, method, title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800/80 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg pl-9 pr-4 py-2 text-xs outline-none text-slate-200 transition-colors"
              />
            </div>

            {/* Filters */}
            <div className="space-y-2.5 text-xs">
              {/* Categories Selector */}
              <div>
                <label className="text-slate-500 block mb-1">By Method / Style</label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs outline-none text-slate-350 cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty selector */}
              <div>
                <label className="text-slate-500 block mb-1">Difficulty</label>
                <select
                  id="difficulty-filter"
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs outline-none text-slate-350 cursor-pointer"
                >
                  <option value="All">All Difficulties</option>
                  {DIFFICULTIES.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff}
                    </option>
                  ))}
                </select>
              </div>

              {/* Unique freeform Tag list */}
              {allUniqueTags.length > 0 && (
                <div>
                  <label className="text-slate-500 block mb-1">By Tag</label>
                  <select
                    id="tag-filter"
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs outline-none text-slate-350 cursor-pointer"
                  >
                    <option value="All">All Tags</option>
                    {allUniqueTags.map((t) => (
                      <option key={t} value={t}>
                        #{t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Favorites Toggle */}
              <label className="flex items-center gap-2 cursor-pointer pt-1 text-slate-300">
                <input
                  id="favorite-toggle-checkbox"
                  type="checkbox"
                  checked={showOnlyFavorites}
                  onChange={(e) => setShowOnlyFavorites(e.target.checked)}
                  className="rounded bg-slate-955 border-slate-800 text-amber-500 focus:ring-0"
                />
                <span>Show starred items only</span>
              </label>
            </div>
          </div>

          {/* Trick List */}
          <div className="flex-1 flex flex-col gap-2 max-h-[500px] lg:max-h-[600px] overflow-y-auto pr-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 pl-1">
              Tricks ({filteredTricks.length})
            </span>

            {filteredTricks.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/20 border border-slate-850 rounded-xl">
                <Info className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500">No card tricks match your filters.</p>
              </div>
            ) : (
              filteredTricks.map((trick) => {
                const isSelected = trick.id === selectedTrickId;
                const hasVideo = trick.videoBlob || trick.videoUrl;
                const totalGaffs = trick.gaffs?.length || 0;

                return (
                  <div
                    key={trick.id}
                    onClick={() => {
                      setSelectedTrickId(trick.id);
                      setShowCameraInView(false);
                      setActiveTab("effect");
                    }}
                    className={`p-3.5 rounded-xl cursor-pointer transition-all border text-left ${
                      isSelected
                        ? "bg-slate-900 border-amber-500/80 shadow-md shadow-amber-950/10"
                        : "bg-slate-900/40 border-slate-900 hover:bg-slate-900/80 hover:border-slate-800"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <div className="flex-1 min-w-0 pr-2">
                        <h4 className={`text-xs font-semibold truncate ${isSelected ? "text-amber-400" : "text-slate-100"}`}>
                          {trick.title}
                        </h4>
                        {trick.creator && (
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5 truncate">
                            by {trick.creator}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(trick.id);
                        }}
                        className={`p-1 rounded shrink-0 ${isSelected ? "text-slate-400 hover:text-red-400" : "text-slate-600 hover:text-red-400"}`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            trick.isFavorite ? "fill-red-500 text-red-500" : ""
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 items-center mt-2">
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-850">
                        {trick.category}
                      </span>
                      {hasVideo && (
                        <span className="text-[9px] font-medium text-blue-400 bg-blue-500/10 px-1 py-0.5 rounded border border-blue-500/20 flex items-center gap-0.5">
                          <VideoIcon className="w-2.5 h-2.5" /> Video
                        </span>
                      )}
                      {totalGaffs > 0 && (
                        <span className="text-[9px] font-medium text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                          Gaff: {totalGaffs}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick SLEIGHT REFERENCE SIDEBAR LIBRARY */}
          <div className="bg-slate-900/40 border border-slate-850/80 p-4 rounded-xl text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
              <BookOpen className="w-4 h-4 text-amber-500" /> Sleight Library
            </span>
            <p className="text-[11px] text-slate-400 mb-2">
              Fundamental card sleights used in card magic. Click to study:
            </p>
            <div className="space-y-1">
              {SLEIGHT_DEFINITIONS.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedSleight(s)}
                  className="w-full text-left font-mono text-xs p-1.5 px-2 bg-slate-950/50 hover:bg-slate-800 rounded text-slate-300 hover:text-amber-400 flex items-center justify-between transition-colors border border-slate-850/40"
                >
                  <span>{s.name}</span>
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MIDDLE / RIGHT PANEL: Card Trick Profile Viewer */}
        <div className="flex-1 flex flex-col bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden min-w-[280px]">
          {activeTrick ? (
            <div className="flex-1 flex flex-col">
              {/* Trick Detail Title Banner */}
              <div className="p-6 bg-slate-950 border-b border-slate-850 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getCategoryColor(activeTrick.category)}`}>
                      {activeTrick.category}
                    </span>
                    {getDifficultyStars(activeTrick.difficulty)}
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                    {activeTrick.title}
                    <button
                      onClick={() => handleToggleFavorite(activeTrick.id)}
                      className="p-1 text-slate-500 hover:text-white transition-colors"
                      title="Add to stars"
                    >
                      <Heart className={`w-5 h-5 ${activeTrick.isFavorite ? "fill-red-500 text-red-500" : ""}`} />
                    </button>
                  </h2>
                  {activeTrick.creator && (
                    <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5 py-0.5">
                      <User className="w-3.5 h-3.5 text-amber-500" />
                      <span>Created by <span className="font-semibold text-slate-200">{activeTrick.creator}</span></span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeTrick.tags?.map((tag) => (
                      <span key={tag} className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded-md border border-slate-800">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => openFormModal(activeTrick)}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer border border-slate-700"
                    title="Edit Trick writeup"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(activeTrick.id)}
                    className="flex items-center gap-1 text-slate-400 hover:text-red-400 bg-slate-900 p-1.5 rounded-lg text-xs transition-colors cursor-pointer"
                    title="Delete Trick record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* View Selector Tabs */}
              <div className="bg-slate-950/20 px-6 border-b border-slate-850 flex gap-4">
                {(["effect", "method", "notes", "video"] as const).map((tab) => {
                  const labels = {
                    effect: "✨ The Effect",
                    method: "🤫 The Secret Method",
                    notes: "📖 Performance Notes",
                    video: "📽️ Practice Video"
                  };
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => {
                        setActiveTab(tab);
                        setShowCameraInView(false);
                      }}
                      className={`py-3.5 text-xs font-semibold cursor-pointer border-b-2 tracking-wide transition-all ${
                        active
                          ? "border-amber-500 text-amber-400"
                          : "border-transparent text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {labels[tab]}
                    </button>
                  );
                })}
              </div>

              {/* Tab Display Area */}
              <div className="p-6 md:p-8 flex-1 overflow-y-auto">
                {activeTab === "effect" && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-slate-400 uppercase tracking-wider text-xs font-bold font-mono">
                      <span>Audience Sight of the Miracle</span>
                    </div>
                    <div className="bg-slate-900/60 p-5 rounded-2xl font-serif text-slate-200 shadow-inner border border-slate-850 leading-relaxed text-base">
                      {renderMarkdown(activeTrick.effect)}
                    </div>
                  </div>
                )}

                {activeTab === "method" && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-red-400 uppercase tracking-wider text-xs font-bold font-mono">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Confidential Sleights & Manipulation</span>
                    </div>
                    <div className="bg-slate-950/40 p-5 rounded-2xl border border-red-500/10 shadow-inner">
                      {renderMarkdown(activeTrick.method)}
                    </div>
                  </div>
                )}

                {activeTab === "notes" && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-slate-400 uppercase tracking-wider text-xs font-bold font-mono">
                      <span>Subtleties, Timing, Angle Management & Gaffs</span>
                    </div>

                    {/* Gaffs checklist */}
                    <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl">
                      <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-rose-450 text-rose-400" />
                        Gaffs & Gimmicks Checklist
                      </h4>
                      {activeTrick.gaffs && activeTrick.gaffs.length > 0 ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {activeTrick.gaffs.map((gaff, i) => (
                            <span key={i} className="flex items-center gap-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs px-2.5 py-1 rounded-md">
                              <Check className="w-3.5 h-3.5 text-rose-400" />
                              {gaff}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-500">
                          No special card modifications or gaffs needed. Pure impromptu sleight-work!
                        </p>
                      )}
                    </div>

                    {/* Notes detail Markdown */}
                    <div className="bg-slate-950/30 p-5 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Performance Subtleties</h4>
                      {renderMarkdown(activeTrick.additionalNotes)}
                    </div>
                  </div>
                )}

                {activeTab === "video" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                        Angles & Practice Performance Captured
                      </h3>
                      {!showCameraInView && (
                        <button
                          onClick={() => setShowCameraInView(true)}
                          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <VideoIcon className="w-4 h-4" />
                          <span>Record practice session</span>
                        </button>
                      )}
                    </div>

                    {showCameraInView ? (
                      <CameraRecorder
                        onVideoCaptured={onCameraFinishedForActive}
                        onCancel={() => setShowCameraInView(false)}
                      />
                    ) : videoObjectUrls[activeTrick.id] ? (
                      <div className="max-w-2xl mx-auto space-y-4">
                        <div className="relative aspect-video rounded-xl bg-black border border-slate-800 overflow-hidden shadow-2xl">
                          <video
                            src={videoObjectUrls[activeTrick.id]}
                            controls
                            playsInline
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                          <div>
                            <span className="text-slate-500 block">Practice File Reference:</span>
                            <span className="text-slate-300 font-medium font-mono">{activeTrick.videoName || "saved_performance.webm"}</span>
                          </div>
                          <button
                            onClick={async () => {
                              if (window.confirm("Remove this performance practice video?")) {
                                const updated = { ...activeTrick, videoBlob: null, videoUrl: "" };
                                await saveTrick(updated);
                                setTricks((p) => p.map((t) => (t.id === activeTrick.id ? updated : t)));
                              }
                            }}
                            className="text-slate-500 hover:text-red-400 font-medium"
                          >
                            Remove Video
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-12 border border-dashed border-slate-800 rounded-2xl text-center max-w-lg mx-auto bg-slate-900/10">
                        <VideoIcon className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                        <h4 className="text-sm font-semibold text-slate-300 mb-1">Mirror practice is over.</h4>
                        <p className="text-xs text-slate-500 mb-4 max-w-sm mx-auto">
                          Perform the sleight in front of your device camera to check for flashes, mechanical tells, and smooth transitions! Or upload a performance video.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                          <button
                            onClick={() => setShowCameraInView(true)}
                            className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer inline-flex items-center justify-center gap-1.5"
                          >
                            <VideoIcon className="w-3.5 h-3.5" /> Direct Camera Practice
                          </button>
                          <label className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-750 px-4 py-2 rounded-lg text-xs cursor-pointer inline-flex items-center justify-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Performance File</span>
                            <input
                              type="file"
                              accept="video/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const updated = {
                                    ...activeTrick,
                                    videoBlob: file,
                                    videoName: file.name,
                                    videoUrl: URL.createObjectURL(file)
                                  };
                                  await saveTrick(updated);
                                  setTricks((prev) => prev.map((t) => (t.id === activeTrick.id ? updated : t)));
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500 text-center bg-slate-900/10">
              <Layers className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
              <h3 className="text-base font-semibold text-slate-300 mb-1">Your Stage is Bare</h3>
              <p className="text-xs text-slate-500 max-w-sm">
                Unlock the limits. Select a card trick from the left column, import classic magic pieces, or write new methods with our AI Sleight Assistant!
              </p>
            </div>
          )}
          </div>
          </div>
        ) : (
          <PracticeRoutines
            tricks={tricks}
            onRefreshTricks={async () => {
              const fresh = await getAllTricks();
              setTricks(fresh);
            }}
            videoObjectUrls={videoObjectUrls}
          />
        )}
      </main>

      {/* Floating SLEIGHT REFERENCE LIBRARY DETAIL MODAL */}
      {selectedSleight && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full max-h-[85vh] overflow-y-auto flex flex-col text-left shadow-2xl">
            <div className="p-4 border-b border-slate-805 bg-slate-950 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-500" />
                <span className="font-bold text-sm tracking-wide text-slate-100 font-mono">Mechanical Study: {selectedSleight.name}</span>
              </div>
              <button
                onClick={() => setSelectedSleight(null)}
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block mb-1">
                  {selectedSleight.category} Move
                </span>
                <p className="text-slate-300 text-xs italic leading-relaxed">
                  "{selectedSleight.description}"
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Step-by-step handling</h4>
                <ol className="space-y-2">
                  {selectedSleight.steps.map((step, idx) => (
                    <li key={idx} className="flex gap-2 text-xs leading-relaxed text-slate-300 bg-slate-950/30 p-2 rounded border border-slate-850">
                      <span className="text-amber-500 font-bold font-mono">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {selectedSleight.tips && selectedSleight.tips.length > 0 && (
                <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg text-xs space-y-1">
                  <h5 className="font-semibold text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Professional Execution Tip
                  </h5>
                  <ul className="list-disc list-inside space-y-1 text-slate-350">
                    {selectedSleight.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating SLEIGHT COACH AI PANEL (Overlay drawer) */}
      {isCoachOpen && (
        <div className="fixed top-16 right-0 bottom-0 z-40 bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col w-[360px] animate-in slide-in-from-right duration-200">
          <SleightCoach onClose={() => setIsCoachOpen(false)} />
        </div>
      )}

      {/* DYNAMIC CARD TRICK WRITEUP FORM MODAL (Add/Edit) */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl w-full max-w-3xl flex flex-col text-left shadow-2xl my-8">
            {/* Header */}
            <div className="p-5 border-b border-slate-850 bg-slate-950 flex items-center justify-between rounded-t-2xl">
              <div>
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-505 text-amber-500" />
                  {editingTrick ? "Refine Magic Writeup" : "Log New Card Miracle"}
                </h3>
                <p className="text-xs text-slate-400">Specify effect, method secrets, and technical aspects.</p>
              </div>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Generator Draft bar */}
            {!editingTrick && (
              <div className="p-4 bg-slate-950/60 border-b border-slate-850/8s border-b border-slate-850/60 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-xs text-amber-400 font-semibold">
                  <Sparkles className="w-4 h-4 animate-spin text-amber-500" />
                  <span>Magic Prompt Assistant - Auto Co-Author</span>
                </div>
                <div className="flex gap-2">
                  <input
                    id="ai-prompt-input"
                    type="text"
                    placeholder="Enter an idea (e.g. 'A mentalism color spelling card transposition using a key card')"
                    value={aiIdeaPrompt}
                    onChange={(e) => setAiIdeaPrompt(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 focus:border-amber-500 rounded p-2 text-xs outline-none text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={handleAiGenerate}
                    disabled={aiGenerating}
                    className="bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-bold px-3 py-2 rounded text-xs shrink-0 cursor-pointer"
                  >
                    {aiGenerating ? "Drafting..." : "Generate Draft"}
                  </button>
                </div>
                {aiError && (
                  <p className="text-[10px] text-red-400 mt-1 font-mono">
                    ⚠️ {aiError}
                  </p>
                )}
              </div>
            )}

            {/* Form body */}
            <form onSubmit={handleSaveForm} className="p-6 overflow-y-auto max-h-[70vh] space-y-5">
              {/* Row 1: Title, Creator */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Trick Name</label>
                  <input
                    id="form-title"
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. The Chicago Opener"
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Inventor / Creator</label>
                  <input
                    id="form-creator"
                    type="text"
                    value={formCreator}
                    onChange={(e) => setFormCreator(e.target.value)}
                    placeholder="e.g. Dai Vernon, Ed Marlo, Original, Traditional"
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Row 2: Category, Difficulty */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Method Style</label>
                  <select
                    id="form-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Sleight Difficulty</label>
                  <select
                    id="form-difficulty"
                    value={formDifficulty}
                    onChange={(e) => setFormDifficulty(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500"
                  >
                    {DIFFICULTIES.map((diff) => (
                      <option key={diff} value={diff}>
                        {diff}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Effect */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">
                  The Effect (Audience Perspective)
                </label>
                <textarea
                  id="form-effect"
                  value={formEffect}
                  onChange={(e) => setFormEffect(e.target.value)}
                  rows={4}
                  placeholder="Describe what the spectators observe..."
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500 font-serif leading-relaxed"
                />
              </div>

              {/* Row 3: Secret Method */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">
                  The Secret Method (Mechanics, Sleights, Secret steps)
                </label>
                <textarea
                  id="form-method"
                  value={formMethod}
                  onChange={(e) => setFormMethod(e.target.value)}
                  rows={5}
                  placeholder="Secret mechanical work, setup instructions, double turnovers..."
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500 font-mono"
                />
              </div>

              {/* Row 4: Additional performance notes */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">
                  Performance & Psychological Notes
                </label>
                <textarea
                  id="form-notes"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={3}
                  placeholder="Timing nuances, angles, conversational stories, scripting details..."
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500"
                />
              </div>

              {/* Row 5: Gaffs list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Gaffs & Gimmicks needed</label>
                  <div className="flex gap-2">
                    <input
                      id="form-gaff-input"
                      type="text"
                      placeholder="e.g. Double Backer card"
                      value={formGaffInput}
                      onChange={(e) => setFormGaffInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddGaff();
                        }
                      }}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-250 focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddGaff}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-350 px-3 rounded text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {formGaffs.map((g) => (
                      <span
                        key={g}
                        className="bg-rose-500/10 border border-rose-500/20 text-rose-455 text-rose-400 text-[11px] px-2 py-0.5 rounded flex items-center gap-1"
                      >
                        <span>{g}</span>
                        <button
                          type="button"
                          onClick={() => setFormGaffs(formGaffs.filter((item) => item !== g))}
                          className="text-rose-600 hover:text-white font-bold ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Freeform categories / Tags creator */}
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Routine Tags</label>
                  <div className="flex gap-2">
                    <input
                      id="form-tag-input"
                      type="text"
                      placeholder="e.g. color-change, classic"
                      value={formTagInput}
                      onChange={(e) => setFormTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs outline-none text-slate-255 focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-350 px-3 rounded text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {formTags.map((t) => (
                      <span
                        key={t}
                        className="bg-slate-800 border border-slate-700 text-slate-300 text-[11px] px-2 py-0.5 rounded flex items-center gap-1"
                      >
                        <span>#{t}</span>
                        <button
                          type="button"
                          onClick={() => setFormTags(formTags.filter((item) => item !== t))}
                          className="text-slate-400 hover:text-white font-bold ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 6: Practice Video Attachments */}
              <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1 mb-2.5">
                  <VideoIcon className="w-4 h-4 text-amber-500" /> Performance Practice Video (Optional)
                </span>
                
                <div className="space-y-4">
                  {formVideoUrl ? (
                    <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-2">
                        <VideoIcon className="w-4 h-4 text-emerald-450 text-emerald-400" />
                        <span className="text-xs font-mono text-slate-350 text-slate-300 truncate max-w-sm">
                          {formVideoName || "Video attached"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFormVideoUrl("");
                          setFormVideoBlob(null);
                          setFormVideoName("");
                        }}
                        className="text-xs text-red-400 hover:text-red-300 ml-2"
                      >
                        Discard
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Direct Video recorder tool */}
                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg flex flex-col items-center justify-center text-center">
                          <span className="text-[11px] text-slate-400 font-medium mb-1 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-550 text-amber-400" /> Direct Browser Record
                          </span>
                          <p className="text-[10px] text-slate-500 mb-3 max-w-[200px]">
                            Activate device camera to film sleights directly.
                          </p>
                          <CameraRecorder onVideoCaptured={handleVideoCaptured} />
                        </div>

                        {/* Traditional uploader drop-zone */}
                        <div className="border border-dashed border-slate-800 hover:border-slate-700 rounded-lg bg-slate-900 flex flex-col items-center justify-center p-6 text-center cursor-pointer relative">
                          <Upload className="w-6 h-6 text-slate-600 mb-2" />
                          <span className="text-xs font-semibold text-slate-300 mb-0.5">Performance File Upload</span>
                          <span className="text-[10px] text-slate-500 mb-3">Accepts webm, mp4 files</span>
                          <label className="bg-slate-950 border border-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-md text-xs cursor-pointer inline-block">
                            Choose File
                            <input
                              type="file"
                              accept="video/*"
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="save-trick-button"
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold px-6 py-2 rounded-lg text-xs cursor-pointer shadow-lg shadow-amber-950/20"
                >
                  {editingTrick ? "Save Changes" : "Log Card Trick"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
