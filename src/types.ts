export type TrickCategory =
  | "Sleight of Hand"
  | "Self-Working"
  | "Mentalism"
  | "Setup / Stack"
  | "Gaff / Gimmick"
  | "Impromptu";

export type TrickDifficulty = "Beginner" | "Intermediate" | "Advanced" | "Master";

export interface CardTrick {
  id: string;
  title: string;
  creator?: string; // Original creator/inventor of the trick (e.g. Dai Vernon, Ed Marlo)
  category: TrickCategory;
  difficulty: TrickDifficulty;
  effect: string; // What the audience sees (Markdown supported)
  method: string; // The secret mechanical work (Markdown supported)
  additionalNotes: string; // Handling, timing, performance considerations
  gaffs: string[]; // Dynamic checklist of gimmicks needed (like "Double Backer", "Short card")
  videoBlob?: Blob | null; // Natively stored video performance
  videoUrl?: string; // YouTube, vimeo or web link OR object URL generated on current session
  videoName?: string; // Filename of user-uploaded file for reference
  createdAt: string; // Date of entry
  isFavorite: boolean;
  tags: string[]; // Freeform trick tags (e.g., "impromptu", "sandwich", "color change")
}

export interface CoachMessage {
  role: "user" | "model";
  parts: Array<{ text: string }>;
}

export interface SleightDefinition {
  name: string;
  description: string;
  steps: string[];
  tips: string[];
  category: "Control" | "Count" | "False Cut / Shuffle" | "Palm / Steal" | "Double Lift";
}

export interface PracticeRoutine {
  id: string;
  title: string;
  description: string;
  trickIds: string[]; // Consecutive order of card trick IDs
  createdAt: string;
  targetDurationMinutes?: number; // Estimated duration for the routine practice
}

