import {
  AudioPlayer,
  createAudioPlayer,
  setAudioModeAsync,
} from 'expo-audio';
import { Platform } from 'react-native';

export type SoundEffect =
  | 'tap'
  | 'step'
  | 'wallPlace'
  | 'wallRotate'
  | 'error'
  | 'wheelTick'
  | 'victory'
  | 'defeat';

const SOUND_SOURCES: Record<SoundEffect, number> = {
  tap: require('../../assets/sounds/tap.wav'),
  step: require('../../assets/sounds/step.wav'),
  wallPlace: require('../../assets/sounds/wall_place.wav'),
  wallRotate: require('../../assets/sounds/wall_rotate.wav'),
  error: require('../../assets/sounds/error.wav'),
  wheelTick: require('../../assets/sounds/wheel_tick.wav'),
  victory: require('../../assets/sounds/victory.wav'),
  defeat: require('../../assets/sounds/defeat.wav'),
};

const MUSIC_SOURCE: number = require('../../assets/sounds/music_loop.wav');

/**
 * Unified cross-platform audio engine powered by expo-audio + bundled WAV assets.
 * Works natively on iPhone (iOS, including silent-switch playback), Android, and Web!
 */
class ZangaAudioManager {
  private initialized = false;
  private soundEnabled = true;
  private musicEnabled = true;
  private musicPlayer: AudioPlayer | null = null;
  private sfxPlayers: Partial<Record<SoundEffect, AudioPlayer>> = {};

  private initOnce() {
    if (this.initialized) return;
    this.initialized = true;

    // Crucial on iPhone: allow game audio even if hardware silent switch is toggled,
    // and let SFX mix smoothly over the ambient background music loop!
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    }).catch(() => {});

    try {
      const bgm = createAudioPlayer(MUSIC_SOURCE);
      bgm.loop = true;
      bgm.volume = 0.35;
      this.musicPlayer = bgm;
    } catch {
      this.musicPlayer = null;
    }

    (Object.keys(SOUND_SOURCES) as SoundEffect[]).forEach((key) => {
      try {
        const p = createAudioPlayer(SOUND_SOURCES[key]);
        p.volume = key === 'tap' || key === 'wheelTick' ? 0.65 : 0.85;
        this.sfxPlayers[key] = p;
      } catch {
        // Ignore individual preload failures
      }
    });

    // On Web, browsers block audio until the first user pointer interaction
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const unlock = () => {
        this.syncMusicPlayback();
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
  }

  private syncMusicPlayback() {
    const bgm = this.musicPlayer;
    if (!bgm) return;

    try {
      if (this.musicEnabled) {
        if (!bgm.playing) {
          bgm.play();
        }
      } else {
        if (bgm.playing) {
          bgm.pause();
        }
      }
    } catch {
      // Ignore autoplay blocks until next user gesture on web
    }
  }

  public configure(opts: { soundEnabled: boolean; musicEnabled: boolean }) {
    this.initOnce();
    this.soundEnabled = opts.soundEnabled;
    this.musicEnabled = opts.musicEnabled;
    this.syncMusicPlayback();
  }

  /** Called on user interactions to ensure music starts cleanly after browser unlock */
  public unlockFromGesture() {
    this.initOnce();
    if (this.musicEnabled) {
      this.syncMusicPlayback();
    }
  }

  public play(effect: SoundEffect) {
    this.initOnce();
    if (this.musicEnabled) {
      this.syncMusicPlayback();
    }
    if (!this.soundEnabled) return;

    const player = this.sfxPlayers[effect];
    if (!player) return;

    try {
      void player
        .seekTo(0)
        .then(() => {
          player.play();
        })
        .catch(() => {
          try {
            player.play();
          } catch {
            // Ignore playback failure
          }
        });
    } catch {
      // Ignore playback failure
    }
  }
}

export const soundManager = new ZangaAudioManager();
