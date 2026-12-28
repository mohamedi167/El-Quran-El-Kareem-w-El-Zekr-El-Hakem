import { Ayah, Bookmark } from '../types';
import { SURAHS_LIST } from './surahs';

// Cache key prefix for localStorage (incremented version to refresh any cached text)
const QURAN_CACHE_PREFIX = 'quran_surah_v2_';
const BOOKMARK_KEY = 'quran_last_bookmark';

/**
 * Cleans the Basmalah from the beginning of Ayah 1 for all surahs except Al-Fatiha (where it is Ayah 1)
 * and At-Tawbah (where there is no Basmalah).
 */
export function removeBismillahPrefix(text: string, surahNumber: number, ayahNumberInSurah: number): string {
  if (surahNumber === 1 || surahNumber === 9 || ayahNumberInSurah !== 1) {
    return text;
  }
  // Matches Uthmani script and standard Arabic Bismillah with any Tashkeel / diacritics
  const bismillahRegex = /^ب[\u0640-\u065F\u0670\u0671]*س[\u0640-\u065F\u0670\u0671]*م[\u0640-\u065F\u0670\u0671]*\s+[\u0627\u0671][\u0640-\u065F\u0670\u0671]*ل[\u0640-\u065F\u0670\u0671]*ل[\u0640-\u065F\u0670\u0671]*ه[\u0640-\u065F\u0670\u0671]*\s+[\u0627\u0671][\u0640-\u065F\u0670\u0671]*ل[\u0640-\u065F\u0670\u0671]*ر[\u0640-\u065F\u0670\u0671]*ح[\u0640-\u065F\u0670\u0671]*م[\u0640-\u065F\u0670\u0671]*ن[\u0640-\u065F\u0670\u0671]*\s+[\u0627\u0671][\u0640-\u065F\u0670\u0671]*ل[\u0640-\u065F\u0670\u0671]*ر[\u0640-\u065F\u0670\u0671]*ح[\u0640-\u065F\u0670\u0671]*ي[\u0640-\u065F\u0670\u0671]*م[\u0640-\u065F\u0670\u0671]*\s*/u;
  return text.replace(bismillahRegex, '').trim();
}

export interface Reciter {
  id: string;
  name: string;
  subfolder: string;
  bitrate: string;
}

export const RECITERS_LIST: Reciter[] = [
  { id: 'afasy', name: 'الشيخ مشاري العفاسي', subfolder: 'Alafasy_128kbps', bitrate: '128' },
  { id: 'abdulbasit', name: 'الشيخ عبد الباسط عبد الصمد (مرتل)', subfolder: 'Abdul_Basit_Murattal_192kbps', bitrate: '192' },
  { id: 'husary', name: 'الشيخ محمود خليل الحصري', subfolder: 'Husary_128kbps', bitrate: '128' },
  { id: 'minshawy', name: 'الشيخ محمد صديق المنشاوي (مرتل)', subfolder: 'Minshawy_Murattal_128kbps', bitrate: '128' }
];

// Built-in initial offline data for Al-Fatiha and Al-Ikhlas, Al-Falaq, An-Nas, Al-Mulk so it works offline out-of-the-box
const PRELOADED_SURAHS: Record<number, { ayahs: Ayah[] }> = {
  1: {
    ayahs: [
      { number: 1, text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", numberInSurah: 1, juz: 1, page: 1, tafsir: "أبتدئ قراءة القرآن باسم الله مستعينا به، (الله) علم على الرب تبارك وتعالى، (الرحمن) ذو الرحمة العامة لجميع الخلائق، (الرحيم) بالمؤمنين." },
      { number: 2, text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", numberInSurah: 2, juz: 1, page: 1, tafsir: "الثناء التام الكامل لله وحده، وهو مالك الخلق ومدبر أمورهم ومربيهم بنعمه." },
      { number: 3, text: "الرَّحْمَٰنِ الرَّحِيمِ", numberInSurah: 3, juz: 1, page: 1, tafsir: "الرحمن الذي وسعت رحمته كل شيء، الرحيم بعباده المؤمنين." },
      { number: 4, text: "مَالِكِ يَوْمِ الدِّينِ", numberInSurah: 4, juz: 1, page: 1, tafsir: "المتصرف وحده بيوم القيامة والجزاء والحساب." },
      { number: 5, text: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", numberInSurah: 5, juz: 1, page: 1, tafsir: "نخصك وحدك بالعبادة، ونستعين بك وحدك في جميع أمورنا." },
      { number: 6, text: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", numberInSurah: 6, juz: 1, page: 1, tafsir: "دلنا وأرشدنا وثبتنا على الصراط السوي الواضح، وهو دين الإسلام." },
      { number: 7, text: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", numberInSurah: 7, juz: 1, page: 1, tafsir: "طريق الذين أنعمت عليهم من النبيين والصديقين والشهداء والصالحين، غير طريق المغضوب عليهم وهم اليهود، ولا الضالين وهم النصارى." }
    ]
  },
  112: {
    ayahs: [
      { number: 6222, text: "قُلْ هُوَ اللَّهُ أَحَدٌ", numberInSurah: 1, juz: 30, page: 604, tafsir: "قل أيها الرسول: الله هو المنفرد بالألوهية والربوبية والأسماء والصفات، لا شريك له." },
      { number: 6223, text: "اللَّهُ الصَّمَدُ", numberInSurah: 2, juz: 30, page: 604, tafsir: "الذي يقصده جميع الخلائق في حوائجهم ورغائبهم لكمال صفاته وغناه عنهم." },
      { number: 6224, text: "لَمْ يَلِدْ وَلَمْ يُولَدْ", numberInSurah: 3, juz: 30, page: 604, tafsir: "ليس له ولد ولا والد ولا صاحبة، تنزه سبحانه عن ذلك علوا كبيرا." },
      { number: 6225, text: "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", numberInSurah: 4, juz: 30, page: 604, tafsir: "ولم يكن له مماثل ولا نظير في ذاته أو أسمائه أو صفاته أو أفعاله." }
    ]
  },
  113: {
    ayahs: [
      { number: 6226, text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", numberInSurah: 1, juz: 30, page: 604, tafsir: "قل أعتصم برب الصبح الذي يفلق الظلام عنه بنوره." },
      { number: 6227, text: "مِن شَرِّ مَا خَلَقَ", numberInSurah: 2, juz: 30, page: 604, tafsir: "من شر جميع المخلوقات ومضارها." },
      { number: 6228, text: "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", numberInSurah: 3, juz: 30, page: 604, tafsir: "ومن شر ليل مظلم إذا اشتدت ظلمته ودخل." },
      { number: 6229, text: "وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", numberInSurah: 4, juz: 30, page: 604, tafsir: "ومن شر الساحرات اللاتي يعقدن العقد وينفثن فيها بالسحر." },
      { number: 6230, text: "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", numberInSurah: 5, juz: 30, page: 604, tafsir: "ومن شر المبغض لنعمة الله على غيره إذا تمنى زوالها وسعى في ذلك." }
    ]
  },
  114: {
    ayahs: [
      { number: 6231, text: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", numberInSurah: 1, juz: 30, page: 604, tafsir: "قل أعتصم برب الناس وخالقهم ومدبر أمورهم." },
      { number: 6232, text: "مَلِكِ النَّاسِ", numberInSurah: 2, juz: 30, page: 604, tafsir: "المتصرف فيهم بما يشاء، مالكهم الحق." },
      { number: 6233, text: "إِلَٰهِ النَّاسِ", numberInSurah: 3, juz: 30, page: 604, tafsir: "معبودهم الحق الذي لا معبود سواه." },
      { number: 6234, text: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", numberInSurah: 4, juz: 30, page: 604, tafsir: "من شر الشيطان الذي يوسوس عند الغفلة ويختفي ويتأخر عند ذكر الله." },
      { number: 6235, text: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", numberInSurah: 5, juz: 30, page: 604, tafsir: "الذي يبث الشر والشكوك في قلوب الناس." },
      { number: 6236, text: "مِنَ الْجِنَّةِ وَالنَّاسِ", numberInSurah: 6, juz: 30, page: 604, tafsir: "من شياطين الإنس والجن." }
    ]
  }
};

export async function fetchSurahAyahs(surahNumber: number): Promise<Ayah[]> {
  // 1. Check in-memory preloaded
  if (PRELOADED_SURAHS[surahNumber]) {
    return PRELOADED_SURAHS[surahNumber].ayahs;
  }

  // 2. Check localStorage cache
  const cached = localStorage.getItem(`${QURAN_CACHE_PREFIX}${surahNumber}`);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (e) {
      console.warn('Cache read error', e);
    }
  }

  // 3. Fetch from Alquran.cloud API (text & tafsir combined)
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,ar.muyassar`);
    if (!res.ok) throw new Error(`Network response error: ${res.status}`);
    const data = await res.json();
    if (data.code === 200 && data.data && data.data.length >= 2) {
      const uthmaniEdition = data.data[0];
      const tafsirEdition = data.data[1];

      const ayahs: Ayah[] = uthmaniEdition.ayahs.map((a: any, idx: number) => {
        // Remove Bismillah from Ayah 1 (since the surah header already displays the Basmalah banner separately)
        const text = removeBismillahPrefix(a.text, surahNumber, a.numberInSurah);
        return {
          number: a.number,
          text,
          numberInSurah: a.numberInSurah,
          juz: a.juz,
          page: a.page,
          tafsir: tafsirEdition.ayahs[idx]?.text || 'التفسير الميسر غير متاح حالياً لهذه الآية.'
        };
      });

      // Save to localStorage for instant offline access later
      try {
        localStorage.setItem(`${QURAN_CACHE_PREFIX}${surahNumber}`, JSON.stringify(ayahs));
      } catch (e) {
        console.warn('Could not store surah in localStorage due to quota', e);
      }

      return ayahs;
    }
  } catch (err) {
    console.error('Error fetching surah:', err);
  }

  // Fallback placeholder if offline and not cached
  const meta = SURAHS_LIST.find(s => s.number === surahNumber);
  const total = meta ? meta.numberOfAyahs : 10;
  const dummyAyahs: Ayah[] = [];
  for (let i = 1; i <= total; i++) {
    dummyAyahs.push({
      number: i,
      text: `آية كريمة من سورة ${meta?.name || ''} رقم (${i})`,
      numberInSurah: i,
      juz: 1,
      page: meta?.page || 1,
      tafsir: 'يرجى الاتصال بالإنترنت لتحميل النص القرآني والتفسير الكامل لأول مرة.'
    });
  }
  return dummyAyahs;
}

export function getAyahAudioUrl(surahNumber: number, ayahInSurah: number, reciterId: string = 'afasy'): string {
  const reciter = RECITERS_LIST.find(r => r.id === reciterId) || RECITERS_LIST[0];
  const sNum = String(surahNumber).padStart(3, '0');
  const aNum = String(ayahInSurah).padStart(3, '0');
  // EveryAyah CDN format: e.g. https://everyayah.com/data/Alafasy_128kbps/001001.mp3
  return `https://everyayah.com/data/${reciter.subfolder}/${sNum}${aNum}.mp3`;
}

// Last reading bookmark management
export function saveBookmark(bookmark: Bookmark): void {
  try {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmark));
  } catch (e) {
    console.warn('Bookmark save error', e);
  }
}

export function getBookmark(): Bookmark | null {
  try {
    const data = localStorage.getItem(BOOKMARK_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn('Bookmark read error', e);
  }
  return null;
}
