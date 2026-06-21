import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '../ui/Button';
import { Input, Label } from '../ui/Input';
import { Download, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

export function QrGenerator() {
  const [value, setValue] = useState('https://tools.bmjapps.com');
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState('#171717');
  const [bgColor, setBgColor] = useState('#ffffff');
  
  const qrRef = useRef<SVGSVGElement>(null);

  const downloadSVG = () => {
    if (!qrRef.current) return;
    const svgData = new XMLSerializer().serializeToString(qrRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qrcode.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadPNG = () => {
    if (!qrRef.current) return;
    const svgData = new XMLSerializer().serializeToString(qrRef.current);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = size;
      canvas.height = size;
      if (ctx) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = 'qrcode.png';
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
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
          className="p-4 rounded-[8px] border border-hairline mb-8 bg-canvas flex items-center justify-center transition-all"
          style={{ backgroundColor: bgColor }}
        >
          {value ? (
            <QRCodeSVG 
              value={value} 
              size={size} 
              fgColor={fgColor} 
              bgColor={bgColor} 
              level="H"
              includeMargin={false}
              ref={qrRef}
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
          <Button onClick={downloadPNG} disabled={!value} variant="primary" className="flex-1 gap-2">
            <Download className="w-4 h-4" />
            Download PNG
          </Button>
          <Button onClick={downloadSVG} disabled={!value} variant="secondary" className="flex-1 gap-2">
            <ImageIcon className="w-4 h-4" />
            Download SVG
          </Button>
        </div>
      </div>
    </div>
  );
}
