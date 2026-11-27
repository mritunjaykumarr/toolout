'use client';

import React, { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { Upload, FileUp, AlertCircle, X } from 'lucide-react';

export interface DropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSizeBytes?: number;
  currentFileName?: string;
  currentFileSize?: number;
  onClear?: () => void;
  title?: string;
  helperText?: string;
  acceptedFormatsText?: string;
  maxSizeText?: string;
  disabled?: boolean;
}

export function Dropzone({
  onFileSelect,
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  maxSizeBytes = 10 * 1024 * 1024,
  currentFileName,
  currentFileSize,
  onClear,
  title = 'Upload photo or document',
  helperText = 'Drag & drop your file here, or click to browse',
  acceptedFormatsText = 'JPG, PNG, WebP up to 10MB',
  maxSizeText,
  disabled = false,
}: DropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const processFile = (file: File) => {
    setErrorMessage(null);
    if (file.size > maxSizeBytes) {
      setErrorMessage(`File is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max limit is ${(maxSizeBytes / 1024 / 1024).toFixed(0)}MB.`);
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`group relative w-full flex flex-col items-center justify-center p-8 rounded-2xl cursor-pointer text-center transition-all duration-150 outline-none
          ${
            isDragOver
              ? 'bg-[var(--accent-soft)] border-2 border-solid border-[var(--accent)]'
              : 'bg-[var(--surface-2)] border-2 border-dashed border-[var(--border-soft)] hover:border-[var(--border)] hover:bg-[var(--surface)]'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2'}
        `}
        style={{
          boxShadow: isDragOver ? '4px 4px 0 var(--accent)' : 'none',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
          aria-label={title}
        />

        {/* Selected file preview pill or Upload Prompt */}
        {currentFileName ? (
          <div className="flex items-center gap-3 bg-[var(--surface)] border border-[var(--border-soft)] px-4 py-2.5 rounded-xl shadow-xs">
            <FileUp className="w-5 h-5 text-[var(--accent)] shrink-0" />
            <div className="text-left">
              <p className="text-sm font-semibold text-[var(--text)] line-clamp-1 max-w-[240px]">
                {currentFileName}
              </p>
              {currentFileSize && (
                <p className="text-xs text-[var(--text-3)] font-mono">
                  {formatBytes(currentFileSize)}
                </p>
              )}
            </div>
            {onClear && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="p-1 rounded-lg hover:bg-[var(--surface-2)] text-[var(--text-3)] hover:text-[var(--text)] transition-colors ml-1"
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="w-14 h-14 rounded-2xl bg-[var(--surface)] border border-[var(--border-soft)] flex items-center justify-center mb-3 shadow-xs group-hover:scale-105 transition-transform duration-150">
              <Upload className="w-6 h-6 text-[var(--accent)]" />
            </div>
            <h4 className="text-base font-semibold text-[var(--text)] mb-1">
              {title}
            </h4>
            <p className="text-xs sm:text-sm text-[var(--text-2)] mb-2 max-w-sm">
              {helperText}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--text-3)]">
              <span>{acceptedFormatsText}</span>
              {maxSizeText && (
                <>
                  <span>•</span>
                  <span>Max: {maxSizeText}</span>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {errorMessage && (
        <div className="mt-2.5 flex items-center gap-2 text-xs text-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 rounded-lg border border-[var(--border-soft)]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
