import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Copy, Trash2, CheckCircle2, Database, Loader2 } from 'lucide-react';

export function SqlFormatter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const [dialect, setDialect] = useState<'sql' | 'postgresql' | 'mysql'>('sql');
  const [isFormatting, setIsFormatting] = useState(false);

  const handleFormat = async () => {
    if (!input.trim()) {
      setOutput('');
      return;
    }
    setIsFormatting(true);
    try {
      const { format } = await import('sql-formatter');
      const formatted = format(input, {
        language: dialect,
        tabWidth: 2,
        keywordCase: 'upper',
        linesBetweenQueries: 2,
      });
      setOutput(formatted);
    } catch (err: any) {
      setOutput(`Error parsing SQL: ${err.message}`);
    } finally {
      setIsFormatting(false);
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
  };

  return (
    <div className="flex flex-col h-full gap-4 min-h-[600px]">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-canvas p-4 rounded-[8px] border border-hairline shadow-sm">
        <div className="flex items-center gap-4">
          <select 
            value={dialect}
            onChange={(e) => setDialect(e.target.value as any)}
            className="h-8 rounded-[6px] border border-hairline bg-canvas px-2 text-[14px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="sql">Standard SQL</option>
            <option value="postgresql">PostgreSQL</option>
            <option value="mysql">MySQL</option>
          </select>

          <Button onClick={handleFormat} disabled={isFormatting} variant="primary" size="sm" className="gap-2">
            {isFormatting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            {isFormatting ? 'Formatting...' : 'Format SQL'}
          </Button>
          <Button onClick={handleClear} variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>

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
            <span>Input Query</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="SELECT * FROM users WHERE active = true;"
                        className="flex-1 w-full p-4 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-mono text-[13px] text-ink bg-canvas"
            spellCheck={false}
          />
        </div>
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas-soft overflow-hidden shadow-sm">
           <div className="px-4 py-2 bg-canvas-soft-2 border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>Formatted Output</span>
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
