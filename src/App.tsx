import React, { useState, useRef } from 'react';
import { removeBackground } from '@imgly/background-removal';
import { Upload, Trash2, Scissors, Printer, Loader2, Type } from 'lucide-react';
import './App.css';

interface StickerData {
  id: string;
  type: 'image' | 'text';
  content: string; // URL for image, Text for text sticker
  color?: string; // Optional color for text stickers
  outlineColor: string; // Color for the sticker border/outline
  x: number;
  y: number;
  width: number;
  height: number;
  isProcessing: boolean;
}

type HandleType = 'move' | 'e' | 's' | 'se';

const App: React.FC = () => {
  const [stickers, setStickers] = useState<StickerData[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  // Interaction State
  const dragInfo = useRef<{
    id: string;
    offsetX: number;
    offsetY: number;
    type: HandleType;
    startWidth: number;
    startHeight: number;
    startX: number;
    startY: number;
  } | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const paperWidthPx = paperRef.current?.offsetWidth || 794;
        const initialWidth = (5 / 21) * paperWidthPx;
        const aspectRatio = img.width / img.height;
        
        const newSticker: StickerData = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'image',
          content: url,
          outlineColor: '#ffffff',
          x: 40 + Math.random() * 20,
          y: 40 + Math.random() * 20,
          width: initialWidth,
          height: initialWidth / aspectRatio,
          isProcessing: false,
        };
        setStickers((prev) => [...prev, newSticker]);
      };
      img.src = url;
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddText = () => {
    const paperWidthPx = paperRef.current?.offsetWidth || 794;
    const initialWidth = (6 / 21) * paperWidthPx;
    const initialHeight = (2 / 21) * paperWidthPx;

    const newSticker: StickerData = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'text',
      content: 'YOUR TEXT HERE',
      color: '#000000',
      outlineColor: '#ffffff',
      x: 100,
      y: 100,
      width: initialWidth,
      height: initialHeight,
      isProcessing: false,
    };
    setStickers((prev) => [...prev, newSticker]);
    setActiveId(newSticker.id);
  };

  const handlePointerDown = (e: React.PointerEvent, id: string, type: HandleType) => {
    const sticker = stickers.find(s => s.id === id);
    if (!sticker) return;

    setActiveId(id);
    
    dragInfo.current = {
      id,
      type,
      offsetX: e.clientX - sticker.x,
      offsetY: e.clientY - sticker.y,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: sticker.width,
      startHeight: sticker.height,
    };

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    e.stopPropagation();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragInfo.current) return;
    const { id, type, offsetX, offsetY, startX, startY, startWidth, startHeight } = dragInfo.current;
    
    setStickers((prev) => prev.map((s) => {
      if (s.id !== id) return s;

      if (type === 'move') {
        return {
          ...s,
          x: e.clientX - offsetX,
          y: e.clientY - offsetY,
        };
      } else {
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        let newWidth = s.width;
        let newHeight = s.height;

        if (type === 'e' || type === 'se') {
          newWidth = Math.max(20, startWidth + deltaX);
        }
        if (type === 's' || type === 'se') {
          newHeight = Math.max(20, startHeight + deltaY);
        }

        return {
          ...s,
          width: newWidth,
          height: newHeight,
        };
      }
    }));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragInfo.current) return;
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    dragInfo.current = null;
  };

  const removeSticker = (id: string) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const handleRemoveBackground = async (id: string) => {
    const sticker = stickers.find((s) => s.id === id);
    if (!sticker || sticker.type !== 'image' || sticker.isProcessing) return;

    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isProcessing: true } : s))
    );

    try {
      const blob = await removeBackground(sticker.content);
      const newUrl = URL.createObjectURL(blob);
      setStickers((prev) =>
        prev.map((s) => (s.id === id ? { ...s, content: newUrl, isProcessing: false } : s))
      );
    } catch (error) {
      console.error('Background removal failed:', error);
      setStickers((prev) =>
        prev.map((s) => (s.id === id ? { ...s, isProcessing: false } : s))
      );
    }
  };

  const updateTextContent = (id: string, text: string) => {
    setStickers(prev => prev.map(s => s.id === id ? { ...s, content: text } : s));
  };

  const pxToCm = (px: number) => {
    const paperWidthPx = paperRef.current?.offsetWidth || 794;
    return ((px / paperWidthPx) * 21).toFixed(1);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Sticker Printing Layout Tool</h1>
        <div className="controls">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            ref={fileInputRef}
          />
          <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={18} />
            Upload Images
          </button>
          <button className="btn btn-primary" onClick={handleAddText}>
            <Type size={18} />
            Add Text
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={18} />
            Print to A4
          </button>
        </div>
      </header>

      <main className="workspace">
        <div className="a4-paper" ref={paperRef}>
          {stickers.map((sticker) => (
            <div
              key={sticker.id}
              className={`sticker-wrapper ${activeId === sticker.id ? 'active' : ''}`}
              style={{
                left: `${sticker.x}px`,
                top: `${sticker.y}px`,
                width: `${sticker.width}px`,
                height: `${sticker.height}px`,
                '--sticker-outline': sticker.outlineColor,
              } as React.CSSProperties}
              onPointerDown={(e) => handlePointerDown(e, sticker.id, 'move')}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            >
              <div className="sticker-container">
                {sticker.type === 'image' ? (
                  <img
                    src={sticker.content}
                    alt=""
                    className="sticker-img"
                    draggable={false}
                  />
                ) : (
                  <div
                    className="sticker-text"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => updateTextContent(sticker.id, e.currentTarget.innerText)}
                    onPointerDown={(e) => e.stopPropagation()}
                    style={{
                      width: '100%',
                      height: '100%',
                      fontSize: `${sticker.height * 0.8}px`,
                      lineHeight: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: sticker.color || '#000000',
                    }}
                  >
                    {sticker.content}
                  </div>
                )}
                
                <div className="sticker-size-label">
                  {pxToCm(sticker.width)} x {pxToCm(sticker.height)} cm
                </div>

                {sticker.isProcessing && (
                  <div className="processing-overlay">
                    <Loader2 className="loader" size={24} />
                  </div>
                )}

                <div className="sticker-controls">
                  <input
                    type="color"
                    className="sticker-color-picker"
                    value={sticker.outlineColor}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const newColor = e.target.value;
                      setStickers(prev => prev.map(s => s.id === sticker.id ? { ...s, outlineColor: newColor } : s));
                    }}
                    title="Change Border/Outline Color"
                  />
                  {sticker.type === 'text' && (
                    <input
                      type="color"
                      className="sticker-color-picker"
                      value={sticker.color || '#000000'}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const newColor = e.target.value;
                        setStickers(prev => prev.map(s => s.id === sticker.id ? { ...s, color: newColor } : s));
                      }}
                      title="Change Text Color"
                    />
                  )}
                  {sticker.type === 'image' && (
                    <button 
                      className="sticker-btn" 
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => handleRemoveBackground(sticker.id)}
                      title="Remove Background"
                    >
                      <Scissors size={16} />
                    </button>
                  )}
                  <button 
                    className="sticker-btn" 
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => removeSticker(sticker.id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="resize-handle handle-e" onPointerDown={(e) => handlePointerDown(e, sticker.id, 'e')} />
                <div className="resize-handle handle-s" onPointerDown={(e) => handlePointerDown(e, sticker.id, 's')} />
                <div className="resize-handle handle-se" onPointerDown={(e) => handlePointerDown(e, sticker.id, 'se')} />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default App;
