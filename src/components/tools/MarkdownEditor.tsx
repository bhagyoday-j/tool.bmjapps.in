import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import mermaid from 'mermaid';
import TurndownService from 'turndown';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Button } from '../ui/Button';
import {
  Copy,
  Trash2,
  CheckCircle2,
  FileText,
  Download,
  Upload,
  FileJson,
  FileCode,
  FileText as FilePdf,
  FileType
} from 'lucide-react';
import 'highlight.js/styles/github.css';
import 'highlight.js/styles/github-dark.css';
import 'katex/dist/katex.min.css';

// Custom Mermaid component
const Mermaid = ({ children }: { children: string }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef(`mermaid-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    const render = async () => {
      try {
        const { svg: renderedSvg } = await mermaid.render(idRef.current, children);
        setSvg(renderedSvg);
        setError(null);
      } catch (e) {
        console.error('Mermaid rendering error:', e);
        setError(e instanceof Error ? e.message : 'Failed to render diagram');
      }
    };
    render();
  }, [children]);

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
  const [input, setInput] = useState(`# Welcome to Markdown Editor

Start typing your markdown here!

## Features

- **Bold** and *italic* text
- Lists (ordered and unordered)
- Links and images
- Code blocks with syntax highlighting
- Tables
- Math formulas with KaTeX
- Diagrams with Mermaid
- And much more!

### Example Code
\`\`\`javascript
function hello() {
  console.log('Hello, World!');
}
\`\`\`

### Example Math
Inline math: $E = mc^2$

Block math:
$$
\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}
$$

### Example Mermaid Diagram
\`\`\`mermaid
sequenceDiagram
    Alice->>Bob: Hello Bob, how are you?
    Bob-->>John: How about you John?
    Bob--x Alice: I am good thanks!
    Bob-x John: I am good thanks!
    Note right of John: Bob thinks a long\\nlong time, so long\\nthat the text does\\nnot fit on a row.
    Bob-->Alice: Checking with John...
    Alice->John: Yes... John, how are you?
\`\`\`

### Example Table
| Feature | Status |
|---------|--------|
| Markdown | ✅ |
| Live Preview | ✅ |
| Copy to Clipboard | ✅ |
| Export/Import | ✅ |
| Local Storage | ✅ |
`);

  const [copied, setCopied] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const [mermaidInitialized, setMermaidInitialized] = useState(false);

  // Load from localStorage, initialize Mermaid, and handle dark mode on mount (client-side only)
  useEffect(() => {
    const saved = localStorage.getItem('markdown-editor-content');
    if (saved) {
      setInput(saved);
    }
    
    if (!mermaidInitialized) {
      const isDark = document.documentElement.classList.contains('dark');
      mermaid.initialize({
        startOnLoad: false,
        theme: isDark ? 'dark' : 'default',
        securityLevel: 'loose'
      });
      setMermaidInitialized(true);
    }

    // Watch for dark mode changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          mermaid.initialize({
            startOnLoad: false,
            theme: isDark ? 'dark' : 'default',
            securityLevel: 'loose'
          });
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, [mermaidInitialized]);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('markdown-editor-content', input);
  }, [input]);

  const handleCopy = async () => {
    if (!input) return;
    await navigator.clipboard.writeText(input);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear the content?')) {
      setInput('');
    }
  };

  // Export functions
  const exportMarkdown = () => {
    const blob = new Blob([input], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportHTML = () => {
    const preview = previewRef.current;
    if (!preview) return;
    const htmlContent = preview.innerHTML;
    const fullHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Markdown Document</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
    pre { background: #f4f4f4; padding: 10px; border-radius: 4px; overflow-x: auto; }
    code { font-family: monospace; }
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
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    const preview = previewRef.current;
    if (!preview) return;
    try {
      const canvas = await html2canvas(preview, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4'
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
    } catch (e) {
      console.error('PDF export error:', e);
      alert('Failed to export PDF. Please try again.');
    }
  };

  // Import functions
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (file.name.endsWith('.html')) {
        const turndown = new TurndownService();
        setInput(turndown.turndown(content));
      } else {
        setInput(content);
      }
    };
    reader.readAsText(file);
  };

  // Calculate word count, character count, reading time
  const wordCount = input.trim().split(/\s+/).filter(word => word.length > 0).length;
  const charCount = input.length;
  const readingTime = Math.ceil(wordCount / 200); // ~200 words per minute

  return (
    <div className="flex flex-col h-full gap-4 min-h-[60vh] sm:min-h-[70vh] md:min-h-[500px]">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-canvas p-3 rounded-[8px] border border-hairline shadow-sm">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Import */}
          <label className="cursor-pointer">
            <input type="file" accept=".md,.txt,.html" onChange={handleImport} className="hidden" />
            <Button variant="secondary" size="sm" className="gap-1">
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Import</span>
            </Button>
          </label>

          {/* Export */}
          <div className="flex items-center gap-1">
            <Button onClick={exportMarkdown} variant="secondary" size="sm" className="gap-1">
              <FileType className="w-4 h-4" />
              <span className="hidden sm:inline">MD</span>
            </Button>
            <Button onClick={exportHTML} variant="secondary" size="sm" className="gap-1">
              <FileCode className="w-4 h-4" />
              <span className="hidden sm:inline">HTML</span>
            </Button>
            <Button onClick={exportPDF} variant="secondary" size="sm" className="gap-1">
              <FilePdf className="w-4 h-4" />
              <span className="hidden sm:inline">PDF</span>
            </Button>
          </div>

          {/* Clear */}
          <Button onClick={handleClear} variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50">
            <Trash2 className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-2 text-[11px] sm:text-[12px] text-mute font-mono">
          <span>Words: {wordCount}</span>
          <span className="hidden sm:inline">Chars: {charCount}</span>
          <span className="hidden md:inline">Reading: {readingTime} min</span>
        </div>

        {/* Copy */}
        <div className="flex items-center gap-2">
          <Button onClick={handleCopy} disabled={!input} variant="secondary" size="sm" className="gap-1">
            {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-[50vh] sm:min-h-[60vh]">
        {/* Editor */}
        <div className="flex flex-col border border-hairline rounded-[8px] bg-canvas overflow-hidden shadow-sm">
          <div className="px-3 py-2 bg-canvas-soft border-b border-hairline text-[12px] font-mono text-mute flex justify-between items-center">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Markdown
            </span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write your markdown here..."
            className="flex-1 w-full p-3 sm:p-4 resize-y min-h-[40vh] sm:min-h-[50vh] focus:outline-none font-mono text-[12px] sm:text-[13px] text-ink bg-canvas"
            spellCheck={false}
          />
        </div>

        {/* Preview */}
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
              [&>a]:text-link [&>a]:hover:text-link-deep [&>a]:underline
              [&>code]:bg-canvas-soft-2 [&>code]:px-1.5 [&>code]:py-0.5 [&>code]:rounded-[4px] [&>code]:text-[12px] sm:[&>code]:text-[13px] [&>code]:font-mono
              [&>pre]:bg-canvas-soft-2 [&>pre]:p-3 sm:[&>pre]:p-4 [&>pre]:rounded-[8px] [&>pre]:overflow-x-auto [&>pre]:mb-2 sm:[&>pre]:mb-3
              [&>pre>code]:bg-transparent [&>pre>code]:p-0
              [&>blockquote]:border-l-4 [&>blockquote]:border-hairline-strong [&>blockquote]:pl-3 sm:[&>blockquote]:pl-4 [&>blockquote]:text-body [&>blockquote]:mb-2 sm:[&>blockquote]:mb-3
              [&>table]:w-full [&>table]:border-collapse [&>table]:mb-2 sm:[&>table]:mb-3
              [&>th]:border [&>th]:border-hairline [&>th]:px-2 sm:[&>th]:px-3 [&>th]:py-1 sm:[&>th]:py-2 [&>th]:bg-canvas-soft-2
              [&>td]:border [&>td]:border-hairline [&>td]:px-2 sm:[&>td]:px-3 [&>td]:py-1 sm:[&>td]:py-2
              [&_.mermaid-diagram]:flex [&_.mermaid-diagram]:justify-center [&_.mermaid-diagram]:mb-3 sm:[&_.mermaid-diagram]:mb-4
              [&_.mermaid-diagram_svg]:max-w-full"
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex, rehypeHighlight]}
              components={{
                code({ node, className, children, ...props }) {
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
                }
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
