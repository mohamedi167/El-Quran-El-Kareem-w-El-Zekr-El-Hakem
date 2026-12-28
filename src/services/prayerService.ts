import { Coordinates, CalculationMethod, PrayerTimes, Qibla } from 'adhan';
import { PrayerTimeItem, PrayerAdjustment } from '../types';

export interface CityOption {
  name: string;
  country: string;
  lat: number;
  lng: number;
  method: 'Egyptian' | 'UmmAlQura' | 'MuslimWorldLeague' | 'Dubai' | 'Karachi' | 'NorthAmerica';
}

export const CITIES_LIST: CityOption[] = [
  { name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, method: 'Egyptian' },
  { name: 'الإسكندرية', country: 'مصر', lat: 31.2001, lng: 29.9187, method: 'Egyptian' },
  { name: 'الجيزة', country: 'مصر', lat: 30.0131, lng: 31.2089, method: 'Egyptian' },
  { name: 'المنصورة', country: 'مصر', lat: 31.0409, lng: 31.3785, method: 'Egyptian' },
  { name: 'طنطا', country: 'مصر', lat: 30.7865, lng: 31.0004, method: 'Egyptian' },
  { name: 'أسيوط', country: 'مصر', lat: 27.1809, lng: 31.1837, method: 'Egyptian' },
  { name: 'سوهاج', country: 'مصر', lat: 26.5569, lng: 31.6948, method: 'Egyptian' },
  { name: 'أسوان', country: 'مصر', lat: 24.0889, lng: 32.8998, method: 'Egyptian' },
  { name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262, method: 'UmmAlQura' },
  { name: 'المدينة المنورة', country: 'السعودية', lat: 24.5247, lng: 39.5692, method: 'UmmAlQura' },
  { name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753, method: 'UmmAlQura' },
  { name: 'جدة', country: 'السعودية', lat: 21.5433, lng: 39.1728, method: 'UmmAlQura' },
  { name: 'القدس الشريف', country: 'فلسطين', lat: 31.7683, lng: 35.2137, method: 'MuslimWorldLeague' },
  { name: 'غزة', country: 'فلسطين', lat: 31.5017, lng: 34.4668, method: 'Egyptian' },
  { name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708, method: 'Dubai' },
  { name: 'أبو ظبي', country: 'الإمارات', lat: 24.4539, lng: 54.3773, method: 'Dubai' },
  { name: 'عمّان', country: 'الأردن', lat: 31.9539, lng: 35.9106, method: 'MuslimWorldLeague' },
  { name: 'بيروت', country: 'لبنان', lat: 33.8938, lng: 35.5018, method: 'MuslimWorldLeague' },
  { name: 'دمشق', country: 'سوريا', lat: 33.5138, lng: 36.2765, method: 'MuslimWorldLeague' },
  { name: 'بغداد', country: 'العراق', lat: 33.3152, lng: 44.3661, method: 'MuslimWorldLeague' },
  { name: 'الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774, method: 'UmmAlQura' },
  { name: 'الدوحة', country: 'قطر', lat: 25.2854, lng: 51.5310, method: 'UmmAlQura' },
  { name: 'المنامة', country: 'البحرين', lat: 26.2285, lng: 50.5860, method: 'UmmAlQura' },
  { name: 'مسقط', country: 'عمان', lat: 23.5859, lng: 58.4059, method: 'UmmAlQura' },
  { name: 'طرابلس', country: 'ليبيا', lat: 32.8872, lng: 13.1913, method: 'Egyptian' },
  { name: 'تونس', country: 'تونس', lat: 36.8065, lng: 10.1815, method: 'MuslimWorldLeague' },
  { name: 'الجزائر', country: 'الجزائر', lat: 36.7538, lng: 3.0588, method: 'MuslimWorldLeague' },
  { name: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416, method: 'MuslimWorldLeague' },
  { name: 'الخرطوم', country: 'السودان', lat: 15.5007, lng: 32.5599, method: 'Egyptian' },
  { name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784, method: 'MuslimWorldLeague' },
  { name: 'لندن', country: 'بريطانيا', lat: 51.5074, lng: -0.1278, method: 'MuslimWorldLeague' },
  { name: 'نيويورك', country: 'أمريكا', lat: 40.7128, lng: -74.0060, method: 'NorthAmerica' }
];

export function getMethodParams(methodName: string) {
  switch (methodName) {
    case 'UmmAlQura':
      return CalculationMethod.UmmAlQura();
    case 'MuslimWorldLeague':
      return CalculationMethod.MuslimWorldLeague();
    case 'Dubai':
      return CalculationMethod.Dubai();
    case 'Karachi':
      return CalculationMethod.Karachi();
    case 'NorthAmerica':
      return CalculationMethod.NorthAmerica();
    case 'Egyptian':
    default:
      return CalculationMethod.Egyptian();
  }
}

export function calculatePrayerTimes(
  lat: number,
  lng: number,
  date: Date = new Date(),
  method: string = 'Egyptian',
  adjustments: PrayerAdjustment = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }
): {
  prayers: PrayerTimeItem[];
  nextPrayer: PrayerTimeItem | null;
  timeRemainingSeconds: number;
} {
  const coordinates = new Coordinates(lat, lng);
  const params = getMethodParams(method);

  // Apply manual minute adjustments
  if (adjustments) {
    params.adjustments.fajr = adjustments.fajr;
    params.adjustments.sunrise = adjustments.sunrise;
    params.adjustments.dhuhr = adjustments.dhuhr;
    params.adjustments.asr = adjustments.asr;
    params.adjustments.maghrib = adjustments.maghrib;
    params.adjustments.isha = adjustments.isha;
  }

  const prayerTimes = new PrayerTimes(coordinates, date, params);
  const now = new Date();

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const rawList: { name: string; nameEn: string; timeDate: Date }[] = [
    { name: 'الفجر', nameEn: 'fajr', timeDate: prayerTimes.fajr },
    { name: 'الشروق', nameEn: 'sunrise', timeDate: prayerTimes.sunrise },
    { name: 'الظهر', nameEn: 'dhuhr', timeDate: prayerTimes.dhuhr },
    { name: 'العصر', nameEn: 'asr', timeDate: prayerTimes.asr },
    { name: 'المغرب', nameEn: 'maghrib', timeDate: prayerTimes.maghrib },
    { name: 'العشاء', nameEn: 'isha', timeDate: prayerTimes.isha },
  ];

  // Determine which is next
  let nextPrayerIndex = rawList.findIndex(item => item.timeDate.getTime() > now.getTime());
  let nextPrayerTimeDate: Date;

  if (nextPrayerIndex === -1) {
    // Next prayer is tomorrow's Fajr
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    nextPrayerTimeDate = tomorrowTimes.fajr;
  } else {
    nextPrayerTimeDate = rawList[nextPrayerIndex].timeDate;
  }

  const timeRemainingSeconds = Math.max(0, Math.floor((nextPrayerTimeDate.getTime() - now.getTime()) / 1000));

  const prayers: PrayerTimeItem[] = rawList.map((item, idx) => ({
    name: item.name,
    nameEn: item.nameEn,
    time: formatTime(item.timeDate),
    timestamp: item.timeDate,
    isNext: idx === nextPrayerIndex || (nextPrayerIndex === -1 && idx === 0),
    isCurrent: false, // Calculated relative to current time
  }));

  // Identify current prayer period
  for (let i = 0; i < rawList.length; i++) {
    const current = rawList[i].timeDate.getTime();
    const next = i < rawList.length - 1 ? rawList[i + 1].timeDate.getTime() : Infinity;
    if (now.getTime() >= current && now.getTime() < next) {
      prayers[i].isCurrent = true;
      break;
    }
  }

  const nextPrayer = prayers.find(p => p.isNext) || prayers[0];

  return {
    prayers,
    nextPrayer,
    timeRemainingSeconds,
  };
}

export function calculateQiblaDirection(lat: number, lng: number): number {
  const coordinates = new Coordinates(lat, lng);
  return Math.round(Qibla(coordinates));
}

// Kaaba coordinates
export const KAABA_COORDINATES = {
  lat: 21.4225,
  lng: 39.8262
};

// Calculate distance in km to Kaaba using Haversine
export function calculateKaabaDistance(lat: number, lng: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (KAABA_COORDINATES.lat - lat) * (Math.PI / 180);
  const dLng = (KAABA_COORDINATES.lng - lng) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat * (Math.PI / 180)) * Math.cos(KAABA_COORDINATES.lat * (Math.PI / 180)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
