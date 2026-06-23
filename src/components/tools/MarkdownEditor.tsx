import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '../ui/Button';
import {
  Copy,
  Trash2,
  CheckCircle2,
  FileText,
  Download,
  Upload,
  FileCode,
  FileText as FilePdf,
  FileType,
} from 'lucide-react';

const DEFAULT_MARKDOWN = `# Welcome to Markdown Editor

Start typing your markdown here.

## Features

- GitHub Flavored Markdown
- Live preview
- Tables and task lists
- Optional math, syntax highlighting, and Mermaid diagrams
- Export to Markdown, HTML, or PDF
`;

type PluginState = {
  remark: any[];
  rehype: any[];
};

const hasMath = (value: string) => /(^|[^\\])\$\$?[\s\S]*?\$\$?/.test(value);
const hasCodeFence = (value: string) => /```/.test(value);

const Mermaid = ({ children }: { children: string }) => {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [themeVersion, setThemeVersion] = useState(0);
  const idRef = useRef(`mermaid-${Math.random().toString(36).slice(2, 11)}`);

  useEffect(() => {
    const observer = new MutationObserver(() => setThemeVersion((value) => value + 1));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function renderMermaid() {
      try {
        const { default: mermaid } = await import('mermaid');
        const isDark = document.documentElement.classList.contains('dark');

        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'strict',
        });

        const { svg: renderedSvg } = await mermaid.render(idRef.current, children);
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvg('');
          setError(err instanceof Error ? err.message : 'Failed to render diagram');
        }
      }
    }

    renderMermaid();
    return () => {
      cancelled = true;
    };
  }, [children, themeVersion]);

  if (error) {
    return <div className="text-red-500 p-4 bg-red-50 rounded border border-red-200">{error}</div>;
  }

  return (
    <div
      className="mermaid-diagram flex justify-center mb-4"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

export function MarkdownEditor() {
  const [input, setInput] = useState(DEFAULT_MARKDOWN);
  const [copied, setCopied] = useState(false);
  const [plugins, setPlugins] = useState<PluginState>({ remark: [], rehype: [] });
  const [highlightPlugin, setHighlightPlugin] = useState<any | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const needsMath = useMemo(() => hasMath(input), [input]);
  const needsHighlight = useMemo(() => hasCodeFence(input), [input]);

  useEffect(() => {
    const saved = localStorage.getItem('markdown-editor-content');
    if (saved) {
      setInput(saved);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('markdown-editor-content', input);
  }, [input]);

  useEffect(() => {
    let cancelled = false;

    if (!needsMath) {
      setPlugins((current) => ({ ...current, remark: [], rehype: [] }));
      return;
    }

    async function loadMathPlugins() {
      const [remarkMathModule, rehypeKatexModule] = await Promise.all([
        import('remark-math'),
        import('rehype-katex'),
        import('katex/dist/katex.min.css'),
      ]);

      if (!cancelled) {
        setPlugins((current) => ({
          ...current,
          remark: [remarkMathModule.default],
          rehype: [rehypeKatexModule.default],
        }));
      }
    }

    loadMathPlugins();
    return () => {
      cancelled = true;
    };
  }, [needsMath]);

  useEffect(() => {
    let cancelled = false;

    if (!needsHighlight) {
      setHighlightPlugin(null);
      return;
    }

    async function loadHighlightPlugin() {
      const [rehypeHighlightModule] = await Promise.all([
        import('rehype-highlight'),
        import('highlight.js/styles/github.css'),
        import('highlight.js/styles/github-dark.css'),
      ]);

      if (!cancelled) {
        setHighlightPlugin(() => rehypeHighlightModule.default);
      }
    }

    loadHighlightPlugin();
    return () => {
      cancelled = true;
    };
  }, [needsHighlight]);

  const remarkPlugins = useMemo(() => [remarkGfm, ...plugins.remark], [plugins.remark]);
  const rehypePlugins = useMemo(
    () => [...plugins.rehype, ...(highlightPlugin ? [highlightPlugin] : [])],
    [plugins.rehype, highlightPlugin]
  );

  const handleCopy = async () => {
    if (!input) return;
    await navigator.clipboard.writeText(input);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    const shouldClear = window.confirm('Are you sure you want to clear the content?');
    if (shouldClear) {
      setInput('');
    }
  };

  const exportMarkdown = () => {
    const blob = new Blob([input], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'document.md';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportHTML = () => {
    const preview = previewRef.current;
    if (!preview) return;

    const htmlContent = preview.innerHTML;
    const fullHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Markdown Document</title>
  <style>
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
    pre { background: #f4f4f4; padding: 10px; border-radius: 4px; overflow-x: auto; }
    code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f4f4f4; }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;

    const blob = new Blob([fullHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'document.html';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    const preview = previewRef.current;
    if (!preview) return;

    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      const canvas = await html2canvas(preview, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save('document.pdf');
    } catch {
      window.alert('Failed to export PDF. Please try again.');
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (readerEvent) => {
      const content = readerEvent.target?.result as string;

      if (file.name.endsWith('.html')) {
        const { default: TurndownService } = await import('turndown');
        const turndown = new TurndownService();
        setInput(turndown.turndown(content));
      } else {
        setInput(content);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const wordCount = input.trim().split(/\s+/).filter((word) => word.length > 0).length;
  const charCount = input.length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="flex flex-col h-full gap-4 min-h-[60vh] sm:min-h-[70vh] md:min-h-[500px]">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-canvas p-3 rounded-[8px] border border-hairline shadow-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.txt,.html"
            onChange={handleImport}
            className="hidden"
            aria-label="Import Markdown or HTML file"
          />
          <Button onClick={() => fileInputRef.current?.click()} variant="secondary" size="sm" className="gap-1">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Import</span>
          </Button>

          <div className="flex items-center gap-1">
            <Button onClick={exportMarkdown} variant="secondary" size="sm" className="gap-1" aria-label="Export Markdown">
              <FileType className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">MD</span>
            </Button>
            <Button onClick={exportHTML} variant="secondary" size="sm" className="gap-1" aria-label="Export HTML">
              <FileCode className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">HTML</span>
            </Button>
            <Button onClick={exportPDF} variant="secondary" size="sm" className="gap-1" aria-label="Export PDF">
              <FilePdf className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">PDF</span>
            </Button>
          </div>

          <Button onClick={handleClear} variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50">
            <Trash2 className="w-4 h-4 mr-1" aria-hidden="true" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
        </div>

        <div className="flex items-center gap-2 text-[11px] sm:text-[12px] text-mute font-mono" aria-live="polite">
          <span>Words: {wordCount}</span>
          <span className="hidden sm:inline">Chars: {charCount}</span>
          <span className="hidden md:inline">Reading: {readingTime} min</span>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={handleCopy} disabled={!input} variant="secondary" size="sm" className="gap-1">
            {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-[50vh] sm:min-h-[60vh]">
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas overflow-hidden shadow-sm">
          <div className="px-3 py-2 bg-canvas-soft border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4" aria-hidden="true" />
              Markdown
            </span>
          </div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Write your markdown here..."
            aria-label="Markdown input"
            className="flex-1 w-full p-3 sm:p-4 resize-y min-h-[40vh] sm:min-h-[50vh] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-mono text-[12px] sm:text-[13px] text-ink bg-canvas"
            spellCheck={false}
          />
        </div>

        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas-soft overflow-hidden shadow-sm">
          <div className="px-3 py-2 bg-canvas-soft-2 border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span>Preview</span>
          </div>
          <div
            ref={previewRef}
            className="flex-1 w-full p-3 sm:p-4 overflow-auto text-[13px] sm:text-[14px] text-ink bg-canvas-soft min-h-[40vh] sm:min-h-[50vh]
              [&>h1]:text-[22px] sm:[&>h1]:text-[28px] [&>h1]:font-semibold [&>h1]:mb-3 sm:[&>h1]:mb-4 [&>h1]:mt-4 sm:[&>h1]:mt-6 [&>h1:first-child]:mt-0
              [&>h2]:text-[18px] sm:[&>h2]:text-[22px] [&>h2]:font-semibold [&>h2]:mb-2 sm:[&>h2]:mb-3 [&>h2]:mt-3 sm:[&>h2]:mt-5
              [&>h3]:text-[16px] sm:[&>h3]:text-[18px] [&>h3]:font-semibold [&>h3]:mb-1 sm:[&>h3]:mb-2 [&>h3]:mt-2 sm:[&>h3]:mt-4
              [&>p]:mb-2 sm:[&>p]:mb-3 [&>p]:leading-relaxed
              [&>ul]:list-disc [&>ul]:pl-5 sm:[&>ul]:pl-6 [&>ul]:mb-2 sm:[&>ul]:mb-3
              [&>ol]:list-decimal [&>ol]:pl-5 sm:[&>ol]:pl-6 [&>ol]:mb-2 sm:[&>ol]:mb-3
              [&>li]:mb-0.5 sm:[&>li]:mb-1
              [&_a]:text-link [&_a]:hover:text-link-deep [&_a]:underline
              [&_code]:bg-canvas-soft-2 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-[4px] [&_code]:text-[12px] sm:[&_code]:text-[13px] [&_code]:font-mono
              [&_pre]:bg-canvas-soft-2 [&_pre]:p-3 sm:[&_pre]:p-4 [&_pre]:rounded-[8px] [&_pre]:overflow-x-auto [&_pre]:mb-2 sm:[&_pre]:mb-3
              [&_pre_code]:bg-transparent [&_pre_code]:p-0
              [&>blockquote]:border-l-4 [&>blockquote]:border-hairline-strong [&>blockquote]:pl-3 sm:[&>blockquote]:pl-4 [&>blockquote]:text-body [&>blockquote]:mb-2 sm:[&>blockquote]:mb-3
              [&_table]:w-full [&_table]:border-collapse [&_table]:mb-2 sm:[&_table]:mb-3
              [&_th]:border [&_th]:border-hairline [&_th]:px-2 sm:[&_th]:px-3 [&_th]:py-1 sm:[&_th]:py-2 [&_th]:bg-canvas-soft-2
              [&_td]:border [&_td]:border-hairline [&_td]:px-2 sm:[&_td]:px-3 [&_td]:py-1 sm:[&_td]:py-2
              [&_.mermaid-diagram]:flex [&_.mermaid-diagram]:justify-center [&_.mermaid-diagram]:mb-3 sm:[&_.mermaid-diagram]:mb-4
              [&_.mermaid-diagram_svg]:max-w-full"
          >
            <ReactMarkdown
              remarkPlugins={remarkPlugins}
              rehypePlugins={rehypePlugins}
              components={{
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const code = String(children).replace(/\n$/, '');

                  if (match && match[1] === 'mermaid') {
                    return <Mermaid>{code}</Mermaid>;
                  }

                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {input}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}