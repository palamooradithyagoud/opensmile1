export type SimSoundId =
  | 'diamond_bur'
  | 'excavator'
  | 'suction'
  | 'syringe_draw'
  | 'syringe_inject'
  | 'bleed_ooze'
  | 'flinch_pain'
  | 'nerve_shock'
  | 'caries_pop'
  | 'tool_select'
  | 'bottle_place'
  | 'anesthesia_ready'
  | 'coma_alarm'
  | 'prophy_polish'
  | 'barrier_place'
  | 'whitening_gel'
  | 'uv_light'
  | 'etch_bond'
  | 'composite_pack'
  | 'cure_complete'
  | 'op_complete'
  | 'elevator_luxate'
  | 'forceps_extract'
  | 'tooth_extract_pop'
  | 'tray_drop'
  | 'tooth_place'
  | 'implant_torque'
  | 'ortho_paste_brush'
  | 'bracket_snap'
  | 'wire_thread'
  | 'spring_attach'
  | 'ortho_timelapse_tick';

const ALL_SOUNDS: SimSoundId[] = [
  'diamond_bur',
  'excavator',
  'suction',
  'syringe_draw',
  'syringe_inject',
  'bleed_ooze',
  'flinch_pain',
  'nerve_shock',
  'caries_pop',
  'tool_select',
  'bottle_place',
  'anesthesia_ready',
  'coma_alarm',
  'prophy_polish',
  'barrier_place',
  'whitening_gel',
  'uv_light',
  'etch_bond',
  'composite_pack',
  'cure_complete',
  'op_complete',
  'elevator_luxate',
  'forceps_extract',
  'tooth_extract_pop',
  'tray_drop',
  'tooth_place',
  'implant_torque',
  'ortho_paste_brush',
  'bracket_snap',
  'wire_thread',
  'spring_attach',
  'ortho_timelapse_tick',
];

interface ActiveLoop {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

class SimAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private buffers = new Map<SimSoundId, AudioBuffer>();
  private loading = new Map<SimSoundId, Promise<AudioBuffer | null>>();
  private activeLoops = new Map<SimSoundId, ActiveLoop>();
  private desiredLoops = new Map<SimSoundId, { volume: number; playbackRate: number }>();
  private cooldowns = new Map<SimSoundId, number>();
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => this.flushDesiredLoops());
    } else {
      this.flushDesiredLoops();
    }
  }

  public preloadAll(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    for (const id of ALL_SOUNDS) {
      void this.loadBuffer(id);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    }
    if (muted) {
      this.stopAllLoops();
    } else {
      this.unlock();
    }
  }

  private async loadBuffer(id: SimSoundId): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(id);
    if (cached) return cached;

    const existing = this.loading.get(id);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = fetch(`/audio/${id}.mp3`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        this.buffers.set(id, decoded);
        if (this.desiredLoops.has(id)) {
          this.flushDesiredLoops();
        }
        return decoded;
      })
      .catch(() => null);

    this.loading.set(id, promise);
    return promise;
  }

  private flushDesiredLoops(): void {
    for (const [id, opts] of this.desiredLoops.entries()) {
      if (!this.activeLoops.has(id)) {
        this.startLoopNode(id, opts.volume, opts.playbackRate);
      }
    }
  }

  private startLoopNode(id: SimSoundId, volume: number, playbackRate: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const buffer = this.buffers.get(id);
    if (!buffer) {
      void this.loadBuffer(id);
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = playbackRate;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.setTargetAtTime(volume, now, 0.045);

    source.connect(gain);
    gain.connect(this.masterGain);
    source.start(now);

    this.activeLoops.set(id, { source, gain });
  }

  public setLoop(
    id: SimSoundId,
    active: boolean,
    opts?: { volume?: number; playbackRate?: number },
  ): void {
    const volume = opts?.volume ?? 0.45;
    const playbackRate = opts?.playbackRate ?? 1.0;

    if (!active || this.muted) {
      this.desiredLoops.delete(id);
      this.stopLoopNode(id);
      return;
    }

    this.desiredLoops.set(id, { volume, playbackRate });
    const ctx = this.ensureContext();
    if (!ctx) return;

    const existing = this.activeLoops.get(id);
    if (existing) {
      const now = ctx.currentTime;
      existing.gain.gain.setTargetAtTime(volume, now, 0.05);
      existing.source.playbackRate.setTargetAtTime(playbackRate, now, 0.05);
      return;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => this.flushDesiredLoops());
      void this.loadBuffer(id);
      return;
    }

    if (!this.buffers.has(id) && id === 'coma_alarm') {
      void this.loadBuffer(id).then((buf) => {
        if (!buf && this.desiredLoops.has('coma_alarm') && !this.muted) {
          this.playFallbackTone('coma_alarm', volume);
        }
      });
      return;
    }

    this.startLoopNode(id, volume, playbackRate);
  }

  private playFallbackTone(id: 'anesthesia_ready' | 'coma_alarm', volume: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const scheduleBeep = (startOffset: number, freq: number, dur: number, peakGain: number) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.linearRampToValueAtTime(peakGain * volume, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    };

    if (id === 'anesthesia_ready') {
      scheduleBeep(0, 660, 0.16, 0.45);
      scheduleBeep(0.14, 880, 0.28, 0.45);
    } else {
      scheduleBeep(0, 920, 0.14, 0.5);
      scheduleBeep(0.22, 920, 0.14, 0.5);
      scheduleBeep(0.44, 720, 0.24, 0.5);
    }
  }

  private stopLoopNode(id: SimSoundId): void {
    const existing = this.activeLoops.get(id);
    if (!existing) return;
    this.activeLoops.delete(id);

    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      existing.gain.gain.setTargetAtTime(0.0001, now, 0.03);
      existing.source.stop(now + 0.14);
    } catch {
      // Source already stopped
    }
  }

  public stopAllLoops(): void {
    this.desiredLoops.clear();
    for (const id of Array.from(this.activeLoops.keys())) {
      this.stopLoopNode(id);
    }
  }

  public playOnce(
    id: SimSoundId,
    opts?: { volume?: number; playbackRate?: number; cooldownMs?: number },
  ): void {
    if (this.muted) return;
    const nowMs = performance.now();
    const cooldown = opts?.cooldownMs ?? 80;
    const prevMs = this.cooldowns.get(id) ?? 0;
    if (nowMs - prevMs < cooldown) return;
    this.cooldowns.set(id, nowMs);

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const trigger = (buffer: AudioBuffer | null) => {
      if (this.muted || !this.masterGain) return;
      if (!buffer) {
        if (id === 'anesthesia_ready' || id === 'coma_alarm') {
          const playTone = () => this.playFallbackTone(id, opts?.volume ?? 0.5);
          if (ctx.state === 'suspended') {
            void ctx.resume().then(playTone);
          } else {
            playTone();
          }
        }
        return;
      }
      const play = () => {
        if (this.muted || !this.masterGain) return;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = false;
        source.playbackRate.value = opts?.playbackRate ?? 1.0;

        const gain = ctx.createGain();
        gain.gain.value = opts?.volume ?? 0.6;
        source.connect(gain);
        gain.connect(this.masterGain);
        source.start();
      };

      if (ctx.state === 'suspended') {
        void ctx.resume().then(play);
      } else {
        play();
      }
    };

    const cached = this.buffers.get(id);
    if (cached) {
      trigger(cached);
    } else {
      void this.loadBuffer(id).then(trigger);
    }
  }
}

export const simAudio = new SimAudioEngine();
