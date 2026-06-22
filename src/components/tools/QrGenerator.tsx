import React, { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { Button } from '../ui/Button';
import { Input, Label } from '../ui/Input';
import { Download, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

const MIN_EXPORT_SIZE = 1024;
const QR_LEVEL = 'H' as const;
const QR_MARGIN = 4;

type QrRenderProps = {
  value: string;
  size: number;
  fgColor: string;
  bgColor: string;
};

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function renderQrCanvas({ value, size, fgColor, bgColor }: QrRenderProps): Promise<Blob | null> {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    container.setAttribute('aria-hidden', 'true');
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    document.body.appendChild(container);

    const root = createRoot(container);

    const cleanup = () => {
      root.unmount();
      container.remove();
    };

    const ExportCanvas = () => {
      const canvasRef = useRef<HTMLCanvasElement>(null);

      useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
          resolve(null);
          cleanup();
          return;
        }

        requestAnimationFrame(() => {
          canvas.toBlob((blob) => {
            resolve(blob);
            cleanup();
          }, 'image/png');
        });
      }, []);

      return (
        <QRCodeCanvas
          ref={canvasRef}
          value={value}
          size={size}
          fgColor={fgColor}
          bgColor={bgColor}
          level={QR_LEVEL}
          marginSize={QR_MARGIN}
        />
      );
    };

    root.render(<ExportCanvas />);
  });
}

function renderQrSvg({ value, size, fgColor, bgColor }: QrRenderProps): Promise<string | null> {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    container.setAttribute('aria-hidden', 'true');
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    document.body.appendChild(container);

    const root = createRoot(container);

    const cleanup = () => {
      root.unmount();
      container.remove();
    };

    const ExportSvg = () => {
      const svgRef = useRef<SVGSVGElement>(null);

      useEffect(() => {
        const svg = svgRef.current;
        if (!svg) {
          resolve(null);
          cleanup();
          return;
        }

        requestAnimationFrame(() => {
          const clone = svg.cloneNode(true) as SVGSVGElement;
          clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
          clone.setAttribute('width', String(size));
          clone.setAttribute('height', String(size));
          resolve(new XMLSerializer().serializeToString(clone));
          cleanup();
        });
      }, []);

      return (
        <QRCodeSVG
          ref={svgRef}
          value={value}
          size={size}
          fgColor={fgColor}
          bgColor={bgColor}
          level={QR_LEVEL}
          marginSize={QR_MARGIN}
        />
      );
    };

    root.render(<ExportSvg />);
  });
}

export function QrGenerator() {
  const [value, setValue] = useState('https://tools.bmjapps.in');
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState('#171717');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [isDownloading, setIsDownloading] = useState(false);

  const qrKey = `${value}|${size}|${fgColor}|${bgColor}`;

  const downloadSVG = async () => {
    if (!value.trim() || isDownloading) return;

    setIsDownloading(true);
    try {
      const svgData = await renderQrSvg({ value, size, fgColor, bgColor });
      if (!svgData) return;

      downloadBlob(new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' }), 'qrcode.svg');
    } finally {
      setIsDownloading(false);
    }
  };

  const downloadPNG = async () => {
    if (!value.trim() || isDownloading) return;

    setIsDownloading(true);
    try {
      const exportSize = Math.max(size * 4, MIN_EXPORT_SIZE);
      const blob = await renderQrCanvas({ value, size: exportSize, fgColor, bgColor });
      if (!blob) return;

      downloadBlob(blob, 'qrcode.png');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label>Content (URL or Text)</Label>
          <div className="relative">
            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mute" />
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter text or URL..."
              className="pl-9"
            />
          </div>
        </div>

        <div className="bg-canvas p-6 rounded-[12px] border border-hairline shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <Label>Size (px)</Label>
              <span className="text-[14px] font-mono font-medium text-ink">{size}x{size}</span>
            </div>
            <input
              type="range"
              min="128"
              max="512"
              step="32"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full h-2 bg-hairline rounded-lg appearance-none cursor-pointer accent-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Foreground Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                />
                <span className="text-[14px] font-mono uppercase text-body">{fgColor}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Background Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                />
                <span className="text-[14px] font-mono uppercase text-body">{bgColor}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center p-8 bg-canvas rounded-[12px] border border-hairline shadow-sm">
        <div
          className="p-4 rounded-[8px] border border-hairline mb-8 flex items-center justify-center transition-all"
          style={{ backgroundColor: bgColor }}
        >
          {value.trim() ? (
            <QRCodeSVG
              key={qrKey}
              value={value}
              size={size}
              fgColor={fgColor}
              bgColor={bgColor}
              level={QR_LEVEL}
              marginSize={QR_MARGIN}
            />
          ) : (
            <div
              style={{ width: size, height: size }}
              className="flex items-center justify-center border-2 border-dashed border-hairline text-mute text-[14px]"
            >
              Enter content
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 w-full">
          <Button
            onClick={downloadPNG}
            disabled={!value.trim() || isDownloading}
            variant="primary"
            className="flex-1 gap-2"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </Button>
          <Button
            onClick={downloadSVG}
            disabled={!value.trim() || isDownloading}
            variant="secondary"
            className="flex-1 gap-2"
          >
            <ImageIcon className="w-4 h-4" />
            Download SVG
          </Button>
        </div>
      </div>
    </div>
  );
}
