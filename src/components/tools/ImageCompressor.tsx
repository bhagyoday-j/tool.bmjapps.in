import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Label } from '../ui/Input';
import { UploadCloud, Download, Image as ImageIcon, ArrowRight, Loader2 } from 'lucide-react';

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function ImageCompressor() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [originalUrl, compressedUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file (JPG, PNG, WEBP).');
        return;
      }
      // Revoke old URLs before setting new ones
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
      
      setOriginalFile(file);
      setOriginalUrl(URL.createObjectURL(file));
      setCompressedFile(null);
      setCompressedUrl(null);
      setError(null);
    }
  };

  const handleCompress = async () => {
    if (!originalFile) return;
    setIsCompressing(true);
    setError(null);

    const options = {
      maxSizeMB: 5,
      maxWidthOrHeight: maxWidth,
      useWebWorker: true,
      initialQuality: quality,
    };

    try {
      const imageCompression = await import('browser-image-compression');
      const compressed = await imageCompression.default(originalFile, options);
      
      // Revoke old compressed URL before setting new one
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
      
      setCompressedFile(compressed);
      setCompressedUrl(URL.createObjectURL(compressed));
    } catch (err: any) {
      setError(err.message || 'Error compressing image');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDownload = () => {
    if (!compressedFile || !compressedUrl) return;
    const link = document.createElement('a');
    link.href = compressedUrl;
    link.download = `compressed_${originalFile?.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {!originalFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex flex-col items-center justify-center py-24 px-6 border-2 border-dashed border-hairline rounded-[12px] bg-canvas cursor-pointer hover:bg-canvas-soft hover:border-hairline-strong transition-all group"
        >
          <div className="w-16 h-16 rounded-full bg-canvas-soft-2 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8 text-ink" />
          </div>
          <h3 className="text-[20px] font-medium text-ink mb-2">Click to upload image</h3>
          <p className="text-[14px] text-mute">Supports JPG, PNG, WEBP (Max 50MB)</p>
          <input 
            type="file" 
            accept="image/png, image/jpeg, image/webp" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Original Image */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-medium text-ink flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> Original
                </h3>
                <span className="text-[14px] font-mono text-mute bg-hairline px-2 py-0.5 rounded">
                  {formatBytes(originalFile.size)}
                </span>
              </div>
              <div className="relative aspect-video rounded-[8px] border border-hairline overflow-hidden bg-canvas-soft flex items-center justify-center">
                <img src={originalUrl!} alt="Original" className="max-w-full max-h-full object-contain" />
              </div>
            </div>

            {/* Compressed Image */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-medium text-ink flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> Compressed
                </h3>
                {compressedFile && (
                  <span className="text-[14px] font-mono text-green-600 bg-green-50 px-2 py-0.5 rounded flex items-center gap-2">
                    {formatBytes(compressedFile.size)}
                    <span className="text-[12px] opacity-70">
                      (-{((originalFile.size - compressedFile.size) / originalFile.size * 100).toFixed(1)}%)
                    </span>
                  </span>
                )}
              </div>
              <div className="relative aspect-video rounded-[8px] border border-hairline overflow-hidden bg-canvas-soft flex items-center justify-center">
                {isCompressing ? (
                  <div className="flex flex-col items-center gap-3 text-mute">
                    <Loader2 className="w-8 h-8 animate-spin text-ink" />
                    <span className="text-[14px]">Compressing...</span>
                  </div>
                ) : compressedUrl ? (
                  <img src={compressedUrl} alt="Compressed" className="max-w-full max-h-full object-contain" />
                ) : (
                  <span className="text-[14px] text-mute">Ready to compress</span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-canvas p-6 rounded-[12px] border border-hairline shadow-sm flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 flex flex-col gap-4 w-full">
              <div className="flex items-center justify-between">
                <Label>Quality Level</Label>
                <span className="text-[14px] font-mono font-medium text-ink">{Math.round(quality * 100)}%</span>
              </div>
              <input 
                type="range" 
                min="0.1" 
                max="1.0" 
                step="0.1"
                value={quality} 
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full h-2 bg-hairline rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

             <div className="flex-1 flex flex-col gap-4 w-full">
              <div className="flex items-center justify-between">
                <Label>Max Width/Height (px)</Label>
                <span className="text-[14px] font-mono font-medium text-ink">{maxWidth}px</span>
              </div>
              <input 
                type="range" 
                min="500" 
                max="4000" 
                step="100"
                value={maxWidth} 
                onChange={(e) => setMaxWidth(Number(e.target.value))}
                className="w-full h-2 bg-hairline rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              {!compressedFile ? (
                <Button onClick={handleCompress} disabled={isCompressing} variant="primary" className="w-full md:w-auto gap-2">
                  <ArrowRight className="w-4 h-4" />
                  Compress
                </Button>
              ) : (
                <Button onClick={handleDownload} variant="primary" className="w-full md:w-auto gap-2">
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              )}
              <Button onClick={() => { 
                if (originalUrl) URL.revokeObjectURL(originalUrl);
                if (compressedUrl) URL.revokeObjectURL(compressedUrl);
                setOriginalFile(null); 
                setCompressedFile(null); 
                setOriginalUrl(null);
                setCompressedUrl(null);
              }} variant="secondary" className="w-full md:w-auto">
                Reset
              </Button>
            </div>
          </div>
          
          {error && (
            <div className="p-4 bg-red-50 text-red-500 rounded-[8px] text-[14px] font-medium text-center">
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
