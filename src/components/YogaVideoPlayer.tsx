import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  Film,
  Sparkles,
} from 'lucide-react';
import type { PoseJoints, PoseKeyframe, YogaAsanaItem } from '../data/catalog';
import type { LanguageId, VoiceName } from '../types/app';
import { speakGuidanceText, stopAllVoicePlayback } from '../utils/cryptoAndAudio';

interface YogaVideoPlayerProps {
  pose: YogaAsanaItem;
  language: LanguageId;
  voiceName: VoiceName;
}

const STAGE_W = 720;
const STAGE_H = 440;
const PHASE_SECONDS = 4; // 4 seconds per keyframe = 16s seamless cycle

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function interpolateJoints(a: PoseJoints, b: PoseJoints, t: number): PoseJoints {
  const e = easeInOutSine(Math.max(0, Math.min(1, t)));
  const interp = (p1: { x: number; y: number }, p2: { x: number; y: number }) => ({
    x: lerp(p1.x, p2.x, e),
    y: lerp(p1.y, p2.y, e),
  });
  return {
    head: interp(a.head, b.head),
    neck: interp(a.neck, b.neck),
    shoulderL: interp(a.shoulderL, b.shoulderL),
    shoulderR: interp(a.shoulderR, b.shoulderR),
    elbowL: interp(a.elbowL, b.elbowL),
    elbowR: interp(a.elbowR, b.elbowR),
    handL: interp(a.handL, b.handL),
    handR: interp(a.handR, b.handR),
    hip: interp(a.hip, b.hip),
    kneeL: interp(a.kneeL, b.kneeL),
    kneeR: interp(a.kneeR, b.kneeR),
    footL: interp(a.footL, b.footL),
    footR: interp(a.footR, b.footR),
  };
}

function mapPt(pt: { x: number; y: number }) {
  // Logical coordinates are authored in 400x260; map crisply into 720x440 canvas with top/bottom margin
  return {
    x: (pt.x / 400) * STAGE_W,
    y: (pt.y / 260) * (STAGE_H - 56) + 12,
  };
}

export function YogaVideoPlayer({ pose, language, voiceName }: YogaVideoPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keyframes: PoseKeyframe[] = useMemo(
    () =>
      pose.keyframes && pose.keyframes.length >= 2
        ? pose.keyframes
        : [
            {
              phaseLabel: 'Ready',
              breathCue: 'Inhale',
              instruction: pose.steps[0] || pose.name,
              joints: {
                head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
                shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
                elbowL: { x: 174, y: 106 }, elbowR: { x: 226, y: 106 },
                handL: { x: 170, y: 136 }, handR: { x: 230, y: 136 },
                hip: { x: 200, y: 134 },
                kneeL: { x: 190, y: 176 }, kneeR: { x: 210, y: 176 },
                footL: { x: 186, y: 220 }, footR: { x: 214, y: 220 },
              },
            },
            {
              phaseLabel: 'Hold',
              breathCue: 'Exhale',
              instruction: pose.steps[1] || pose.name,
              joints: {
                head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
                shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
                elbowL: { x: 162, y: 54 }, elbowR: { x: 238, y: 54 },
                handL: { x: 174, y: 30 }, handR: { x: 226, y: 30 },
                hip: { x: 200, y: 134 },
                kneeL: { x: 190, y: 176 }, kneeR: { x: 210, y: 176 },
                footL: { x: 186, y: 220 }, footR: { x: 214, y: 220 },
              },
            },
          ],
    [pose]
  );

  const totalDuration = keyframes.length * PHASE_SECONDS;
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [recordingClip, setRecordingClip] = useState(false);
  const [clipNote, setClipNote] = useState('');

  const timeRef = useRef(0);
  const playingRef = useRef(playing);
  const speedRef = useRef(speed);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // Reset timeline smoothly when pose changes
  useEffect(() => {
    timeRef.current = 0;
    setCurrentTime(0);
    setPlaying(true);
    setClipNote('');
    stopAllVoicePlayback();
    setSpeaking(false);
  }, [pose.id]);

  useEffect(() => {
    return () => {
      stopAllVoicePlayback();
    };
  }, []);

  // Main 60fps canvas animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (sec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const phaseFloat = (sec % totalDuration) / PHASE_SECONDS;
      const idxA = Math.floor(phaseFloat) % keyframes.length;
      const idxB = (idxA + 1) % keyframes.length;
      const localT = phaseFloat - Math.floor(phaseFloat);

      const frameA = keyframes[idxA];
      const frameB = keyframes[idxB];
      const joints = interpolateJoints(frameA.joints, frameB.joints, localT);

      // 1. Vibrant serene studio gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, STAGE_W, STAGE_H);
      bgGrad.addColorStop(0, '#FFFBEB');
      bgGrad.addColorStop(0.45, '#ECFEFF');
      bgGrad.addColorStop(1, '#EEF2FF');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);

      // Soft decorative sun & lotus halo behind practitioner
      const chestMid = mapPt({
        x: (joints.shoulderL.x + joints.shoulderR.x) / 2,
        y: (joints.shoulderL.y + joints.hip.y) / 2,
      });
      const breathPulse = 1 + Math.sin(sec * Math.PI * 0.5) * 0.14;
      const haloGrad = ctx.createRadialGradient(
        chestMid.x,
        chestMid.y,
        12,
        chestMid.x,
        chestMid.y,
        130 * breathPulse
      );
      haloGrad.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
      haloGrad.addColorStop(0.5, 'rgba(20, 184, 166, 0.12)');
      haloGrad.addColorStop(1, 'rgba(20, 184, 166, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(chestMid.x, chestMid.y, 130 * breathPulse, 0, Math.PI * 2);
      ctx.fill();

      // Breathing pulse guide ring
      ctx.strokeStyle = 'rgba(13, 148, 136, 0.24)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(chestMid.x, chestMid.y, 58 * breathPulse, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Floor mat & subtle depth shadow
      const matY = mapPt({ x: 200, y: 221 }).y;
      const matGrad = ctx.createLinearGradient(85, matY, 635, matY + 18);
      matGrad.addColorStop(0, '#0F766E');
      matGrad.addColorStop(0.5, '#0D9488');
      matGrad.addColorStop(1, '#0284C7');
      ctx.fillStyle = matGrad;
      ctx.beginPath();
      ctx.roundRect(90, matY, STAGE_W - 180, 14, 7);
      ctx.fill();

      // Soft ground shadow beneath hip
      const hipMapped = mapPt(joints.hip);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.beginPath();
      ctx.ellipse(hipMapped.x, matY + 3, 62, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Draw human practitioner figure cleanly
      const head = mapPt(joints.head);
      const neck = mapPt(joints.neck);
      const shL = mapPt(joints.shoulderL);
      const shR = mapPt(joints.shoulderR);
      const elL = mapPt(joints.elbowL);
      const elR = mapPt(joints.elbowR);
      const haL = mapPt(joints.handL);
      const haR = mapPt(joints.handR);
      const hip = mapPt(joints.hip);
      const knL = mapPt(joints.kneeL);
      const knR = mapPt(joints.kneeR);
      const foL = mapPt(joints.footL);
      const foR = mapPt(joints.footR);

      const drawLimb = (
        p1: { x: number; y: number },
        p2: { x: number; y: number },
        width: number,
        color: string
      ) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      };

      // Back limbs (slightly deeper indigo-teal for clear left/right 3D depth)
      drawLimb(hip, knR, 14, '#1E3A8A');
      drawLimb(knR, foR, 12, '#1E3A8A');
      drawLimb(shR, elR, 11, '#0369A1');
      drawLimb(elR, haR, 10, '#F59E0B');

      // Torso fill / core shape
      ctx.fillStyle = '#0F766E';
      ctx.beginPath();
      ctx.moveTo(shL.x, shL.y);
      ctx.lineTo(shR.x, shR.y);
      ctx.lineTo(hip.x + 12, hip.y);
      ctx.lineTo(hip.x - 12, hip.y);
      ctx.closePath();
      ctx.fill();
      drawLimb(neck, hip, 20, '#0F766E');

      // Front limbs (brighter vibrant teal & amber skin/accent tone)
      drawLimb(hip, knL, 14, '#312E81');
      drawLimb(knL, foL, 12, '#312E81');
      drawLimb(shL, elL, 11, '#0D9488');
      drawLimb(elL, haL, 10, '#FBBF24');

      // Shoulders crossbar
      drawLimb(shL, shR, 13, '#0F766E');

      // Neck + Head
      drawLimb(head, neck, 10, '#F59E0B');
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(head.x, head.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle glowing alignment joint markers
      const keyJoints = [shL, shR, hip, knL, knR, haL, haR, foL, foR];
      ctx.fillStyle = '#FFFFFF';
      keyJoints.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Top-left pose badge + top-right breath cue banner inside video frame
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(18, 16, 260, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${pose.name}`, 30, 35);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${pose.sanskritName} · ${pose.difficulty}`, 30, 51);

      ctx.fillStyle = 'rgba(13, 148, 136, 0.9)';
      ctx.beginPath();
      ctx.roundRect(STAGE_W - 198, 16, 180, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Breath: ${frameA.breathCue}`, STAGE_W - 108, 37);
      ctx.textAlign = 'left';

      // 5. Cinema bottom instruction subtitle bar
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.fillRect(0, STAGE_H - 58, STAGE_W, 58);

      ctx.fillStyle = '#5EEAD4';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `Step ${idxA + 1}/${keyframes.length}: ${frameA.phaseLabel}`,
        20,
        STAGE_H - 35
      );
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(frameA.instruction.slice(0, 82), 20, STAGE_H - 14);
    };

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      if (playingRef.current) {
        const next = (timeRef.current + dt * speedRef.current) % totalDuration;
        timeRef.current = next;
        setCurrentTime(next);
      }
      drawFrame(timeRef.current);
      rafId = requestAnimationFrame(tick);
    };

    drawFrame(timeRef.current);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [keyframes, totalDuration, pose.name, pose.sanskritName, pose.difficulty]);

  const activePhaseIndex = Math.floor((currentTime % totalDuration) / PHASE_SECONDS) % keyframes.length;

  const handleToggleVoice = async () => {
    if (speaking) {
      stopAllVoicePlayback();
      setSpeaking(false);
      return;
    }
    const script = [
      `${pose.name}, or ${pose.sanskritName}.`,
      ...pose.steps,
      `Safety note: ${pose.avoidIf}`,
    ].join(' ');
    await speakGuidanceText(
      script,
      language,
      voiceName,
      () => setSpeaking(true),
      () => setSpeaking(false)
    );
  };

  const handleDownloadVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setClipNote('Video export requires a desktop Chromium/Firefox browser; playback works directly above.');
      return;
    }
    try {
      setRecordingClip(true);
      setClipNote('Recording smooth animated video clip...');
      timeRef.current = 0;
      setCurrentTime(0);
      setPlaying(true);

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pathlight-yoga-${pose.id}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setRecordingClip(false);
        setClipNote('Animated yoga video downloaded (.webm).');
      };
      recorder.start();
      window.setTimeout(() => {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }, Math.min(8500, totalDuration * 550));
    } catch {
      setRecordingClip(false);
      setClipNote('Could not export WebM video in this browser.');
    }
  };

  return (
    <div className="space-y-3">
      {/* Animated Video Canvas Frame */}
      <div className="widget-3d relative rounded-2xl overflow-hidden border-2 border-teal-300 dark:border-teal-700 bg-slate-900">
        <canvas
          ref={canvasRef}
          width={STAGE_W}
          height={STAGE_H}
          className="w-full h-auto block aspect-[18/11]"
        />
      </div>

      {/* Video Transport & Timeline Bar */}
      <div className="widget-3d-tile p-3.5 rounded-2xl bg-gradient-to-r from-teal-50 via-cyan-50 to-amber-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 border border-teal-200/80 dark:border-slate-700 space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white shrink-0"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pause' : 'Play Video'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              timeRef.current = 0;
              setCurrentTime(0);
              setPlaying(true);
            }}
            className="btn-3d p-2 rounded-xl border border-teal-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300"
            title="Replay from start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <input
            type="range"
            min={0}
            max={totalDuration - 0.05}
            step={0.05}
            value={currentTime}
            onChange={(e) => {
              const v = Number(e.target.value);
              timeRef.current = v;
              setCurrentTime(v);
            }}
            aria-label="Scrub animated yoga video timeline"
            className="flex-1 accent-teal-600 cursor-pointer"
          />

          <span className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
            00:{String(Math.floor(currentTime)).padStart(2, '0')} / 00:{String(totalDuration).padStart(2, '0')}
          </span>
        </div>

        {/* Clickable Video Phase Jump Buttons + Speed + Voice + Download */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {keyframes.map((kf, i) => (
              <button
                key={`${kf.phaseLabel}-${i}`}
                type="button"
                onClick={() => {
                  const targetSec = i * PHASE_SECONDS;
                  timeRef.current = targetSec;
                  setCurrentTime(targetSec);
                }}
                className={`btn-3d px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                  activePhaseIndex === i
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-stone-200 dark:border-slate-700'
                }`}
              >
                {i + 1}. {kf.phaseLabel}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value) as 0.75 | 1 | 1.25)}
              aria-label="Playback speed"
              className="widget-3d-tile px-2 py-1 text-xs font-mono rounded-lg border border-teal-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <option value={0.75}>0.75x Slow</option>
              <option value={1}>1x Normal</option>
              <option value={1.25}>1.25x Flow</option>
            </select>

            <button
              type="button"
              onClick={handleToggleVoice}
              className={`btn-3d inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all ${
                speaking
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border-violet-600'
                  : 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-slate-700'
              }`}
            >
              {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{speaking ? 'Stop Voice' : 'Voice Guide'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadVideo}
              disabled={recordingClip}
              className="btn-3d inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white disabled:opacity-60"
            >
              {recordingClip ? <Film className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{recordingClip ? 'Saving...' : 'Save Video'}</span>
            </button>
          </div>
        </div>

        {clipNote && (
          <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{clipNote}</span>
          </p>
        )}
      </div>
    </div>
  );
}
