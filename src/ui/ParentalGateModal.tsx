import React, { useState, useEffect, useRef } from 'react';
import { StorageManager } from '../state/StorageManager';
import { audioManager } from '../audio/AudioContextManager';
import { voiceMimic } from '../audio/VoiceMimicEngine';
import { X, Mic, Square, Play, Trash2, Volume2, ShieldCheck, Clock, Moon } from 'lucide-react';

interface ParentalGateProps {
  isOpen: boolean;
  onClose: () => void;
  onCatNameChange: (newName: string) => void;
  onWakeUpAndReset: () => void;
  onAddPlayTime: (minutes: number) => void;
  isHardSleeping: boolean;
  remainingSeconds: number;
}

export const ParentalGateModal: React.FC<ParentalGateProps> = ({
  isOpen,
  onClose,
  onCatNameChange,
  onWakeUpAndReset,
  onAddPlayTime,
  isHardSleeping,
  remainingSeconds
}) => {
  // Gate Unlock Verification (Math or 3s Hold)
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [mathAnswer, setMathAnswer] = useState('');
  const [mathProblem, setMathProblem] = useState({ a: 4, b: 5, ans: 9 });
  const [holdProgress, setHoldProgress] = useState(0);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Settings inside Gate
  const [catName, setCatName] = useState(StorageManager.getCatName());
  const [childName, setChildName] = useState(StorageManager.getChildName());
  const [screenTimeLimit, setScreenTimeLimit] = useState(StorageManager.getScreenTimeLimit());
  const [masterVolume, setMasterVolume] = useState(Math.round(audioManager.getMasterVolume() * 100));
  const [isMicEnabled, setIsMicEnabled] = useState(voiceMimic.isMicEnabled());

  // Parent Voice Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [recordTimer, setRecordTimer] = useState(0);
  const [hasVoiceGreeting, setHasVoiceGreeting] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Reset or initialize gate challenge
  useEffect(() => {
    if (isOpen) {
      setIsUnlocked(false);
      setHoldProgress(0);
      setMathAnswer('');
      const a = Math.floor(Math.random() * 6) + 3;
      const b = Math.floor(Math.random() * 6) + 2;
      setMathProblem({ a, b, ans: a + b });

      // Check existing voice greeting
      StorageManager.getParentGreeting().then((blob) => {
        setHasVoiceGreeting(!!blob);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // 3s Hold Handler
  const handleHoldStart = () => {
    let progress = 0;
    holdIntervalRef.current = setInterval(() => {
      progress += 100 / 30; // 30 intervals = 3 seconds
      if (progress >= 100) {
        clearInterval(holdIntervalRef.current!);
        setIsUnlocked(true);
      }
      setHoldProgress(Math.min(100, progress));
    }, 100);
  };

  const handleHoldEnd = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
    }
    setHoldProgress(0);
  };

  // Math check handler
  const handleMathSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(mathAnswer, 10) === mathProblem.ans) {
      setIsUnlocked(true);
    } else {
      alert('Chưa chính xác, bố mẹ hãy thử lại nhé!');
      setMathAnswer('');
    }
  };

  // Cat name save
  const handleSaveCatName = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.slice(0, 10);
    setCatName(val);
    StorageManager.setCatName(val);
    onCatNameChange(val);
  };

  // Child name save
  const handleSaveChildName = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.slice(0, 15);
    setChildName(val);
    StorageManager.setChildName(val);
  };

  // Screen time limit change
  const handleScreenTimeSelect = (mins: number) => {
    setScreenTimeLimit(mins);
    StorageManager.setScreenTimeLimit(mins);
  };

  // Start recording parent voice (up to 5s)
  const startRecordingVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await StorageManager.saveParentGreeting(audioBlob);
        setHasVoiceGreeting(true);
        setIsRecording(false);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordTimer(5);

      const countdown = setInterval(() => {
        setRecordTimer((prev) => {
          if (prev <= 1) {
            clearInterval(countdown);
            if (recorder.state === 'recording') recorder.stop();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      alert('Không thể truy cập Microphone để ghi âm!');
    }
  };

  const playRecordedVoice = async () => {
    const blob = await StorageManager.getParentGreeting();
    if (!blob) return;
    const ctx = audioManager.getContext();
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.playbackRate.value = 1.45; // Tom-cat pitch shift
    source.connect(audioManager.getMasterGain());
    source.start();
  };

  const deleteRecordedVoice = async () => {
    await StorageManager.deleteParentGreeting();
    setHasVoiceGreeting(false);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        padding: 16
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: 24,
          padding: 24,
          boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          color: '#2d3436'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={26} color="#00b894" />
            <span style={{ fontSize: 20, fontWeight: 'bold' }}>Cổng Phụ Huynh</span>
          </div>
          <button
            onClick={onClose}
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}
          >
            <X size={24} color="#636e72" />
          </button>
        </div>

        {/* STEP 1: GATE CHALLENGE (FOR TODDLER PROTECTION) */}
        {!isUnlocked ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 14, color: '#636e72' }}>
              Bảo vệ trẻ nhỏ: Giữ nút 3 giây hoặc giải phép tính để mở cài đặt.
            </p>

            {/* Hold 3s Button */}
            <button
              onMouseDown={handleHoldStart}
              onMouseUp={handleHoldEnd}
              onTouchStart={handleHoldStart}
              onTouchEnd={handleHoldEnd}
              style={{
                position: 'relative',
                padding: '16px 20px',
                borderRadius: 16,
                border: '2px solid #00b894',
                backgroundColor: '#e6fffa',
                color: '#00b894',
                fontWeight: 'bold',
                fontSize: 16,
                overflow: 'hidden',
                cursor: 'pointer'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${holdProgress}%`,
                  backgroundColor: 'rgba(0, 184, 148, 0.35)',
                  transition: 'width 0.1s linear'
                }}
              />
              <span style={{ position: 'relative', zIndex: 1 }}>Nhấn & Giữ 3 Giây...</span>
            </button>

            <div style={{ fontSize: 13, color: '#b2bec3' }}>— HOẶC —</div>

            {/* Math challenge */}
            <form onSubmit={handleMathSubmit} style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <span style={{ fontSize: 18, fontWeight: 'bold', alignSelf: 'center' }}>
                {mathProblem.a} + {mathProblem.b} =
              </span>
              <input
                type="number"
                value={mathAnswer}
                onChange={(e) => setMathAnswer(e.target.value)}
                placeholder="?"
                style={{
                  width: 70,
                  padding: 8,
                  fontSize: 18,
                  borderRadius: 10,
                  border: '2px solid #dfe6e9',
                  textAlign: 'center'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '8px 16px',
                  borderRadius: 10,
                  backgroundColor: '#00b894',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 'bold'
                }}
              >
                Mở
              </button>
            </form>
          </div>
        ) : (
          /* STEP 2: FULL PARENTAL SETTINGS */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* HARD SLEEP EMERGENCY OVERRIDES */}
            {isHardSleeping && (
              <div
                style={{
                  backgroundColor: '#ffeaa7',
                  border: '1px solid #fdcb6e',
                  borderRadius: 16,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 'bold', color: '#d35400' }}>
                  <Moon size={18} /> Mèo đang ngủ hết giờ chơi (HARD_SLEEP)
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    onClick={() => onAddPlayTime(5)}
                    style={{
                      flex: 1,
                      padding: '10px 8px',
                      borderRadius: 10,
                      backgroundColor: '#0984e3',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: 13
                    }}
                  >
                    +5 Phút
                  </button>
                  <button
                    onClick={() => onAddPlayTime(10)}
                    style={{
                      flex: 1,
                      padding: '10px 8px',
                      borderRadius: 10,
                      backgroundColor: '#0984e3',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: 13
                    }}
                  >
                    +10 Phút
                  </button>
                  <button
                    onClick={onWakeUpAndReset}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 10,
                      backgroundColor: '#00b894',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: 14
                    }}
                  >
                    Đánh thức & Reset giờ chơi
                  </button>
                </div>
              </div>
            )}

            {/* SCREEN TIME TIMER */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={18} color="#0984e3" /> Hẹn giờ đi ngủ (Screen Time)
                </span>
                <span style={{ fontSize: 13, color: '#e17055', fontWeight: 'bold' }}>
                  Còn: {formatTimer(remainingSeconds)}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {[5, 10, 15, 20, 30, 0].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => handleScreenTimeSelect(mins)}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 8,
                      border: screenTimeLimit === mins ? '2px solid #0984e3' : '1px solid #dfe6e9',
                      backgroundColor: screenTimeLimit === mins ? '#ebf5fb' : '#f8f9fa',
                      fontWeight: screenTimeLimit === mins ? 'bold' : 'normal',
                      fontSize: 13
                    }}
                  >
                    {mins === 0 ? 'Tắt hẹn giờ' : `${mins} phút`}
                  </button>
                ))}
              </div>
            </div>

            {/* CHILD NAME */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontWeight: 'bold' }}>Tên của Bé (Mèo sẽ gọi bé theo tên này):</span>
              <input
                type="text"
                value={childName}
                onChange={handleSaveChildName}
                placeholder="Lucy"
                maxLength={15}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #b2bec3',
                  fontSize: 16
                }}
              />
            </div>

            {/* CAT NAME & COLLAR TAG */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontWeight: 'bold' }}>Tên của chú mèo (Hiển thị trên vòng cổ):</span>
              <input
                type="text"
                value={catName}
                onChange={handleSaveCatName}
                maxLength={10}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #b2bec3',
                  fontSize: 16
                }}
              />
            </div>

            {/* PARENT VOICE GREETING RECORDING */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontWeight: 'bold' }}>Ghi âm lời chào khi chạm vòng cổ:</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {!isRecording ? (
                  <button
                    onClick={startRecordingVoice}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: 10,
                      backgroundColor: '#ff7675',
                      color: '#fff',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontWeight: 'bold',
                      fontSize: 13
                    }}
                  >
                    <Mic size={16} /> Ghi âm (5s)
                  </button>
                ) : (
                  <button
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: 10,
                      backgroundColor: '#d63031',
                      color: '#fff',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontWeight: 'bold',
                      fontSize: 13
                    }}
                  >
                    <Square size={16} /> Đang thu ({recordTimer}s)...
                  </button>
                )}

                {hasVoiceGreeting && (
                  <>
                    <button
                      onClick={playRecordedVoice}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        backgroundColor: '#55efc4',
                        color: '#00b894',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                      title="Nghe thử"
                    >
                      <Play size={18} />
                    </button>
                    <button
                      onClick={deleteRecordedVoice}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        backgroundColor: '#fab1a0',
                        color: '#d63031',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                      title="Xóa ghi âm"
                    >
                      <Trash2 size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* VOLUME & MIC TOGGLE */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Volume2 size={18} /> Âm lượng: {masterVolume}%
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={masterVolume}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setMasterVolume(val);
                    audioManager.setMasterVolume(val / 100);
                  }}
                  style={{ width: 140 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold' }}>Micro nhại giọng mèo:</span>
                <button
                  onClick={() => {
                    const next = !isMicEnabled;
                    setIsMicEnabled(next);
                    voiceMimic.setEnabled(next);
                  }}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 20,
                    border: 'none',
                    backgroundColor: isMicEnabled ? '#00b894' : '#b2bec3',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: 13
                  }}
                >
                  {isMicEnabled ? 'BẬT' : 'TẮT'}
                </button>
              </div>
            </div>

            {/* LEARNING PROGRESS & 7-DAY REINSTALL BACKUP */}
            <div
              style={{
                backgroundColor: '#f1f2f6',
                padding: 12,
                borderRadius: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: 13
              }}
            >
              <span style={{ fontWeight: 'bold', color: '#2d3436' }}>
                Tiến độ học & Sao lưu dữ liệu (khi cài lại sau 7 ngày):
              </span>
              <div style={{ color: '#636e72' }}>
                ⭐ Ngôi sao: <strong>{StorageManager.getLearningStars()}</strong> •{' '}
                📈 Cấp độ: <strong>{StorageManager.getLearningProfile().difficultyLevel}</strong> •{' '}
                🧠 Đã thuộc: <strong>{StorageManager.getMasteredCount()} mục</strong>
              </div>
              <div style={{ fontSize: 12, color: '#00b894', fontWeight: 600 }}>
                ✓ iPhone tự động lưu dự phòng vào iOS Keychain (không mất khi cài đè bằng Sideloadly).
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => {
                    const json = StorageManager.exportBackupJson();
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                      navigator.clipboard.writeText(json).then(
                        () => alert('Đã sao chép mã sao lưu vào bộ nhớ tạm! Bạn có thể dán vào Ghi chú để dự phòng.'),
                        () => prompt('Sao chép mã sao lưu này:', json)
                      );
                    } else {
                      prompt('Sao chép mã sao lưu này:', json);
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: '#0984e3',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: 12
                  }}
                >
                  Sao chép mã sao lưu
                </button>
                <button
                  onClick={() => {
                    const input = prompt('Dán mã sao lưu đã lưu trước đó vào đây:');
                    if (!input) return;
                    const ok = StorageManager.importBackupJson(input);
                    if (ok) {
                      setCatName(StorageManager.getCatName());
                      setChildName(StorageManager.getChildName());
                      onCatNameChange(StorageManager.getCatName());
                      alert('Khôi phục dữ liệu học tập của bé thành công!');
                    } else {
                      alert('Mã sao lưu không hợp lệ, bố mẹ kiểm tra lại nhé!');
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: '#6c5ce7',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: 12
                  }}
                >
                  Khôi phục từ mã
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
