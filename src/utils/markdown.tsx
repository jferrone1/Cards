import React from "react";

/**
 * A ultra-lightweight, 100% stable, zero-dependency Markdown parser.
 * This converts standard headers, bold, bullet points, and numbered lists into React JSX.
 */
export function renderMarkdown(text: string | undefined): React.ReactNode {
  if (!text) return <p className="text-slate-400 italic">No description provided yet.</p>;

  const lines = text.split("\n");
  
  return (
    <div className="space-y-2 text-slate-300 leading-relaxed text-sm">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // Empty lines
        if (trimmed === "") {
          return <div key={idx} className="h-2" />;
        }

        // Headers: ### Header
        if (trimmed.startsWith("###")) {
          const headerText = trimmed.replace(/^###\s*/, "");
          return (
            <h4 key={idx} className="text-sm font-bold text-amber-400 uppercase tracking-wider mt-4 mb-2">
              {parseInlineMarkdown(headerText)}
            </h4>
          );
        }

        // Headers: ## Header
        if (trimmed.startsWith("##")) {
          const headerText = trimmed.replace(/^##\s*/, "");
          return (
            <h3 key={idx} className="text-base font-semibold text-slate-100 border-b border-slate-800 pb-1 mt-4 mb-2">
              {parseInlineMarkdown(headerText)}
            </h3>
          );
        }

        // Headers: # Header
        if (trimmed.startsWith("#")) {
          const headerText = trimmed.replace(/^#\s*/, "");
          return (
            <h2 key={idx} className="text-lg font-bold text-slate-100 mt-5 mb-2">
              {parseInlineMarkdown(headerText)}
            </h2>
          );
        }

        // Bullet points: - item or * item
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const itemText = trimmed.replace(/^[-*]\s*/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-amber-500 mt-1.5 text-xs shrink-0">•</span>
              <span className="flex-1">{parseInlineMarkdown(itemText)}</span>
            </div>
          );
        }

        // Numbered lists: 1. item
        const numListRegex = /^(\d+)\.\s(.*)/;
        const matchNum = trimmed.match(numListRegex);
        if (matchNum) {
          const num = matchNum[1];
          const itemText = matchNum[2];
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-amber-500 font-mono text-xs shrink-0 mt-0.5">{num}.</span>
              <span className="flex-1">{parseInlineMarkdown(itemText)}</span>
            </div>
          );
        }

        // Standard paragraph
        return (
          <p key={idx} className="text-slate-350">
            {parseInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
}

/**
 * Parses inline bold **text** and `code` backticks.
 */
function parseInlineMarkdown(text: string): React.ReactNode {
  // Regex for **bold**
  const boldRegex = /\*\*(.*?)\*\*/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = boldRegex.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    // Add bold match
    parts.push(
      <strong key={match.index} className="font-semibold text-amber-200">
        {match[1]}
      </strong>
    );
    lastIndex = boldRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  // Handle temporary code backticks if parts are simple strings
  return (
    <>
      {parts.map((part, i) => {
        if (typeof part === "string") {
          const codeRegex = /`(.*?)`/g;
          const subParts: React.ReactNode[] = [];
          let lastSubIndex = 0;
          let subMatch;

          while ((subMatch = codeRegex.exec(part)) !== null) {
            if (subMatch.index > lastSubIndex) {
              subParts.push(part.substring(lastSubIndex, subMatch.index));
            }
            subParts.push(
              <code key={subMatch.index} className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-xs font-mono text-amber-500">
                {subMatch[1]}
              </code>
            );
            lastSubIndex = codeRegex.lastIndex;
          }

          if (lastSubIndex < part.length) {
            subParts.push(part.substring(lastSubIndex));
          }

          return <span key={i}>{subParts}</span>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
