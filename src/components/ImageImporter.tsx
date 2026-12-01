import React, { useRef, useState } from 'react';
import type { ImageLayer } from '../editor/editorTypes';
import { computeCoverScale } from '../editor/imageTransforms';

interface ImageImporterProps {
  canvasWidth: number;
  canvasHeight: number;
  hasImage: boolean;
  currentFileName?: string;
  onImportImage: (layer: ImageLayer, element: HTMLImageElement) => void;
  onRemoveImage: () => void;
}

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB guard for browser memory

export const ImageImporter: React.FC<ImageImporterProps> = ({
  canvasWidth,
  canvasHeight,
  hasImage,
  currentFileName,
  onImportImage,
  onRemoveImage,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPEG, WebP, etc.).');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Image is larger than 20 MB. Please choose a smaller photo.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setError('Could not read the selected image file.');
    };
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setError('Could not decode the selected image.');
        return;
      }

      const img = new Image();
      img.onerror = () => {
        setError('Browser could not decode this image format.');
      };
      img.onload = () => {
        const scale = computeCoverScale(img.naturalWidth, img.naturalHeight, canvasWidth, canvasHeight);
        onImportImage(
          {
            dataUrl,
            fileName: file.name,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            scale,
            offsetX: 0,
            offsetY: 0,
            rotation: 0,
          },
          img
        );
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div className="section-block">
      <h3 className="section-title">Background Photo</h3>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        aria-label="Import photo from device"
      />
      <div className="btn-row">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => inputRef.current?.click()}
        >
          {hasImage ? 'Replace Photo' : 'Import Photo'}
        </button>
        {hasImage && (
          <button type="button" className="btn btn-danger" onClick={onRemoveImage}>
            Remove
          </button>
        )}
      </div>
      {currentFileName && (
        <p className="muted-note">Loaded locally: {currentFileName}</p>
      )}
      {error && (
        <p className="muted-note" style={{ color: 'var(--danger)' }} role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
