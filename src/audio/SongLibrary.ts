export interface KidsSong {
  id: string;
  title: string;
  emoji: string;
  color: string;
  lyrics: string;
  notes: [number, number][]; // [frequencyHz, durationMs]
}

export const KIDS_SONGS: KidsSong[] = [
  {
    id: 'me_oi_co_biet',
    title: 'Mẹ ơi có biết',
    emoji: '💖',
    color: '#FF6B9D',
    lyrics:
      'Mẹ ơi có biết, con thương mẹ nhiều! Cứ muốn ôm mẹ và cười thật tươi! Mẹ ơi có biết, con yêu mẹ nhất trên đời!',
    notes: [
      [523.25, 280], [587.33, 280], [659.25, 340], [523.25, 280],
      [659.25, 280], [783.99, 340], [659.25, 420],
      [587.33, 280], [659.25, 280], [587.33, 280], [523.25, 340],
      [440.0, 280], [493.88, 280], [523.25, 520],
    ],
  },
  {
    id: 'chau_yeu_ba',
    title: 'Cháu yêu bà',
    emoji: '👵',
    color: '#FFA502',
    lyrics:
      'Bà ơi bà, cháu yêu bà lắm! Tóc bà trắng, bà trắng như mây! Cháu yêu bà, cháu nắm bàn tay, khi cháu vâng lời cháu biết bà vui!',
    notes: [
      [659.25, 240], [587.33, 240], [523.25, 380],
      [587.33, 240], [659.25, 240], [783.99, 380],
      [880.0, 260], [783.99, 240], [659.25, 260], [587.33, 360],
      [659.25, 240], [587.33, 240], [523.25, 460],
    ],
  },
  {
    id: 'mot_con_vit',
    title: 'Một con vịt',
    emoji: '🦆',
    color: '#2ED573',
    lyrics:
      'Một con vịt xòe ra hai cái cánh! Nó kêu rằng quạc quạc quạc, quạc quạc quạc! Gặp hồ nước nó bì bà bì bõm, lúc lên bờ vẫy cái cánh cho khô!',
    notes: [
      [523.25, 220], [523.25, 220], [587.33, 220], [659.25, 320],
      [659.25, 220], [659.25, 220], [783.99, 340],
      [880.0, 240], [880.0, 240], [783.99, 240], [659.25, 240],
      [587.33, 240], [523.25, 440],
    ],
  },
  {
    id: 'rua_mat_nhu_meo',
    title: 'Rửa mặt như mèo',
    emoji: '🐱',
    color: '#70A1FF',
    lyrics:
      'Meo meo meo, rửa mặt như mèo! Xấu xấu lắm chẳng được mẹ yêu! Khăn mặt đâu mà ngồi liếm láp, đau mắt rồi lại khóc meo meo!',
    notes: [
      [523.25, 220], [523.25, 220], [659.25, 280], [587.33, 220],
      [523.25, 220], [659.25, 220], [783.99, 420],
      [659.25, 220], [783.99, 220], [880.0, 260], [783.99, 240],
      [659.25, 220], [587.33, 220], [523.25, 450],
    ],
  },
];

export function findSongByVoiceQuery(cleanNoAccent: string): KidsSong | null {
  if (cleanNoAccent.includes('me oi') || cleanNoAccent.includes('co biet') || cleanNoAccent.includes('thuong me')) {
    return KIDS_SONGS[0];
  }
  if (cleanNoAccent.includes('chau yeu ba') || cleanNoAccent.includes('ba oi ba')) {
    return KIDS_SONGS[1];
  }
  if (cleanNoAccent.includes('mot con vit') || cleanNoAccent.includes('con vit')) {
    return KIDS_SONGS[2];
  }
  if (cleanNoAccent.includes('rua mat') || cleanNoAccent.includes('nhu meo')) {
    return KIDS_SONGS[3];
  }
  return null;
}
