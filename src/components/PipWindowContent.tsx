import { useEffect, useRef, useState } from 'react';
import { COMPETING_RESPONSES, formatCameraLabel, formatDuration } from '../lib/storage';
import type {
  CalmingTechniqueId,
  CameraAngleWarning,
  CameraDeviceOption,
  EngineStatus,
  FalseAlarmReason,
  FrameGeometry,
  MicState,
  PostureChangePrompt,
  PostureState,
  RestlessnessLevel,
  VoiceComfortStatus,
  WorkContext,
} from '../types';
import { CameraAngleMiniPreview } from './CameraAngleMiniPreview';
import { CyclicSighPacer } from './CyclicSighPacer';

interface PipWindowContentProps {
  userName?: string;
  status: EngineStatus;
  calmSeconds: number;
  urgesRedirected: number;
  handInZone: boolean;
  stage1Glow: boolean;
  stage1AutoCatchActive: boolean;
  stage2AlertOpen: boolean;
  faceState: 'detected' | 'cached' | 'away';
  sideAngle: boolean;
  cameraState: 'live' | 'muted' | 'ended';
  cameraStalled: boolean;
  cameraOn: boolean;
  micOn: boolean;
  cameraLabel: string;
  selectedCameraId: string;
  availableCameras: CameraDeviceOption[];
  frameGeometry: FrameGeometry | null;
  pipWindow: Window | null;
  detectCount: number;
  handsCount: number;
  fps: number;
  dwellSec: number;
  stage1DwellSec: number;
  stage2DwellSec: number;
  zoneScale: number;
  pinchFilterEnabled: boolean;
  pinnedResponses: string[];
  workContext: WorkContext;
  sitStandGuidanceEnabled: boolean;
  micEnabled: boolean;
  postureState: PostureState;
  boutSeconds: number;
  sitWindowMinutes: number;
  standWindowMinutes: number;
  restlessnessLevel: RestlessnessLevel;
  voiceDb: number;
  voiceLeqDb: number;
  voiceStatus: VoiceComfortStatus;
  micState: MicState;
  voiceComfortMinDb: number;
  voiceComfortMaxDb: number;
  isSpeaking: boolean;
  inMeetingMode: boolean;
  pendingPosturePrompt: PostureChangePrompt | null;
  cameraAngleWarning: CameraAngleWarning | null;
  onAcknowledgeCameraAngle: () => void;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  onSelectCamera: (deviceId: string) => void;
  onRescanBestCamera: () => void;
  onUpdateWorkContext: (next: WorkContext) => void;
  onTogglePosture: (next: PostureState) => void;
  onConfirmPosturePrompt: (accepted: boolean) => void;
  onToggleMeetingMode: () => void;
  onClearSpeaking: () => void;
  onCompleteCalmingReset: (id: CalmingTechniqueId) => void;
  onStart: () => void;
  onStop: () => void;
  onAutoCatch: (responseId: string) => void;
  onGraceRecovery: () => void;
  onFalseAlarm: () => void;
  onCancelStage1FalseAlarm: () => void;
  onAdjustStage1Dwell: (delta: number) => void;
  onAdjustZoneScale: (delta: number) => void;
  onTogglePinchFilter: () => void;
  onTagFalseAlarm: (reason: FalseAlarmReason) => void;
  onClosePiP: () => void;
}

const COMPACT_PIP_HEIGHT = 132;
const DEFAULT_NORMAL_WIDTH = 316;
const DEFAULT_NORMAL_HEIGHT = 248;

export function PipWindowContent({
  userName = '',
  status,
  calmSeconds,
  urgesRedirected,
  handInZone,
  stage1Glow,
  stage1AutoCatchActive,
  stage2AlertOpen,
  faceState,
  cameraState,
  cameraStalled,
  cameraOn,
  micOn,
  cameraLabel,
  selectedCameraId,
  availableCameras,
  frameGeometry,
  pipWindow,
  detectCount,
  handsCount,
  fps,
  dwellSec,
  stage1DwellSec,
  stage2DwellSec,
  zoneScale,
  pinchFilterEnabled,
  pinnedResponses,
  workContext,
  sitStandGuidanceEnabled,
  micEnabled,
  postureState,
  restlessnessLevel,
  voiceDb,
  voiceLeqDb,
  voiceStatus,
  micState,
  voiceComfortMinDb,
  voiceComfortMaxDb,
  isSpeaking,
  inMeetingMode,
  pendingPosturePrompt,
  cameraAngleWarning,
  onAcknowledgeCameraAngle,
  onToggleCamera,
  onToggleMic,
  onSelectCamera,
  onRescanBestCamera,
  onUpdateWorkContext,
  onTogglePosture,
  onConfirmPosturePrompt,
  onToggleMeetingMode,
  onClearSpeaking,
  onCompleteCalmingReset,
  onStart,
  onStop,
  onAutoCatch,
  onGraceRecovery,
  onFalseAlarm,
  onCancelStage1FalseAlarm,
  onAdjustStage1Dwell,
  onAdjustZoneScale,
  onTogglePinchFilter,
  onTagFalseAlarm,
  onClosePiP,
}: PipWindowContentProps) {
  const [pacerOpen, setPacerOpen] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [cameraDrawerOpen, setCameraDrawerOpen] = useState(false);
  const [showFalseTagRow, setShowFalseTagRow] = useState(false);

  // Remember the user's normal (expanded) window size AND pre-overlay size so every
  // Compact / Expand / Tune / Sigh click resizes the actual Document PiP window smoothly.
  const normalSizeRef = useRef<{ width: number; height: number }>({
    width: DEFAULT_NORMAL_WIDTH,
    height: DEFAULT_NORMAL_HEIGHT,
  });
  const preOverlayRef = useRef<{ width: number; height: number; wasCompact: boolean } | null>(null);

  useEffect(() => {
    if (!showFalseTagRow) return;
    const t = window.setTimeout(() => setShowFalseTagRow(false), 6500);
    return () => window.clearTimeout(t);
  }, [showFalseTagRow]);

  const resizePip = (width: number, height: number) => {
    if (!pipWindow || pipWindow.closed) return;
    try {
      pipWindow.resizeTo(Math.round(width), Math.round(height));
    } catch {
      // Some browsers restrict programmatic resize; container scrolls cleanly as fallback
    }
  };

  const handleToggleCompact = () => {
    const nextCompact = !compactMode;
    if (cameraDrawerOpen) {
      setCameraDrawerOpen(false);
      preOverlayRef.current = null;
    }
    setCompactMode(nextCompact);
    if (!pipWindow || pipWindow.closed) return;
    if (nextCompact) {
      normalSizeRef.current = {
        width: Math.max(pipWindow.outerWidth, DEFAULT_NORMAL_WIDTH),
        height: Math.max(pipWindow.outerHeight, DEFAULT_NORMAL_HEIGHT),
      };
      resizePip(Math.min(pipWindow.outerWidth, DEFAULT_NORMAL_WIDTH), COMPACT_PIP_HEIGHT);
    } else {
      resizePip(normalSizeRef.current.width, normalSizeRef.current.height);
    }
  };

  const setCameraDrawerWithResize = (nextOpen: boolean) => {
    setCameraDrawerOpen(nextOpen);
    if (nextOpen) {
      if (!preOverlayRef.current && pipWindow && !pipWindow.closed) {
        preOverlayRef.current = {
          width: pipWindow.outerWidth,
          height: pipWindow.outerHeight,
          wasCompact: compactMode,
        };
      }
      if (compactMode) {
        setCompactMode(false);
      }
      const baseW = pipWindow && !pipWindow.closed ? pipWindow.outerWidth : DEFAULT_NORMAL_WIDTH;
      const baseH = normalSizeRef.current.height;
      resizePip(Math.max(baseW, 342), Math.min(680, Math.max(baseH + 310, 565)));
    } else if (preOverlayRef.current) {
      const { width, height, wasCompact } = preOverlayRef.current;
      preOverlayRef.current = null;
      if (wasCompact) {
        setCompactMode(true);
      }
      resizePip(width, height);
    }
  };

  const openSighWithResize = () => {
    if (!preOverlayRef.current && pipWindow && !pipWindow.closed) {
      preOverlayRef.current = {
        width: pipWindow.outerWidth,
        height: pipWindow.outerHeight,
        wasCompact: compactMode,
      };
    }
    setCameraDrawerOpen(false);
    setPacerOpen(true);
    const baseW = pipWindow && !pipWindow.closed ? pipWindow.outerWidth : DEFAULT_NORMAL_WIDTH;
    const baseH = pipWindow && !pipWindow.closed ? pipWindow.outerHeight : DEFAULT_NORMAL_HEIGHT;
    resizePip(Math.max(baseW, 326), Math.max(baseH, 304));
  };

  const closeSighWithResize = () => {
    setPacerOpen(false);
    if (preOverlayRef.current) {
      const { width, height, wasCompact } = preOverlayRef.current;
      preOverlayRef.current = null;
      if (wasCompact) {
        setCompactMode(true);
      }
      resizePip(width, height);
    }
  };

  const toggleCameraDrawer = () => {
    setCameraDrawerWithResize(!cameraDrawerOpen);
  };

  const isRunning = status === 'running';
  const isBusy =
    status === 'requesting-camera' ||
    status === 'loading-models' ||
    status === 'choosing-camera';
  const camBroken = isRunning && cameraOn && (cameraState !== 'live' || cameraStalled);
  const camActivelyDetecting = isRunning && cameraOn && !camBroken && detectCount > 0;
  const isGlowing = !camBroken && cameraOn && (stage2AlertOpen || stage1Glow || handInZone);
  const showStage1Cancel =
    isRunning && cameraOn && !stage2AlertOpen && (stage1Glow || stage1AutoCatchActive);
  const dwellPct = Math.min(100, Math.round((dwellSec / Math.max(0.5, stage2DwellSec)) * 100));
  const cleanName = userName.trim();

  const shortCameraName = formatCameraLabel(
    cameraLabel ||
      availableCameras.find((c) => c.deviceId === selectedCameraId)?.label ||
      availableCameras[0]?.label
  );

  const topResponse =
    COMPETING_RESPONSES.find((r) => pinnedResponses.includes(r.id)) ?? COMPETING_RESPONSES[0];

  // Voice dBA meter positioning (26..88 dBA)
  const DB_MIN = 26;
  const DB_MAX = 88;
  const toDbPct = (db: number) =>
    Math.max(0, Math.min(100, ((db - DB_MIN) / (DB_MAX - DB_MIN)) * 100));
  const liveDbPct = micState === 'active' ? toDbPct(voiceDb) : 0;
  const leqDbPct = micState === 'active' && voiceLeqDb > 0 ? toDbPct(voiceLeqDb) : 0;
  const comfortStartPct = toDbPct(voiceComfortMinDb);
  const comfortWidthPct = Math.max(8, toDbPct(voiceComfortMaxDb) - comfortStartPct);

  const confirmText = !isRunning
    ? 'Paused'
    : !cameraOn
      ? 'Cam off'
      : camBroken
        ? 'Cam paused'
        : camActivelyDetecting
          ? `${fps.toFixed(0)} FPS`
          : 'Starting…';

  const statusChip = !isRunning
    ? 'Idle'
    : !cameraOn
      ? micOn
        ? 'Mic only'
        : 'Off'
      : faceState === 'away'
        ? 'Away'
        : inMeetingMode
          ? 'Meeting'
          : isSpeaking
            ? 'Speaking'
            : restlessnessLevel === 'restless'
              ? 'Restless'
              : restlessnessLevel === 'stirring'
                ? 'Stirring'
                : 'Settled';

  const dwellRatio = Math.min(1, Math.max(0, dwellSec / Math.max(0.5, stage2DwellSec)));
  const pipGlowLevel =
    camBroken || !cameraOn
      ? 0
      : stage2AlertOpen
        ? 1
        : stage1Glow
          ? Math.max(0.48, Math.min(0.88, dwellRatio))
          : handInZone
            ? Math.max(0.14, dwellRatio * 0.72)
            : 0;

  const pipGlowStyle: React.CSSProperties | undefined =
    pipGlowLevel > 0.02
      ? {
          boxShadow: `inset 0 0 ${Math.round(24 + pipGlowLevel * 44)}px ${Math.round(
            6 + pipGlowLevel * 14
          )}px rgba(214, 126, 76, ${(0.14 + pipGlowLevel * 0.34).toFixed(3)})`,
        }
      : undefined;

  const handlePipStage1FalseAlarm = () => {
    onCancelStage1FalseAlarm();
    setShowFalseTagRow(true);
  };

  const handlePipStage2FalseAlarm = () => {
    onFalseAlarm();
    setShowFalseTagRow(true);
  };

  const handlePickFalseTag = (reason: FalseAlarmReason) => {
    onTagFalseAlarm(reason);
    setShowFalseTagRow(false);
  };

  const isCompactView = compactMode && !stage2AlertOpen && !pacerOpen && !cameraDrawerOpen;

  return (
    <div
      className={`pip-shell ${isCompactView ? 'pip-shell--compact' : ''} ${
        stage2AlertOpen ? 'pip-shell--alert' : isGlowing ? 'pip-shell--stage1' : ''
      }`}
      style={pipGlowStyle}
    >
      <div className="pip-top-row pip-top-row--slim">
        <div className="pip-brand">
          <span
            className={`pip-orb ${
              camBroken
                ? 'pip-orb--warn'
                : isGlowing
                  ? 'pip-orb--glow'
                  : camActivelyDetecting
                    ? 'pip-orb--live'
                    : ''
            }`}
          />
          <span className="pip-mini-status tabular">
            {confirmText} · <strong>{statusChip}</strong>
            {isCompactView && (
              <span className="pip-top-compact-time"> · {formatDuration(calmSeconds)}</span>
            )}
          </span>
        </div>
        <div className="pip-top-actions">
          {!isRunning && !stage2AlertOpen && !pacerOpen && !isCompactView && (
            <button
              type="button"
              className="btn btn-primary btn-xs pip-top-begin-btn"
              disabled={isBusy}
              onClick={onStart}
            >
              {status === 'requesting-camera'
                ? 'Starting…'
                : status === 'loading-models'
                  ? 'Loading…'
                  : status === 'choosing-camera'
                    ? 'Camera…'
                    : 'Begin'}
            </button>
          )}
          {!stage2AlertOpen && !pacerOpen && (
            <button
              type="button"
              className="text-link-btn text-link-btn--muted pip-tab-btn"
              title={isCompactView ? 'Expand mini-window' : 'Shrink to compact bar'}
              onClick={handleToggleCompact}
            >
              {isCompactView ? 'Expand' : 'Compact'}
            </button>
          )}
          <button type="button" className="text-link-btn text-link-btn--muted pip-tab-btn" onClick={onClosePiP}>
            Tab ↗
          </button>
        </div>
      </div>

      {stage2AlertOpen ? (
        <div className="pip-alert-body">
          <h2 className="pip-headline">
            {cleanName ? `${cleanName} — hands down.` : 'Hands down · let it pass.'}
          </h2>
          <p className="pip-prompt">{topResponse.instruction}</p>
          <div className="pip-alert-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onAutoCatch(topResponse.id)}
            >
              Caught it
            </button>
            <button type="button" className="btn btn-subtle btn-sm" onClick={onGraceRecovery}>
              Grace
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handlePipStage2FalseAlarm}>
              False alarm
            </button>
          </div>
        </div>
      ) : pacerOpen ? (
        <div className="pip-pacer-wrap">
          <CyclicSighPacer
            compact
            totalCycles={5}
            onComplete={() => {
              closeSighWithResize();
              onCompleteCalmingReset('cyclic-sigh');
            }}
            onCancel={closeSighWithResize}
          />
        </div>
      ) : isCompactView ? (
        /* Truly shrunken compact floating bar: live alert cancel + 4 key power-user buttons */
        <div className="pip-compact-body">
          {showStage1Cancel && (
            <div className="pip-stage1-bar" role="status">
              <span className="pip-angle-text">
                {handInZone ? `Hand near brow · ${dwellSec.toFixed(1)}s` : 'Stage 1 cue'}
              </span>
              <button
                type="button"
                className="micro-chip micro-chip--warm"
                onClick={handlePipStage1FalseAlarm}
              >
                False alarm
              </button>
            </div>
          )}

          {showFalseTagRow && (
            <div className="pip-angle-bar" role="status">
              <span className="pip-angle-text">Was it:</span>
              <div className="pip-confirm-btns">
                <button
                  type="button"
                  className="btn btn-subtle btn-xs"
                  onClick={() => handlePickFalseTag('hands-on-desk')}
                >
                  Desk
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => handlePickFalseTag('eye-scratch')}
                >
                  Eye
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => handlePickFalseTag('drinking')}
                >
                  Drink
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => handlePickFalseTag('ear')}
                >
                  Ear
                </button>
              </div>
            </div>
          )}

          {isGlowing && !showStage1Cancel && (
            <div className="dwell-track">
              <div className="dwell-fill" style={{ width: `${dwellPct}%` }} />
            </div>
          )}

          {/* 4 Key Compact Controls: On/Off · Sit/Stand · Sigh · Calibrate/Tune */}
          <div className="pip-cmd-row pip-compact-controls">
            {isRunning ? (
              <button
                type="button"
                className="micro-chip micro-chip--on"
                title="Pause Still Rhythm"
                onClick={onStop}
              >
                <span className="micro-dot" aria-hidden="true" />
                <span>On</span>
              </button>
            ) : (
              <button
                type="button"
                className="micro-chip micro-chip--primary"
                disabled={isBusy}
                title="Begin Still Rhythm"
                onClick={onStart}
              >
                <span>Begin</span>
              </button>
            )}

            {workContext === 'desk' && sitStandGuidanceEnabled && (
              <button
                type="button"
                className={`micro-chip ${postureState === 'standing' ? 'micro-chip--on' : ''}`}
                title={postureState === 'sitting' ? 'Switch to Standing' : 'Switch to Sitting'}
                onClick={() =>
                  onTogglePosture(postureState === 'sitting' ? 'standing' : 'sitting')
                }
              >
                <span>{postureState === 'standing' ? 'Stand' : 'Sit'}</span>
              </button>
            )}

            <button
              type="button"
              className={`micro-chip ${
                restlessnessLevel === 'restless' && !inMeetingMode && !isSpeaking
                  ? 'micro-chip--primary'
                  : ''
              }`}
              title="60-second guided sigh"
              onClick={openSighWithResize}
            >
              <span>Sigh</span>
            </button>

            <button
              type="button"
              className="micro-chip"
              title={`Calibrate false alarms & live outline (${shortCameraName})`}
              onClick={() => setCameraDrawerWithResize(true)}
            >
              <span>Tune ▾</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="pip-calm-body">
          {/* Live Stage 1 False Alarm quick-cancel bar */}
          {showStage1Cancel && (
            <div className="pip-stage1-bar" role="status">
              <span className="pip-angle-text">
                {handInZone ? `Cue active · ${dwellSec.toFixed(1)}s` : 'Auto-catching redirect…'}
              </span>
              <button
                type="button"
                className="micro-chip micro-chip--warm"
                onClick={handlePipStage1FalseAlarm}
              >
                False alarm
              </button>
            </div>
          )}

          {isRunning && cameraOn && cameraAngleWarning && !showStage1Cancel && (
            <div className="pip-angle-bar" role="status">
              <span className="pip-angle-text">Angle off · still watching</span>
              <div className="pip-confirm-btns">
                <button
                  type="button"
                  className="btn btn-subtle btn-xs"
                  onClick={() => setCameraDrawerWithResize(true)}
                >
                  View
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={onAcknowledgeCameraAngle}
                >
                  Fine
                </button>
              </div>
            </div>
          )}

          {showFalseTagRow && (
            <div className="pip-angle-bar" role="status">
              <span className="pip-angle-text">Was it:</span>
              <div className="pip-confirm-btns">
                <button
                  type="button"
                  className="btn btn-subtle btn-xs"
                  onClick={() => handlePickFalseTag('hands-on-desk')}
                >
                  Hands on desk
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => handlePickFalseTag('eye-scratch')}
                >
                  Eye scratch
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => handlePickFalseTag('drinking')}
                >
                  Drink
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => handlePickFalseTag('ear')}
                >
                  Ear
                </button>
              </div>
            </div>
          )}

          {isRunning && !cameraDrawerOpen && pendingPosturePrompt && (
            <div className="pip-confirm-row">
              <span>
                {pendingPosturePrompt.candidate === 'standing' ? 'Stood up?' : 'Sat down?'}
              </span>
              <div className="pip-confirm-btns">
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={() => onConfirmPosturePrompt(true)}
                >
                  Yes
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => onConfirmPosturePrompt(false)}
                >
                  No
                </button>
              </div>
            </div>
          )}

          {/* 1. Compact Headline + Inline Calm/Redirected Readout + Dwell Bar */}
          <div>
            <div className="pip-headline-row">
              <h2 className="pip-headline pip-headline--slim">
                {camBroken
                  ? 'Detection paused'
                  : isGlowing
                    ? cleanName
                      ? `${cleanName}, hand near brow · ${dwellSec.toFixed(1)}s`
                      : `Hand near brow · ${dwellSec.toFixed(1)}s`
                    : !isRunning
                      ? 'Paused'
                      : !cameraOn
                        ? 'Camera off'
                        : faceState === 'away'
                          ? 'Waiting…'
                          : restlessnessLevel === 'restless' && !inMeetingMode && !isSpeaking
                            ? 'A quick sigh could help.'
                            : 'Hands at ease.'}
              </h2>
              <span className="pip-inline-stats tabular">
                {formatDuration(calmSeconds)} · {urgesRedirected}
              </span>
            </div>
            <div className="dwell-track" style={{ marginTop: 5 }}>
              <div className="dwell-fill" style={{ width: `${dwellPct}%` }} />
            </div>
          </div>

          {/* On-Demand Expandable Silhouette View + Camera Switcher + False-Alarm Calibration */}
          {cameraDrawerOpen && (
            <div className="pip-camera-drawer" role="region" aria-label="Silhouette, camera, and false-alarm calibration">
              <CameraAngleMiniPreview
                compact
                frameGeometry={frameGeometry}
                warningReason={cameraAngleWarning?.reason ?? null}
                isRunning={isRunning}
                cameraOn={cameraOn}
                fps={fps}
                handsCount={handsCount}
              />

              <div className="pip-cam-chips" role="group" aria-label="Switch camera">
                <button
                  type="button"
                  className={`camera-chip camera-chip--xs ${selectedCameraId === '' ? 'camera-chip--active' : ''}`}
                  onClick={() => onSelectCamera('')}
                >
                  Auto
                </button>
                {availableCameras.map((cam) => (
                  <button
                    key={cam.deviceId}
                    type="button"
                    className={`camera-chip camera-chip--xs ${selectedCameraId === cam.deviceId ? 'camera-chip--active' : ''}`}
                    onClick={() => onSelectCamera(cam.deviceId)}
                  >
                    {formatCameraLabel(cam.label)}
                  </button>
                ))}
              </div>

              {/* Live False-Alarm Calibration Strip */}
              <div className="cal-strip" role="group" aria-label="False-alarm sensitivity calibration">
                <div className="cal-stepper" title="Time hand must stay near brow before Stage 1 cue">
                  <span className="cal-stepper-label">Dwell</span>
                  <button
                    type="button"
                    className="cal-step-btn"
                    aria-label="Decrease dwell"
                    onClick={() => onAdjustStage1Dwell(-0.2)}
                  >
                    −
                  </button>
                  <span className="cal-step-val tabular">{stage1DwellSec.toFixed(1)}s</span>
                  <button
                    type="button"
                    className="cal-step-btn"
                    aria-label="Increase dwell"
                    onClick={() => onAdjustStage1Dwell(0.2)}
                  >
                    +
                  </button>
                </div>

                <div className="cal-stepper" title="Size of watched brow zone">
                  <span className="cal-stepper-label">Zone</span>
                  <button
                    type="button"
                    className="cal-step-btn"
                    aria-label="Shrink watched zone"
                    onClick={() => onAdjustZoneScale(-0.1)}
                  >
                    −
                  </button>
                  <span className="cal-step-val tabular">{Math.round(zoneScale * 100)}%</span>
                  <button
                    type="button"
                    className="cal-step-btn"
                    aria-label="Expand watched zone"
                    onClick={() => onAdjustZoneScale(0.1)}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={pinchFilterEnabled}
                  className={`micro-chip ${pinchFilterEnabled ? 'micro-chip--on' : ''}`}
                  title="Ignore open-palm scratches & glasses adjustments"
                  onClick={onTogglePinchFilter}
                >
                  <span className="micro-dot" aria-hidden="true" />
                  <span>Pinch</span>
                </button>
              </div>

              <div className="pip-drawer-footer">
                <button
                  type="button"
                  role="switch"
                  aria-checked={cameraOn}
                  disabled={isBusy}
                  className={`micro-chip ${cameraOn ? 'micro-chip--on' : ''}`}
                  onClick={onToggleCamera}
                >
                  <span className="micro-dot" aria-hidden="true" />
                  {cameraOn ? 'Cam on' : 'Cam off'}
                </button>
                {isRunning && cameraOn && availableCameras.length >= 2 && (
                  <button type="button" className="micro-chip" onClick={onRescanBestCamera}>
                    Rescan
                  </button>
                )}
                {isRunning && cameraOn && frameGeometry?.facePresent && (
                  <button
                    type="button"
                    className="micro-chip"
                    onClick={onAcknowledgeCameraAngle}
                  >
                    Save angle
                  </button>
                )}
                <button
                  type="button"
                  className="text-link-btn text-link-btn--muted pip-drawer-done"
                  onClick={() => setCameraDrawerWithResize(false)}
                >
                  Done ▴
                </button>
              </div>
            </div>
          )}

          {/* Slim 1-line Voice dBA comfort bar (only when Mic is on & drawer closed) */}
          {!cameraDrawerOpen && micEnabled && micOn && (
            <div className="pip-voice-mini">
              <span className="pip-voice-label">Voice</span>
              <div
                className={`voice-meter-track voice-meter-track--compact pip-voice-mini-track ${
                  voiceStatus === 'loud' ? 'voice-meter-track--loud' : ''
                }`}
              >
                <div
                  className="voice-comfort-band"
                  style={{ left: `${comfortStartPct}%`, width: `${comfortWidthPct}%` }}
                />
                <div
                  className={`voice-meter-fill ${
                    voiceStatus === 'loud'
                      ? 'voice-meter-fill--loud'
                      : voiceStatus === 'comfortable'
                        ? 'voice-meter-fill--ok'
                        : ''
                  }`}
                  style={{ width: `${liveDbPct}%` }}
                />
                {micState === 'active' && voiceLeqDb > 0 && (
                  <div className="pip-voice-leq-tick" style={{ left: `${leqDbPct}%` }} />
                )}
              </div>
              <span
                className={`pip-voice-val tabular ${
                  voiceStatus === 'loud'
                    ? 'pip-voice-val--loud'
                    : voiceStatus === 'comfortable'
                      ? 'pip-voice-val--ok'
                      : ''
                }`}
              >
                {micState === 'active' ? `${voiceDb} dB` : 'Off'}
              </span>
            </div>
          )}

          {/* Tiny, Boxless Power-User Toggle Strip */}
          <div className="pip-cmd-strip" role="region" aria-label="Quick toggles">
            <div className="pip-cmd-row">
              <button
                type="button"
                className={`micro-chip ${cameraOn ? 'micro-chip--on' : ''} ${cameraDrawerOpen ? 'micro-chip--open' : ''}`}
                aria-expanded={cameraDrawerOpen}
                title={`${shortCameraName} — click for live silhouette, camera switcher & false-alarm calibration`}
                onClick={toggleCameraDrawer}
              >
                <span className="micro-dot" aria-hidden="true" />
                <span>Cam</span>
                <span className="micro-caret" aria-hidden="true">
                  {cameraDrawerOpen ? '▴' : '▾'}
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={micOn}
                disabled={isBusy}
                className={`micro-chip ${micOn ? 'micro-chip--on' : ''}`}
                title={micOn ? 'Turn mic off' : 'Turn mic on'}
                onClick={onToggleMic}
              >
                <span className="micro-dot" aria-hidden="true" />
                <span>Mic</span>
              </button>

              {workContext === 'desk' && sitStandGuidanceEnabled && (
                <button
                  type="button"
                  className={`micro-chip ${postureState === 'standing' ? 'micro-chip--on' : ''}`}
                  title={postureState === 'sitting' ? 'Switch to Standing' : 'Switch to Sitting'}
                  onClick={() =>
                    onTogglePosture(postureState === 'sitting' ? 'standing' : 'sitting')
                  }
                >
                  <span>{postureState === 'standing' ? 'Stand' : 'Sit'}</span>
                </button>
              )}

              <button
                type="button"
                className={`micro-chip ${workContext === 'portable' ? 'micro-chip--warm' : ''}`}
                title={workContext === 'desk' ? 'Switch to Away' : 'Switch to Desk'}
                onClick={() => onUpdateWorkContext(workContext === 'desk' ? 'portable' : 'desk')}
              >
                <span>{workContext === 'desk' ? 'Desk' : 'Away'}</span>
              </button>
            </div>

            <div className="pip-cmd-row pip-cmd-row--actions">
              {isRunning ? (
                <button type="button" className="micro-chip micro-chip--action" onClick={onStop}>
                  Pause
                </button>
              ) : (
                <button
                  type="button"
                  className="micro-chip micro-chip--action micro-chip--primary"
                  disabled={isBusy}
                  onClick={onStart}
                >
                  Begin
                </button>
              )}
              {isRunning && isSpeaking && !inMeetingMode ? (
                <button
                  type="button"
                  className="micro-chip micro-chip--action micro-chip--on"
                  title="Auto-detected speaking — click to clear"
                  onClick={onClearSpeaking}
                >
                  Speaking ✕
                </button>
              ) : (
                <button
                  type="button"
                  className={`micro-chip micro-chip--action ${inMeetingMode ? 'micro-chip--warm' : ''}`}
                  aria-pressed={inMeetingMode}
                  onClick={onToggleMeetingMode}
                >
                  {inMeetingMode ? 'In meeting' : 'Meeting'}
                </button>
              )}
              <button
                type="button"
                className={`micro-chip micro-chip--action ${
                  restlessnessLevel === 'restless' && !inMeetingMode && !isSpeaking
                    ? 'micro-chip--primary'
                    : ''
                }`}
                onClick={openSighWithResize}
              >
                Sigh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
