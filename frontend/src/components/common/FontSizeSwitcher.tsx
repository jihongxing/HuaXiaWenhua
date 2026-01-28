import { useState } from 'react';
import { useSettingsStore } from '@/store/settingsStore';

const fontSizes = [
  { value: 'small', label: 'A', size: 'text-sm' },
  { value: 'normal', label: 'A', size: 'text-base' },
  { value: 'large', label: 'A', size: 'text-lg' },
  { value: 'xlarge', label: 'A', size: 'text-xl' },
] as const;

export default function FontSizeSwitcher() {
  const { fontSize, setFontSize } = useSettingsStore();
  const [isOpen, setIsOpen] = useState(false);

  const handleFontSizeChange = (size: typeof fontSize) => {
    setFontSize(size);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-1 p-2 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
        title="字体大小"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-32 bg-[var(--color-bg-primary)] rounded-lg shadow-lg border border-[var(--color-border)] py-2 z-50">
          {fontSizes.map((size) => (
            <button
              key={size.value}
              onClick={() => handleFontSizeChange(size.value)}
              className={`w-full text-left px-4 py-2 flex items-center justify-between hover:bg-[var(--color-bg-secondary)] ${
                fontSize === size.value ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'
              }`}
            >
              <span className={size.size}>{size.label}</span>
              {fontSize === size.value && (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
