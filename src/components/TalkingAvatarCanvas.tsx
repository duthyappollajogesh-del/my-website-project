import { useEffect, useRef, useState } from 'react';
import type { GuideOption } from '../types/app';
import { GuideVisual } from './GuideVisual';

interface FaceAnchors {
  /** Normalized image coordinates [0..1] for portrait framing & facial animation */
  faceX: number;
  eyeY: number;
  mouthY: number;
  mouthHalfWidth: number;
  jawY: number;
  zoom: number;
  canSpeakMouth: boolean;
}

const GUIDE_FACE_MAP: Record<string, FaceAnchors> = {
  krishna: {
    faceX: 0.505,
    eyeY: 0.39,
    mouthY: 0.422,
    mouthHalfWidth: 0.024,
    jawY: 0.445,
    zoom: 1.55,
    canSpeakMouth: true,
  },
  shiva: {
    faceX: 0.625,
    eyeY: 0.382,
    mouthY: 0.408,
    mouthHalfWidth: 0.02,
    jawY: 0.43,
    zoom: 1.72,
    canSpeakMouth: true,
  },
  mallanna: {
    faceX: 0.625,
    eyeY: 0.382,
    mouthY: 0.408,
    mouthHalfWidth: 0.02,
    jawY: 0.43,
    zoom: 1.72,
    canSpeakMouth: true,
  },
  ganapathi: {
    faceX: 0.5,
    eyeY: 0.395,
    mouthY: 0.485,
    mouthHalfWidth: 0.032,
    jawY: 0.535,
    zoom: 1.38,
    canSpeakMouth: true,
  },
  maisamma: {
    faceX: 0.5,
    eyeY: 0.395,
    mouthY: 0.485,
    mouthHalfWidth: 0.032,
    jawY: 0.535,
    zoom: 1.38,
    canSpeakMouth: true,
  },
  venkateswara: {
    faceX: 0.5,
    eyeY: 0.328,
    mouthY: 0.358,
    mouthHalfWidth: 0.024,
    jawY: 0.385,
    zoom: 1.62,
    canSpeakMouth: true,
  },
  hanuman: {
    faceX: 0.5,
    eyeY: 0.348,
    mouthY: 0.388,
    mouthHalfWidth: 0.03,
    jawY: 0.422,
    zoom: 1.48,
    canSpeakMouth: true,
  },
  'sai-baba': {
    faceX: 0.47,
    eyeY: 0.27,
    mouthY: 0.314,
    mouthHalfWidth: 0.028,
    jawY: 0.35,
    zoom: 1.48,
    canSpeakMouth: true,
  },
  ayyappa: {
    faceX: 0.5,
    eyeY: 0.37,
    mouthY: 0.404,
    mouthHalfWidth: 0.024,
    jawY: 0.432,
    zoom: 1.48,
    canSpeakMouth: true,
  },
  'buddha-dhamma': {
    faceX: 0.342,
    eyeY: 0.425,
    mouthY: 0.448,
    mouthHalfWidth: 0.018,
    jawY: 0.472,
    zoom: 1.78,
    canSpeakMouth: true,
  },
  'jain-ahimsa': {
    faceX: 0.5,
    eyeY: 0.392,
    mouthY: 0.424,
    mouthHalfWidth: 0.024,
    jawY: 0.452,
    zoom: 1.48,
    canSpeakMouth: true,
  },
  'jesus-gospel': {
    faceX: 0.48,
    eyeY: 0.34,
    mouthY: 0.38,
    mouthHalfWidth: 0.03,
    jawY: 0.42,
    zoom: 1.15,
    canSpeakMouth: false,
  },
};

const DEFAULT_CUSTOM_ANCHOR: FaceAnchors = {
  faceX: 0.5,
  eyeY: 0.36,
  mouthY: 0.42,
  mouthHalfWidth: 0.032,
  jawY: 0.47,
  zoom: 1.15,
  canSpeakMouth: true,
};

interface TalkingAvatarCanvasProps {
  guide: GuideOption;
  isSpeaking: boolean;
  isLoading: boolean;
  speechEnergy: number;
}

export function TalkingAvatarCanvas({
  guide,
  isSpeaking,
  isLoading,
  speechEnergy,
}: TalkingAvatarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const isSpeakingRef = useRef(isSpeaking);
  const isLoadingRef = useRef(isLoading);
  const energyRef = useRef(speechEnergy);
  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);
  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);
  useEffect(() => {
    energyRef.current = speechEnergy;
  }, [speechEnergy]);

  const hasPhoto = Boolean(guide.imageDataUrl) && !guide.noPortraitAllowed;
  const anchor = GUIDE_FACE_MAP[guide.id] || DEFAULT_CUSTOM_ANCHOR;

  useEffect(() => {
    setImgLoaded(false);
    imgRef.current = null;
    if (!hasPhoto || !guide.imageDataUrl) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.onerror = () => {
      imgRef.current = null;
      setImgLoaded(false);
    };
    img.src = guide.imageDataUrl;
  }, [guide.imageDataUrl, hasPhoto]);

  useEffect(() => {
    if (!hasPhoto || !imgLoaded) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const startTime = performance.now();
    let nextBlinkAt = 2.1;
    let blinkAmount = 0;

    const renderFrame = (now: number) => {
      const t = (now - startTime) / 1000;
      const speaking = isSpeakingRef.current;
      const loading = isLoadingRef.current;
      const e = prefersReduced ? 0 : energyRef.current;

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Compute human-like head nod, lean, chest breathing, and natural blink
      const breath = prefersReduced ? 0 : (Math.sin(t * 1.35) + 1) * 0.5;
      const headTurnX = prefersReduced
        ? 0
        : speaking
          ? Math.sin(t * 1.4) * 5.5 + Math.cos(t * 2.3) * 2.2
          : Math.sin(t * 0.55) * 2.0;
      const headNodY = prefersReduced
        ? 0
        : speaking
          ? Math.sin(t * 2.7) * 5.0 - e * 4.0
          : -breath * 3.5;
      const headTilt = prefersReduced
        ? 0
        : speaking
          ? Math.sin(t * 1.1) * 0.022
          : Math.sin(t * 0.45) * 0.008;

      if (!prefersReduced) {
        if (t >= nextBlinkAt) {
          const dt = t - nextBlinkAt;
          if (dt < 0.18) {
            blinkAmount = Math.sin((dt / 0.18) * Math.PI);
          } else {
            blinkAmount = 0;
            nextBlinkAt = t + 2.8 + Math.random() * 2.4;
          }
        } else {
          blinkAmount = 0;
        }
      }

      // Calculate zoom crop centered smoothly toward the figure's face & chest
      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const canvasAspect = W / H;
      let baseDrawW = W;
      let baseDrawH = H;
      if (imgAspect > canvasAspect) {
        baseDrawH = H;
        baseDrawW = H * imgAspect;
      } else {
        baseDrawW = W;
        baseDrawH = W / imgAspect;
      }

      const zoom = anchor.zoom + (speaking ? 0.04 + e * 0.025 : breath * 0.015);
      const drawW = baseDrawW * zoom;
      const drawH = baseDrawH * zoom;

      // Position face anchor comfortably in upper-center portrait position (~36% height)
      const targetFaceX = W * 0.5;
      const targetFaceY = H * 0.37;
      let offsetX = targetFaceX - anchor.faceX * drawW;
      let offsetY = targetFaceY - anchor.eyeY * drawH;

      // Clamp crop cleanly inside image bounds
      offsetX = Math.min(0, Math.max(W - drawW, offsetX));
      offsetY = Math.min(0, Math.max(H - drawH, offsetY));

      // Draw mesh rows to produce organic chest breathing, gentle neck/head articulation & jaw movement
      const ROWS = 48;
      const mouthOnCanvasY = offsetY + anchor.mouthY * drawH + headNodY;
      const jawOnCanvasY = offsetY + anchor.jawY * drawH + headNodY;
      const eyeOnCanvasY = offsetY + anchor.eyeY * drawH + headNodY;
      const faceCenterX = offsetX + anchor.faceX * drawW + headTurnX;

      const mouthOpenPx =
        speaking && anchor.canSpeakMouth && !prefersReduced
          ? (3.2 + e * 7.5) * (0.65 + 0.35 * Math.abs(Math.sin(t * 11.5)))
          : 0;

      ctx.save();
      ctx.translate(W * 0.5, H * 0.55);
      ctx.rotate(headTilt);
      ctx.translate(-W * 0.5, -H * 0.55);

      for (let r = 0; r < ROWS; r++) {
        const y0Ratio = r / ROWS;
        const y1Ratio = (r + 1) / ROWS;
        const srcY = y0Ratio * img.naturalHeight;
        const srcH = (y1Ratio - y0Ratio) * img.naturalHeight;

        const baseDstY = offsetY + y0Ratio * drawH;
        const rowH = (y1Ratio - y0Ratio) * drawH + 1.1; // +1.1 prevents subpixel seams

        // Upper body sways naturally with head above shoulders, softens toward bottom
        const upperWeight = Math.max(0, Math.min(1, 1 - (y0Ratio - 0.15) * 1.15));
        let rowOffsetX = headTurnX * upperWeight;
        let rowOffsetY = headNodY * upperWeight + breath * (1 - upperWeight) * -2.2;
        let rowStretchH = rowH;

        // Eye blink subtle vertical squeeze in the eye band
        const distFromEyes = Math.abs(baseDstY - eyeOnCanvasY);
        if (blinkAmount > 0.02 && distFromEyes < drawH * 0.028) {
          const factor = 1 - distFromEyes / (drawH * 0.028);
          rowOffsetY += blinkAmount * factor * 2.4;
          rowStretchH = Math.max(0.5, rowH * (1 - blinkAmount * factor * 0.35));
        }

        // Jaw & chin open downward subtly while mouth speaks
        if (mouthOpenPx > 0.1 && baseDstY > mouthOnCanvasY && baseDstY < jawOnCanvasY + drawH * 0.07) {
          const falloff =
            baseDstY <= jawOnCanvasY
              ? (baseDstY - mouthOnCanvasY) / Math.max(1, jawOnCanvasY - mouthOnCanvasY)
              : Math.max(0, 1 - (baseDstY - jawOnCanvasY) / (drawH * 0.07));
          rowOffsetY += mouthOpenPx * falloff;
        }

        ctx.drawImage(
          img,
          0,
          srcY,
          img.naturalWidth,
          srcH,
          offsetX + rowOffsetX,
          baseDstY + rowOffsetY,
          drawW,
          rowStretchH
        );
      }

      // Expressive soft mouth articulation & shadow/lip blend aligned over mouth landmarks
      if (anchor.canSpeakMouth && speaking && mouthOpenPx > 0.4) {
        const mw = anchor.mouthHalfWidth * drawW * (1 + e * 0.14);
        const mh = Math.min(10, mouthOpenPx * 0.72);
        const my = mouthOnCanvasY + mh * 0.25;

        ctx.save();
        // Soft inner mouth aperture blended gently so it matches natural skin/painting tone
        const mouthGrad = ctx.createRadialGradient(
          faceCenterX,
          my,
          mw * 0.1,
          faceCenterX,
          my,
          mw * 1.05
        );
        mouthGrad.addColorStop(0, 'rgba(38, 16, 18, 0.74)');
        mouthGrad.addColorStop(0.65, 'rgba(68, 28, 30, 0.45)');
        mouthGrad.addColorStop(1, 'rgba(68, 28, 30, 0)');
        ctx.fillStyle = mouthGrad;
        ctx.beginPath();
        ctx.ellipse(faceCenterX, my, mw, Math.max(1.5, mh), 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle soft lower-lip highlight to give organic talking depth
        ctx.strokeStyle = 'rgba(255, 224, 195, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(faceCenterX, my + mh * 0.45, mw * 0.72, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // Subtle natural eyelid blink shadow across eye band
      if (blinkAmount > 0.15) {
        const eyeSpan = anchor.mouthHalfWidth * drawW * 1.95;
        ctx.save();
        ctx.fillStyle = `rgba(35, 22, 18, ${blinkAmount * 0.38})`;
        ctx.beginPath();
        ctx.ellipse(
          faceCenterX - eyeSpan * 0.48,
          eyeOnCanvasY,
          eyeSpan * 0.28,
          3.2 * blinkAmount,
          0,
          0,
          Math.PI * 2
        );
        ctx.ellipse(
          faceCenterX + eyeSpan * 0.48,
          eyeOnCanvasY,
          eyeSpan * 0.28,
          3.2 * blinkAmount,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      // Warm divine speaking radiance & aura glow synchronized to voice energy
      if (speaking || loading) {
        const glowAlpha = speaking ? 0.14 + e * 0.22 : 0.1;
        const aura = ctx.createRadialGradient(
          faceCenterX,
          eyeOnCanvasY,
          drawW * 0.04,
          faceCenterX,
          eyeOnCanvasY,
          drawW * 0.42
        );
        aura.addColorStop(0, `rgba(254, 240, 138, ${glowAlpha})`);
        aura.addColorStop(0.55, `rgba(251, 146, 60, ${glowAlpha * 0.35})`);
        aura.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, W, H);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [hasPhoto, imgLoaded, anchor]);

  if (!hasPhoto) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center gap-4 relative">
        {guide.symbolType === 'calligraphy' && (
          <img
            src="/src/assets/images/wallpaper_islamic_calligraphy_1797426408355.jpg"
            alt="Sacred Islamic Calligraphy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div
          className="relative z-10 scale-150 transition-transform duration-100"
          style={{ transform: `scale(${1.45 + speechEnergy * 0.18})` }}
        >
          <GuideVisual guide={guide} size="lg" isSpeaking={isSpeaking} />
        </div>
        <p className="relative z-10 text-sm font-semibold text-amber-100 mt-4">
          {guide.name}
        </p>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={800}
      aria-label={`${guide.name} animated talking portrait`}
      className="w-full h-full object-cover block"
    />
  );
}
