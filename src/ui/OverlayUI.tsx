import React, { useState } from 'react';
import {
  Palette, Settings, Smile, Utensils, Bath, Moon,
  ShowerHead, DoorClosed, Lightbulb, Sparkles, Tag, Check, X,
  Music, Laugh, HeartHandshake, ShieldAlert, Footprints,
  ChevronLeft, ChevronRight, Shirt, Crown, Glasses, Mic, MicOff, GraduationCap
} from 'lucide-react';
import { RoomType } from '../App';
import { FUR_PRESETS, CatGender, CatOutfit } from '../graphics/CatCharacter';
import { NeedBarsData } from '../state/StorageManager';

interface OverlayUIProps {
  activeRoom: RoomType;
  gender: CatGender;
  catName: string;
  onToggleGender: () => void;
  onSelectRoom: (room: RoomType) => void;
  onOpenParentalGate: () => void;
  onSelectFurColor: (index: number) => void;
  onChangeCatName: (newName: string) => void;
  onTriggerDance: () => void;
  onTriggerWave: () => void;
  onTriggerLaugh: () => void;
  onTriggerSing: () => void;
  onTriggerEatHabit: () => void;
  onTriggerSleepHabit: () => void;
  onTriggerInappropriateTest: () => void;
  onCallCatName: () => void;
  currentFurIndex: number;
  needBars: NeedBarsData;
  isHardSleep: boolean;
  isBedLampOn: boolean;
  onToggleBedLamp: () => void;
  onTriggerShower: () => void;
  onTriggerSoap: () => void;
  onTriggerTowel: () => void;
  onTriggerToothbrush: () => void;
  onTriggerToilet: () => void;
  onScrollFoodPrev?: () => void;
  onScrollFoodNext?: () => void;
  activeBathTool?: 'shower' | 'soap' | 'towel' | 'toothbrush' | null;
  onSelectBathTool?: (tool: 'shower' | 'soap' | 'towel' | 'toothbrush') => void;
  currentOutfit?: CatOutfit;
  hasHat?: boolean;
  hasGlasses?: boolean;
  onSelectOutfit?: (outfit: CatOutfit) => void;
  onToggleHat?: () => void;
  onToggleGlasses?: () => void;
  isMicActive?: boolean;
  onToggleMic?: () => void;
  onOpenLearning?: () => void;
}

export const OverlayUI: React.FC<OverlayUIProps> = ({
  activeRoom,
  gender,
  catName,
  onToggleGender,
  onSelectRoom,
  onOpenParentalGate,
  onSelectFurColor,
  onChangeCatName,
  onTriggerDance,
  onTriggerWave,
  onTriggerLaugh,
  onTriggerSing,
  onTriggerEatHabit,
  onTriggerSleepHabit,
  onTriggerInappropriateTest,
  onCallCatName,
  currentFurIndex,
  needBars,
  isHardSleep,
  isBedLampOn,
  onToggleBedLamp,
  onTriggerShower,
  onTriggerSoap,
  onTriggerTowel,
  onTriggerToothbrush,
  onTriggerToilet,
  onScrollFoodPrev,
  onScrollFoodNext,
  activeBathTool,
  onSelectBathTool,
  currentOutfit = 'dress',
  hasHat = false,
  hasGlasses = false,
  onSelectOutfit,
  onToggleHat,
  onToggleGlasses,
  isMicActive = false,
  onToggleMic,
  onOpenLearning
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showWardrobe, setShowWardrobe] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showActionsTray, setShowActionsTray] = useState(false);
  const [tempName, setTempName] = useState(catName);

  // Helper for radial progress circle
  const renderRadialRing = (percent: number) => {
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percent / 100) * circumference;

    let strokeColor = '#2ED573'; // Green
    if (percent < 30) strokeColor = '#FF4757'; // Red
    else if (percent < 60) strokeColor = '#FFA502'; // Yellow

    return (
      <svg className="progress-ring" viewBox="0 0 66 66" style={{ pointerEvents: 'none' }}>
        <circle
          cx="33"
          cy="33"
          r={radius}
          stroke="rgba(0,0,0,0.08)"
          strokeWidth="5"
          fill="none"
        />
        <circle
          cx="33"
          cy="33"
          r={radius}
          stroke={strokeColor}
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          style={{ transition: 'stroke-dashoffset 0.4s ease, stroke 0.4s ease' }}
        />
      </svg>
    );
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = tempName.trim().slice(0, 10);
    if (clean) {
      onChangeCatName(clean);
    }
    setShowNameModal(false);
  };

  return (
    <>
      {/* Quick Cat Name Editor Modal */}
      {showNameModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 95,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            padding: 16
          }}
          onClick={() => setShowNameModal(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 24,
              padding: 24,
              width: '100%',
              maxWidth: 320,
              boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: 16
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 'bold', fontSize: 18, color: '#2d3436' }}>
                🏷️ Đặt tên cho mèo:
              </span>
              <button
                onClick={() => setShowNameModal(false)}
                style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}
              >
                <X size={20} color="#636e72" />
              </button>
            </div>

            <form onSubmit={handleSaveName} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                maxLength={10}
                placeholder="Nhập tên..."
                autoFocus
                style={{
                  padding: '12px 16px',
                  borderRadius: 14,
                  border: '2px solid #FF6B81',
                  fontSize: 18,
                  textAlign: 'center',
                  fontWeight: 'bold',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '12px',
                  borderRadius: 14,
                  backgroundColor: '#FF6B81',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: 16,
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  cursor: 'pointer'
                }}
              >
                <Check size={20} /> Lưu tên mèo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Wardrobe Outfit & Accessories Picker Modal */}
      {showWardrobe && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)'
          }}
          onClick={() => setShowWardrobe(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 28,
              padding: '22px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              boxShadow: '0 15px 35px rgba(0,0,0,0.22)',
              minWidth: 270
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {[
                { id: 'dress' as CatOutfit, label: 'Đầm', emoji: '👗', color: '#FF7EB3' },
                { id: 'skirt' as CatOutfit, label: 'Váy', emoji: '👚', color: '#60A5FA' },
                { id: 'tshirt' as CatOutfit, label: 'Đồ thun', emoji: '👕', color: '#D8569C' },
                { id: 'police' as CatOutfit, label: 'Cảnh sát', emoji: '👮', color: '#1E3A8A' }
              ].map((item) => (
                <button
                  key={item.id}
                  className="toddler-btn"
                  onClick={() => onSelectOutfit?.(item.id)}
                  style={{
                    height: 64,
                    borderRadius: 18,
                    backgroundColor: currentOutfit === item.id ? item.color : '#F1F2F6',
                    color: currentOutfit === item.id ? '#FFFFFF' : '#2D3436',
                    fontWeight: 700,
                    fontSize: 15,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    border: currentOutfit === item.id ? '3px solid #FFD32A' : '2px solid transparent'
                  }}
                >
                  <span style={{ fontSize: 22 }}>{item.emoji}</span>
                  {item.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <button
                className="toddler-btn"
                onClick={() => onToggleHat?.()}
                style={{
                  height: 54,
                  borderRadius: 16,
                  backgroundColor: hasHat ? '#FFA502' : '#F1F2F6',
                  color: hasHat ? '#FFFFFF' : '#2D3436',
                  fontWeight: 700,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6
                }}
              >
                <Crown size={20} /> Đội nón
              </button>
              <button
                className="toddler-btn"
                onClick={() => onToggleGlasses?.()}
                style={{
                  height: 54,
                  borderRadius: 16,
                  backgroundColor: hasGlasses ? '#70A1FF' : '#F1F2F6',
                  color: hasGlasses ? '#FFFFFF' : '#2D3436',
                  fontWeight: 700,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6
                }}
              >
                <Glasses size={20} /> Mắt kính
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fur Color Picker Modal */}
      {showColorPicker && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)'
          }}
          onClick={() => setShowColorPicker(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 30,
              padding: '24px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 16,
              boxShadow: '0 15px 35px rgba(0,0,0,0.2)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {FUR_PRESETS.map((preset, idx) => (
              <button
                key={preset.name}
                className="toddler-btn"
                onClick={() => {
                  onSelectFurColor(idx);
                  setShowColorPicker(false);
                }}
                style={{
                  width: 64,
                  height: 64,
                  backgroundColor: `#${preset.primary.toString(16).padStart(6, '0')}`,
                  border: currentFurIndex === idx ? '4px solid #FFFFFF' : '2px solid rgba(0,0,0,0.1)',
                  boxShadow: currentFurIndex === idx ? '0 0 0 4px #FF6B81' : undefined
                }}
                aria-label={preset.name}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main Toddler UI Overlay */}
      <div className="ui-overlay">
        {/* Top Control Bar */}
        <div className="top-bar">
          {/* Fur Color Palette, Character Gender & Name Tag (Hidden during HARD_SLEEP) */}
          {!isHardSleep ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className="toddler-btn interactive"
                onClick={() => setShowColorPicker(true)}
                style={{
                  width: 52,
                  height: 52,
                  backgroundColor: '#FFFFFF',
                  color: gender === 'girl' ? '#FF4757' : '#2E86DE'
                }}
                aria-label="Đổi màu lông"
              >
                <Palette size={26} />
              </button>

              {/* Wardrobe Outfit & Accessories Button */}
              <button
                className="toddler-btn interactive"
                onClick={() => setShowWardrobe(true)}
                style={{
                  width: 52,
                  height: 52,
                  backgroundColor: '#FFFFFF',
                  color: '#FF6B9D'
                }}
                aria-label="Đổi trang phục"
              >
                <Shirt size={26} />
              </button>

              {/* Character Gender Switcher (Tom 🐱 vs Angela 🎀) */}
              <button
                className="toddler-btn interactive"
                onClick={onToggleGender}
                style={{
                  width: 52,
                  height: 52,
                  backgroundColor: gender === 'girl' ? '#FFD1DC' : '#DFF9FB',
                  color: gender === 'girl' ? '#FF4757' : '#0984E3',
                  border: gender === 'girl' ? '3px solid #FF4757' : '3px solid #0984E3'
                }}
                aria-label={gender === 'girl' ? 'Mèo Angela' : 'Mèo Tom'}
                title={gender === 'girl' ? 'Mèo Angela' : 'Mèo Tom'}
              >
                <Sparkles size={24} />
              </button>

              {/* Cat Name Tag Pill (Tapping speaks name or opens editor) */}
              <button
                className="interactive"
                onClick={() => {
                  onCallCatName();
                }}
                onDoubleClick={() => {
                  setTempName(catName);
                  setShowNameModal(true);
                }}
                style={{
                  height: 42,
                  padding: '0 14px',
                  borderRadius: 21,
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  border: '2px solid #FFD32A',
                  color: '#2C3E50',
                  fontWeight: 'bold',
                  fontSize: 15,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                  cursor: 'pointer'
                }}
              >
                <Tag size={16} color="#E67E22" />
                {catName}
              </button>
            </div>
          ) : <div />}

          {/* Right Top Controls: Learning + Mic Toggle + Parental Gate */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {!isHardSleep && onOpenLearning && (
              <button
                className="toddler-btn interactive"
                onClick={onOpenLearning}
                style={{
                  width: 48,
                  height: 48,
                  backgroundColor: '#9B59B6',
                  color: '#FFFFFF',
                  border: '2px solid rgba(255,255,255,0.85)',
                  boxShadow: '0 4px 12px rgba(155,89,182,0.35)'
                }}
                aria-label="Vừa chơi vừa học"
                title="Chữ cái, Đếm số & Hát ca"
              >
                <GraduationCap size={24} />
              </button>
            )}
            {!isHardSleep && onToggleMic && (
              <button
                className="toddler-btn interactive"
                onClick={onToggleMic}
                style={{
                  width: 48,
                  height: 48,
                  backgroundColor: isMicActive ? '#FF6B9D' : 'rgba(255, 255, 255, 0.85)',
                  color: isMicActive ? '#FFFFFF' : '#636E72',
                  border: isMicActive ? '3px solid #FFFFFF' : '2px solid rgba(0,0,0,0.08)'
                }}
                aria-label={isMicActive ? 'Tắt micro (phát loa ngoài)' : 'Bật micro nhại giọng'}
                title={isMicActive ? 'Tắt micro (phát loa ngoài)' : 'Bật micro nhại giọng'}
              >
                {isMicActive ? <Mic size={22} /> : <MicOff size={22} />}
              </button>
            )}

            <button
              className="toddler-btn interactive"
              onClick={onOpenParentalGate}
              style={{
                width: 48,
                height: 48,
                backgroundColor: 'rgba(255, 255, 255, 0.5)',
                color: '#444444',
                opacity: 0.4
              }}
              aria-label="Cổng phụ huynh"
            >
              <Settings size={24} />
            </button>
          </div>
        </div>

        {/* Toddler Fun Interaction Bar (Left Side Action Drawer) */}
        {!isHardSleep && (
          <div
            style={{
              position: 'absolute',
              left: 16,
              top: '42%',
              transform: 'translateY(-50%)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}
          >
            {/* Action Tray Toggle Button */}
            <button
              className="toddler-btn interactive"
              onClick={() => setShowActionsTray(!showActionsTray)}
              style={{
                width: 54,
                height: 54,
                backgroundColor: showActionsTray ? '#FF6B81' : '#FFFFFF',
                color: showActionsTray ? '#FFFFFF' : '#FF6B81',
                border: '3px solid #FF6B81'
              }}
              aria-label="Tương tác vui cùng mèo"
              title="Tương tác cùng mèo"
            >
              <Smile size={28} />
            </button>

            {/* Expandable Action Icons */}
            {showActionsTray && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  backgroundColor: 'rgba(255, 255, 255, 0.85)',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                  padding: 8,
                  borderRadius: 28,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                }}
              >
                {/* 1. Dance */}
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerDance}
                  style={{ width: 48, height: 48, backgroundColor: '#FFA502', color: '#FFF' }}
                  title="Mèo nhảy múa"
                >
                  <Footprints size={24} />
                </button>
                {/* 2. Wave / Greet */}
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerWave}
                  style={{ width: 48, height: 48, backgroundColor: '#2ED573', color: '#FFF' }}
                  title="Chào bé"
                >
                  <HeartHandshake size={24} />
                </button>
                {/* 3. Sing */}
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerSing}
                  style={{ width: 48, height: 48, backgroundColor: '#70A1FF', color: '#FFF' }}
                  title="Mèo hát ca"
                >
                  <Music size={24} />
                </button>
                {/* 4. Laugh */}
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerLaugh}
                  style={{ width: 48, height: 48, backgroundColor: '#FF6348', color: '#FFF' }}
                  title="Cười khúc khích"
                >
                  <Laugh size={24} />
                </button>
                {/* 5. Good habit: Eat */}
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerEatHabit}
                  style={{ width: 48, height: 48, backgroundColor: '#E056FD', color: '#FFF' }}
                  title="Ăn cơm ngoan"
                >
                  <Utensils size={22} />
                </button>
                {/* 6. Good habit: Sleep */}
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerSleepHabit}
                  style={{ width: 48, height: 48, backgroundColor: '#575FCF', color: '#FFF' }}
                  title="Ngủ ngoan"
                >
                  <Moon size={22} />
                </button>
                {/* 7. Pedagogical Refusal Test (Thử yêu cầu xấu -> mèo từ chối và dạy bé làm đúng) */}
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerInappropriateTest}
                  style={{ width: 48, height: 48, backgroundColor: '#FF4757', color: '#FFF' }}
                  title="Học bài học ngoan (Từ chối việc xấu)"
                >
                  <ShieldAlert size={24} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Room Specific Action Buttons (Float on Right Side) */}
        {!isHardSleep && (
          <div
            style={{
              position: 'absolute',
              right: 18,
              top: '40%',
              transform: 'translateY(-50%)',
              display: 'flex',
              flexDirection: 'column',
              gap: 16
            }}
          >
            {/* Bathroom: 5 Toddler Hygiene Tools */}
            {activeRoom === 'bathroom' && (
              <>
                <button
                  className="toddler-btn interactive"
                  onClick={() => {
                    if (onSelectBathTool) onSelectBathTool('shower');
                    else onTriggerShower();
                  }}
                  style={{
                    width: 58,
                    height: 58,
                    backgroundColor: '#70A1FF',
                    color: '#FFFFFF',
                    outline: activeBathTool === 'shower' ? '3.5px solid #FFFFFF' : 'none',
                    boxShadow: activeBathTool === 'shower' ? '0 0 16px rgba(112, 161, 255, 0.95)' : 'none',
                    transform: activeBathTool === 'shower' ? 'scale(1.12)' : 'none'
                  }}
                  aria-label="Tắm vòi sen"
                  title="Chọn vòi sen rê vào mèo để dội nước"
                >
                  <ShowerHead size={30} />
                </button>
                <button
                  className="toddler-btn interactive"
                  onClick={() => {
                    if (onSelectBathTool) onSelectBathTool('soap');
                    else onTriggerSoap();
                  }}
                  style={{
                    width: 58,
                    height: 58,
                    backgroundColor: '#FF6B81',
                    fontSize: 26,
                    outline: activeBathTool === 'soap' ? '3.5px solid #FFFFFF' : 'none',
                    boxShadow: activeBathTool === 'soap' ? '0 0 16px rgba(255, 107, 129, 0.95)' : 'none',
                    transform: activeBathTool === 'soap' ? 'scale(1.12)' : 'none'
                  }}
                  aria-label="Thoa xà phòng"
                  title="Chọn xà phòng rê vào người mèo để nổi bọt"
                >
                  🧼
                </button>
                <button
                  className="toddler-btn interactive"
                  onClick={() => {
                    if (onSelectBathTool) onSelectBathTool('towel');
                    else onTriggerTowel();
                  }}
                  style={{
                    width: 58,
                    height: 58,
                    backgroundColor: '#A29BFE',
                    fontSize: 26,
                    outline: activeBathTool === 'towel' ? '3.5px solid #FFFFFF' : 'none',
                    boxShadow: activeBathTool === 'towel' ? '0 0 16px rgba(162, 155, 254, 0.95)' : 'none',
                    transform: activeBathTool === 'towel' ? 'scale(1.12)' : 'none'
                  }}
                  aria-label="Lau khô người"
                  title="Chọn khăn rê vào người mèo để lau khô lông"
                >
                  🧽
                </button>
                <button
                  className="toddler-btn interactive"
                  onClick={() => {
                    if (onSelectBathTool) onSelectBathTool('toothbrush');
                    else onTriggerToothbrush();
                  }}
                  style={{
                    width: 58,
                    height: 58,
                    backgroundColor: '#2ED573',
                    fontSize: 26,
                    outline: activeBathTool === 'toothbrush' ? '3.5px solid #FFFFFF' : 'none',
                    boxShadow: activeBathTool === 'toothbrush' ? '0 0 16px rgba(46, 213, 115, 0.95)' : 'none',
                    transform: activeBathTool === 'toothbrush' ? 'scale(1.12)' : 'none'
                  }}
                  aria-label="Đánh răng"
                  title="Chọn bàn chải rê vào miệng mèo để đánh răng"
                >
                  🪥
                </button>
                <button
                  className="toddler-btn interactive"
                  onClick={onTriggerToilet}
                  style={{
                    width: 58,
                    height: 58,
                    backgroundColor: '#9B59B6',
                    color: '#FFFFFF'
                  }}
                  aria-label="Đi vệ sinh"
                >
                  <DoorClosed size={28} />
                </button>
              </>
            )}

            {/* Bedroom: Lamp Toggle */}
            {activeRoom === 'bedroom' && (
              <button
                className="toddler-btn interactive"
                onClick={onToggleBedLamp}
                style={{
                  width: 64,
                  height: 64,
                  backgroundColor: isBedLampOn ? '#FFD32A' : '#485460',
                  color: isBedLampOn ? '#2C3E50' : '#FFFFFF'
                }}
                aria-label="Bật tắt đèn ngủ"
              >
                <Lightbulb size={34} />
              </button>
            )}
          </div>
        )}

        {/* Kitchen: Long Dining Table Left/Right Carousel Scroll Arrows (flush with table edges) */}
        {!isHardSleep && activeRoom === 'kitchen' && (
          <div
            style={{
              position: 'absolute',
              bottom: 94,
              left: 8,
              right: 8,
              display: 'flex',
              justifyContent: 'space-between',
              pointerEvents: 'none',
              zIndex: 35
            }}
          >
            <button
              className="toddler-btn interactive"
              onClick={onScrollFoodPrev}
              style={{
                width: 44,
                height: 44,
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                color: '#FFA502',
                boxShadow: '0 6px 16px rgba(0,0,0,0.18)',
                pointerEvents: 'auto'
              }}
              aria-label="Cuộn thức ăn sang trái"
            >
              <ChevronLeft size={28} />
            </button>
            <button
              className="toddler-btn interactive"
              onClick={onScrollFoodNext}
              style={{
                width: 44,
                height: 44,
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                color: '#FFA502',
                boxShadow: '0 6px 16px rgba(0,0,0,0.18)',
                pointerEvents: 'auto'
              }}
              aria-label="Cuộn thức ăn sang phải"
            >
              <ChevronRight size={28} />
            </button>
          </div>
        )}

        {/* Bottom 4-Room Navigation & Need Bars (Hidden during HARD_SLEEP) */}
        {!isHardSleep ? (
          <div className="bottom-nav interactive">
            {/* Living Room - Fun */}
            <div
              className="radial-btn-wrapper"
              onClick={() => onSelectRoom('living')}
              onTouchEnd={() => onSelectRoom('living')}
              style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            >
              {renderRadialRing(needBars.fun)}
              <button
                className="toddler-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoom('living');
                }}
                style={{
                  width: 52,
                  height: 52,
                  backgroundColor: activeRoom === 'living' ? '#FF6B81' : '#FFFFFF',
                  color: activeRoom === 'living' ? '#FFFFFF' : '#FF6B81',
                  pointerEvents: 'auto'
                }}
                aria-label="Phòng khách"
              >
                <Smile size={30} />
              </button>
            </div>

            {/* Kitchen - Hunger */}
            <div
              className="radial-btn-wrapper"
              onClick={() => onSelectRoom('kitchen')}
              onTouchEnd={() => onSelectRoom('kitchen')}
              style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            >
              {renderRadialRing(needBars.hunger)}
              <button
                className="toddler-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoom('kitchen');
                }}
                style={{
                  width: 52,
                  height: 52,
                  backgroundColor: activeRoom === 'kitchen' ? '#FFA502' : '#FFFFFF',
                  color: activeRoom === 'kitchen' ? '#FFFFFF' : '#FFA502',
                  pointerEvents: 'auto'
                }}
                aria-label="Phòng ăn"
              >
                <Utensils size={28} />
              </button>
            </div>

            {/* Bathroom - Cleanliness */}
            <div
              className="radial-btn-wrapper"
              onClick={() => onSelectRoom('bathroom')}
              onTouchEnd={() => onSelectRoom('bathroom')}
              style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            >
              {renderRadialRing(needBars.cleanliness)}
              <button
                className="toddler-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoom('bathroom');
                }}
                style={{
                  width: 52,
                  height: 52,
                  backgroundColor: activeRoom === 'bathroom' ? '#2ED573' : '#FFFFFF',
                  color: activeRoom === 'bathroom' ? '#FFFFFF' : '#2ED573',
                  pointerEvents: 'auto'
                }}
                aria-label="Phòng tắm"
              >
                <Bath size={28} />
              </button>
            </div>

            {/* Bedroom - Energy */}
            <div
              className="radial-btn-wrapper"
              onClick={() => onSelectRoom('bedroom')}
              onTouchEnd={() => onSelectRoom('bedroom')}
              style={{ cursor: 'pointer', pointerEvents: 'auto' }}
            >
              {renderRadialRing(needBars.energy)}
              <button
                className="toddler-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoom('bedroom');
                }}
                style={{
                  width: 52,
                  height: 52,
                  backgroundColor: activeRoom === 'bedroom' ? '#70A1FF' : '#FFFFFF',
                  color: activeRoom === 'bedroom' ? '#FFFFFF' : '#70A1FF',
                  pointerEvents: 'auto'
                }}
                aria-label="Phòng ngủ"
              >
                <Moon size={28} />
              </button>
            </div>
          </div>
        ) : (
          /* HARD SLEEP DISPLAY */
          <div
            style={{
              alignSelf: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              color: '#FFFFFF',
              padding: '12px 28px',
              borderRadius: 30,
              fontSize: 18,
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)'
            }}
          >
            <Moon size={22} color="#f1c40f" /> Mèo đang ngủ ngoan... Zzz
          </div>
        )}
      </div>
    </>
  );
};
