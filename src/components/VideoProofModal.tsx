import React, { useEffect, useState } from 'react';
import { HabitQuest } from '../types';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

interface VideoProofModalProps {
  quest: HabitQuest;
  childName: string;
  isParentMode: boolean;
  onClose: () => void;
  onApprove?: (questId: string) => void;
  onReject?: (quest: HabitQuest) => void;
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

export const VideoProofModal: React.FC<VideoProofModalProps> = ({
  quest,
  childName,
  isParentMode,
  onClose,
  onApprove,
  onReject,
}) => {
  const duration = quest.proof?.durationSec ?? 24;
  const isSimulated = quest.proof?.isSimulated ?? true;
  const [playing, setPlaying] = useState(true);
  const [progressSec, setProgressSec] = useState(0);

  useEffect(() => {
    if (!playing || !isSimulated) return;
    const id = window.setInterval(() => {
      setProgressSec((prev) => (prev >= duration ? 0 : prev + 0.5));
    }, 500);
    return () => window.clearInterval(id);
  }, [playing, isSimulated, duration]);

  const pct = Math.min(100, (progressSec / Math.max(1, duration)) * 100);

  return (
    <div
      className="fixed inset-0 z-40 bg-light-inverse-surface/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Video proof for ${quest.title}`}
    >
      <div
        className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-light-surface border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {childName} • {quest.proof?.uploadedLabel || 'Just now'}
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">{quest.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video preview"
            className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Media player */}
        <div className="relative rounded-lg overflow-hidden aspect-[4/3] bg-light-inverse-surface border-2 border-light-outline-variant">
          {!isSimulated && quest.proof?.isVideo ? (
            <video
              src={quest.proof.mediaUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          ) : !isSimulated && quest.proof && !quest.proof.isVideo ? (
            <img
              src={quest.proof.mediaUrl}
              alt={`${quest.title} photo proof`}
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <SafeImage
                src={quest.proof?.thumbnailUrl}
                alt={`${quest.title} video proof`}
                fallbackIcon="videocam"
                fallbackBgClass="bg-light-inverse-surface"
                fallbackColorClass="text-light-inverse-on-surface"
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  playing ? 'scale-105' : 'scale-100'
                }`}
              />
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause playback' : 'Resume playback'}
                className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-light-surface-container-lowest/90 text-light-primary flex items-center justify-center cursor-pointer"
              >
                <Icon name={playing ? 'pause' : 'play_arrow'} size={30} filled />
              </button>
              <div className="absolute bottom-0 inset-x-0 p-gutter-sm bg-gradient-to-t from-black/80 to-transparent flex items-center gap-gutter-sm">
                <span className="font-mono text-[11px] text-white tabular-nums">
                  {formatSec(progressSec)}
                </span>
                <div className="flex-1 h-1.5 rounded-full bg-white/30 overflow-hidden">
                  <div
                    className="h-full bg-light-inverse-primary rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] text-white tabular-nums">
                  {formatSec(duration)}
                </span>
              </div>
            </>
          )}
        </div>

        {isParentMode && onApprove && onReject ? (
          <div className="grid grid-cols-2 gap-gutter-md">
            <button
              type="button"
              onClick={() => {
                onClose();
                onReject(quest);
              }}
              className="py-2.5 px-4 rounded-full bg-light-surface-container-lowest text-light-error border-2 border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Icon name="close" size={18} />
              <span>Reject</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onApprove(quest.id);
                onClose();
              }}
              className="py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 font-label text-label-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Icon name="check" size={18} />
              <span>Confirm +{quest.coins}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
          >
            Got it
          </button>
        )}
      </div>
    </div>
  );
};
