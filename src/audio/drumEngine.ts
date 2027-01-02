import type { BeatStep, DrumPiece } from '../types/paradiddle';

export type DrumKitId = 'ludwig' | 'black-pearl' | 'pearl-studio';

export const DRUM_KITS: { id: DrumKitId; label: string }[] = [
  { id: 'ludwig', label: 'Ludwig Vintage' },
  { id: 'black-pearl', label: 'Black Pearl' },
  { id: 'pearl-studio', label: 'Pearl Studio' },
];

type DrumSampleKey =
  | 'kick'
  | 'snareR'
  | 'snareL'
  | 'ST'
  | 'MT'
  | 'LT'
  | 'HH'
  | 'HH_OPEN'
  | 'RIDE'
  | 'HHF';

const KIT_URLS: Record<DrumKitId, Record<DrumSampleKey, string>> = {
  ludwig: {
    kick: '/samples/ludwig/kick.wav',
    snareR: '/samples/ludwig/snareR.wav',
    snareL: '/samples/ludwig/snareL.wav',
    ST: '/samples/ludwig/st.wav',
    MT: '/samples/ludwig/mt.wav',
    LT: '/samples/ludwig/lt.wav',
    HH: '/samples/ludwig/hh.wav',
    HH_OPEN: '/samples/ludwig/hh-open.wav',
    RIDE: '/samples/ludwig/ride.wav',
    HHF: '/samples/ludwig/hhf.wav',
  },
  'black-pearl': {
    kick: '/samples/black-pearl/kick.wav',
    snareR: '/samples/black-pearl/snareR.wav',
    snareL: '/samples/black-pearl/snareL.wav',
    ST: '/samples/black-pearl/st.wav',
    MT: '/samples/black-pearl/mt.wav',
    LT: '/samples/black-pearl/lt.wav',
    HH: '/samples/black-pearl/hh.wav',
    HH_OPEN: '/samples/black-pearl/hh-open.wav',
    RIDE: '/samples/black-pearl/ride.wav',
    HHF: '/samples/black-pearl/hhf.wav',
  },
  'pearl-studio': {
    kick: '/samples/kick-01.wav',
    snareR: '/samples/snare-01.wav',
    snareL: '/samples/snare-02.wav',
    ST: '/samples/tom-01.wav',
    MT: '/samples/tom-02.wav',
    LT: '/samples/tom-03.wav',
    HH: '/samples/hihat-closed.wav',
    HH_OPEN: '/samples/hihat-open.wav',
    RIDE: '/samples/ride-01.wav',
    HHF: '/samples/hhf.wav',
  },
};

/**
 * Multi-kit Acoustic Drum Engine powered by real WAV recordings.
 */
class DrumEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private kitBuffers: Partial<Record<DrumKitId, Partial<Record<DrumSampleKey, AudioBuffer>>>> = {};
  private clickBuffers: Partial<Record<'clickHigh' | 'clickLow', AudioBuffer>> = {};
  private loadPromises: Partial<Record<DrumKitId, Promise<void>>> = {};

  private kitId: DrumKitId = 'ludwig';
  private isPlaying = false;
  private timerId: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;

  private bpm = 70;
  private subdivision = 4;
  private pattern: BeatStep[] = [];
  private metronomeEnabled = true;
  private bassDrumEnabled = true;
  private onStepChange: ((stepIndex: number) => void) | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx({ latencyHint: 'playback' });

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 6;
      compressor.ratio.value = 10;
      compressor.attack.value = 0.001;
      compressor.release.value = 0.12;
      compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(compressor);

      this.clickBuffers.clickHigh = this.renderWoodblock(this.ctx, 1480);
      this.clickBuffers.clickLow = this.renderWoodblock(this.ctx, 1020);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private async ensureKitLoaded(kitId: DrumKitId): Promise<void> {
    const ctx = this.ensureContext();
    if (!this.loadPromises[kitId]) {
      const urls = KIT_URLS[kitId];
      this.kitBuffers[kitId] = {};
      this.loadPromises[kitId] = Promise.all(
        (Object.entries(urls) as [DrumSampleKey, string][]).map(
          async ([key, url]) => {
            const res = await fetch(url);
            const arrayBuffer = await res.arrayBuffer();
            const decoded = await ctx.decodeAudioData(arrayBuffer);
            if (!this.kitBuffers[kitId]) {
              this.kitBuffers[kitId] = {};
            }
            this.kitBuffers[kitId]![key] = decoded;
          }
        )
      ).then(() => undefined);
    }
    return this.loadPromises[kitId];
  }

  private renderWoodblock(ctx: AudioContext, freq: number): AudioBuffer {
    const duration = 0.045;
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const attack = Math.min(1, t / 0.002);
      const tailFade = i > len - 120 ? (len - i) / 120 : 1;
      const env = Math.exp(-t / 0.009) * attack * tailFade;
      const tone =
        Math.sin(2 * Math.PI * freq * t) * 0.7 +
        Math.sin(2 * Math.PI * freq * 2.15 * t) * 0.3;
      data[i] = tone * env * 0.6;
    }
    return buf;
  }

  public setConfig(params: {
    bpm: number;
    subdivision: number;
    pattern: BeatStep[];
    metronomeEnabled: boolean;
    bassDrumEnabled: boolean;
    kitId: DrumKitId;
    onStepChange?: (stepIndex: number) => void;
  }) {
    this.bpm = params.bpm;
    this.subdivision = params.subdivision;
    this.pattern = params.pattern;
    this.metronomeEnabled = params.metronomeEnabled;
    this.bassDrumEnabled = params.bassDrumEnabled;
    if (this.kitId !== params.kitId) {
      this.kitId = params.kitId;
      if (this.ctx) {
        void this.ensureKitLoaded(this.kitId);
      }
    }
    if (params.onStepChange) {
      this.onStepChange = params.onStepChange;
    }
  }

  public async start() {
    if (this.isPlaying || this.pattern.length === 0) return;
    const ctx = this.ensureContext();
    this.isPlaying = true;

    await this.ensureKitLoaded(this.kitId);
    if (!this.isPlaying) return;

    this.currentStep = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.currentStep = 0;
    if (this.onStepChange) {
      this.onStepChange(-1);
    }
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;

    // Prevent burst catch-up notes if Android tablet thread paused briefly
    if (this.nextNoteTime < this.ctx.currentTime - 0.08) {
      this.nextNoteTime = this.ctx.currentTime + 0.02;
    }

    const scheduleAheadTime = 0.22;
    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      this.scheduleNote(this.currentStep, this.nextNoteTime);
      this.advanceStep();
    }

    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private advanceStep() {
    const step = this.pattern[this.currentStep];
    const beats = step?.durationBeats ?? 1 / this.subdivision;
    const secondsPerBeat = 60.0 / this.bpm;
    this.nextNoteTime += secondsPerBeat * beats;
    this.currentStep = (this.currentStep + 1) % this.pattern.length;
  }

  private scheduleNote(stepIndex: number, time: number) {
    if (!this.ctx) return;
    const step = this.pattern[stepIndex];
    if (!step) return;

    const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
    window.setTimeout(() => {
      if (this.isPlaying && this.onStepChange) {
        this.onStepChange(stepIndex);
      }
    }, delayMs);

    const isQuarterBeat = stepIndex % this.subdivision === 0;
    const activeKit = this.kitBuffers[this.kitId];

    if (this.metronomeEnabled && isQuarterBeat) {
      this.triggerBuffer(
        stepIndex === 0 ? this.clickBuffers.clickHigh : this.clickBuffers.clickLow,
        time,
        stepIndex === 0 ? 0.34 : 0.2
      );
    }

    if ((this.bassDrumEnabled && isQuarterBeat) || step.bassDrum) {
      this.triggerBuffer(activeKit?.kick, time, 0.88);
    }

    if (step.withHiHat) {
      this.triggerBuffer(activeKit?.HH, time, 0.68);
    }

    if (step.hhFoot) {
      this.triggerBuffer(activeKit?.HHF, time, 0.65);
    }

    if (step.rest) return;

    const drum: DrumPiece = step.drum ?? 'SD';
    const sampleKey: DrumSampleKey =
      drum === 'SD'
        ? step.hand === 'R'
          ? 'snareR'
          : 'snareL'
        : drum === 'HH'
          ? step.openHat
            ? 'HH_OPEN'
            : 'HH'
          : drum;
    const velocity = step.accent ? 1.0 : step.ghost ? 0.085 : 0.72;
    const playbackRate =
      drum === 'SD' || drum === 'HH' ? 1.0 : step.hand === 'R' ? 1.0 : 1.018;

    if (step.ornament === 'flam' || step.ornament === 'drag') {
      const graceSampleKey: DrumSampleKey =
        drum === 'SD'
          ? step.hand === 'R'
            ? 'snareL'
            : 'snareR'
          : sampleKey;
      const graceRate =
        drum === 'SD' || drum === 'HH' ? 1.0 : step.hand === 'R' ? 1.018 : 1.0;
      const now = this.ctx.currentTime;
      if (step.ornament === 'flam') {
        this.triggerBuffer(
          activeKit?.[graceSampleKey],
          Math.max(now, time - 0.024),
          Math.min(0.65, velocity * 0.48),
          graceRate,
          true
        );
      } else {
        this.triggerBuffer(
          activeKit?.[graceSampleKey],
          Math.max(now, time - 0.048),
          Math.min(0.55, velocity * 0.4),
          graceRate,
          true
        );
        this.triggerBuffer(
          activeKit?.[graceSampleKey],
          Math.max(now, time - 0.023),
          Math.min(0.6, velocity * 0.44),
          graceRate,
          true
        );
      }
    }

    this.triggerBuffer(
      activeKit?.[sampleKey],
      time,
      velocity,
      playbackRate,
      Boolean(step.ghost)
    );
  }

  private triggerBuffer(
    buffer: AudioBuffer | undefined,
    time: number,
    volume: number,
    playbackRate = 1,
    isGhost = false
  ) {
    if (!this.ctx || !buffer || !this.masterGain) return;

    const startTime = Math.max(this.ctx.currentTime + 0.004, time);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.setValueAtTime(playbackRate, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.0015);

    let filter: BiquadFilterNode | null = null;
    if (isGhost) {
      filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2100, startTime);
      src.connect(filter);
      filter.connect(gain);
    } else {
      src.connect(gain);
    }

    gain.connect(this.masterGain);

    src.onended = () => {
      try {
        src.disconnect();
        filter?.disconnect();
        gain.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    };

    src.start(startTime);
  }
}

export const drumEngine = new DrumEngine();
