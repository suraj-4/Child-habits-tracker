import React, { useEffect, useRef, useState } from 'react';
import { HabitQuest, VideoProof } from '../types';
import { STITCH_IMAGES } from '../data/seed';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface RecordProofViewProps {
  quest: HabitQuest;
  onBack: () => void;
  onSubmitProof: (questId: string, proof: VideoProof) => void;
}

const MAX_SECONDS = 60;

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const RecordProofView: React.FC<RecordProofViewProps> = ({
  quest,
  onBack,
  onSubmitProof,
}) => {
  const [isRecording, setIsRecording] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(18);
  const [flashOn, setFlashOn] = useState(false);
  const [mirrored, setMirrored] = useState(false);
  const [hasLiveStream, setHasLiveStream] = useState(false);
  const [cameraMode, setCameraMode] = useState<'user' | 'environment'>('user');
  const [uploadedPreview, setUploadedPreview] = useState<{
    url: string;
    isVideo: boolean;
    fileName: string;
  } | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Recording timer
  useEffect(() => {
    if (!isRecording || uploadedPreview) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev >= MAX_SECONDS) {
          setIsRecording(false);
          return MAX_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording, uploadedPreview]);

  const startLiveCamera = async (facing: 'user' | 'environment') => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setHasLiveStream(true);

      // Start capturing video chunks if supported
      if (typeof MediaRecorder !== 'undefined') {
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            setRecordedVideoUrl(url);
          }
        };
        recorder.start();
        mediaRecorderRef.current = recorder;
      }
      return true;
    } catch {
      setHasLiveStream(false);
      return false;
    }
  };

  const handleToggleRecord = async () => {
    if (uploadedPreview) {
      setUploadedPreview(null);
      setRecordedVideoUrl(null);
      setElapsedSec(0);
      setIsRecording(true);
      await startLiveCamera(cameraMode);
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    } else {
      setRecordedVideoUrl(null);
      setElapsedSec(0);
      setIsRecording(true);
      if (!hasLiveStream) {
        await startLiveCamera(cameraMode);
      } else if (streamRef.current && typeof MediaRecorder !== 'undefined') {
        chunksRef.current = [];
        const recorder = new MediaRecorder(streamRef.current);
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            setRecordedVideoUrl(URL.createObjectURL(blob));
          }
        };
        recorder.start();
        mediaRecorderRef.current = recorder;
      }
    }
  };

  const handleSwitchCamera = async () => {
    const next = cameraMode === 'user' ? 'environment' : 'user';
    setCameraMode(next);
    setMirrored((m) => !m);
    if (hasLiveStream) {
      await startLiveCamera(next);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const url = URL.createObjectURL(file);
    setIsRecording(false);
    setUploadedPreview({ url, isVideo, fileName: file.name });
  };

  const handleSubmit = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    const proof: VideoProof = uploadedPreview
      ? {
          id: `proof-${Date.now()}`,
          mediaUrl: uploadedPreview.url,
          thumbnailUrl: uploadedPreview.isVideo ? STITCH_IMAGES.videoProofReading : uploadedPreview.url,
          isVideo: uploadedPreview.isVideo,
          isSimulated: false,
          durationSec: Math.max(elapsedSec, 12),
          uploadedAt: new Date().toISOString(),
          uploadedLabel: 'Just now',
          note: uploadedPreview.fileName,
        }
      : {
          id: `proof-${Date.now()}`,
          mediaUrl: recordedVideoUrl || STITCH_IMAGES.videoProofReading,
          thumbnailUrl: STITCH_IMAGES.videoProofReading,
          isVideo: true,
          isSimulated: !recordedVideoUrl,
          durationSec: Math.max(elapsedSec, 5),
          uploadedAt: new Date().toISOString(),
          uploadedLabel: 'Just now',
        };

    onSubmitProof(quest.id, proof);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Task Flow Contextual Header */}
      <header className="px-page-margin py-gutter-md flex items-center justify-between border-b-2 border-light-outline-variant/50">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to quests"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container-low active:scale-95 transition-all duration-100 cursor-pointer"
        >
          <Icon name="arrow_back" size={20} />
        </button>

        <h1 className="font-headline text-headline-md text-light-on-surface">Record Proof</h1>

        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-coin-surface text-on-coin-surface tabular-nums">
          <Icon name="monetization_on" size={16} filled className="text-coin-gold" />
          <span className="font-label text-label-sm">+{quest.coins}</span>
        </span>
      </header>

      {/* Main Camera Task Flow */}
      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col justify-between gap-gutter-lg">
        {/* Active Quest Prompt Banner */}
        <article className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md">
          <span
            className={`inline-flex items-center justify-center w-11 h-11 rounded-md shrink-0 ${
              quest.iconTone === 'secondary'
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'bg-light-primary-container text-light-on-primary-container'
            }`}
          >
            <Icon name={quest.icon} size={24} />
          </span>
          <div className="flex-1 flex flex-col gap-0.5 min-w-0">
            <h2 className="font-title text-title-md text-light-on-surface truncate">
              {quest.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
              {quest.prompt}
            </p>
          </div>
        </article>

        {/* In-App Camera Viewfinder */}
        <section
          aria-label="Video camera viewfinder"
          className="relative rounded-xl overflow-hidden border-2 border-light-outline-variant bg-light-inverse-surface aspect-[3/4] flex flex-col justify-between"
        >
          {uploadedPreview ? (
            uploadedPreview.isVideo ? (
              <video
                src={uploadedPreview.url}
                controls
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img
                src={uploadedPreview.url}
                alt="Uploaded proof preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )
          ) : hasLiveStream ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`absolute inset-0 w-full h-full object-cover transition-transform duration-200 ${
                mirrored ? 'scale-x-[-1]' : ''
              } ${flashOn ? 'brightness-125' : ''}`}
            />
          ) : (
            <SafeImage
              src={STITCH_IMAGES.videoProofReading}
              alt="Child reading a storybook in front of camera"
              fallbackIcon="videocam"
              fallbackBgClass="bg-light-inverse-surface"
              fallbackColorClass="text-light-inverse-on-surface"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-200 ${
                mirrored ? 'scale-x-[-1]' : ''
              } ${flashOn ? 'brightness-125 contrast-105' : ''}`}
            />
          )}

          {/* Soft screen-flash ring when flash is active */}
          {flashOn && (
            <div
              className="pointer-events-none absolute inset-0 border-8 border-white/40 z-[5]"
              aria-hidden="true"
            />
          )}

          {/* Top Recording Timer Overlay */}
          <div className="relative z-10 p-gutter-md flex items-center justify-between">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-secondary text-light-on-secondary tabular-nums">
              <span
                className={`w-2.5 h-2.5 rounded-full bg-light-on-secondary ${
                  isRecording ? 'animate-pulse' : 'opacity-60'
                }`}
                aria-hidden="true"
              />
              <span className="font-mono text-mono-md">
                {uploadedPreview
                  ? 'READY'
                  : `${formatTimer(elapsedSec)} / ${formatTimer(MAX_SECONDS)}`}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setFlashOn((f) => !f)}
              aria-label={flashOn ? 'Turn flash off' : 'Toggle flash'}
              aria-pressed={flashOn}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors cursor-pointer ${
                flashOn
                  ? 'bg-coin-surface text-coin-gold border-2 border-coin-gold/50'
                  : 'bg-light-surface-container-lowest/90 text-light-on-surface'
              }`}
            >
              <Icon name={flashOn ? 'flash_on' : 'flash_off'} size={20} filled={flashOn} />
            </button>
          </div>

          {/* Bottom Scrim + Tip */}
          <div className="relative z-10 p-gutter-md bg-gradient-to-t from-light-inverse-surface/90 to-transparent">
            <p className="font-body text-body-sm text-light-inverse-on-surface text-center text-balance">
              {uploadedPreview
                ? 'Looks awesome! Tap the green button to send it to Mom.'
                : isRecording
                  ? "Keep recording or tap Stop when you're ready to send!"
                  : `Clip saved (${formatTimer(elapsedSec)}). Send it or record again!`}
            </p>
          </div>
        </section>

        {/* Camera & Submit Controls */}
        <footer className="flex flex-col gap-gutter-md pb-gutter-sm">
          <div className="flex items-center justify-center gap-gutter-xl">
            <button
              type="button"
              onClick={handleSwitchCamera}
              aria-label="Switch camera"
              className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container-low active:scale-95 transition-all cursor-pointer"
            >
              <Icon name="flip_camera_ios" size={22} />
            </button>

            {/* Stop / Record Button */}
            <button
              type="button"
              onClick={handleToggleRecord}
              aria-label={isRecording ? 'Stop recording' : 'Start recording'}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-light-secondary-container border-4 border-light-secondary p-2 active:scale-95 transition-transform duration-100 cursor-pointer"
            >
              {isRecording ? (
                <span className="w-8 h-8 rounded-sm bg-light-secondary" aria-hidden="true" />
              ) : (
                <span className="w-11 h-11 rounded-full bg-light-secondary" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload photo or video instead"
              className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container-low active:scale-95 transition-all cursor-pointer"
            >
              <Icon name="photo_library" size={22} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 hover:bg-light-primary-container active:translate-y-0.5 transition-all duration-100 cursor-pointer"
          >
            <Icon name="check_circle" size={20} />
            <span className="font-label text-label-lg whitespace-nowrap">
              Mark as Done &amp; Send Video
            </span>
          </button>
        </footer>
      </main>
    </div>
  );
};
