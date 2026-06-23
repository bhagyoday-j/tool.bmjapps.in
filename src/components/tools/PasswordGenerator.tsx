import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '../ui/Button';
import { Input, Label } from '../ui/Input';
import { Copy, RefreshCw, CheckCircle2, ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+~`|}{[]:;?><,./-=';

export function PasswordGenerator() {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [copied, setCopied] = useState(false);

  const generatePassword = useCallback(() => {
    let charset = '';
    if (includeUppercase) charset += UPPERCASE;
    if (includeLowercase) charset += LOWERCASE;
    if (includeNumbers) charset += NUMBERS;
    if (includeSymbols) charset += SYMBOLS;

    if (charset === '') {
      setPassword('');
      return;
    }

    let newPassword = '';
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      newPassword += charset[array[i] % charset.length];
    }
    setPassword(newPassword);
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const handleCopy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const calculateStrength = () => {
    let score = 0;
    if (length > 8) score += 1;
    if (length >= 12) score += 1;
    if (length >= 16) score += 1;
    if (includeUppercase) score += 1;
    if (includeNumbers) score += 1;
    if (includeSymbols) score += 1;

    if (score <= 2) return { label: 'Weak', color: 'text-red-500', icon: <ShieldAlert className="w-5 h-5 text-red-500" /> };
    if (score <= 4) return { label: 'Medium', color: 'text-yellow-500', icon: <Shield className="w-5 h-5 text-yellow-500" /> };
    return { label: 'Strong', color: 'text-green-500', icon: <ShieldCheck className="w-5 h-5 text-green-500" /> };
  };

  const strength = calculateStrength();

  return (
    <div className="flex flex-col gap-8 w-full">
      <div className="flex flex-col gap-4">
        <div className="relative w-full">
          <Input 
            readOnly 
            value={password}
            className="h-20 text-[24px] md:text-[32px] font-mono tracking-wider pr-[140px] text-center"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <Button onClick={handleCopy} variant="secondary" size="sm" className="gap-2" aria-label="Copy password">
              {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </Button>
            <Button onClick={generatePassword} variant="primary" size="sm" aria-label="Regenerate password">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {password && (
          <div className="flex items-center justify-center gap-2">
            {strength.icon}
            <span className={`text-[14px] font-medium ${strength.color}`}>
              {strength.label} Password
            </span>
          </div>
        )}
      </div>

      <div className="bg-canvas p-6 rounded-[12px] border border-hairline shadow-sm flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Label className="text-[16px]">Password Length</Label>
            <span className="text-[18px] font-mono font-medium text-ink">{length}</span>
          </div>
          <input 
            type="range" 
            min="6" 
            max="128" 
            value={length} 
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full h-2 bg-hairline rounded-lg appearance-none cursor-pointer accent-primary"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-3 p-3 rounded-[8px] border border-hairline cursor-pointer hover:bg-canvas-soft transition-colors">
            <input 
              type="checkbox" 
              checked={includeUppercase} 
              onChange={(e) => setIncludeUppercase(e.target.checked)}
              className="w-4 h-4 rounded border-hairline text-ink focus:ring-primary accent-primary"
            />
            <span className="text-[14px] font-medium text-ink">Uppercase (A-Z)</span>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-[8px] border border-hairline cursor-pointer hover:bg-canvas-soft transition-colors">
            <input 
              type="checkbox" 
              checked={includeLowercase} 
              onChange={(e) => setIncludeLowercase(e.target.checked)}
              className="w-4 h-4 rounded border-hairline text-ink focus:ring-primary accent-primary"
            />
            <span className="text-[14px] font-medium text-ink">Lowercase (a-z)</span>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-[8px] border border-hairline cursor-pointer hover:bg-canvas-soft transition-colors">
            <input 
              type="checkbox" 
              checked={includeNumbers} 
              onChange={(e) => setIncludeNumbers(e.target.checked)}
              className="w-4 h-4 rounded border-hairline text-ink focus:ring-primary accent-primary"
            />
            <span className="text-[14px] font-medium text-ink">Numbers (0-9)</span>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-[8px] border border-hairline cursor-pointer hover:bg-canvas-soft transition-colors">
            <input 
              type="checkbox" 
              checked={includeSymbols} 
              onChange={(e) => setIncludeSymbols(e.target.checked)}
              className="w-4 h-4 rounded border-hairline text-ink focus:ring-primary accent-primary"
            />
            <span className="text-[14px] font-medium text-ink">Symbols (!@#$%)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
