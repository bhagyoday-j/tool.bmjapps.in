import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '../ui/Button';
import { Columns, Eraser } from 'lucide-react';

export function TextComparison() {
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [diffMode, setDiffMode] = useState<'words' | 'chars' | 'lines'>('words');
  const [diffModule, setDiffModule] = useState<typeof import('diff') | null>(null);

  // Load diff module only when both inputs have content (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (original && modified) {
        import('diff').then(setDiffModule);
      }
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [original, modified]);

  const differences = useMemo(() => {
    if (!diffModule || (!original && !modified)) return [];
    if (diffMode === 'words') return diffModule.diffWords(original, modified);
    if (diffMode === 'chars') return diffModule.diffChars(original, modified);
    return diffModule.diffLines(original, modified);
  }, [original, modified, diffMode, diffModule]);

  const handleClear = () => {
    setOriginal('');
    setModified('');
  };

  return (
    <div className="flex flex-col h-full gap-4 min-h-[600px]">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-canvas p-4 rounded-[8px] border border-hairline shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex bg-canvas-soft p-1 rounded-[6px] border border-hairline">
            <button
              onClick={() => setDiffMode('words')}
              className={`px-3 py-1.5 text-[14px] font-medium rounded-[4px] transition-colors ${diffMode === 'words' ? 'bg-canvas shadow-sm border border-hairline text-ink' : 'text-mute hover:text-ink'}`}
            >
              Words
            </button>
            <button
              onClick={() => setDiffMode('chars')}
              className={`px-3 py-1.5 text-[14px] font-medium rounded-[4px] transition-colors ${diffMode === 'chars' ? 'bg-canvas shadow-sm border border-hairline text-ink' : 'text-mute hover:text-ink'}`}
            >
              Characters
            </button>
            <button
              onClick={() => setDiffMode('lines')}
              className={`px-3 py-1.5 text-[14px] font-medium rounded-[4px] transition-colors ${diffMode === 'lines' ? 'bg-canvas shadow-sm border border-hairline text-ink' : 'text-mute hover:text-ink'}`}
            >
              Lines
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={handleClear} variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 gap-2">
            <Eraser className="w-4 h-4" />
            Clear All
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas overflow-hidden shadow-sm h-[300px] md:h-auto">
          <div className="px-4 py-2 bg-canvas-soft border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>Original Text</span>
          </div>
          <textarea
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            placeholder="Paste your original text here..."
                        className="flex-1 w-full p-4 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-mono text-[13px] text-ink bg-canvas"
            spellCheck={false}
          />
        </div>
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas overflow-hidden shadow-sm h-[300px] md:h-auto">
           <div className="px-4 py-2 bg-canvas-soft border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>Modified Text</span>
          </div>
          <textarea
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            placeholder="Paste your modified text here..."
                        className="flex-1 w-full p-4 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-mono text-[13px] text-ink bg-canvas"
            spellCheck={false}
          />
        </div>
      </div>

      {differences.length > 0 && (
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas overflow-hidden shadow-sm mt-4">
          <div className="px-4 py-3 bg-canvas-soft border-b border-hairline text-[14px] font-medium text-ink flex items-center gap-2">
            <Columns className="w-4 h-4" /> Difference Result
          </div>
          <div className="p-4 font-mono text-[14px] whitespace-pre-wrap break-words leading-relaxed">
            {differences.map((part, index) => {
              const colorClass = part.added ? 'bg-green-100 text-green-800' : part.removed ? 'bg-red-100 text-red-800 line-through opacity-70' : 'text-body';
              return (
                <span key={index} className={`rounded-[2px] ${colorClass}`}>
                  {part.value}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
