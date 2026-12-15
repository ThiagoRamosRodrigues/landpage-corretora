import { useCallback, useEffect, useRef } from 'react';
import type { Photo } from '@/lib/types';
import { safeImg } from '@/lib/format';
import { ChevronLeft, ChevronRight, CloseIcon } from './Icons';

interface Props {
  photos: Photo[];
  index: number;
  title: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}

export function Lightbox({ photos, index, title, onIndex, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const n = photos.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      prev?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  const photo = photos[index];
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Fotos de ${title}`}>
      <div className="lightbox__bar">
        <span>
          {index + 1} de {n}
        </span>
        <button ref={closeRef} className="icon-btn icon-btn--light" onClick={onClose} aria-label="Fechar fotos">
          <CloseIcon />
        </button>
      </div>
      <div
        className="lightbox__stage"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {photo && <img key={photo.id} src={safeImg(photo.url)} alt={`${title}, foto ${index + 1}`} />}
      </div>
      {n > 1 && (
        <>
          <button className="lightbox__nav lightbox__nav--prev icon-btn icon-btn--light" onClick={() => go(-1)} aria-label="Foto anterior">
            <ChevronLeft />
          </button>
          <button className="lightbox__nav lightbox__nav--next icon-btn icon-btn--light" onClick={() => go(1)} aria-label="Próxima foto">
            <ChevronRight />
          </button>
          <div className="lightbox__thumbs">
            {photos.map((ph, i) => (
              <button key={ph.id} className={i === index ? 'is-active' : ''} onClick={() => onIndex(i)} aria-label={`Ver foto ${i + 1}`}>
                <img src={safeImg(ph.url)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
