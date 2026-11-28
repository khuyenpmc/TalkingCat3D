import React, { useState } from 'react';
import { X, Music, BookOpen, Calculator, Sparkles } from 'lucide-react';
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

export const LearningModal: React.FC<LearningModalProps> = ({
  isOpen,
  onClose,
  onSpeak,
  onCelebrate,
  onSingSong,
}) => {
  const [activeTab, setActiveTab] = useState<'alphabet' | 'numbers' | 'songs'>('alphabet');
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<AlphabetItem>(VIETNAMESE_ALPHABET[0]);
  const [selectedNumber, setSelectedNumber] = useState(NUMBER_ITEMS[0]);

  // Quiz States
  const [letterQuizTarget, setLetterQuizTarget] = useState<AlphabetItem>(VIETNAMESE_ALPHABET[0]);
  const [letterQuizOptions, setLetterQuizOptions] = useState<AlphabetItem[]>([]);
  const [numberQuizTarget, setNumberQuizTarget] = useState(NUMBER_ITEMS[2]);
  const [numberQuizOptions, setNumberQuizOptions] = useState<number[]>([2, 3, 4]);

  if (!isOpen) return null;

  const childName = StorageManager.getChildName();

  const startLetterQuiz = () => {
    const shuffled = [...VIETNAMESE_ALPHABET].sort(() => Math.random() - 0.5);
    const target = shuffled[0];
    const options = shuffled.slice(0, 4).sort(() => Math.random() - 0.5);
    setLetterQuizTarget(target);
    setLetterQuizOptions(options);
    setIsQuizMode(true);
    onSpeak(`Đố ${childName} chữ ${target.letter} ở đâu nè?`);
  };

  const startNumberQuiz = () => {
    const target = NUMBER_ITEMS[Math.floor(Math.random() * NUMBER_ITEMS.length)];
    const opts = new Set<number>([target.num]);
    while (opts.size < 3) {
      opts.add(Math.floor(Math.random() * 10) + 1);
    }
    setNumberQuizTarget(target);
    setNumberQuizOptions(Array.from(opts).sort((a, b) => a - b));
    setIsQuizMode(true);
    onSpeak(`${childName} đếm xem có mấy ${target.word} nha!`);
  };

  const handleTapLetter = (item: AlphabetItem) => {
    setSelectedLetter(item);
    onSpeak(`Chữ ${item.letter}! ${item.word} nè ${childName} ơi!`);
  };

  const handleAnswerLetterQuiz = (item: AlphabetItem) => {
    if (item.letter === letterQuizTarget.letter) {
      onCelebrate();
      onSpeak(`Hoan hô ${childName} giỏi quá! Đúng là chữ ${item.letter}, ${item.word} rồi nè!`);
      setTimeout(() => startLetterQuiz(), 1600);
    } else {
      onSpeak(`Ồ, đây là chữ ${item.letter} rồi! ${childName} tìm chữ ${letterQuizTarget.letter} thử lại nha!`);
    }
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
      onCelebrate();
      onSpeak(`Giỏi lắm ${childName} ơi! Đúng là ${num} ${numberQuizTarget.word} rồi!`);
      setTimeout(() => startNumberQuiz(), 1600);
    } else {
      onSpeak(`Gần đúng rồi! ${childName} cùng đếm lại xem có mấy ${numberQuizTarget.word} nha!`);
    }
  };

  const handleSelectSong = (song: KidsSong) => {
    onClose();
    onSingSong(song.id);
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
          maxHeight: '78vh',
          backgroundColor: '#FFFDF9',
          borderRadius: 28,
          padding: 16,
          boxShadow: '0 16px 40px rgba(0,0,0,0.28)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={22} color="#FF6B9D" />
            <span style={{ fontWeight: 800, fontSize: 18, color: '#2D3436' }}>
              Vừa Chơi Vừa Học cùng {childName}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 38,
              height: 38,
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

        {/* 3 Big Tabs */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => {
              setActiveTab('alphabet');
              setIsQuizMode(false);
            }}
            style={{
              flex: 1,
              padding: '10px 8px',
              borderRadius: 16,
              border: 'none',
              backgroundColor: activeTab === 'alphabet' ? '#FF6B9D' : '#F1F2F6',
              color: activeTab === 'alphabet' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <BookOpen size={17} /> Chữ cái
          </button>
          <button
            onClick={() => {
              setActiveTab('numbers');
              setIsQuizMode(false);
            }}
            style={{
              flex: 1,
              padding: '10px 8px',
              borderRadius: 16,
              border: 'none',
              backgroundColor: activeTab === 'numbers' ? '#FFA502' : '#F1F2F6',
              color: activeTab === 'numbers' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Calculator size={17} /> Đếm số
          </button>
          <button
            onClick={() => {
              setActiveTab('songs');
              setIsQuizMode(false);
            }}
            style={{
              flex: 1,
              padding: '10px 8px',
              borderRadius: 16,
              border: 'none',
              backgroundColor: activeTab === 'songs' ? '#70A1FF' : '#F1F2F6',
              color: activeTab === 'songs' ? '#FFF' : '#2D3436',
              fontWeight: 700,
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Music size={17} /> Hát ca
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
                🎯 Đố tìm chữ
              </button>
            </div>

            {!isQuizMode ? (
              <>
                <div
                  onClick={() => handleTapLetter(selectedLetter)}
                  style={{
                    backgroundColor: '#FFF5F8',
                    borderRadius: 20,
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    border: `2px solid ${selectedLetter.color}`,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontSize: 44, fontWeight: 900, color: selectedLetter.color }}>
                      {selectedLetter.letter}
                    </span>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#2D3436' }}>
                        {selectedLetter.word}
                      </div>
                      <div style={{ fontSize: 12, color: '#636E72' }}>Chạm để mèo đọc lại</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 42 }}>{selectedLetter.emoji}</span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: 8,
                  }}
                >
                  {VIETNAMESE_ALPHABET.map((item) => (
                    <button
                      key={item.letter}
                      onClick={() => handleTapLetter(item)}
                      style={{
                        height: 52,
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
                        height: 84,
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
                🎯 Đố đếm hình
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
                    <span style={{ fontSize: 40, fontWeight: 900, color: selectedNumber.color }}>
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
                        height: 58,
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

        {/* Tab 3: Songs */}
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
