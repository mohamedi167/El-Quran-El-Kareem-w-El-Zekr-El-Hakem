/**
 * ============================================================================
 * Adhan Service (خدمة تشغيل صوت الأذان التلقائي لمواقيت الصلاة)
 * ============================================================================
 * صدقة جارية على روح المرحوم محمد رمضان محمد مطر رحمه الله.
 * متوافق ومخصص للعمل على أجهزة الآيفون (iOS) والأندرويد (Android).
 */

import { calculatePrayerTimes, CITIES_LIST, CityOption } from './prayerService';
import { NotificationService } from './notificationService';
import { PrayerTimeItem } from '../types';

export interface AdhanVoiceOption {
  id: string;
  name: string;
  url: string;
  fallbackUrl: string;
}

export const ADHAN_VOICES: AdhanVoiceOption[] = [
  {
    id: 'makkah',
    name: 'أذان الحرم المكي الشريف',
    url: '/audio/adhan_makkah.mp3',
    fallbackUrl: 'https://www.islamcan.com/audio/adhan/azan1.mp3'
  },
  {
    id: 'madina',
    name: 'أذان المسجد النبوي الشريف',
    url: '/audio/adhan_madina.mp3',
    fallbackUrl: 'https://www.islamcan.com/audio/adhan/azan2.mp3'
  },
  {
    id: 'egypt',
    name: 'أذان جمهورية مصر العربية',
    url: '/audio/adhan_egypt.mp3',
    fallbackUrl: 'https://www.islamcan.com/audio/adhan/azan3.mp3'
  },
  {
    id: 'fajr',
    name: 'أذان الفجر (الصلاة خير من النوم)',
    url: '/audio/adhan_fajr.mp3',
    fallbackUrl: 'https://www.islamcan.com/audio/adhan/azan4.mp3'
  }
];

export type AdhanEventCallback = (event: {
  type: 'started' | 'stopped' | 'ended';
  prayerName?: string;
  voiceName?: string;
}) => void;

class AdhanServiceManager {
  private audioInstance: HTMLAudioElement | null = null;
  private isAudioUnlocked: boolean = false;
  private isCurrentlyPlaying: boolean = false;
  private currentPlayingPrayer: string = '';
  private currentVoiceId: string = 'makkah';
  private autoPlayEnabled: boolean = true;
  private listeners: Set<AdhanEventCallback> = new Set();
  private checkIntervalTimer: number | null = null;
  private lastTriggeredPrayerKey: string = '';

  private readonly SETTINGS_KEY = 'adhan_auto_play_enabled';
  private readonly VOICE_KEY = 'adhan_selected_voice_id';
  private readonly LAST_TRIGGERED_KEY = 'adhan_last_triggered_prayer';

  constructor() {
    this.loadSettings();
    if (typeof window !== 'undefined') {
      this.initAudioUnlockListeners();
      this.startPrayerWatcher();
    }
  }

  private loadSettings() {
    if (typeof window === 'undefined') return;
    try {
      const savedAutoPlay = localStorage.getItem(this.SETTINGS_KEY);
      if (savedAutoPlay !== null) {
        this.autoPlayEnabled = savedAutoPlay === 'true';
      }
      const savedVoice = localStorage.getItem(this.VOICE_KEY);
      if (savedVoice) {
        this.currentVoiceId = savedVoice;
      }
      const lastKey = localStorage.getItem(this.LAST_TRIGGERED_KEY);
      if (lastKey) {
        this.lastTriggeredPrayerKey = lastKey;
      }
    } catch (e) {
      console.warn('Could not load adhan settings:', e);
    }
  }

  /**
   * Unlock Audio context on iOS & Android:
   * Apple iOS WebKit and Android Chrome require an initial user touch/click interaction
   * before allowing programmatic audio playback.
   */
  public unlockAudio(): void {
    if (this.isAudioUnlocked || typeof window === 'undefined') return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
      }

      // Pre-warm HTMLAudioElement
      if (!this.audioInstance) {
        this.audioInstance = new Audio();
      }
      this.audioInstance.muted = true;
      this.audioInstance.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      this.audioInstance.play().then(() => {
        if (this.audioInstance) {
          this.audioInstance.pause();
          this.audioInstance.muted = false;
        }
        this.isAudioUnlocked = true;
      }).catch(() => {
        // Will be retried on next user interaction
      });
    } catch (e) {
      console.warn('Audio unlock note:', e);
    }
  }

  private initAudioUnlockListeners(): void {
    const handleFirstInteraction = () => {
      this.unlockAudio();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction, { passive: true });
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
  }

  public isAutoPlayEnabled(): boolean {
    return this.autoPlayEnabled;
  }

  public setAutoPlayEnabled(enabled: boolean): void {
    this.autoPlayEnabled = enabled;
    try {
      localStorage.setItem(this.SETTINGS_KEY, enabled.toString());
    } catch {
      // Ignore storage error
    }
    if (enabled) {
      this.unlockAudio();
    }
  }

  public getSelectedVoiceId(): string {
    return this.currentVoiceId;
  }

  public setSelectedVoiceId(voiceId: string): void {
    this.currentVoiceId = voiceId;
    try {
      localStorage.setItem(this.VOICE_KEY, voiceId);
    } catch {
      // Ignore
    }
  }

  public isPlaying(): boolean {
    return this.isCurrentlyPlaying;
  }

  public getCurrentPrayerName(): string {
    return this.currentPlayingPrayer;
  }

  /**
   * Play Adhan audio
   */
  public async playAdhan(prayerName: string = 'الصلاة', voiceId?: string): Promise<boolean> {
    const selectedVoice = ADHAN_VOICES.find(v => v.id === (voiceId || this.currentVoiceId)) || ADHAN_VOICES[0];
    this.currentPlayingPrayer = prayerName;

    // Stop any existing playback first
    this.stopAdhan();

    try {
      if (!this.audioInstance) {
        this.audioInstance = new Audio();
      }

      this.audioInstance.src = selectedVoice.url;

      // Fallback on error
      this.audioInstance.onerror = () => {
        console.warn('Primary adhan audio source failed, switching to fallback...');
        if (this.audioInstance && selectedVoice.fallbackUrl && this.audioInstance.src !== selectedVoice.fallbackUrl) {
          this.audioInstance.src = selectedVoice.fallbackUrl;
          this.audioInstance.play().catch(e => console.warn('Fallback play error:', e));
        }
      };

      this.audioInstance.onended = () => {
        this.isCurrentlyPlaying = false;
        this.notifyListeners({ type: 'ended', prayerName, voiceName: selectedVoice.name });
      };

      // Set MediaSession for Lock Screen & Control Center (iOS & Android)
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `أذان صلاة ${prayerName}`,
          artist: selectedVoice.name,
          album: 'القرآن الكريم والذكر الحكيم - صدقة جارية لمحمد رمضان',
          artwork: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
          ]
        });

        navigator.mediaSession.setActionHandler('pause', () => this.stopAdhan());
        navigator.mediaSession.setActionHandler('stop', () => this.stopAdhan());
      }

      await this.audioInstance.play();
      this.isCurrentlyPlaying = true;
      this.notifyListeners({ type: 'started', prayerName, voiceName: selectedVoice.name });
      return true;
    } catch (error) {
      console.warn('Adhan play error:', error);
      this.isCurrentlyPlaying = false;
      return false;
    }
  }

  public stopAdhan(): void {
    if (this.audioInstance) {
      try {
        this.audioInstance.pause();
        this.audioInstance.currentTime = 0;
      } catch (e) {
        console.warn('Audio pause error', e);
      }
    }
    if (this.isCurrentlyPlaying) {
      this.isCurrentlyPlaying = false;
      this.notifyListeners({ type: 'stopped', prayerName: this.currentPlayingPrayer });
    }
  }

  public subscribe(callback: AdhanEventCallback): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners(event: { type: 'started' | 'stopped' | 'ended'; prayerName?: string; voiceName?: string }) {
    this.listeners.forEach(cb => {
      try {
        cb(event);
      } catch (e) {
        console.error('Adhan listener error:', e);
      }
    });
  }

  /**
   * Watcher checking prayer times every 15 seconds:
   * When current time matches prayer time, triggers the Adhan audio and Notification!
   */
  public startPrayerWatcher(): void {
    if (this.checkIntervalTimer) {
      clearInterval(this.checkIntervalTimer);
    }

    // Run check immediately and then every 15 seconds
    this.checkCurrentPrayerTimes();
    this.checkIntervalTimer = window.setInterval(() => {
      this.checkCurrentPrayerTimes();
    }, 15000);
  }

  private checkCurrentPrayerTimes(): void {
    if (typeof window === 'undefined') return;

    try {
      // Default to Cairo or saved city coordinates
      const defaultCity = CITIES_LIST[0];
      const now = new Date();
      const calculation = calculatePrayerTimes(defaultCity.lat, defaultCity.lng, now, defaultCity.method);

      // Check each prayer time today
      for (const prayer of calculation.prayers) {
        // Sunrise is not a prayer with Adhan
        if (prayer.nameEn === 'sunrise') continue;

        const prayerTime = new Date(prayer.timestamp);
        const timeDiffMs = now.getTime() - prayerTime.getTime();

        // If prayer time is within 0 to 90 seconds in the past
        if (timeDiffMs >= 0 && timeDiffMs < 90000) {
          const prayerDateKey = `${prayer.nameEn}-${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
          
          if (this.lastTriggeredPrayerKey !== prayerDateKey) {
            this.lastTriggeredPrayerKey = prayerDateKey;
            try {
              localStorage.setItem(this.LAST_TRIGGERED_KEY, prayerDateKey);
            } catch {
              // Ignore
            }

            // Trigger Adhan actions!
            this.handlePrayerArrived(prayer);
            break;
          }
        }
      }
    } catch (e) {
      console.warn('Error checking prayer times:', e);
    }
  }

  private handlePrayerArrived(prayer: PrayerTimeItem): void {
    // 1. Play Adhan audio if enabled
    if (this.autoPlayEnabled) {
      this.playAdhan(prayer.name, this.currentVoiceId);
    }

    // 2. Send System Notification (iOS / Android / Desktop)
    const title = `الله أكبر.. حان الآن موعد أذان صلاة ${prayer.name} 🕌`;
    const body = `حي على الصلاة.. حي على الفلاح. تقبل الله طاعتكم، ولا تنسوا المرحوم محمد رمضان محمد مطر من صالح دعائكم 🤍`;
    
    NotificationService.sendDuaaNotification(title, body);

    // 3. Post-adhan duaa reminder after 3.5 minutes
    setTimeout(() => {
      NotificationService.triggerPostAdhanDuaa(prayer.name);
    }, 210000);
  }
}

export const AdhanService = new AdhanServiceManager();
