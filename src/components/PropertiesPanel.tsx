import React from 'react';
import type { OverlayElement, TextAlignMode, WatchFaceDocument } from '../editor/editorTypes';

interface PropertiesPanelProps {
  doc: WatchFaceDocument;
  selectedOverlayId: string | null;
  onSelectOverlay: (id: string | null) => void;
  onUpdateOverlay: (id: string, updater: (prev: OverlayElement) => OverlayElement) => void;
  onDeleteOverlay: (id: string) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  doc,
  selectedOverlayId,
  onSelectOverlay,
  onUpdateOverlay,
  onDeleteOverlay,
}) => {
  const selected = doc.overlays.find((o) => o.id === selectedOverlayId) ?? null;

  return (
    <div className="section-block">
      <h3 className="section-title">Overlays ({doc.overlays.length})</h3>
      <div className="layer-list">
        {doc.overlays.length === 0 && (
          <p className="muted-note">No overlays yet. Add Time, Date, Label, or Shape from the left panel.</p>
        )}
        {doc.overlays.map((overlay) => {
          const isActive = overlay.id === selectedOverlayId;
          return (
            <div key={overlay.id} className={`layer-item ${isActive ? 'layer-item--active' : ''}`}>
              <button
                type="button"
                className="layer-select-btn"
                onClick={() => onSelectOverlay(overlay.id)}
              >
                {overlay.label} ({overlay.type})
              </button>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onUpdateOverlay(overlay.id, (prev) => ({ ...prev, visible: !prev.visible }))
                }
                aria-label={`${overlay.visible ? 'Hide' : 'Show'} ${overlay.label}`}
              >
                {overlay.visible ? 'Visible' : 'Hidden'}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => onDeleteOverlay(overlay.id)}
                aria-label={`Delete ${overlay.label}`}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      {selected && (
        <div className="section-block" style={{ marginTop: '0.4rem' }}>
          <h4 className="section-title">Selected: {selected.label}</h4>

          <div className="btn-row">
            <button
              type="button"
              className="btn"
              onClick={() =>
                onUpdateOverlay(selected.id, (prev) => ({
                  ...prev,
                  x: Math.round(doc.width / 2),
                }))
              }
            >
              Center X
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                onUpdateOverlay(selected.id, (prev) => ({
                  ...prev,
                  y: Math.round(doc.height / 2),
                }))
              }
            >
              Center Y
            </button>
          </div>

          <div className="field-row">
            <label className="field">
              <span className="field-label">X ({Math.round(selected.x)})</span>
              <input
                type="range"
                className="input"
                min={0}
                max={doc.width}
                value={selected.x}
                onChange={(e) =>
                  onUpdateOverlay(selected.id, (prev) => ({ ...prev, x: Number(e.target.value) }))
                }
              />
            </label>
            <label className="field">
              <span className="field-label">Y ({Math.round(selected.y)})</span>
              <input
                type="range"
                className="input"
                min={0}
                max={doc.height}
                value={selected.y}
                onChange={(e) =>
                  onUpdateOverlay(selected.id, (prev) => ({ ...prev, y: Number(e.target.value) }))
                }
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span className="field-label">Color</span>
              <input
                type="color"
                className="input"
                value={selected.color}
                onChange={(e) =>
                  onUpdateOverlay(selected.id, (prev) => ({ ...prev, color: e.target.value }))
                }
              />
            </label>
            <label className="field">
              <span className="field-label">Opacity ({Math.round(selected.opacity * 100)}%)</span>
              <input
                type="range"
                className="input"
                min={0.1}
                max={1}
                step={0.05}
                value={selected.opacity}
                onChange={(e) =>
                  onUpdateOverlay(selected.id, (prev) => ({ ...prev, opacity: Number(e.target.value) }))
                }
              />
            </label>
          </div>

          {selected.type === 'time' && (
            <label className="field">
              <span className="field-label">Time Format</span>
              <select
                className="select"
                value={selected.format}
                onChange={(e) =>
                  onUpdateOverlay(selected.id, (prev) =>
                    prev.type === 'time'
                      ? { ...prev, format: e.target.value as '24h' | '12h' }
                      : prev
                  )
                }
              >
                <option value="24h">24-hour (14:30)</option>
                <option value="12h">12-hour (2:30 PM)</option>
              </select>
            </label>
          )}

          {selected.type === 'date' && (
            <label className="field">
              <span className="field-label">Date Format</span>
              <select
                className="select"
                value={selected.format}
                onChange={(e) =>
                  onUpdateOverlay(selected.id, (prev) =>
                    prev.type === 'date'
                      ? { ...prev, format: e.target.value as 'MMM DD' | 'DD/MM' | 'DDD, MMM D' }
                      : prev
                  )
                }
              >
                <option value="DDD, MMM D">TUE, DEC 1</option>
                <option value="MMM DD">DEC 01</option>
                <option value="DD/MM">01/12</option>
              </select>
            </label>
          )}

          {selected.type === 'text' && (
            <label className="field">
              <span className="field-label">Label Text</span>
              <input
                type="text"
                className="input"
                maxLength={32}
                value={selected.content}
                onChange={(e) =>
                  onUpdateOverlay(selected.id, (prev) =>
                    prev.type === 'text' ? { ...prev, content: e.target.value } : prev
                  )
                }
              />
            </label>
          )}

          {(selected.type === 'time' || selected.type === 'date' || selected.type === 'text') && (
            <div className="field-row">
              <label className="field">
                <span className="field-label">Size ({selected.fontSize}px)</span>
                <input
                  type="range"
                  className="input"
                  min={12}
                  max={96}
                  value={selected.fontSize}
                  onChange={(e) =>
                    onUpdateOverlay(selected.id, (prev) =>
                      prev.type !== 'shape' ? { ...prev, fontSize: Number(e.target.value) } : prev
                    )
                  }
                />
              </label>
              <label className="field">
                <span className="field-label">Align</span>
                <select
                  className="select"
                  value={selected.align}
                  onChange={(e) =>
                    onUpdateOverlay(selected.id, (prev) =>
                      prev.type !== 'shape'
                        ? { ...prev, align: e.target.value as TextAlignMode }
                        : prev
                    )
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>
            </div>
          )}

          {selected.type === 'shape' && (
            <>
              <div className="field-row">
                <label className="field">
                  <span className="field-label">Shape</span>
                  <select
                    className="select"
                    value={selected.shapeKind}
                    onChange={(e) =>
                      onUpdateOverlay(selected.id, (prev) =>
                        prev.type === 'shape'
                          ? { ...prev, shapeKind: e.target.value as 'rect' | 'circle' | 'ring' }
                          : prev
                      )
                    }
                  >
                    <option value="rect">Rectangle</option>
                    <option value="circle">Circle</option>
                    <option value="ring">Ring</option>
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Size ({selected.width}px)</span>
                  <input
                    type="range"
                    className="input"
                    min={16}
                    max={doc.width}
                    value={selected.width}
                    onChange={(e) => {
                      const size = Number(e.target.value);
                      onUpdateOverlay(selected.id, (prev) =>
                        prev.type === 'shape' ? { ...prev, width: size, height: size } : prev
                      );
                    }}
                  />
                </label>
              </div>
              {selected.shapeKind !== 'ring' && (
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={selected.filled}
                    onChange={(e) =>
                      onUpdateOverlay(selected.id, (prev) =>
                        prev.type === 'shape' ? { ...prev, filled: e.target.checked } : prev
                      )
                    }
                  />
                  Filled shape
                </label>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
