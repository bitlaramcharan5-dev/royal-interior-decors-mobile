import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ChevronDown,
  MessageCircle,
  Sparkles,
  WifiOff,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import transformConfig from '../config/transform.json';
import { useMotionAndBandwidthPrefs } from '../lib/media';
import { buildWhatsappUrl } from '../lib/whatsapp';

gsap.registerPlugin(ScrollTrigger);

function drawCover(ctx, img, w, h, zoom = 1, alpha = 1) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = w / h;
  let drawW, drawH;
  if (imgRatio > canvasRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const x = (w - drawW) * 0.5;
  const y = (h - drawH) * 0.5;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y, drawW, drawH);
}

export default function TransformCanvas() {
  const { reducedMotion, lowBandwidth } = useMotionAndBandwidthPrefs();
  const [forceLiteMode, setForceLiteMode] = useState(false);
  const useLiteFallback = reducedMotion || lowBandwidth || forceLiteMode;

  const wrapperRef = useRef(null);
  const pinRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const progressRef = useRef(0);

  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);
  const [liteIdx, setLiteIdx] = useState(0);
  const [isMobileHighDpi] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 400 && window.devicePixelRatio >= 2 : false
  );

  const stages = transformConfig.stages;
  const useExternalSequence = Boolean(transformConfig.externalSequence?.enabled);

  const stageSources = useMemo(() => {
    if (useExternalSequence) {
      const { frameCount, pathPattern, padLength } = transformConfig.externalSequence;
      return Array.from({ length: frameCount }, (_, i) => {
        const indexStr = String(i + 1).padStart(padLength || 4, '0');
        return pathPattern.replace('{index}', indexStr);
      });
    }
    return stages.map((s) => (isMobileHighDpi && !lowBandwidth ? s.image1080 : s.image720));
  }, [stages, isMobileHighDpi, lowBandwidth, useExternalSequence]);

  const drawFrame = (p) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(1, Math.round(rect.width * dpr));
    const ch = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0B0D0F';
    ctx.fillRect(0, 0, cw, ch);

    const imgs = imagesRef.current;
    const count = imgs.length;

    if (count === 0) {
      ctx.restore();
      return;
    }

    if (useExternalSequence) {
      const idx = Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
      drawCover(ctx, imgs[idx], cw, ch, 1, 1);
    } else {
      const scaled = p * (stages.length - 1);
      const baseIdx = Math.min(stages.length - 1, Math.floor(scaled));
      const nextIdx = Math.min(stages.length - 1, baseIdx + 1);
      const localT = scaled - baseIdx;
      // Smoothstep easing for cinematic dissolve
      const easedT = localT * localT * (3 - 2 * localT);

      const zoomBase = 1 + p * 0.045;
      drawCover(ctx, imgs[baseIdx], cw, ch, zoomBase, 1);
      if (nextIdx !== baseIdx && easedT > 0.002) {
        drawCover(ctx, imgs[nextIdx], cw, ch, zoomBase + 0.006 * easedT, easedT);
      }

      // Subtle warm golden evening ambiance shift from Stage 4 -> Stage 6
      if (p > 0.58) {
        const glowStrength = Math.min(1, (p - 0.58) / 0.42);
        const grad = ctx.createRadialGradient(cw * 0.5, ch * 0.36, 10, cw * 0.5, ch * 0.45, ch * 0.72);
        grad.addColorStop(0, `rgba(201, 169, 110, ${0.14 * glowStrength})`);
        grad.addColorStop(0.55, `rgba(118, 80, 57, ${0.06 * glowStrength})`);
        grad.addColorStop(1, 'rgba(11, 13, 15, 0)');
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 1;
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    // Editorial top/bottom readability vignette
    const vignette = ctx.createLinearGradient(0, 0, 0, ch);
    vignette.addColorStop(0, 'rgba(11, 13, 15, 0.52)');
    vignette.addColorStop(0.24, 'rgba(11, 13, 15, 0.06)');
    vignette.addColorStop(0.66, 'rgba(11, 13, 15, 0.16)');
    vignette.addColorStop(1, 'rgba(11, 13, 15, 0.88)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, cw, ch);

    ctx.restore();
  };

  // Preload sequence images when in cinematic canvas mode
  useEffect(() => {
    if (useLiteFallback) return;
    let cancelled = false;
    let count = 0;

    const loaded = stageSources.map((src, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled) return;
        count += 1;
        setLoadedCount(count);
        if (idx === 0 || count === 1) {
          drawFrame(progressRef.current);
        }
      };
      img.src = src;
      return img;
    });

    imagesRef.current = loaded;

    const handleResize = () => drawFrame(progressRef.current);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
    };
  }, [stageSources, useLiteFallback]);

  // GSAP ScrollTrigger scrub timeline
  useEffect(() => {
    if (useLiteFallback) return;
    const wrapper = wrapperRef.current;
    const pin = pinRef.current;
    if (!wrapper || !pin) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        pin: pin,
        pinSpacing: false,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          setProgress(p);
          const idx = Math.min(stages.length - 1, Math.round(p * (stages.length - 1)));
          setActiveStageIdx(idx);
          drawFrame(p);
        }
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [useLiteFallback, stages.length]);

  const jumpToStage = (idx) => {
    if (useLiteFallback) {
      setLiteIdx(idx);
      return;
    }
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const scrollSpan = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const target = wrapper.offsetTop + (idx / (stages.length - 1)) * scrollSpan;
    window.scrollTo({ top: target, behavior: 'smooth' });
  };

  // Overlay opacity calculations tied smoothly to scroll progress
  const overlay1 = progress < 0.22 ? Math.max(0, 1 - Math.max(0, progress - 0.1) / 0.12) : 0;
  const overlay2 =
    progress >= 0.24 && progress <= 0.52
      ? Math.min(1, (progress - 0.24) / 0.08, (0.52 - progress) / 0.08)
      : 0;
  const overlay3 =
    progress >= 0.54 && progress <= 0.78
      ? Math.min(1, (progress - 0.54) / 0.07, (0.78 - progress) / 0.07)
      : 0;
  const overlay4 = progress >= 0.8 ? Math.min(1, (progress - 0.8) / 0.1) : 0;

  if (useLiteFallback) {
    const active = stages[liteIdx];
    return (
      <section aria-label="Living room interior transformation (lite mode)" className="relative bg-[#0B0D0F]">
        <div className="relative h-[88dvh] min-h-[560px] max-h-[820px] w-full overflow-hidden">
          <img
            src={active.image720}
            alt={`${active.title} — ${active.detail}`}
            className="w-full h-full object-cover transition-opacity duration-500"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D0F]/55 via-transparent to-[#0B0D0F]/92" />

          <div className="absolute top-[74px] left-4 right-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B0D0F]/75 backdrop-blur-md border border-[#C9A96E]/35 text-[9px] uppercase tracking-[0.18em] text-[#C9A96E]">
              <WifiOff className="w-3 h-3" />
              <span>{reducedMotion ? 'Reduced Motion' : 'Lite Mode'}</span>
            </span>
            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setForceLiteMode(false)}
                className="text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8]/85 underline underline-offset-4"
              >
                Enable Scroll
              </button>
            )}
          </div>

          <div className="absolute bottom-[82px] left-5 right-5 flex flex-col gap-3">
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
              Stage {active.step} · {active.label}
            </span>
            <h1 className="font-serif text-[34px] leading-[1.08] text-[#F5F1E8]">
              {active.overlayText || active.title}
            </h1>
            <p className="text-[13px] leading-relaxed text-[#D8CBB8]/85">
              {active.detail}
            </p>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLiteIdx((i) => Math.max(0, i - 1))}
                disabled={liteIdx === 0}
                className="w-10 h-10 rounded-full border border-[#C9A96E]/35 bg-[#0B0D0F]/70 flex items-center justify-center text-[#F5F1E8] disabled:opacity-30"
                aria-label="Previous stage"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 flex-1 justify-center">
                {stages.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setLiteIdx(idx)}
                    aria-label={`View stage ${s.step}: ${s.label}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === liteIdx ? 'w-7 bg-[#C9A96E]' : 'w-2 bg-[#D8CBB8]/35'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLiteIdx((i) => Math.min(stages.length - 1, i + 1))}
                disabled={liteIdx === stages.length - 1}
                className="w-10 h-10 rounded-full border border-[#C9A96E]/35 bg-[#0B0D0F]/70 flex items-center justify-center text-[#F5F1E8] disabled:opacity-30"
                aria-label="Next stage"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {liteIdx === stages.length - 1 && (
              <a
                href={buildWhatsappUrl(transformConfig.finalCtaWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 h-12 rounded-full bg-[#C9A96E] text-[#0B0D0F] font-semibold text-[12px] uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
                <span>{transformConfig.finalCtaLabel}</span>
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  const activeStage = stages[activeStageIdx];

  return (
    <section
      ref={wrapperRef}
      aria-label="Scroll-controlled living room interior transformation"
      className="relative w-full bg-[#0B0D0F]"
      style={{ height: '420vh' }}
    >
      <div
        ref={pinRef}
        className="sticky top-0 h-dvh w-full overflow-hidden bg-[#0B0D0F]"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          aria-hidden="true"
        />

        {/* Concept badge + optional Lite mode toggle */}
        <div className="absolute top-[74px] left-4 right-4 flex items-center justify-between z-20">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B0D0F]/68 backdrop-blur-md border border-[#C9A96E]/35 text-[8.5px] uppercase tracking-[0.18em] text-[#C9A96E]">
            <Sparkles className="w-2.5 h-2.5" />
            <span>Concept Transformation</span>
          </span>
          <button
            type="button"
            onClick={() => setForceLiteMode(true)}
            className="text-[9px] uppercase tracking-[0.18em] text-[#D8CBB8]/70 hover:text-[#F5F1E8] bg-[#0B0D0F]/55 backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#D8CBB8]/18"
          >
            Tap View
          </button>
        </div>

        {/* Right vertical stage rail */}
        <div
          className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2.5"
          aria-label="Transformation stages"
        >
          {stages.map((s, idx) => {
            const isCurrent = idx === activeStageIdx;
            const isDone = idx < activeStageIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpToStage(idx)}
                aria-label={`Jump to stage ${s.step}: ${s.title}`}
                className="group p-1 flex items-center justify-end gap-2 focus:outline-none"
              >
                <span
                  className={`text-[9px] uppercase tracking-[0.2em] transition-opacity hidden sm:inline ${
                    isCurrent ? 'opacity-100 text-[#C9A96E]' : 'opacity-0'
                  }`}
                >
                  {s.step}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'w-2 h-6 bg-[#C9A96E] shadow-[0_0_12px_rgba(201,169,110,0.65)]'
                      : isDone
                      ? 'w-1.5 h-1.5 bg-[#C9A96E]/65'
                      : 'w-1.5 h-1.5 bg-[#F5F1E8]/35'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Overlay 1: Stage 1 */}
        <div
          className="absolute inset-x-5 bottom-[96px] z-20 pointer-events-none transition-all duration-300"
          style={{
            opacity: overlay1,
            transform: `translateY(${(1 - overlay1) * 18}px)`
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E] mb-2">
            {transformConfig.heroSubheadline}
          </p>
          <h1 className="font-serif text-[38px] leading-[1.04] font-light text-[#F5F1E8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
            Every space begins with a vision.
          </h1>
          <p className="text-[12.5px] text-[#D8CBB8]/88 leading-relaxed mt-3 max-w-[310px]">
            Scroll slowly to witness a raw concrete shell evolve into an evening architectural sanctuary.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]">
            <ChevronDown className="w-4 h-4 animate-scroll-cue" />
            <span>{transformConfig.scrollHint}</span>
          </div>
        </div>

        {/* Overlay 2: Stage 3 */}
        <div
          className="absolute inset-x-5 bottom-[112px] z-20 pointer-events-none transition-all duration-300"
          style={{
            opacity: overlay2,
            transform: `translateY(${(1 - overlay2) * 16}px)`
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E] mb-2">
            Stage {activeStage.step} · {activeStage.label}
          </p>
          <h2 className="font-serif text-[35px] leading-[1.08] font-light text-[#F5F1E8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            Designed around your lifestyle.
          </h2>
          <p className="text-[12.5px] text-[#D8CBB8]/88 leading-relaxed mt-2.5 max-w-[300px]">
            {activeStage.detail}
          </p>
        </div>

        {/* Overlay 3: Stage 4 */}
        <div
          className="absolute inset-x-5 bottom-[112px] z-20 pointer-events-none transition-all duration-300"
          style={{
            opacity: overlay3,
            transform: `translateY(${(1 - overlay3) * 16}px)`
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E] mb-2">
            Stage {activeStage.step} · {activeStage.label}
          </p>
          <h2 className="font-serif text-[35px] leading-[1.08] font-light text-[#F5F1E8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            Crafted with attention to detail.
          </h2>
          <p className="text-[12.5px] text-[#D8CBB8]/88 leading-relaxed mt-2.5 max-w-[300px]">
            {activeStage.detail}
          </p>
        </div>

        {/* Overlay 4: Final Reveal + CTA */}
        <div
          className={`absolute inset-x-5 bottom-[84px] z-20 transition-all duration-500 ${
            overlay4 > 0.25 ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
          style={{
            opacity: overlay4,
            transform: `translateY(${(1 - overlay4) * 20}px)`
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E] mb-2">
            Stage 06 · Completed Vision
          </p>
          <h2 className="font-serif text-[34px] leading-[1.06] font-light text-[#F5F1E8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            Transforming spaces into extraordinary experiences.
          </h2>
          <a
            href={buildWhatsappUrl(transformConfig.finalCtaWhatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 w-full h-12 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] active:scale-[0.98] text-[#0B0D0F] font-semibold text-[12px] uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-all shadow-[0_12px_34px_rgba(201,169,110,0.34)]"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
            <span>{transformConfig.finalCtaLabel}</span>
          </a>
        </div>

        {/* Thin bottom progress bar above bottom nav */}
        <div className="absolute bottom-[64px] inset-x-0 h-[2px] bg-[#F5F1E8]/10 z-20">
          <div
            className="h-full bg-[#C9A96E] transition-none"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        {/* Loading indicator if first image isn't decoded yet */}
        {loadedCount === 0 && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0B0D0F]">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#C9A96E]/80 animate-pulse">
              Preparing Studio View
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
