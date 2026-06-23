import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '../ui/Button';
import { Copy, Trash2, ArrowRightLeft, CheckCircle2, XCircle } from 'lucide-react';

export function CsvToJson() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [hasHeader, setHasHeader] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleConvert = useCallback(async () => {
    if (!input.trim()) {
      setOutput('');
      setError(null);
      return;
    }

    try {
      const Papa = await import('papaparse');
      Papa.default.parse(input, {
        header: hasHeader,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            setError(results.errors[0].message);
          } else {
            setOutput(JSON.stringify(results.data, null, 2));
            setError(null);
          }
        },
        error: (err: any) => {
          setError(err.message || 'Error parsing CSV');
        }
      });
    } catch (err: any) {
      setError(err.message || 'Error parsing CSV');
    }
  }, [input, hasHeader]);

  // Debounced auto-convert on input change or header toggle
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (input) {
        handleConvert();
      } else {
        setOutput('');
        setError(null);
      }
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [input, hasHeader, handleConvert]);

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
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={hasHeader} 
              onChange={(e) => setHasHeader(e.target.checked)}
              className="w-4 h-4 rounded border-hairline text-ink focus:ring-primary accent-primary"
            />
            <span className="text-[14px] font-medium text-ink">First row is header</span>
          </label>
          <div className="w-px h-6 bg-hairline"></div>
          <Button onClick={handleClear} variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 gap-2">
            <Trash2 className="w-4 h-4" />
            Clear
          </Button>
        </div>
        
        {error ? (
          <div className="flex items-center gap-2 text-red-500 text-[14px] font-medium bg-red-50 px-3 py-1.5 rounded-full">
            <XCircle className="w-4 h-4" />
            {error}
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <Button onClick={handleCopy} disabled={!output} variant="secondary" size="sm" className="gap-2">
            {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy JSON'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-[500px]">
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas overflow-hidden shadow-sm relative">
          <div className="px-4 py-2 bg-canvas-soft border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>CSV Input</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="id,name,email&#10;1,John Doe,john@example.com&#10;2,Jane Smith,jane@example.com"
                        className="flex-1 w-full p-4 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-mono text-[13px] text-ink bg-canvas"
            spellCheck={false}
          />
        </div>

        {/* Center Icon on desktop */}
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-canvas border border-hairline rounded-full shadow-sm items-center justify-center text-mute">
          <ArrowRightLeft className="w-5 h-5" />
        </div>

        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas-soft overflow-hidden shadow-sm">
           <div className="px-4 py-2 bg-canvas-soft-2 border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>JSON Output</span>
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
