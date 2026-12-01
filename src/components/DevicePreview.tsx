import React, { useEffect, useRef } from 'react';
import type { WatchFaceDocument } from '../editor/editorTypes';
import { renderWatchFaceToCanvas } from '../editor/canvasRenderer';

interface DevicePreviewProps {
  doc: WatchFaceDocument;
  loadedImage: HTMLImageElement | null;
  clipToBezel: boolean;
  onToggleClipToBezel: (value: boolean) => void;
  onPanImage: (deltaX: number, deltaY: number) => void;
}

export const DevicePreview: React.FC<DevicePreviewProps> = ({
  doc,
  loadedImage,
  clipToBezel,
  onToggleClipToBezel,
  onPanImage,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderWatchFaceToCanvas(canvas, doc, loadedImage, { clipToBezel });
  }, [doc, loadedImage, clipToBezel]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!doc.backgroundImage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || !doc.backgroundImage) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? doc.width / rect.width : 1;
    const scaleY = rect.height > 0 ? doc.height / rect.height : 1;
    const dx = (e.clientX - dragRef.current.lastX) * scaleX;
    const dy = (e.clientY - dragRef.current.lastY) * scaleY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    if (dx !== 0 || dy !== 0) {
      onPanImage(dx, dy);
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <section className="panel preview-stage" aria-label="Watch face preview">
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="panel-heading">Device Preview</h2>
        <span className="muted-note">
          {doc.width} × {doc.height} px (unverified preset)
        </span>
      </div>

      <div className={`watch-bezel watch-bezel--${doc.bezelShape}`}>
        <canvas
          ref={canvasRef}
          className="preview-canvas"
          width={doc.width}
          height={doc.height}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Watch face canvas preview. Drag to reposition background photo."
        />
      </div>

      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={clipToBezel}
            onChange={(e) => onToggleClipToBezel(e.target.checked)}
          />
          Clip preview to bezel shape
        </label>
        <span className="muted-note">
          {doc.backgroundImage ? 'Tip: drag on canvas to reposition photo' : 'Import a photo or customize overlays'}
        </span>
      </div>
    </section>
  );
};
