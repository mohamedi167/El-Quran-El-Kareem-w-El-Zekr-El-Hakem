/**
 * ============================================================================
 * Notification & Duaa Scheduling Service (خدمة الإشعارات والدعاء للمرحوم)
 * ============================================================================
 * صدقة جارية على روح المرحوم محمد رمضان محمد مطر رحمه الله.
 *
 * 📱 ملاحظة هامة للمطورين لتحويل الموقع مستقبلاً لتطبيق موبايل (Android / iOS):
 * ----------------------------------------------------------------------------
 * تم فصل جميع منطق الإشعارات (نصوص الأدعية، فترات التكرار، إشعار ما بعد الأذان)
 * في هذا الملف المستقل.
 * - في Android: يمكن ربط هذه الدوال مع Android WorkManager أو PeriodicWorkRequest
 *   أو AlarmManager لجدولة الإشعارات الدقيقة عندما يكون التطبيق مغلقاً تماماً.
 * - في iOS: يمكن استخدام UNUserNotificationCenter مع UNTimeIntervalNotificationTrigger
 *   لتشغيل نفس نصوص الأدعية والأذان بدقة في الخلفية.
 * ============================================================================
 */

import { NotificationSettings } from '../types';

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  duaaIntervalHours: 2, // Every 2 hours by default
  adhanNotification: true,
  postAdhanDuaa: true,
  adhanVoice: 'afasy',
  prePrayerMinutes: 10
};

// Duaa text templates for periodic reminders
export const PERIODIC_DUAA_TEMPLATES = [
  'ادعِ الآن لمحمد رمضان محمد مطر بالرحمة والمغفرة 🤍',
  'اللهم ارحم محمد رمضان واغفر له، واجعل قبره روضة من رياض الجنة 🌿',
  'ساعة استجابة.. لا تنسَ المرحوم محمد رمضان محمد مطر من صالح دعائك 🤲',
  'اللهم آنس وحشة محمد رمضان، واجعل هذا الذكر نوراً وصدقة جارية له ✨',
  'اللهم اغفر لمحمد رمضان وتجاوز عنه وأسكنه الفردوس الأعلى 🤍'
];

export const POST_ADHAN_DUAA_TEXT =
  'بعد كل أذان دعوة لا تُرد... اللهم ارحم محمد رمضان محمد مطر واغفر له، وتقبل منه واجعل قبره روضة من رياض الجنة.';

export class NotificationService {
  private static STORAGE_KEY = 'quran_notification_settings';
  private static LAST_NOTIF_KEY = 'quran_last_duaa_notification_time';
  private static intervalTimer: number | null = null;

  public static isIOS(): boolean {
    if (typeof window === 'undefined' || !navigator) return false;
    const ua = navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(ua);
  }

  public static isStandalone(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  }

  public static getSettings(): NotificationSettings {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return { ...DEFAULT_NOTIFICATION_SETTINGS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.warn('Failed to parse notification settings', e);
    }
    return DEFAULT_NOTIFICATION_SETTINGS;
  }

  public static saveSettings(settings: NotificationSettings): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
      // Re-schedule based on new interval
      this.initPeriodicScheduler();
    } catch (e) {
      console.warn('Failed to save notification settings', e);
    }
  }

  public static async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }

    try {
      // Must be invoked directly in response to a user click
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        // Register Service Worker if available
        if ('serviceWorker' in navigator) {
          try {
            await navigator.serviceWorker.register('/sw.js');
          } catch (err) {
            console.log('Service Worker registration note:', err);
          }
        }
        // Send initial confirmation duaa notification
        await this.sendDuaaNotification(
          'تم تفعيل إشعارات الدعاء 🤍',
          'جزاك الله خيراً، ستصلك تذكيرات بالدعاء لمحمد رمضان محمد مطر رحمه الله.'
        );
        this.initPeriodicScheduler();
      }
      return permission;
    } catch (e) {
      console.error('Error requesting notification permission:', e);
      return 'denied';
    }
  }

  public static hasPermission(): boolean {
    if (!('Notification' in window)) return false;
    return Notification.permission === 'granted';
  }

  /**
   * Dispatches a notification via Service Worker registration (required by iOS 16.4+ WebKit)
   * or falls back to desktop Notification constructor.
   */
  public static async sendDuaaNotification(title: string, body: string): Promise<boolean> {
    if (!this.hasPermission()) return false;

    const notificationPayload: NotificationOptions = {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      dir: 'rtl',
      lang: 'ar',
      tag: 'muhammad-duaa-' + Date.now(),
      // @ts-expect-error vibrate is standard in W3C NotificationOptions
      vibrate: [200, 100, 200]
    };

    // 1. Mandatory path for iOS WebKit & recommended for modern PWAs:
    // iOS Safari does NOT allow `new Notification()` and throws a TypeError.
    // It strictly requires `serviceWorkerRegistration.showNotification()`
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.ready;
        if (registration && typeof registration.showNotification === 'function') {
          await registration.showNotification(title, notificationPayload);
          localStorage.setItem(this.LAST_NOTIF_KEY, Date.now().toString());
          return true;
        }
      } catch (swErr) {
        console.warn('SW showNotification error:', swErr);
      }
    }

    // 2. Fallback for desktop Chrome/Firefox where new Notification() is allowed
    try {
      if (typeof Notification !== 'undefined') {
        new Notification(title, notificationPayload);
        localStorage.setItem(this.LAST_NOTIF_KEY, Date.now().toString());
        return true;
      }
    } catch (directErr) {
      console.warn('Direct notification constructor error (standard on iOS):', directErr);
    }

    return false;
  }

  /**
   * Triggers an immediate test notification for the user
   */
  public static async testNotification(): Promise<boolean> {
    return await this.sendDuaaNotification(
      'تجربة الإشعارات 🤍',
      'اللهم ارحم محمد رمضان محمد مطر واغفر له واجعل هذا العمل صدقة جارية في ميزان حسناته.'
    );
  }

  /**
   * Triggers post-adhan duaa notification
   */
  public static triggerPostAdhanDuaa(prayerName: string): void {
    const settings = this.getSettings();
    if (!settings.enabled || !settings.postAdhanDuaa) return;

    this.sendDuaaNotification(
      `دعاء بعد أذان ${prayerName} 🕌`,
      POST_ADHAN_DUAA_TEXT
    );
  }

  /**
   * Initializes client periodic check according to settings (e.g. every 1 or 2 hours)
   */
  public static initPeriodicScheduler(): void {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }

    const settings = this.getSettings();
    if (!settings.enabled || !this.hasPermission()) return;

    // Check interval every 2 minutes
    this.intervalTimer = window.setInterval(() => {
      const now = Date.now();
      const lastSentStr = localStorage.getItem(this.LAST_NOTIF_KEY);
      const lastSent = lastSentStr ? parseInt(lastSentStr, 10) : 0;
      const intervalMs = settings.duaaIntervalHours * 60 * 60 * 1000;

      if (now - lastSent >= intervalMs) {
        const randomDuaa = PERIODIC_DUAA_TEMPLATES[Math.floor(Math.random() * PERIODIC_DUAA_TEMPLATES.length)];
        this.sendDuaaNotification('صدقة جارية لمحمد رمضان محمد مطر رحمه الله', randomDuaa);
      }
    }, 2 * 60 * 1000);
  }
}
