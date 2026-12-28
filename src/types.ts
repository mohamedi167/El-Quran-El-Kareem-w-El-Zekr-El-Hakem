export type ActiveTab = 'home' | 'quran' | 'adhkar' | 'tawashih' | 'prayers' | 'qibla' | 'tasbeeh' | 'duaa' | 'about';

export interface TawashihTrack {
  id: string;
  title: string;
  munshid: string;
  category: 'مناجاة وتوبة' | 'مدائح نبوية' | 'نفحات الفجر والأسحار' | 'رمضانيات ودعاء';
  audioUrl: string;
  duration?: string;
  lyrics?: string;
  description?: string;
}

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  page: number;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  tafsir?: string;
  audio?: string;
}

export interface DhikrItem {
  id: string;
  text: string;
  count: number;
  currentCount?: number;
  reward?: string;
  reference?: string;
}

export interface AdhkarCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  badge?: string;
  audioUrl?: string; // e.g. for Ruqyah Shariah
  audioTitle?: string;
  items: DhikrItem[];
}

export interface PrayerTimeItem {
  name: string;
  nameEn: string;
  time: string; // e.g. "04:32"
  timestamp: Date;
  isNext: boolean;
  isCurrent: boolean;
}

export interface PrayerAdjustment {
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface Bookmark {
  surahNumber: number;
  surahName: string;
  pageNumber: number;
  ayahNumber?: number;
  updatedAt: number;
}

export interface NotificationSettings {
  enabled: boolean;
  duaaIntervalHours: number; // 1, 2, 3 hours
  adhanNotification: boolean;
  postAdhanDuaa: boolean;
  adhanVoice: 'abdulbasit' | 'afasy' | 'makkah' | 'alazhar' | 'silent';
  prePrayerMinutes: number;
}
