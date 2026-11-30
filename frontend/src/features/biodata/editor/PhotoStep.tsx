import { useCallback, useEffect, useRef, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { useMutation } from '@tanstack/react-query';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BiodataSummary } from '@vivahcraft/shared';
import { Dialog } from '@/components/Dialog';
import { FormNotice } from '@/components/form/Field';
import { biodataService } from '@/services/biodataService';
import { errorMessage } from '@/services/http';
import { Toggle } from './fields';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
export const PHOTO_ASPECT = 4 / 5;
const OUTPUT_WIDTH = 900;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Draws the chosen crop into a portrait JPEG (max 900x1125), small enough to upload quickly. */
export async function cropToBlob(src: string, area: Area): Promise<Blob> {
  const img = await loadImage(src);
  const width = Math.min(OUTPUT_WIDTH, Math.round(area.width));
  const height = Math.round(width / PHOTO_ASPECT);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, width, height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Encode failed'))), 'image/jpeg', 0.9));
}

interface Props {
  biodataId: string;
  photoUrl: string | null;
  onUpdated: (b: BiodataSummary) => void;
}

export function PhotoStep({ biodataId, photoUrl, onUpdated }: Props) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);

  const upload = useMutation({
    mutationFn: async () => {
      if (!source || !area) throw new Error(t('editor.photo.readError'));
      return biodataService.uploadPhoto(biodataId, await cropToBlob(source, area));
    },
    onSuccess: (b) => { onUpdated(b); setSource(null); },
  });
  const remove = useMutation({ mutationFn: () => biodataService.removePhoto(biodataId), onSuccess: onUpdated });

  const pick = (file: File | undefined) => {
    setLocalError(null);
    upload.reset();
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setLocalError(t('editor.photo.type'));
    if (file.size > MAX_SOURCE_BYTES) return setLocalError(t('editor.photo.tooLarge'));
    const url = URL.createObjectURL(file);
    loadImage(url).then(() => {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setSource(url);
    }).catch(() => {
      URL.revokeObjectURL(url);
      setLocalError(t('editor.photo.readError'));
    });
  };

  const onCropComplete = useCallback((_: Area, pixels: Area) => setArea(pixels), []);
  const close = useCallback(() => { if (!upload.isPending) setSource(null); }, [upload.isPending]);
  const error = localError ?? (remove.error ? errorMessage(remove.error, t('auth.unavailable')) : null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="aspect-[4/5] w-40 shrink-0 overflow-hidden rounded-2xl border border-gold/30 bg-cream">
          {photoUrl ? <img src={photoUrl} alt="" className="h-full w-full object-cover" /> : (
            <div className="grid h-full place-items-center p-4 text-center text-xs text-muted">{t('editor.photo.none')}</div>
          )}
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={() => inputRef.current?.click()} disabled={remove.isPending}>
              <ImagePlus size={17} aria-hidden="true" />{photoUrl ? t('editor.photo.change') : t('editor.photo.upload')}
            </button>
            {photoUrl && (
              <button type="button" className="btn-secondary" onClick={() => remove.mutate()} disabled={remove.isPending}>
                <Trash2 size={16} aria-hidden="true" />{remove.isPending ? t('editor.photo.removing') : t('editor.photo.remove')}
              </button>
            )}
          </div>
          <p className="text-xs text-muted">{t('editor.photo.hint')} {t('editor.photo.privacy')}</p>
          <input
            ref={inputRef} type="file" accept={ACCEPTED.join(',')} className="sr-only" tabIndex={-1} aria-hidden="true"
            onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }}
          />
        </div>
      </div>
      {error && <FormNotice>{error}</FormNotice>}
      <Toggle name="content.show.photo" label={t('editor.photo.show')} />

      <Dialog open={Boolean(source)} onClose={close} title={t('editor.photo.cropTitle')} description={t('editor.photo.cropDesc')} size="lg">
        {source && (
          <div className="space-y-5">
            <div className="relative h-[55vh] max-h-[420px] overflow-hidden rounded-2xl bg-ink">
              <Cropper
                image={source} crop={crop} zoom={zoom} aspect={PHOTO_ASPECT} maxZoom={4}
                onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onCropComplete}
              />
            </div>
            <label className="flex items-center gap-4 text-sm font-medium">
              {t('editor.photo.zoom')}
              <input type="range" min={1} max={4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1 accent-wine" />
            </label>
            {upload.error && <FormNotice>{errorMessage(upload.error, t('auth.unavailable'))}</FormNotice>}
            <div className="flex justify-end gap-3">
              <button type="button" className="btn-secondary" onClick={close} disabled={upload.isPending}>{t('common.cancel')}</button>
              <button type="button" className="btn-primary" onClick={() => upload.mutate()} disabled={upload.isPending || !area}>
                {upload.isPending ? t('editor.photo.uploading') : t('editor.photo.use')}
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
