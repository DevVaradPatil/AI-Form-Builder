'use client';

import { useState } from 'react';
import { themePresets, ThemePreset, getThemeById } from '@/data/themes';
import { Palette, Check } from 'lucide-react';

interface ThemeSelectorProps {
  selectedThemeId?: string;
  onThemeChange: (themeId: string) => void;
  className?: string;
}

export default function ThemeSelector({ selectedThemeId = 'default', onThemeChange, className = '' }: ThemeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedTheme = getThemeById(selectedThemeId);

  const handleThemeSelect = (themeId: string) => {
    onThemeChange(themeId);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-[14px] bg-white border border-gray-300 rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
      >
        <Palette className={`w-4 h-4 ${selectedTheme.colors.tertiary}`} />
        <span className="text-sm font-medium text-gray-700">{selectedTheme.name}</span>
        <div className="flex space-x-1">
          <div className={`w-2 h-2 rounded-full ${selectedTheme.colors.primary}`} />
          <div className={`w-2 h-2 rounded-full ${selectedTheme.colors.secondary}`} />
        </div>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 p-3 min-w-[280px]">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
              Themes
            </div>
            <div className="grid grid-cols-4 gap-2">
              {themePresets.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleThemeSelect(theme.id)}
                  className={`relative p-3 rounded-lg border-2 hover:border-gray-300 transition-all duration-200 hover:scale-105 hover:shadow-sm ${
                    selectedThemeId === theme.id 
                      ? 'border-blue-500 bg-blue-50 shadow-sm' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                  title={theme.name}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div className="flex space-x-1">
                      <div className={`w-3.5 h-3.5 rounded-full ${theme.colors.primary} shadow-sm`} />
                      <div className={`w-3.5 h-3.5 rounded-full ${theme.colors.secondary} shadow-sm`} />
                      <div className={`w-3.5 h-3.5 rounded-full ${theme.colors.accent} shadow-sm`} />
                    </div>
                    <span className="text-xs font-semibold text-gray-700 truncate w-full text-center">
                      {theme.name}
                    </span>
                  </div>
                  {selectedThemeId === theme.id && (
                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center shadow-md">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
