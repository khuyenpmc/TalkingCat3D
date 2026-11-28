import React, { useState, useEffect } from 'react';
import { X, Music, BookOpen, Calculator, Sparkles, Palette, Globe, Award, Star } from 'lucide-react';
import { KIDS_SONGS, KidsSong } from '../audio/SongLibrary';
import { StorageManager } from '../state/StorageManager';

interface LearningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSpeak: (text: string) => void;
  onCelebrate: () => void;
  onSingSong: (songId: string) => void;
}

interface AlphabetItem {
  letter: string;
  word: string;
  emoji: string;
  color: string;
}

interface ColorShapeItem {
  id: string;
  label: string;
  kind: 'color' | 'shape';
  emoji: string;
  example: string;
  color: string;
}

interface EnglishItem {
  id: string;
  en: string;
  vi: string;
  emoji: string;
  color: string;
}

interface StickerReward {
  id: string;
  emoji: string;
  title: string;
  requiredStars: number;
}

const VIETNAMESE_ALPHABET: AlphabetItem[] = [
  { letter: 'A', word: 'Quả táo', emoji: '🍎', color: '#FF6B6B' },
  { letter: 'Ă', word: 'Mặt trăng', emoji: '🌙', color: '#FFA502' },
  { letter: 'Â', word: 'Cây nấm', emoji: '🍄', color: '#FF7F50' },
  { letter: 'B', word: 'Quả bóng', emoji: '⚽', color: '#1E90FF' },
  { letter: 'C', word: 'Con cá', emoji: '🐟', color: '#2ED573' },
  { letter: 'D', word: 'Dưa hấu', emoji: '🍉', color: '#FF4757' },
  { letter: 'Đ', word: 'Xe đạp', emoji: '🚲', color: '#3742FA' },
  { letter: 'E', word: 'Em bé', emoji: '👶', color: '#FF6B9D' },
  { letter: 'Ê', word: 'Con ếch', emoji: '🐸', color: '#2ED573' },
  { letter: 'G', word: 'Con gà', emoji: '🐔', color: '#FFA502' },
  { letter: 'H', word: 'Bông hoa', emoji: '🌸', color: '#FF6B9D' },
  { letter: 'I', word: 'Que kem', emoji: '🍦', color: '#70A1FF' },
  { letter: 'K', word: 'Kẹo mút', emoji: '🍭', color: '#E056FD' },
  { letter: 'L', word: 'Chiếc lá', emoji: '🍃', color: '#2ED573' },
  { letter: 'M', word: 'Con mèo', emoji: '🐱', color: '#FF9F43' },
  { letter: 'N', word: 'Chiếc nón', emoji: '🎩', color: '#5352ED' },
  { letter: 'O', word: 'Con ong', emoji: '🐝', color: '#FFC312' },
  { letter: 'Ô', word: 'Cái ô', emoji: '☂️', color: '#9B59B6' },
  { letter: 'Ơ', word: 'Quả bơ', emoji: '🥑', color: '#20BF6B' },
  { letter: 'P', word: 'Đèn pin', emoji: '🔦', color: '#F79F1F' },
  { letter: 'Q', word: 'Quả quýt', emoji: '🍊', color: '#FF7F50' },
  { letter: 'R', word: 'Con rùa', emoji: '🐢', color: '#26DE81' },
  { letter: 'S', word: 'Ngôi sao', emoji: '⭐', color: '#F7B731' },
  { letter: 'T', word: 'Quả dâu tây', emoji: '🍓', color: '#EB3B5A' },
  { letter: 'U', word: 'Chùm nho', emoji: '🍇', color: '#8854D0' },
  { letter: 'Ư', word: 'Sư tử', emoji: '🦁', color: '#FA8231' },
  { letter: 'V', word: 'Con vịt', emoji: '🦆', color: '#4B7BEC' },
  { letter: 'X', word: 'Xe ô tô', emoji: '🚗', color: '#FC5C65' },
  { letter: 'Y', word: 'Yêu thương', emoji: '💖', color: '#FF6B9D' },
];

const NUMBER_ITEMS = [
  { num: 1, label: 'Một', emoji: '🍎', word: 'quả táo', color: '#FF6B6B' },
  { num: 2, label: 'Hai', emoji: '⭐', word: 'ngôi sao', color: '#FFA502' },
  { num: 3, label: 'Ba', emoji: '🐥', word: 'chú gà con', color: '#F7B731' },
  { num: 4, label: 'Bốn', emoji: '🌸', word: 'bông hoa', color: '#FF6B9D' },
  { num: 5, label: 'Năm', emoji: '🦋', word: 'chú bướm', color: '#70A1FF' },
  { num: 6, label: 'Sáu', emoji: '🍓', word: 'quả dâu tây', color: '#EB3B5A' },
  { num: 7, label: 'Bảy', emoji: '🎈', word: 'quả bóng bay', color: '#E056FD' },
  { num: 8, label: 'Tám', emoji: '🐟', word: 'chú cá', color: '#2ED573' },
  { num: 9, label: 'Chín', emoji: '🍪', word: 'chiếc bánh', color: '#D35400' },
  { num: 10, label: 'Mười', emoji: '💖', word: 'trái tim', color: '#FF4757' },
];

const COLOR_SHAPE_ITEMS: ColorShapeItem[] = [
  { id: 'red', label: 'Màu đỏ', kind: 'color', emoji: '🔴', example: 'như quả dâu tây', color: '#FF4757' },
  { id: 'yellow', label: 'Màu vàng', kind: 'color', emoji: '🟡', example: 'như ông mặt trời', color: '#F7B731' },
  { id: 'blue', label: 'Màu xanh dương', kind: 'color', emoji: '🔵', example: 'như bầu trời', color: '#1E90FF' },
  { id: 'green', label: 'Màu xanh lá', kind: 'color', emoji: '🟢', example: 'như chiếc lá cây', color: '#2ED573' },
  { id: 'pink', label: 'Màu hồng', kind: 'color', emoji: '🩷', example: 'như chiếc nơ xinh', color: '#FF6B9D' },
  { id: 'purple', label: 'Màu tím', kind: 'color', emoji: '🟣', example: 'như chùm nho ngọt', color: '#9B59B6' },
  { id: 'circle', label: 'Hình tròn', kind: 'shape', emoji: '⭕', example: 'tròn như quả bóng', color: '#FF6348' },
  { id: 'square', label: 'Hình vuông', kind: 'shape', emoji: '🟦', example: 'có bốn cạnh bằng nhau', color: '#3742FA' },
  { id: 'triangle', label: 'Hình tam giác', kind: 'shape', emoji: '🔺', example: 'như mái nhà xinh', color: '#FFA502' },
  { id: 'star', label: 'Hình ngôi sao', kind: 'shape', emoji: '⭐', example: 'lấp lánh trên trời', color: '#ECCC68' },
  { id: 'heart', label: 'Hình trái tim', kind: 'shape', emoji: '💖', example: 'đầy ắp yêu thương', color: '#FF6B81' },
];

const ENGLISH_ITEMS: EnglishItem[] = [
  { id: 'cat', en: 'Cat', vi: 'Con mèo', emoji: '🐱', color: '#FF9F43' },
  { id: 'dog', en: 'Dog', vi: 'Con chó', emoji: '🐶', color: '#D35400' },
  { id: 'duck', en: 'Duck', vi: 'Con vịt', emoji: '🦆', color: '#4B7BEC' },
  { id: 'fish', en: 'Fish', vi: 'Con cá', emoji: '🐟', color: '#2ED573' },
  { id: 'apple', en: 'Apple', vi: 'Quả táo', emoji: '🍎', color: '#FF4757' },
  { id: 'banana', en: 'Banana', vi: 'Quả chuối', emoji: '🍌', color: '#F7B731' },
  { id: 'sun', en: 'Sun', vi: 'Mặt trời', emoji: '☀️', color: '#FFA502' },
  { id: 'star', en: 'Star', vi: 'Ngôi sao', emoji: '⭐', color: '#FFC312' },
  { id: 'flower', en: 'Flower', vi: 'Bông hoa', emoji: '🌸', color: '#FF6B9D' },
  { id: 'car', en: 'Car', vi: 'Xe ô tô', emoji: '🚗', color: '#FC5C65' },
  { id: 'one', en: 'One', vi: 'Số một', emoji: '1️⃣', color: '#3742FA' },
  { id: 'two', en: 'Two', vi: 'Số hai', emoji: '2️⃣', color: '#8854D0' },
];

const REWARD_STICKERS: StickerReward[] = [
  { id: 'butterfly', emoji: '🦋', title: 'Bươm bướm', requiredStars: 1 },
  { id: 'rainbow', emoji: '🌈', title: 'Cầu vồng', requiredStars: 3 },
  { id: 'chick', emoji: '🐥', title: 'Gà con', requiredStars: 5 },
  { id: 'strawberry', emoji: '🍓', title: 'Dâu tây', requiredStars: 8 },
  { id: 'unicorn', emoji: '🦄', title: 'Kỳ lân', requiredStars: 12 },
  { id: 'crown', emoji: '👑', title: 'Vương miện', requiredStars: 16 },
  { id: 'rocket', emoji: '🚀', title: 'Tên lửa', requiredStars: 20 },
  { id: 'trophy', emoji: '🏆', title: 'Cúp Vàng', requiredStars: 25 },
];

type LearningTab = 'alphabet' | 'numbers' | 'colors' | 'english' | 'stickers' | 'songs';

export const LearningModal: React.FC<LearningModalProps> = ({
  isOpen,
  onClose,
  onSpeak,
  onCelebrate,
  onSingSong,
}) => {
  const [activeTab, setActiveTab] = useState<LearningTab>('alphabet');
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [stars, setStars] = useState<number>(StorageManager.getLearningStars());

  const [selectedLetter, setSelectedLetter] = useState<AlphabetItem>(VIETNAMESE_ALPHABET[0]);
  const [selectedNumber, setSelectedNumber] = useState(NUMBER_ITEMS[0]);
  const [selectedColorShape, setSelectedColorShape] = useState<ColorShapeItem>(COLOR_SHAPE_ITEMS[0]);
  const [selectedEnglish, setSelectedEnglish] = useState<EnglishItem>(ENGLISH_ITEMS[0]);

  // Quiz States
  const [letterQuizTarget, setLetterQuizTarget] = useState<AlphabetItem>(VIETNAMESE_ALPHABET[0]);
  const [letterQuizOptions, setLetterQuizOptions] = useState<AlphabetItem[]>([]);
  const [numberQuizTarget, setNumberQuizTarget] = useState(NUMBER_ITEMS[2]);
  const [numberQuizOptions, setNumberQuizOptions] = useState<number[]>([2, 3, 4]);
  const [colorQuizTarget, setColorQuizTarget] = useState<ColorShapeItem>(COLOR_SHAPE_ITEMS[0]);
  const [colorQuizOptions, setColorQuizOptions] = useState<ColorShapeItem[]>([]);
  const [englishQuizTarget, setEnglishQuizTarget] = useState<EnglishItem>(ENGLISH_ITEMS[0]);
  const [englishQuizOptions, setEnglishQuizOptions] = useState<EnglishItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      setStars(StorageManager.getLearningStars());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const childName = StorageManager.getChildName();

  const awardStar = () => {
    const nextStars = StorageManager.addLearningStar(1);
    setStars(nextStars);
    const unlockedNow = REWARD_STICKERS.find((s) => s.requiredStars === nextStars);
    onCelebrate();
    return unlockedNow;
  };

  // --- Alphabet ---
  const startLetterQuiz = () => {
    const target = StorageManager.pickAdaptiveTarget(VIETNAMESE_ALPHABET, (i) => `letter_${i.letter}`);
    const distractors = VIETNAMESE_ALPHABET.filter((i) => i.letter !== target.letter)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    setLetterQuizTarget(target);
    setLetterQuizOptions([target, ...distractors].sort(() => Math.random() - 0.5));
    setIsQuizMode(true);
    onSpeak(`Đố ${childName} chữ ${target.letter} ở đâu nè?`);
  };

  const handleTapLetter = (item: AlphabetItem) => {
    setSelectedLetter(item);
    onSpeak(`Chữ ${item.letter}! ${item.word} nè ${childName} ơi!`);
  };

  const handleAnswerLetterQuiz = (item: AlphabetItem) => {
    if (item.letter === letterQuizTarget.letter) {
      StorageManager.recordLearningAttempt(`letter_${item.letter}`, true);
      const sticker = awardStar();
      const bonus = sticker ? ` ${childName} vừa mở khóa sticker ${sticker.title} rồi!` : '';
      onSpeak(`Hoan hô ${childName} giỏi quá! Đúng là chữ ${item.letter}, ${item.word} rồi nè!${bonus}`);
      setTimeout(() => startLetterQuiz(), 1800);
    } else {
      StorageManager.recordLearningAttempt(`letter_${letterQuizTarget.letter}`, false);
      onSpeak(`Ồ, đây là chữ ${item.letter} rồi! ${childName} tìm chữ ${letterQuizTarget.letter} thử lại nha!`);
    }
  };

  // --- Numbers ---
  const startNumberQuiz = () => {
    const level = StorageManager.getLearningProfile().difficultyLevel;
    const pool = level === 1 ? NUMBER_ITEMS.slice(0, 5) : NUMBER_ITEMS;
    const target = StorageManager.pickAdaptiveTarget(pool, (i) => `num_${i.num}`);
    const opts = new Set<number>([target.num]);
    while (opts.size < 3) {
      opts.add(pool[Math.floor(Math.random() * pool.length)].num);
    }
    setNumberQuizTarget(target);
    setNumberQuizOptions(Array.from(opts).sort((a, b) => a - b));
    setIsQuizMode(true);
    onSpeak(`${childName} đếm xem có mấy ${target.word} nha!`);
  };

  const handleTapNumber = (item: (typeof NUMBER_ITEMS)[number]) => {
    setSelectedNumber(item);
    const countWords = NUMBER_ITEMS.slice(0, item.num)
      .map((n) => n.label)
      .join(', ');
    onSpeak(`Số ${item.num}! ${countWords}! Có ${item.num} ${item.word} nè ${childName}!`);
  };

  const handleAnswerNumberQuiz = (num: number) => {
    if (num === numberQuizTarget.num) {
      StorageManager.recordLearningAttempt(`num_${num}`, true);
      const sticker = awardStar();
      const bonus = sticker ? ` ${childName} được tặng thêm sticker ${sticker.title} nè!` : '';
      onSpeak(`Giỏi lắm ${childName} ơi! Đúng là ${num} ${numberQuizTarget.word} rồi!${bonus}`);
      setTimeout(() => startNumberQuiz(), 1800);
    } else {
      StorageManager.recordLearningAttempt(`num_${numberQuizTarget.num}`, false);
      onSpeak(`Gần đúng rồi! ${childName} cùng đếm lại xem có mấy ${numberQuizTarget.word} nha!`);
    }
  };

  // --- Colors & Shapes ---
  const startColorQuiz = () => {
    const target = StorageManager.pickAdaptiveTarget(COLOR_SHAPE_ITEMS, (i) => `cs_${i.id}`);
    const distractors = COLOR_SHAPE_ITEMS.filter((i) => i.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    setColorQuizTarget(target);
    setColorQuizOptions([target, ...distractors].sort(() => Math.random() - 0.5));
    setIsQuizMode(true);
    onSpeak(`Đố ${childName} đâu là ${target.label} nè?`);
  };

  const handleTapColorShape = (item: ColorShapeItem) => {
    setSelectedColorShape(item);
    onSpeak(`${item.label}! ${item.example} nè ${childName} ơi!`);
  };

  const handleAnswerColorQuiz = (item: ColorShapeItem) => {
    if (item.id === colorQuizTarget.id) {
      StorageManager.recordLearningAttempt(`cs_${item.id}`, true);
      const sticker = awardStar();
      const bonus = sticker ? ` Tuyệt vời, mở khóa sticker ${sticker.title} luôn!` : '';
      onSpeak(`Hoan hô ${childName}! Đúng là ${item.label} rồi nè!${bonus}`);
      setTimeout(() => startColorQuiz(), 1800);
    } else {
      StorageManager.recordLearningAttempt(`cs_${colorQuizTarget.id}`, false);
      onSpeak(`Đây là ${item.label} nè! ${childName} tìm ${colorQuizTarget.label} thử lại nha!`);
    }
  };

  // --- English ---
  const startEnglishQuiz = () => {
    const target = StorageManager.pickAdaptiveTarget(ENGLISH_ITEMS, (i) => `en_${i.id}`);
    const distractors = ENGLISH_ITEMS.filter((i) => i.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    setEnglishQuizTarget(target);
    setEnglishQuizOptions([target, ...distractors].sort(() => Math.random() - 0.5));
    setIsQuizMode(true);
    onSpeak(`Đố ${childName}, từ ${target.en} là hình nào nè?`);
  };

  const handleTapEnglish = (item: EnglishItem) => {
    setSelectedEnglish(item);
    onSpeak(`${item.en}! Nghĩa là ${item.vi} đó ${childName}!`);
  };

  const handleAnswerEnglishQuiz = (item: EnglishItem) => {
    if (item.id === englishQuizTarget.id) {
      StorageManager.recordLearningAttempt(`en_${item.id}`, true);
      const sticker = awardStar();
      const bonus = sticker ? ` Thưởng cho ${childName} sticker ${sticker.title}!` : '';
      onSpeak(`Siêu quá ${childName} ơi! ${item.en} là ${item.vi} đó!${bonus}`);
      setTimeout(() => startEnglishQuiz(), 1800);
    } else {
      StorageManager.recordLearningAttempt(`en_${englishQuizTarget.id}`, false);
      onSpeak(`Hình này là ${item.en}, ${item.vi} nè! ${childName} tìm ${englishQuizTarget.en} nha!`);
    }
  };

  const handleSelectSong = (song: KidsSong) => {
    onClose();
    onSingSong(song.id);
  };

  const switchTab = (tab: LearningTab) => {
    setActiveTab(tab);
    setIsQuizMode(false);
  };

  return (
    <div
      className="interactive"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        backgroundColor: 'rgba(20, 15, 35, 0.55)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 12,
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 460,
          maxHeight: '82vh',
          backgroundColor: '#FFFDF9',
          borderRadius: 28,
          padding: 14,
          boxShadow: '0 16px 40px rgba(0,0,0,0.28)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          overflow: 'hidden',
        }}
      >
        {/* Header + Star Counter */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={20} color="#FF6B9D" />
            <span style={{ fontWeight: 800, fontSize: 16, color: '#2D3436' }}>
              Vừa Chơi Vừa Học • {childName}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              onClick={() => switchTab('stickers')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                backgroundColor: '#FFF3CD',
                border: '2px solid #F7B731',
                borderRadius: 16,
                padding: '4px 10px',
                fontWeight: 900,
                fontSize: 14,
                color: '#D35400',
                cursor: 'pointer',
              }}
            >
              <Star size={16} fill="#F7B731" color="#F7B731" />
              {stars}
            </div>
            <button
              onClick={onClose}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#F1F2F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Đóng"
            >
              <X size={20} color="#2D3436" />
            </button>
          </div>
        </div>

        {/* 6 Compact Toddler Tabs (2 rows x 3 cols) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          <button
            onClick={() => switchTab('alphabet')}
            style={{
              padding: '8px 6px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: activeTab === 'alphabet' ? '#FF6B9D' : '#F1F2F6',
              color: activeTab === 'alphabet' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <BookOpen size={15} /> Chữ cái
          </button>
          <button
            onClick={() => switchTab('numbers')}
            style={{
              padding: '8px 6px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: activeTab === 'numbers' ? '#FFA502' : '#F1F2F6',
              color: activeTab === 'numbers' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <Calculator size={15} /> Đếm số
          </button>
          <button
            onClick={() => switchTab('colors')}
            style={{
              padding: '8px 6px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: activeTab === 'colors' ? '#2ED573' : '#F1F2F6',
              color: activeTab === 'colors' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <Palette size={15} /> Màu & Hình
          </button>
          <button
            onClick={() => switchTab('english')}
            style={{
              padding: '8px 6px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: activeTab === 'english' ? '#3742FA' : '#F1F2F6',
              color: activeTab === 'english' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <Globe size={15} /> Tiếng Anh
          </button>
          <button
            onClick={() => switchTab('stickers')}
            style={{
              padding: '8px 6px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: activeTab === 'stickers' ? '#F7B731' : '#F1F2F6',
              color: activeTab === 'stickers' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <Award size={15} /> Sticker
          </button>
          <button
            onClick={() => switchTab('songs')}
            style={{
              padding: '8px 6px',
              borderRadius: 14,
              border: 'none',
              backgroundColor: activeTab === 'songs' ? '#70A1FF' : '#F1F2F6',
              color: activeTab === 'songs' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <Music size={15} /> Hát ca
          </button>
        </div>

        {/* Tab 1: Alphabet */}
        {activeTab === 'alphabet' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 4 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setIsQuizMode(false)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #FF6B9D',
                  backgroundColor: !isQuizMode ? '#FFEAF2' : '#FFF',
                  color: '#D6306B',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                👆 Chạm để đọc
              </button>
              <button
                onClick={startLetterQuiz}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #2ED573',
                  backgroundColor: isQuizMode ? '#E8FFF1' : '#FFF',
                  color: '#1E8449',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                🎯 Đố tìm chữ (+⭐)
              </button>
            </div>

            {!isQuizMode ? (
              <>
                <div
                  onClick={() => handleTapLetter(selectedLetter)}
                  style={{
                    backgroundColor: '#FFF5F8',
                    borderRadius: 20,
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    border: `2px solid ${selectedLetter.color}`,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontSize: 42, fontWeight: 900, color: selectedLetter.color }}>
                      {selectedLetter.letter}
                    </span>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#2D3436' }}>
                        {selectedLetter.word}
                      </div>
                      <div style={{ fontSize: 12, color: '#636E72' }}>Chạm để mèo đọc lại</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 40 }}>{selectedLetter.emoji}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                  {VIETNAMESE_ALPHABET.map((item) => (
                    <button
                      key={item.letter}
                      onClick={() => handleTapLetter(item)}
                      style={{
                        height: 50,
                        borderRadius: 14,
                        border:
                          selectedLetter.letter === item.letter
                            ? `3px solid ${item.color}`
                            : '1px solid #DFE6E9',
                        backgroundColor: '#FFF',
                        color: item.color,
                        fontWeight: 900,
                        fontSize: 22,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                      }}
                    >
                      {item.letter}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
                <div
                  onClick={() => onSpeak(`Đố ${childName} chữ ${letterQuizTarget.letter} ở đâu nè?`)}
                  style={{
                    textAlign: 'center',
                    padding: 14,
                    borderRadius: 18,
                    backgroundColor: '#E8FFF1',
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#1E8449',
                    cursor: 'pointer',
                  }}
                >
                  🎯 {childName} hãy tìm chữ:{' '}
                  <span style={{ fontSize: 28, color: '#D6306B' }}>{letterQuizTarget.letter}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                  {letterQuizOptions.map((item) => (
                    <button
                      key={item.letter}
                      onClick={() => handleAnswerLetterQuiz(item)}
                      style={{
                        height: 82,
                        borderRadius: 20,
                        border: `3px solid ${item.color}`,
                        backgroundColor: '#FFF',
                        color: item.color,
                        fontSize: 38,
                        fontWeight: 900,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                    >
                      {item.letter}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Numbers */}
        {activeTab === 'numbers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 4 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setIsQuizMode(false)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #FFA502',
                  backgroundColor: !isQuizMode ? '#FFF4E0' : '#FFF',
                  color: '#D35400',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                👆 Tập đếm 1–10
              </button>
              <button
                onClick={startNumberQuiz}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #2ED573',
                  backgroundColor: isQuizMode ? '#E8FFF1' : '#FFF',
                  color: '#1E8449',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                🎯 Đố đếm hình (+⭐)
              </button>
            </div>

            {!isQuizMode ? (
              <>
                <div
                  onClick={() => handleTapNumber(selectedNumber)}
                  style={{
                    backgroundColor: '#FFF8EC',
                    borderRadius: 20,
                    padding: '12px 16px',
                    border: `2px solid ${selectedNumber.color}`,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <span style={{ fontSize: 38, fontWeight: 900, color: selectedNumber.color }}>
                      {selectedNumber.num}
                    </span>
                    <span style={{ fontSize: 18, fontWeight: 800, color: '#2D3436' }}>
                      {selectedNumber.label} {selectedNumber.word}
                    </span>
                  </div>
                  <div style={{ fontSize: 28, letterSpacing: 4, lineHeight: 1.3 }}>
                    {selectedNumber.emoji.repeat(selectedNumber.num)}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                  {NUMBER_ITEMS.map((item) => (
                    <button
                      key={item.num}
                      onClick={() => handleTapNumber(item)}
                      style={{
                        height: 56,
                        borderRadius: 16,
                        border:
                          selectedNumber.num === item.num
                            ? `3px solid ${item.color}`
                            : '1px solid #DFE6E9',
                        backgroundColor: '#FFF',
                        color: item.color,
                        fontWeight: 900,
                        fontSize: 24,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                      }}
                    >
                      {item.num}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
                <div
                  onClick={() => onSpeak(`${childName} đếm xem có mấy ${numberQuizTarget.word} nha!`)}
                  style={{
                    textAlign: 'center',
                    padding: 16,
                    borderRadius: 20,
                    backgroundColor: '#FFF8EC',
                    border: '2px solid #FFA502',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#D35400', marginBottom: 8 }}>
                    Có mấy {numberQuizTarget.word} vậy {childName}?
                  </div>
                  <div style={{ fontSize: 34, letterSpacing: 4, lineHeight: 1.35 }}>
                    {numberQuizTarget.emoji.repeat(numberQuizTarget.num)}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {numberQuizOptions.map((num) => (
                    <button
                      key={num}
                      onClick={() => handleAnswerNumberQuiz(num)}
                      style={{
                        height: 76,
                        borderRadius: 20,
                        border: '3px solid #FFA502',
                        backgroundColor: '#FFF',
                        color: '#D35400',
                        fontSize: 34,
                        fontWeight: 900,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Colors & Shapes */}
        {activeTab === 'colors' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 4 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setIsQuizMode(false)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #2ED573',
                  backgroundColor: !isQuizMode ? '#E8FFF1' : '#FFF',
                  color: '#1E8449',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                👆 Khám phá Màu & Hình
              </button>
              <button
                onClick={startColorQuiz}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #FF6B9D',
                  backgroundColor: isQuizMode ? '#FFEAF2' : '#FFF',
                  color: '#D6306B',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                🎯 Đố tìm Màu & Hình (+⭐)
              </button>
            </div>

            {!isQuizMode ? (
              <>
                <div
                  onClick={() => handleTapColorShape(selectedColorShape)}
                  style={{
                    backgroundColor: '#F3FFF7',
                    borderRadius: 20,
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    border: `2px solid ${selectedColorShape.color}`,
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: selectedColorShape.color }}>
                      {selectedColorShape.label}
                    </div>
                    <div style={{ fontSize: 13, color: '#636E72' }}>{selectedColorShape.example}</div>
                  </div>
                  <span style={{ fontSize: 40 }}>{selectedColorShape.emoji}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {COLOR_SHAPE_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleTapColorShape(item)}
                      style={{
                        padding: '10px 6px',
                        borderRadius: 16,
                        border:
                          selectedColorShape.id === item.id
                            ? `3px solid ${item.color}`
                            : '1px solid #DFE6E9',
                        backgroundColor: '#FFF',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span style={{ fontSize: 28 }}>{item.emoji}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#2D3436' }}>{item.label}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
                <div
                  onClick={() => onSpeak(`Đố ${childName} đâu là ${colorQuizTarget.label} nè?`)}
                  style={{
                    textAlign: 'center',
                    padding: 14,
                    borderRadius: 18,
                    backgroundColor: '#E8FFF1',
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#1E8449',
                    cursor: 'pointer',
                  }}
                >
                  🎯 {childName} hãy chọn:{' '}
                  <span style={{ color: colorQuizTarget.color }}>{colorQuizTarget.label}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                  {colorQuizOptions.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleAnswerColorQuiz(item)}
                      style={{
                        height: 86,
                        borderRadius: 20,
                        border: `3px solid ${item.color}`,
                        backgroundColor: '#FFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 42,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                    >
                      {item.emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: English */}
        {activeTab === 'english' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 4 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setIsQuizMode(false)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #3742FA',
                  backgroundColor: !isQuizMode ? '#EEF0FF' : '#FFF',
                  color: '#3742FA',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                👆 Làm quen Tiếng Anh
              </button>
              <button
                onClick={startEnglishQuiz}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 12,
                  border: '2px solid #2ED573',
                  backgroundColor: isQuizMode ? '#E8FFF1' : '#FFF',
                  color: '#1E8449',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                🎯 Đố Tiếng Anh (+⭐)
              </button>
            </div>

            {!isQuizMode ? (
              <>
                <div
                  onClick={() => handleTapEnglish(selectedEnglish)}
                  style={{
                    backgroundColor: '#F0F3FF',
                    borderRadius: 20,
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    border: `2px solid ${selectedEnglish.color}`,
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: selectedEnglish.color }}>
                      {selectedEnglish.en}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#2D3436' }}>
                      {selectedEnglish.vi}
                    </div>
                  </div>
                  <span style={{ fontSize: 40 }}>{selectedEnglish.emoji}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {ENGLISH_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleTapEnglish(item)}
                      style={{
                        padding: '10px 6px',
                        borderRadius: 16,
                        border:
                          selectedEnglish.id === item.id
                            ? `3px solid ${item.color}`
                            : '1px solid #DFE6E9',
                        backgroundColor: '#FFF',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 3,
                      }}
                    >
                      <span style={{ fontSize: 26 }}>{item.emoji}</span>
                      <span style={{ fontSize: 14, fontWeight: 800, color: item.color }}>{item.en}</span>
                      <span style={{ fontSize: 11, color: '#636E72' }}>{item.vi}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
                <div
                  onClick={() => onSpeak(`Đố ${childName}, từ ${englishQuizTarget.en} là hình nào nè?`)}
                  style={{
                    textAlign: 'center',
                    padding: 14,
                    borderRadius: 18,
                    backgroundColor: '#EEF0FF',
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#3742FA',
                    cursor: 'pointer',
                  }}
                >
                  🎯 {childName} chọn hình cho từ:{' '}
                  <span style={{ fontSize: 24, color: '#FF4757' }}>{englishQuizTarget.en}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                  {englishQuizOptions.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleAnswerEnglishQuiz(item)}
                      style={{
                        height: 86,
                        borderRadius: 20,
                        border: `3px solid ${item.color}`,
                        backgroundColor: '#FFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 42,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                    >
                      {item.emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Reward Stickers */}
        {activeTab === 'stickers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 4 }}>
            <div
              style={{
                textAlign: 'center',
                padding: '10px 12px',
                borderRadius: 16,
                backgroundColor: '#FFF8DC',
                fontSize: 13,
                fontWeight: 700,
                color: '#B7791F',
              }}
            >
              {childName} đang có <strong>{stars} ⭐</strong>! Trả lời đúng các câu đố để mở khóa toàn bộ Sticker nha!
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {REWARD_STICKERS.map((st) => {
                const unlocked = stars >= st.requiredStars;
                return (
                  <button
                    key={st.id}
                    onClick={() => {
                      if (unlocked) {
                        onCelebrate();
                        onSpeak(`Sticker ${st.title} lấp lánh của ${childName} nè! ${childName} giỏi quá!`);
                      } else {
                        onSpeak(`${childName} cần đạt ${st.requiredStars} ngôi sao để mở sticker ${st.title} nha!`);
                      }
                    }}
                    style={{
                      padding: '12px 10px',
                      borderRadius: 18,
                      border: unlocked ? '2px solid #F7B731' : '2px dashed #DFE6E9',
                      backgroundColor: unlocked ? '#FFFDF0' : '#F8F9FA',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      opacity: unlocked ? 1 : 0.65,
                    }}
                  >
                    <span style={{ fontSize: 34, filter: unlocked ? 'none' : 'grayscale(100%)' }}>
                      {st.emoji}
                    </span>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: '#2D3436' }}>{st.title}</div>
                      <div style={{ fontSize: 12, color: unlocked ? '#2ED573' : '#636E72', fontWeight: 700 }}>
                        {unlocked ? '✅ Đã mở khóa' : `🔒 Cần ${st.requiredStars} ⭐`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 6: Songs */}
        {activeTab === 'songs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', paddingBottom: 4 }}>
            <div style={{ fontSize: 13, color: '#636E72', textAlign: 'center' }}>
              Chọn một bài hát để mèo múa và hát cho {childName} nghe nha:
            </div>
            {KIDS_SONGS.map((song) => (
              <button
                key={song.id}
                onClick={() => handleSelectSong(song)}
                style={{
                  padding: '14px 16px',
                  borderRadius: 18,
                  border: `2px solid ${song.color}`,
                  backgroundColor: '#FFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  textAlign: 'left',
                  boxShadow: '0 3px 10px rgba(0,0,0,0.06)',
                }}
              >
                <span style={{ fontSize: 32 }}>{song.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#2D3436' }}>{song.title}</div>
                  <div
                    style={{
                      fontSize: 12,
                      color: '#636E72',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: 280,
                    }}
                  >
                    {song.lyrics}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
