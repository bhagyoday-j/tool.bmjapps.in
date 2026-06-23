import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Copy, Trash2, CheckCircle2, XCircle, FileJson } from 'lucide-react';

export function JsonFormatter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFormat = () => {
    if (!input.trim()) {
      setOutput('');
      setError(null);
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Invalid JSON');
    }
  };

  const handleMinify = () => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Invalid JSON');
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
    setError(null);
  };

  return (
    <div className="flex flex-col h-full gap-4 min-h-[600px]">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-canvas p-4 rounded-[8px] border border-hairline shadow-sm">
        <div className="flex items-center gap-2">
          <Button onClick={handleFormat} variant="primary" size="sm" className="gap-2">
            <FileJson className="w-4 h-4" />
            Format
          </Button>
          <Button onClick={handleMinify} variant="secondary" size="sm">
            Minify
          </Button>
          <Button onClick={handleClear} variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>
        
        {error ? (
          <div className="flex items-center gap-2 text-red-500 text-[14px] font-medium bg-red-50 px-3 py-1.5 rounded-full">
            <XCircle className="w-4 h-4" />
            {error}
          </div>
        ) : output && !error ? (
          <div className="flex items-center gap-2 text-[#0070f3] text-[14px] font-medium bg-[#0070f3]/10 px-3 py-1.5 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
            Valid JSON
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <Button onClick={handleCopy} disabled={!output} variant="secondary" size="sm" className="gap-2">
            {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Output'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-[500px]">
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas overflow-hidden shadow-sm">
          <div className="px-4 py-2 bg-canvas-soft border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>Input</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your JSON here..."
                        className="flex-1 w-full p-4 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-mono text-[13px] text-ink bg-canvas"
            spellCheck={false}
          />
        </div>
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas-soft overflow-hidden shadow-sm relative">
           <div className="px-4 py-2 bg-canvas-soft-2 border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>Output</span>
          </div>
          <textarea
            value={output}
            readOnly
            className="flex-1 w-full p-4 resize-none focus:outline-none font-mono text-[13px] text-ink bg-canvas-soft"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}
