"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, BellRing } from "lucide-react";

type Props = {
  onPreviewClose?: () => void;
  active?: boolean;
  title?: string;
  content?: string;
  imageUrl?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  cooldownMinutes?: number;
};

export function HomePopup({
  onPreviewClose,
  active = false,
  title = "",
  content = "",
  imageUrl = "",
  buttonLabel = "",
  buttonUrl = "",
  cooldownMinutes = 10,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failedImage, setFailedImage] = useState("");
  const showImage = imageUrl !== failedImage && /^(?:https?:\/\/|\/(?!\/)|data:image\/)/i.test(imageUrl);
  const campaign = JSON.stringify([title, content, imageUrl, buttonLabel, buttonUrl]);
  const preview = Boolean(onPreviewClose);
  const storageKey = "primesec_popup_last_closed_v2";

  useEffect(() => {
    const el = dialog.current;
    if (!el || !active || !title.trim()) return;
    if (!preview) {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
        const elapsed = Date.now() - saved?.closedAt;
        if (saved?.campaign === campaign && elapsed >= 0 && elapsed < cooldownMinutes * 60000) return;
      } catch {
        // Storage may be unavailable in privacy mode.
      }
    }
    const timer = window.setTimeout(() => el.showModal(), preview ? 0 : 2000);
    return () => {
      window.clearTimeout(timer);
      el.close();
    };
  }, [active, title, campaign, cooldownMinutes, preview]);

  const handleClose = () => {
    dialog.current?.close();
    if (onPreviewClose) return onPreviewClose();
    try {
      localStorage.setItem(storageKey, JSON.stringify({ campaign, closedAt: Date.now() }));
    } catch {
      // Dismissal still works without local storage.
    }
  };

  if (!active || !title.trim()) return null;

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={handleClose}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-slate-900 p-0 text-white shadow-2xl backdrop:bg-slate-950/70"
    >
      <div className="relative">
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          aria-label="Kapat"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image (if provided) */}
        {showImage && (
          <div className="relative w-full h-48 sm:h-56 bg-slate-950 overflow-hidden">
            <Image
              src={imageUrl}
              onError={() => setFailedImage(imageUrl)}
              alt={title}
              fill
              className="object-contain"
              sizes="(max-width: 640px) 100vw, 512px"
            />
            {/* Visual gradient overlay on top of image */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 to-transparent" />
          </div>
        )}

        {/* Content Box */}
        <div className="p-6 sm:p-8">
          {/* Header/Badge if no image */}
          {!showImage && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-400">
              <BellRing className="h-3.5 w-3.5" /> FIRSAT KAMPANYASI
            </div>
          )}

          <h3 className="text-xl font-black tracking-tight sm:text-2xl text-white">
            {title}
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-[#b8c7dd] sm:text-base">
            {content}
          </p>

          {/* Call to action button */}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 text-sm font-bold text-slate-300 hover:bg-white/10 transition-colors"
            >
              Kapat
            </button>
            {buttonLabel && buttonUrl && (
              <Link
                href={preview ? "#" : buttonUrl}
                onClick={(event) => {
                  if (preview) event.preventDefault();
                  handleClose();
                }}
                className="inline-flex h-11 items-center justify-center rounded-xl primesec-navy-action px-6 text-sm font-extrabold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-950/50"
              >
                {buttonLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
