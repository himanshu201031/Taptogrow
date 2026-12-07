'use client';

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { buildStickerDataUri } from '../lib/cardStickers.ts';
import { pageFontCss, type PageLayer } from '../lib/pageDesign.ts';

export interface PageLayerEditor {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (layers: PageLayer[]) => void;
}

const clamp = (value: number) => Math.min(100, Math.max(0, Math.round(value * 10) / 10));

// Stickers, images and text labels placed freely on the page card. Positions are percentages of
// the card, so they keep their place on any phone. On the live page they are decoration only and
// never block a tap; in the editor they can be dragged.
export function PageLayers({ layers, editor }: { layers: PageLayer[]; editor?: PageLayerEditor }) {
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    width: number;
    height: number;
  } | null>(null);

  if (layers.length === 0) return null;

  const move = (id: string, x: number, y: number) =>
    editor?.onChange(layers.map((l) => (l.id === id ? { ...l, x: clamp(x), y: clamp(y) } : l)));

  const onPointerDown = (layer: PageLayer, event: PointerEvent<HTMLDivElement>) => {
    if (!editor) return;
    const card = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!card || card.width <= 0 || card.height <= 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    editor.onSelect(layer.id);
    dragRef.current = {
      id: layer.id,
      startX: event.clientX,
      startY: event.clientY,
      originX: layer.x,
      originY: layer.y,
      width: card.width,
      height: card.height,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    move(
      drag.id,
      drag.originX + ((event.clientX - drag.startX) / drag.width) * 100,
      drag.originY + ((event.clientY - drag.startY) / drag.height) * 100
    );
  };

  const onKeyDown = (layer: PageLayer, event: KeyboardEvent<HTMLDivElement>) => {
    if (!editor) return;
    const step = event.shiftKey ? 5 : 1;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const d = delta[event.key];
    if (d) {
      event.preventDefault();
      move(layer.id, layer.x + d[0], layer.y + d[1]);
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      editor.onChange(layers.filter((l) => l.id !== layer.id));
      editor.onSelect(null);
    }
  };

  return (
    <>
      {layers.map((layer) => {
        const selected = editor?.selectedId === layer.id;
        const style: CSSProperties = {
          left: `${layer.x}%`,
          top: `${layer.y}%`,
          transform: 'translate(-50%, -50%)',
          touchAction: editor ? 'none' : undefined,
          ...(layer.type === 'text'
            ? {
                color: layer.color,
                fontFamily: pageFontCss(layer.font) || undefined,
                fontSize: `${layer.size * 0.18}cqw`,
              }
            : { width: `${layer.size}%` }),
        };
        const label =
          layer.type === 'text' ? `Text label: ${layer.text}` : layer.type === 'image' ? 'Placed image' : 'Sticker';

        return (
          <div
            key={layer.id}
            style={style}
            role={editor ? 'button' : undefined}
            tabIndex={editor ? 0 : undefined}
            aria-label={editor ? `${label}. Drag or use arrow keys to move.` : undefined}
            aria-pressed={editor ? selected : undefined}
            aria-hidden={editor ? undefined : layer.type !== 'text'}
            onPointerDown={(e) => onPointerDown(layer, e)}
            onPointerMove={onPointerMove}
            onPointerUp={() => (dragRef.current = null)}
            onPointerCancel={() => (dragRef.current = null)}
            onKeyDown={(e) => onKeyDown(layer, e)}
            onClick={(e) => editor && e.stopPropagation()}
            className={`absolute z-10 select-none ${
              editor
                ? `cursor-grab active:cursor-grabbing rounded-md outline-offset-2 focus:outline-none ${
                    selected
                      ? 'outline outline-2 outline-[#68EF3F]'
                      : 'hover:outline hover:outline-1 hover:outline-[#68EF3F]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#68EF3F]'
                  }`
                : 'pointer-events-none'
            }`}
          >
            {layer.type === 'sticker' && (
              <img
                src={buildStickerDataUri(layer.stickerId, layer.color)}
                alt=""
                draggable={false}
                className="block w-full h-auto"
              />
            )}
            {layer.type === 'image' && (
              <img
                src={layer.src}
                alt=""
                draggable={false}
                className={`block w-full h-auto ${
                  layer.shape === 'circle'
                    ? 'aspect-square object-cover rounded-full'
                    : layer.shape === 'rounded'
                      ? 'rounded-xl'
                      : ''
                }`}
              />
            )}
            {layer.type === 'text' && (
              <span className="block whitespace-nowrap font-bold leading-tight">{layer.text}</span>
            )}
          </div>
        );
      })}
    </>
  );
}
