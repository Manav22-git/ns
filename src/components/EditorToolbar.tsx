import React from 'react';
import {
  PREVIEW_PRESETS,
  type ImageLayer,
  type OverlayType,
  type WatchFaceDocument,
} from '../editor/editorTypes';
import { ImageImporter } from './ImageImporter';
import { clampScale, fitImageToCanvas, MAX_IMAGE_SCALE, MIN_IMAGE_SCALE } from '../editor/imageTransforms';

interface EditorToolbarProps {
  doc: WatchFaceDocument;
  onChangeDoc: (updater: (prev: WatchFaceDocument) => WatchFaceDocument) => void;
  onImportImage: (layer: ImageLayer, element: HTMLImageElement) => void;
  onRemoveImage: () => void;
  onAddOverlay: (type: OverlayType) => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  doc,
  onChangeDoc,
  onImportImage,
  onRemoveImage,
  onAddOverlay,
}) => {
  const img = doc.backgroundImage;

  const handlePresetChange = (presetId: string) => {
    const preset = PREVIEW_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChangeDoc((prev) => {
      const scaleX = prev.width > 0 ? preset.width / prev.width : 1;
      const scaleY = prev.height > 0 ? preset.height / prev.height : 1;
      return {
        ...prev,
        presetId: preset.id,
        width: preset.width,
        height: preset.height,
        bezelShape: preset.bezelShape,
        overlays: prev.overlays.map((o) => ({
          ...o,
          x: Math.round(o.x * scaleX),
          y: Math.round(o.y * scaleY),
        })),
      };
    });
  };

  return (
    <aside className="panel" aria-label="Editor tools">
      <h2 className="panel-heading">Face Studio</h2>

      <div className="section-block">
        <label className="field">
          <span className="field-label">Project Name</span>
          <input
            type="text"
            className="input"
            value={doc.name}
            onChange={(e) => onChangeDoc((prev) => ({ ...prev, name: e.target.value }))}
          />
        </label>

        <label className="field">
          <span className="field-label">Preview Canvas Preset</span>
          <select
            className="select"
            value={doc.presetId}
            onChange={(e) => handlePresetChange(e.target.value)}
          >
            {PREVIEW_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Background Fill</span>
          <input
            type="color"
            className="input"
            value={doc.backgroundColor}
            onChange={(e) => onChangeDoc((prev) => ({ ...prev, backgroundColor: e.target.value }))}
          />
        </label>
      </div>

      <ImageImporter
        canvasWidth={doc.width}
        canvasHeight={doc.height}
        hasImage={Boolean(img)}
        currentFileName={img?.fileName}
        onImportImage={onImportImage}
        onRemoveImage={onRemoveImage}
      />

      {img && (
        <div className="section-block">
          <h3 className="section-title">Photo Crop &amp; Transform</h3>
          <div className="btn-row">
            <button
              type="button"
              className="btn"
              onClick={() =>
                onChangeDoc((prev) =>
                  prev.backgroundImage
                    ? {
                        ...prev,
                        backgroundImage: fitImageToCanvas(
                          prev.backgroundImage,
                          prev.width,
                          prev.height,
                          'cover'
                        ),
                      }
                    : prev
                )
              }
            >
              Fit Cover
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                onChangeDoc((prev) =>
                  prev.backgroundImage
                    ? {
                        ...prev,
                        backgroundImage: fitImageToCanvas(
                          prev.backgroundImage,
                          prev.width,
                          prev.height,
                          'contain'
                        ),
                      }
                    : prev
                )
              }
            >
              Fit Contain
            </button>
          </div>

          <label className="field">
            <span className="field-label">
              <span>Zoom</span>
              <span>{img.scale.toFixed(2)}×</span>
            </span>
            <input
              type="range"
              className="input"
              min={MIN_IMAGE_SCALE}
              max={MAX_IMAGE_SCALE}
              step={0.02}
              value={img.scale}
              onChange={(e) => {
                const nextScale = clampScale(Number(e.target.value));
                onChangeDoc((prev) =>
                  prev.backgroundImage
                    ? { ...prev, backgroundImage: { ...prev.backgroundImage, scale: nextScale } }
                    : prev
                );
              }}
            />
          </label>

          <label className="field">
            <span className="field-label">
              <span>Rotation</span>
              <span>{img.rotation}°</span>
            </span>
            <input
              type="range"
              className="input"
              min={-180}
              max={180}
              step={1}
              value={img.rotation}
              onChange={(e) => {
                const nextRotation = Number(e.target.value);
                onChangeDoc((prev) =>
                  prev.backgroundImage
                    ? { ...prev, backgroundImage: { ...prev.backgroundImage, rotation: nextRotation } }
                    : prev
                );
              }}
            />
          </label>
        </div>
      )}

      <div className="section-block">
        <h3 className="section-title">Color Overlay</h3>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={doc.colorOverlay.enabled}
            onChange={(e) =>
              onChangeDoc((prev) => ({
                ...prev,
                colorOverlay: { ...prev.colorOverlay, enabled: e.target.checked },
              }))
            }
          />
          Enable tint overlay
        </label>
        {doc.colorOverlay.enabled && (
          <div className="field-row">
            <label className="field">
              <span className="field-label">Color</span>
              <input
                type="color"
                className="input"
                value={doc.colorOverlay.color}
                onChange={(e) =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    colorOverlay: { ...prev.colorOverlay, color: e.target.value },
                  }))
                }
              />
            </label>
            <label className="field">
              <span className="field-label">Opacity ({Math.round(doc.colorOverlay.opacity * 100)}%)</span>
              <input
                type="range"
                className="input"
                min={0}
                max={0.9}
                step={0.05}
                value={doc.colorOverlay.opacity}
                onChange={(e) =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    colorOverlay: { ...prev.colorOverlay, opacity: Number(e.target.value) },
                  }))
                }
              />
            </label>
          </div>
        )}
      </div>

      <div className="section-block">
        <h3 className="section-title">Add Watch Overlay</h3>
        <div className="btn-row">
          <button type="button" className="btn" onClick={() => onAddOverlay('time')}>
            + Time
          </button>
          <button type="button" className="btn" onClick={() => onAddOverlay('date')}>
            + Date
          </button>
          <button type="button" className="btn" onClick={() => onAddOverlay('text')}>
            + Label
          </button>
          <button type="button" className="btn" onClick={() => onAddOverlay('shape')}>
            + Shape
          </button>
        </div>
      </div>
    </aside>
  );
};
