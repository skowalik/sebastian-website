/* ==========================================================================
   Sebastian Kowalik // Claude Code × Karpathy.ai Runtime
   - Shared Dark (default) / Light theme toggle persisted in localStorage
   - Minimal top-bar progressive trance Web Audio synth + compact popover
   - Full-viewport scroll-reactive + audio-reactive trance silk ribbon visual
   - Mobile nav drawer & understated scrollspy
   ========================================================================== */

(function () {
  'use strict';

  const THEME_KEY = 'sk-theme';
  const SKIN_KEY = 'sk-skin';
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Theme & Skin Management (Dark + Claude defaults, synced across / and /travel/)
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const skinToggleBtn = document.getElementById('skin-toggle');
  const skinToggleLabel = document.getElementById('skin-toggle-label');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function getSkin() {
    return document.documentElement.getAttribute('data-skin') === 'hermes' ? 'hermes' : 'claude';
  }

  function updateThemeColorMeta() {
    if (!themeColorMeta) return;
    const isLight = getTheme() === 'light';
    const isHermes = getSkin() === 'hermes';
    const color = isHermes
      ? isLight
        ? '#f3f7f6'
        : '#071415'
      : isLight
      ? '#faf9f5'
      : '#141413';
    themeColorMeta.setAttribute('content', color);
  }

  function applyTheme(theme, persist) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (_) {
        // Ignore storage errors
      }
    }

    updateThemeColorMeta();

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }

  function applySkin(skin, persist) {
    const next = skin === 'hermes' ? 'hermes' : 'claude';
    document.documentElement.setAttribute('data-skin', next);

    if (persist) {
      try {
        localStorage.setItem(SKIN_KEY, next);
      } catch (_) {
        // Ignore storage errors
      }
    }

    updateThemeColorMeta();

    if (skinToggleLabel) {
      skinToggleLabel.textContent = next === 'hermes' ? 'Hermes' : 'Claude';
    }
    if (skinToggleBtn) {
      skinToggleBtn.setAttribute('aria-pressed', String(next === 'hermes'));
      skinToggleBtn.setAttribute(
        'aria-label',
        next === 'hermes' ? 'Switch visual skin to Claude' : 'Switch visual skin to Hermes'
      );
    }
  }

  applyTheme(getTheme(), false);
  applySkin(getSkin(), false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  if (skinToggleBtn) {
    skinToggleBtn.addEventListener('click', () => {
      applySkin(getSkin() === 'claude' ? 'hermes' : 'claude', true);
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue, false);
    } else if (e.key === SKIN_KEY && (e.newValue === 'claude' || e.newValue === 'hermes')) {
      applySkin(e.newValue, false);
    }
  });

  /* ------------------------------------------------------------------------
     Mobile Nav Drawer & Scrollspy
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  function setMobileMenu(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileDrawer.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      setMobileMenu(mobileDrawer.hidden);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }

  const navLinks = Array.from(document.querySelectorAll('.slash-nav .slash-link[data-section]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute('data-section')))
    .filter(Boolean);

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    const ratios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = null;
        let bestRatio = 0;
        ratios.forEach((r, id) => {
          if (r > bestRatio) {
            bestRatio = r;
            bestId = id;
          }
        });
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', bestId !== null && link.getAttribute('data-section') === bestId);
        });
      },
      { rootMargin: '-18% 0px -54% 0px', threshold: [0, 0.15, 0.4, 0.7] }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     Timeline Expandable Project Rows (Per-Employer Expand / Collapse All)
     ------------------------------------------------------------------------ */
  const expandGroupBtns = Array.from(document.querySelectorAll('.tl-expand-btn[data-expand-group]'));
  expandGroupBtns.forEach((btn) => {
    const groupName = btn.getAttribute('data-expand-group');
    const container = document.querySelector(`.tl-projects[data-project-group="${groupName}"]`);
    if (!container) return;
    const items = Array.from(container.querySelectorAll('details.tl-project'));
    if (!items.length) return;

    function syncButtonState() {
      const allOpen = items.every((d) => d.open);
      btn.textContent = allOpen ? 'Collapse all' : 'Expand all';
      btn.setAttribute('aria-expanded', String(allOpen));
    }

    btn.addEventListener('click', () => {
      const shouldOpen = !items.every((d) => d.open);
      items.forEach((d) => {
        d.open = shouldOpen;
      });
      syncButtonState();
    });

    items.forEach((d) => {
      d.addEventListener('toggle', syncButtonState);
    });

    syncButtonState();
  });

  /* ------------------------------------------------------------------------
     Web Audio API Lush Melodic Ambient Synthesizer (Self-Contained)
     Inspired by Jaytech — "Atlantic (Ambient Revisit)" (Anjunachill)
     Warm stereo algorithmic reverb wash + stereo ping-pong delay
     ------------------------------------------------------------------------ */
  const PRESETS = {
    atlantic: {
      name: 'Atlantic Drift',
      bpm: 96,
      defaultCutoff: 2200,
      pulseStyle: 'none',
      // Warm B♭ Major: B♭maj9 -> Gm9 -> E♭maj9 -> Fadd9
      chords: [
        [116.54, 174.61, 220.0, 261.63, 293.66],
        [98.0, 146.83, 174.61, 220.0, 233.08],
        [155.56, 233.08, 293.66, 349.23, 392.0],
        [87.31, 130.81, 196.0, 220.0, 261.63],
      ],
      bass: [58.27, 49.0, 77.78, 87.31],
      // Expressive breathing motif (-1 = rest)
      motif: [2, -1, 4, -1, 3, 2, -1, 1, 2, -1, 3, -1, 4, -1, 2, -1],
      velocities: [0.92, 0, 0.78, 0, 0.68, 0.6, 0, 0.74, 0.88, 0, 0.72, 0, 0.85, 0, 0.64, 0],
      voiceStyle: 'felt',
      arpOctave: 2,
      arpDecay: 0.95,
      padGain: 0.145,
      arpGain: 0.115,
      bassGain: 0.19,
      reverbWet: 0.48,
      delayWet: 0.34,
    },
    dusk: {
      name: 'Anjuna Dusk',
      bpm: 118,
      defaultCutoff: 2600,
      pulseStyle: 'heartbeat',
      // Melodic F Major: Fmaj9 -> Dm9 -> B♭maj9 -> C6/9
      chords: [
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [146.83, 220.0, 261.63, 329.63, 349.23],
        [116.54, 174.61, 220.0, 261.63, 293.66],
        [130.81, 196.0, 220.0, 293.66, 329.63],
      ],
      bass: [87.31, 73.42, 58.27, 65.41],
      motif: [0, 2, 3, -1, 4, 3, 2, -1, 1, 2, 4, 3, 2, -1, 3, 1],
      velocities: [0.9, 0.68, 0.78, 0, 0.88, 0.66, 0.72, 0, 0.82, 0.68, 0.9, 0.7, 0.76, 0, 0.72, 0.6],
      voiceStyle: 'warmPluck',
      arpOctave: 2,
      arpDecay: 0.48,
      padGain: 0.13,
      arpGain: 0.11,
      bassGain: 0.18,
      reverbWet: 0.4,
      delayWet: 0.32,
    },
    nocturne: {
      name: 'Nocturne Melodic',
      bpm: 128,
      defaultCutoff: 3100,
      pulseStyle: 'progressive',
      // Uplifting D Minor / F Major: Dm9 -> B♭maj7 -> Fmaj9 -> Csus4
      chords: [
        [146.83, 220.0, 261.63, 329.63, 349.23],
        [116.54, 174.61, 220.0, 293.66, 349.23],
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [130.81, 174.61, 196.0, 261.63, 329.63],
      ],
      bass: [73.42, 58.27, 87.31, 65.41],
      motif: [0, 2, 3, 4, 2, 3, 4, 1, 0, 2, 4, 3, 2, 1, 3, 4],
      velocities: [0.94, 0.66, 0.8, 0.72, 0.86, 0.65, 0.82, 0.62, 0.92, 0.68, 0.88, 0.72, 0.8, 0.64, 0.76, 0.7],
      voiceStyle: 'shimmer',
      arpOctave: 2,
      arpDecay: 0.34,
      padGain: 0.12,
      arpGain: 0.115,
      bassGain: 0.19,
      reverbWet: 0.36,
      delayWet: 0.34,
    },
  };

  class TranceSynthEngine {
    constructor() {
      this.ctx = null;
      this.analyser = null;
      this.masterGain = null;
      this.masterFilter = null;
      this.padBus = null;
      this.arpBus = null;
      this.bassBus = null;
      this.pulseBus = null;
      this.delayLeft = null;
      this.delayRight = null;
      this.delayWetGain = null;
      this.reverbWetGain = null;

      this.isPlaying = false;
      this.presetKey = 'atlantic';
      this.cutoffHz = PRESETS.atlantic.defaultCutoff;
      this.volume = 0.58;

      this.schedulerTimer = null;
      this.nextNoteTime = 0;
      this.currentStep = 0;
      this.activeNodes = new Set();

      this.freqData = new Uint8Array(512);
      this.timeData = new Uint8Array(1024);
    }

    createLushImpulse(ctx, seconds, decayRate) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const buffer = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        let lp = 0;
        const alpha = 0.14;
        for (let i = 0; i < length; i++) {
          const t = i / length;
          const onset = Math.min(1, i / (rate * 0.035));
          const env = onset * Math.pow(1 - t, decayRate);
          const white = Math.random() * 2 - 1;
          lp += alpha * (white - lp);
          data[i] = lp * env;
        }
      }
      return buffer;
    }

    initContext() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.masterFilter = ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = this.cutoffHz;
      this.masterFilter.Q.value = 0.75;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 24;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.012;
      compressor.release.value = 0.28;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.86;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.analyser.fftSize);

      this.padBus = ctx.createGain();
      this.arpBus = ctx.createGain();
      this.bassBus = ctx.createGain();
      this.pulseBus = ctx.createGain();

      // Lush stereo algorithmic reverb wash through a warm low-pass filter
      const reverbConvolver = ctx.createConvolver();
      reverbConvolver.buffer = this.createLushImpulse(ctx, 3.2, 2.7);
      const reverbWarmFilter = ctx.createBiquadFilter();
      reverbWarmFilter.type = 'lowpass';
      reverbWarmFilter.frequency.value = 1850;
      this.reverbWetGain = ctx.createGain();
      this.reverbWetGain.gain.value = PRESETS.atlantic.reverbWet;

      this.padBus.connect(reverbConvolver);
      this.arpBus.connect(reverbConvolver);
      reverbConvolver.connect(reverbWarmFilter);
      reverbWarmFilter.connect(this.reverbWetGain);
      this.reverbWetGain.connect(this.masterFilter);

      // Warm stereo ping-pong delay
      this.delayLeft = ctx.createDelay(1.5);
      this.delayRight = ctx.createDelay(1.5);
      const delayFilterL = ctx.createBiquadFilter();
      const delayFilterR = ctx.createBiquadFilter();
      delayFilterL.type = 'lowpass';
      delayFilterR.type = 'lowpass';
      delayFilterL.frequency.value = 1750;
      delayFilterR.frequency.value = 1650;
      const fbL = ctx.createGain();
      const fbR = ctx.createGain();
      fbL.gain.value = 0.36;
      fbR.gain.value = 0.34;
      this.delayWetGain = ctx.createGain();
      this.delayWetGain.gain.value = PRESETS.atlantic.delayWet;

      const merger = ctx.createChannelMerger(2);
      this.arpBus.connect(this.delayLeft);
      this.delayLeft.connect(delayFilterL);
      delayFilterL.connect(fbL);
      fbL.connect(this.delayRight);
      this.delayRight.connect(delayFilterR);
      delayFilterR.connect(fbR);
      fbR.connect(this.delayLeft);

      delayFilterL.connect(merger, 0, 0);
      delayFilterR.connect(merger, 0, 1);
      merger.connect(this.delayWetGain);
      this.delayWetGain.connect(this.masterFilter);
      this.delayWetGain.connect(reverbConvolver);

      // Dry paths
      this.padBus.connect(this.masterFilter);
      this.arpBus.connect(this.masterFilter);
      this.bassBus.connect(this.masterFilter);

      this.masterFilter.connect(this.masterGain);
      this.pulseBus.connect(this.masterGain);

      this.masterGain.connect(compressor);
      compressor.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      this.updateSpatialMix();
    }

    getPreset() {
      return PRESETS[this.presetKey] || PRESETS.atlantic;
    }

    updateSpatialMix() {
      if (!this.ctx) return;
      const preset = this.getPreset();
      const now = this.ctx.currentTime;
      if (this.delayLeft && this.delayRight) {
        const dottedEighth = (60 / preset.bpm) * 0.75;
        this.delayLeft.delayTime.setTargetAtTime(dottedEighth, now, 0.06);
        this.delayRight.delayTime.setTargetAtTime(dottedEighth * 1.06, now, 0.06);
      }
      if (this.reverbWetGain) {
        this.reverbWetGain.gain.setTargetAtTime(preset.reverbWet, now, 0.08);
      }
      if (this.delayWetGain) {
        this.delayWetGain.gain.setTargetAtTime(preset.delayWet, now, 0.08);
      }
    }

    async start() {
      this.initContext();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      this.isPlaying = true;
      this.currentStep = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.06;
      this.updateSpatialMix();

      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.68), this.ctx.currentTime, 0.22);

      if (this.schedulerTimer) clearInterval(this.schedulerTimer);
      this.schedulerTimer = setInterval(() => this.schedule(), 25);
      return true;
    }

    stop() {
      this.isPlaying = false;
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }

      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
        setTimeout(() => {
          if (!this.isPlaying) {
            this.activeNodes.forEach((node) => {
              try {
                node.stop();
              } catch (_) {
                // Already ended
              }
            });
            this.activeNodes.clear();
            if (this.ctx && this.ctx.state === 'running') {
              this.ctx.suspend().catch(() => {});
            }
          }
        }, 320);
      }
    }

    setPreset(key) {
      if (!PRESETS[key]) return;
      this.presetKey = key;
      this.updateSpatialMix();
    }

    setCutoff(hz) {
      this.cutoffHz = Math.max(360, Math.min(7200, Number(hz) || 2200));
      if (this.ctx && this.masterFilter) {
        this.masterFilter.frequency.setTargetAtTime(this.cutoffHz, this.ctx.currentTime, 0.04);
      }
    }

    setVolume(ratio) {
      this.volume = Math.max(0, Math.min(1, Number(ratio)));
      if (this.ctx && this.masterGain && this.isPlaying) {
        this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.68), this.ctx.currentTime, 0.05);
      }
    }

    schedule() {
      if (!this.isPlaying || !this.ctx) return;
      const preset = this.getPreset();
      const stepDuration = 60 / preset.bpm / 4;
      const lookahead = 0.16;

      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this.triggerStep(this.currentStep, this.nextNoteTime, stepDuration, preset);
        this.nextNoteTime += stepDuration;
        this.currentStep = (this.currentStep + 1) % 64;
      }
    }

    registerOsc(osc, stopAt) {
      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);
      osc.stop(stopAt);
    }

    triggerStep(step, time, stepDur, preset) {
      const barIndex = Math.floor(step / 16) % preset.chords.length;
      const stepInBar = step % 16;
      const chord = preset.chords[barIndex];
      const bassFreq = preset.bass[barIndex];

      // 1. Optional gentle low-passed pulse (zero percussion in Atlantic Drift!)
      if (preset.pulseStyle !== 'none' && stepInBar % 4 === 0) {
        this.playGentlePulse(time, preset.pulseStyle);
        const duckFloor = preset.pulseStyle === 'heartbeat' ? 0.84 : 0.72;
        this.padBus.gain.cancelScheduledValues(time);
        this.padBus.gain.setValueAtTime(duckFloor, time);
        this.padBus.gain.exponentialRampToValueAtTime(1.0, time + stepDur * 3.3);
      }

      // 2. Lush slow-breathing pad chord on bar downbeat
      if (stepInBar === 0) {
        this.playWarmPad(chord, time, stepDur * 16, preset.padGain);
      }

      // 3. Velvety sub-bass foundation
      if (preset.pulseStyle === 'none') {
        if (stepInBar === 0 || stepInBar === 8) {
          this.playWarmBass(bassFreq, time, stepDur * 7.8, preset.bassGain);
        }
      } else if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) {
        this.playWarmBass(bassFreq, time, stepDur * 2.8, preset.bassGain);
      }

      // 4. Expressive melodic motif / felt-bell arpeggio
      const motifIdx = preset.motif[stepInBar];
      if (motifIdx >= 0) {
        const noteFreq = chord[motifIdx % chord.length] * preset.arpOctave;
        const vel = preset.velocities[stepInBar] || 0.75;
        const panPos = Math.sin(step * 0.55) * 0.42;
        this.playMelodicVoice(noteFreq, time, preset.arpDecay, preset.arpGain * vel, preset.voiceStyle, panPos);
      }

      // 5. Delicate upper-octave shimmer bell on ambient preset for emotional bloom
      if (preset.pulseStyle === 'none' && (stepInBar === 4 || stepInBar === 12)) {
        const bellNote = chord[(barIndex + (stepInBar === 4 ? 4 : 2)) % chord.length] * 4;
        if (bellNote < 1400) {
          this.playMelodicVoice(bellNote, time, 1.5, preset.arpGain * 0.34, 'bell', stepInBar === 4 ? -0.35 : 0.35);
        }
      }
    }

    playGentlePulse(time, style) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      const startFreq = style === 'heartbeat' ? 76 : 98;
      const endFreq = style === 'heartbeat' ? 38 : 42;
      osc.frequency.setValueAtTime(startFreq, time);
      osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.095);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(style === 'heartbeat' ? 130 : 175, time);

      const peak = style === 'heartbeat' ? 0.16 : 0.22;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.pulseBus);
      osc.start(time);
      this.registerOsc(osc, time + 0.27);
    }

    playWarmPad(freqs, time, duration, baseGain) {
      const ctx = this.ctx;
      const voiceGain = baseGain / freqs.length;
      const attack = Math.min(1.25, duration * 0.34);
      const release = Math.min(1.4, duration * 0.42);

      // Shared warm voice filter so saw layer stays silky, never harsh
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(760, time);
      padFilter.frequency.linearRampToValueAtTime(Math.min(1550, this.cutoffHz * 0.72), time + duration * 0.55);
      padFilter.frequency.linearRampToValueAtTime(680, time + duration + release);
      padFilter.Q.value = 0.6;
      padFilter.connect(this.padBus);

      freqs.forEach((freq, idx) => {
        const layers =
          idx < 2
            ? [
                { type: 'sine', detune: -4, amp: 0.55 },
                { type: 'triangle', detune: 5, amp: 0.42 },
              ]
            : [
                { type: 'triangle', detune: -6, amp: 0.45 },
                { type: 'sawtooth', detune: 6, amp: 0.22 },
              ];

        layers.forEach((layer) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = layer.type;
          osc.frequency.setValueAtTime(freq, time);
          osc.detune.setValueAtTime(layer.detune, time);

          const targetLevel = voiceGain * layer.amp;
          gain.gain.setValueAtTime(0.0001, time);
          gain.gain.linearRampToValueAtTime(targetLevel, time + attack);
          gain.gain.setValueAtTime(targetLevel * 0.94, time + Math.max(attack + 0.1, duration - 0.35));
          gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + release);

          osc.connect(gain);
          gain.connect(padFilter);
          osc.start(time);
          this.registerOsc(osc, time + duration + release + 0.08);
        });
      });
    }

    playWarmBass(freq, time, duration, level) {
      const ctx = this.ctx;
      const oscSub = ctx.createOscillator();
      const oscWarm = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(freq, time);

      oscWarm.type = 'triangle';
      oscWarm.frequency.setValueAtTime(freq * 2, time);
      const warmMix = ctx.createGain();
      warmMix.gain.value = 0.22;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, time);
      filter.frequency.exponentialRampToValueAtTime(110, time + duration);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(level, time + 0.045);
      gain.gain.setValueAtTime(level * 0.88, time + Math.max(0.08, duration * 0.65));
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.18);

      oscSub.connect(filter);
      oscWarm.connect(warmMix);
      warmMix.connect(filter);
      filter.connect(gain);
      gain.connect(this.bassBus);

      oscSub.start(time);
      oscWarm.start(time);
      this.registerOsc(oscSub, time + duration + 0.22);
      this.registerOsc(oscWarm, time + duration + 0.22);
    }

    playMelodicVoice(freq, time, decay, level, style, panPos) {
      const ctx = this.ctx;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();

      if (style === 'bell') {
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 2, time);
        overtoneGain.gain.value = 0.14;
      } else if (style === 'felt') {
        // Warm felt-piano / soft celesta hybrid
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 2, time);
        osc1.detune.setValueAtTime(-3, time);
        overtoneGain.gain.value = 0.22;
      } else if (style === 'warmPluck') {
        osc1.type = 'triangle';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq, time);
        osc2.detune.setValueAtTime(7, time);
        overtoneGain.gain.value = 0.24;
      } else {
        // Shimmer melodic trance pluck (silky low-passed)
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 2, time);
        osc1.detune.setValueAtTime(-6, time);
        overtoneGain.gain.value = 0.28;
      }

      const startCut = style === 'felt' || style === 'bell' ? Math.min(2600, this.cutoffHz * 1.1) : Math.min(3800, this.cutoffHz * 1.3);
      const endCut = Math.max(360, this.cutoffHz * 0.28);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(startCut, time);
      filter.frequency.exponentialRampToValueAtTime(endCut, time + decay);
      filter.Q.value = style === 'shimmer' ? 1.35 : 0.85;

      const attack = style === 'felt' || style === 'bell' ? 0.022 : 0.01;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(level, time + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + decay + 0.16);

      osc1.connect(filter);
      osc2.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(gain);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(panPos || 0, time);
        gain.connect(panner);
        panner.connect(this.arpBus);
      } else {
        gain.connect(this.arpBus);
      }

      osc1.start(time);
      osc2.start(time);
      this.registerOsc(osc1, time + decay + 0.22);
      this.registerOsc(osc2, time + decay + 0.22);
    }

    sample() {
      const preset = this.getPreset();
      if (this.isPlaying && this.analyser) {
        this.analyser.getByteFrequencyData(this.freqData);
        this.analyser.getByteTimeDomainData(this.timeData);

        let bassSum = 0;
        for (let i = 1; i < 14; i++) bassSum += this.freqData[i];
        const bass = bassSum / (13 * 255);

        let midSum = 0;
        for (let i = 14; i < 72; i++) midSum += this.freqData[i];
        const mid = midSum / (58 * 255);

        let highSum = 0;
        for (let i = 72; i < 180; i++) highSum += this.freqData[i];
        const high = highSum / (108 * 255);

        return {
          isPlaying: true,
          bpm: preset.bpm,
          freqData: this.freqData,
          timeData: this.timeData,
          bass,
          mid,
          high,
        };
      }

      return {
        isPlaying: false,
        bpm: preset.bpm,
        freqData: null,
        timeData: null,
        bass: 0,
        mid: 0,
        high: 0,
      };
    }
  }

  const synth = new TranceSynthEngine();

  /* ------------------------------------------------------------------------
     Minimal Top-Bar Audio Pill & 2-Tab Popover (Synth | Track Lazy Embed)
     ------------------------------------------------------------------------ */
  const TRACK_EMBEDS = {
    spotify: {
      title: 'Jaytech — Atlantic (Ambient Revisit) on Spotify',
      src: 'https://open.spotify.com/embed/album/1QDMp2kI6ZkqXhL0T4uwuw?utm_source=generator&theme=0',
      height: '152',
      allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',
    },
    youtube: {
      title: 'Jaytech — Atlantic (Ambient Revisit) on YouTube',
      src: 'https://www.youtube.com/embed/m5zA8WIEj20?rel=0&modestbranding=1',
      height: '156',
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
    },
  };

  const synthPillGroup = document.getElementById('synth-pill-group');
  const audioPillBtn = document.getElementById('audio-pill-btn');
  const synthPillLabel = document.getElementById('synth-pill-label');
  const synthPopover = document.getElementById('synth-popover');
  const popoverState = document.getElementById('popover-state');
  const audioTabBtns = Array.from(document.querySelectorAll('[data-audio-tab]'));
  const panelSynth = document.getElementById('audio-panel-synth');
  const panelTrack = document.getElementById('audio-panel-track');
  const synthPlayBtn = document.getElementById('synth-play-btn');
  const synthPlayIcon = document.getElementById('synth-play-icon');
  const synthPlayLabel = document.getElementById('synth-play-label');
  const trackSourceBtns = Array.from(document.querySelectorAll('[data-track-source]'));
  const trackEmbedHost = document.getElementById('track-embed-host');
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn[data-preset]'));
  const filterSlider = document.getElementById('filter-slider');
  const filterValue = document.getElementById('filter-value');
  const volumeSlider = document.getElementById('volume-slider');
  const volumeValue = document.getElementById('volume-value');
  const communitySynthBtn = document.getElementById('community-synth-btn');
  const communitySynthIcon = document.getElementById('community-synth-icon');
  const communitySynthLabel = document.getElementById('community-synth-label');
  const communityTrackBtn = document.getElementById('community-track-btn');

  // Default audio experience to the Track tab (YouTube default, Spotify secondary), lazy-loaded on open
  let activeAudioTab = 'track';
  let activeTrackSource = 'youtube';
  let mountedTrackSource = null;

  function mountTrackEmbed(sourceKey) {
    if (!trackEmbedHost) return;
    const cfg = TRACK_EMBEDS[sourceKey] || TRACK_EMBEDS.youtube;
    if (mountedTrackSource === sourceKey && trackEmbedHost.querySelector('iframe')) return;

    trackEmbedHost.textContent = '';
    trackEmbedHost.classList.toggle('is-youtube', sourceKey === 'youtube');

    const iframe = document.createElement('iframe');
    iframe.title = cfg.title;
    iframe.src = cfg.src;
    iframe.height = cfg.height;
    iframe.loading = 'lazy';
    iframe.allow = cfg.allow;
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';

    trackEmbedHost.appendChild(iframe);
    mountedTrackSource = sourceKey;
  }

  function clearTrackEmbed() {
    if (!trackEmbedHost) return;
    trackEmbedHost.textContent = '';
    trackEmbedHost.classList.remove('is-youtube');
    mountedTrackSource = null;
  }

  function syncSynthUI() {
    const playing = synth.isPlaying;
    const preset = synth.getPreset();
    const isNarrow = window.innerWidth <= 520;

    if (synthPillGroup) {
      synthPillGroup.classList.toggle('is-playing', playing);
      synthPillGroup.classList.toggle('is-open', Boolean(synthPopover && !synthPopover.hidden));
    }
    if (synthPillLabel) {
      synthPillLabel.textContent = playing
        ? isNarrow
          ? `${preset.bpm} BPM`
          : `Synth · ${preset.bpm} BPM`
        : 'Atlantic';
    }

    if (synthPlayBtn) {
      synthPlayBtn.classList.toggle('is-playing', playing);
      synthPlayBtn.setAttribute('aria-pressed', String(playing));
    }
    if (synthPlayIcon) synthPlayIcon.textContent = playing ? '■' : '▶';
    if (synthPlayLabel) synthPlayLabel.textContent = playing ? 'Stop Synth' : 'Play Synth';

    if (popoverState) {
      if (activeAudioTab === 'track') {
        popoverState.textContent = `TRACK · ${activeTrackSource.toUpperCase()}`;
        popoverState.classList.add('is-live');
      } else {
        popoverState.textContent = playing ? `LIVE · ${preset.bpm} BPM` : `IDLE · ${preset.bpm} BPM`;
        popoverState.classList.toggle('is-live', playing);
      }
    }

    if (communitySynthBtn) {
      communitySynthBtn.classList.toggle('is-playing', playing);
      communitySynthBtn.setAttribute('aria-pressed', String(playing));
    }
    if (communitySynthIcon) communitySynthIcon.textContent = playing ? '■' : '▶';
    if (communitySynthLabel) {
      communitySynthLabel.textContent = playing
        ? `Stop live ambient synth (${preset.bpm} BPM)`
        : 'Play live ambient synth';
    }
  }

  function setAudioTab(tab) {
    const nextTab = tab === 'synth' ? 'synth' : 'track';
    activeAudioTab = nextTab;

    audioTabBtns.forEach((btn) => {
      const active = btn.getAttribute('data-audio-tab') === nextTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (panelSynth) panelSynth.hidden = nextTab !== 'synth';
    if (panelTrack) panelTrack.hidden = nextTab !== 'track';

    if (nextTab === 'track') {
      // Pause Web Audio synth automatically to avoid clashing audio with embedded track
      if (synth.isPlaying) {
        synth.stop();
      }
      if (synthPopover && !synthPopover.hidden) {
        mountTrackEmbed(activeTrackSource);
      }
    } else {
      resizeScopeCanvas();
    }

    syncSynthUI();
  }

  function setTrackSource(sourceKey) {
    if (!TRACK_EMBEDS[sourceKey]) return;
    activeTrackSource = sourceKey;
    trackSourceBtns.forEach((btn) => {
      const active = btn.getAttribute('data-track-source') === sourceKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (activeAudioTab === 'track' && synthPopover && !synthPopover.hidden) {
      mountTrackEmbed(sourceKey);
    }
    syncSynthUI();
  }

  async function toggleSynth() {
    if (synth.isPlaying) {
      synth.stop();
    } else {
      clearTrackEmbed();
      if (activeAudioTab !== 'synth') {
        setAudioTab('synth');
      }
      await synth.start();
    }
    syncSynthUI();
  }

  function setPopoverOpen(open) {
    if (!synthPopover || !audioPillBtn) return;
    synthPopover.hidden = !open;
    audioPillBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      if (activeAudioTab === 'track') {
        mountTrackEmbed(activeTrackSource);
      } else {
        resizeScopeCanvas();
      }
    }
    syncSynthUI();
  }

  if (synthPlayBtn) synthPlayBtn.addEventListener('click', toggleSynth);
  if (communitySynthBtn) communitySynthBtn.addEventListener('click', toggleSynth);

  if (communityTrackBtn) {
    communityTrackBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setAudioTab('track');
      setPopoverOpen(true);
    });
  }

  audioTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setAudioTab(btn.getAttribute('data-audio-tab'));
    });
  });

  trackSourceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setTrackSource(btn.getAttribute('data-track-source'));
    });
  });

  if (audioPillBtn && synthPopover) {
    audioPillBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = synthPopover.hidden;
      if (willOpen && !synth.isPlaying) {
        setAudioTab('track');
      }
      setPopoverOpen(willOpen);
    });

    document.addEventListener('click', (e) => {
      if (
        !synthPopover.hidden &&
        !synthPopover.contains(e.target) &&
        !synthPillGroup.contains(e.target) &&
        !(communityTrackBtn && communityTrackBtn.contains(e.target))
      ) {
        setPopoverOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!synthPopover.hidden) setPopoverOpen(false);
        if (mobileDrawer && !mobileDrawer.hidden) setMobileMenu(false);
      }
    });
  }

  window.addEventListener('resize', syncSynthUI);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preset');
      if (!PRESETS[key]) return;
      synth.setPreset(key);
      const targetCutoff = PRESETS[key].defaultCutoff;
      synth.setCutoff(targetCutoff);
      if (filterSlider) filterSlider.value = String(targetCutoff);
      if (filterValue) filterValue.textContent = `${targetCutoff} Hz`;

      presetBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      syncSynthUI();
    });
  });

  if (filterSlider) {
    filterSlider.addEventListener('input', () => {
      const hz = Number(filterSlider.value);
      synth.setCutoff(hz);
      if (filterValue) filterValue.textContent = `${hz} Hz`;
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', () => {
      const pct = Number(volumeSlider.value);
      synth.setVolume(pct / 100);
      if (volumeValue) volumeValue.textContent = `${pct}%`;
    });
  }

  syncSynthUI();

  /* ------------------------------------------------------------------------
     Scroll-Reactive + Audio-Reactive Full-Viewport Trance Canvas
     ------------------------------------------------------------------------ */
  const tranceCanvas = document.getElementById('trance-canvas');
  const tranceCtx = tranceCanvas ? tranceCanvas.getContext('2d') : null;
  const scopeCanvas = document.getElementById('popover-scope');
  const scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;

  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;
  let scopeW = 0;
  let scopeH = 0;

  function resizeTranceCanvas() {
    if (!tranceCanvas || !tranceCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    tranceCanvas.width = Math.round(viewportW * dpr);
    tranceCanvas.height = Math.round(viewportH * dpr);
    tranceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeScopeCanvas() {
    if (!scopeCanvas || !scopeCtx || (synthPopover && synthPopover.hidden) || (panelSynth && panelSynth.hidden)) return;
    const rect = scopeCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scopeW = rect.width;
    scopeH = rect.height;
    scopeCanvas.width = Math.round(scopeW * dpr);
    scopeCanvas.height = Math.round(scopeH * dpr);
    scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeTranceCanvas();
  window.addEventListener('resize', () => {
    resizeTranceCanvas();
    resizeScopeCanvas();
  });

  // Track smoothed scroll position & scroll velocity so ribbons glide as you slide the page
  let targetScrollY = window.scrollY || 0;
  let smoothScrollY = targetScrollY;
  let smoothVelocity = 0;
  let cumulativeScrollPhase = 0;

  window.addEventListener(
    'scroll',
    () => {
      targetScrollY = window.scrollY || 0;
    },
    { passive: true }
  );

  // Sparse serene drifting particles with depth parallax
  const PARTICLE_COUNT = 38;
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    x: ((i * 67 + 13) % 100) / 100,
    y: ((i * 37 + 9) % 100) / 100,
    vx: 0.00009 + (i % 5) * 0.00003,
    depth: 0.35 + (i % 6) * 0.14,
    phase: i * 0.71,
    size: 1.0 + (i % 3) * 0.55,
  }));

  function getTrancePalette() {
    const isLight = getTheme() === 'light';
    const isHermes = getSkin() === 'hermes';

    if (isHermes) {
      if (isLight) {
        return {
          ribbons: [
            { stroke: 'rgba(15, 118, 110, 0.28)', fill: 'rgba(15, 118, 110, 0.05)', width: 1.5 },
            { stroke: 'rgba(5, 150, 105, 0.22)', fill: 'rgba(5, 150, 105, 0.03)', width: 1.25 },
            { stroke: 'rgba(2, 132, 199, 0.18)', fill: null, width: 1.1 },
            { stroke: 'rgba(93, 121, 124, 0.15)', fill: null, width: 0.9 },
            { stroke: 'rgba(15, 118, 110, 0.14)', fill: null, width: 0.85 },
          ],
          particle: 'rgba(15, 118, 110, 0.36)',
          particleAlt: 'rgba(5, 150, 105, 0.3)',
          scopeStroke: '#0f766e',
          scopeGlow: 'rgba(15, 118, 110, 0.24)',
        };
      }

      return {
        ribbons: [
          { stroke: 'rgba(45, 212, 191, 0.4)', fill: 'rgba(45, 212, 191, 0.075)', width: 1.65 },
          { stroke: 'rgba(52, 211, 153, 0.28)', fill: 'rgba(52, 211, 153, 0.04)', width: 1.3 },
          { stroke: 'rgba(56, 189, 248, 0.22)', fill: null, width: 1.15 },
          { stroke: 'rgba(105, 134, 137, 0.18)', fill: null, width: 0.95 },
          { stroke: 'rgba(45, 212, 191, 0.18)', fill: null, width: 0.9 },
        ],
        particle: 'rgba(45, 212, 191, 0.48)',
        particleAlt: 'rgba(52, 211, 153, 0.38)',
        scopeStroke: '#2dd4bf',
        scopeGlow: 'rgba(45, 212, 191, 0.3)',
      };
    }

    if (isLight) {
      return {
        ribbons: [
          { stroke: 'rgba(196, 93, 59, 0.24)', fill: 'rgba(196, 93, 59, 0.045)', width: 1.45 },
          { stroke: 'rgba(186, 128, 66, 0.19)', fill: 'rgba(186, 128, 66, 0.03)', width: 1.2 },
          { stroke: 'rgba(168, 94, 82, 0.16)', fill: null, width: 1.05 },
          { stroke: 'rgba(122, 116, 107, 0.14)', fill: null, width: 0.9 },
          { stroke: 'rgba(196, 93, 59, 0.13)', fill: null, width: 0.85 },
        ],
        particle: 'rgba(196, 93, 59, 0.34)',
        particleAlt: 'rgba(164, 116, 62, 0.28)',
        scopeStroke: '#c45d3b',
        scopeGlow: 'rgba(196, 93, 59, 0.22)',
      };
    }

    return {
      ribbons: [
        { stroke: 'rgba(217, 119, 87, 0.36)', fill: 'rgba(217, 119, 87, 0.065)', width: 1.6 },
        { stroke: 'rgba(226, 164, 92, 0.24)', fill: 'rgba(226, 164, 92, 0.035)', width: 1.3 },
        { stroke: 'rgba(194, 108, 96, 0.21)', fill: null, width: 1.15 },
        { stroke: 'rgba(138, 152, 158, 0.16)', fill: null, width: 0.95 },
        { stroke: 'rgba(217, 119, 87, 0.17)', fill: null, width: 0.9 },
      ],
      particle: 'rgba(217, 119, 87, 0.44)',
      particleAlt: 'rgba(226, 164, 92, 0.34)',
      scopeStroke: '#d97757',
      scopeGlow: 'rgba(217, 119, 87, 0.28)',
    };
  }

  function drawTranceBackground(t, audio, palette) {
    if (!tranceCtx || viewportW <= 0 || viewportH <= 0) return;

    const prevScroll = smoothScrollY;
    smoothScrollY += (targetScrollY - smoothScrollY) * 0.1;
    const rawDelta = smoothScrollY - prevScroll;
    const instVel = Math.min(2.8, Math.abs(rawDelta) / 28);
    smoothVelocity += (instVel - smoothVelocity) * 0.14;
    cumulativeScrollPhase += rawDelta * 0.0042;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewportH);
    const scrollProgress = Math.max(0, Math.min(1, smoothScrollY / maxScroll));

    tranceCtx.clearRect(0, 0, viewportW, viewportH);

    const motionTime = reducedMotionQuery.matches && !audio.isPlaying ? 0 : t;
    const scrollBoost = 1 + smoothVelocity * 0.9;
    const audioBoost = audio.isPlaying ? 1 + audio.bass * 1.45 + audio.mid * 0.65 : 1;
    const spreadFactor = 1 + smoothVelocity * 0.48 + (audio.isPlaying ? audio.bass * 0.55 : 0);

    // Subtle shifting vertical focus as user slides down the page
    const centerBase = viewportH * (0.34 + scrollProgress * 0.34);

    // Expose lightweight state for verification
    window.__tranceState = {
      skin: getSkin(),
      theme: getTheme(),
      scrollY: Math.round(smoothScrollY),
      scrollProgress: Number(scrollProgress.toFixed(3)),
      scrollPhase: Number(cumulativeScrollPhase.toFixed(3)),
      velocity: Number(smoothVelocity.toFixed(3)),
      audioLive: audio.isPlaying,
    };

    const samples = 88;
    const ribbonConfigs = [
      { yOff: -96, amp: 32, freq: 0.0038, speed: 0.42, phaseOff: 0.0, parallax: 0.35 },
      { yOff: -34, amp: 44, freq: 0.0046, speed: 0.56, phaseOff: 1.3, parallax: 0.55 },
      { yOff: 26, amp: 38, freq: 0.0054, speed: 0.48, phaseOff: 2.6, parallax: 0.72 },
      { yOff: 84, amp: 28, freq: 0.0063, speed: 0.36, phaseOff: 3.9, parallax: 0.48 },
      { yOff: 142, amp: 24, freq: 0.0032, speed: 0.62, phaseOff: 5.1, parallax: 0.64 },
    ];

    ribbonConfigs.forEach((cfg, idx) => {
      const style = palette.ribbons[idx];
      const baseY = centerBase + cfg.yOff * spreadFactor - scrollProgress * 44 * cfg.parallax;
      const phase =
        motionTime * cfg.speed * (audio.isPlaying ? 1.45 : 1) +
        cumulativeScrollPhase * (0.9 + idx * 0.24) +
        cfg.phaseOff;
      const amp = cfg.amp * scrollBoost * audioBoost;

      tranceCtx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * viewportW;
        let fftMod = 0;
        if (audio.isPlaying && audio.freqData) {
          const bin = Math.min(audio.freqData.length - 1, Math.floor(u * 88) + idx * 7);
          fftMod = (audio.freqData[bin] / 255) * 34 * (idx === 0 ? 1.15 : 0.8);
        }
        const wave =
          Math.sin(x * cfg.freq + phase) * amp +
          Math.cos(x * cfg.freq * 1.85 - phase * 0.68) * (amp * 0.36) +
          Math.sin(u * Math.PI * 2 + scrollProgress * Math.PI * 2.2 + idx) * (14 * spreadFactor);
        const y = baseY + wave - fftMod;

        if (i === 0) tranceCtx.moveTo(x, y);
        else tranceCtx.lineTo(x, y);
      }

      tranceCtx.strokeStyle = style.stroke;
      tranceCtx.lineWidth = style.width;
      tranceCtx.stroke();

      if (style.fill) {
        tranceCtx.lineTo(viewportW, baseY + 180);
        tranceCtx.lineTo(0, baseY + 180);
        tranceCtx.closePath();
        const grad = tranceCtx.createLinearGradient(0, baseY - 60, 0, baseY + 180);
        grad.addColorStop(0, style.fill);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        tranceCtx.fillStyle = grad;
        tranceCtx.fill();
      }
    });

    // Sparse serene particles drifting with scroll parallax & audio shimmer
    const freezeDrift = reducedMotionQuery.matches && !audio.isPlaying;
    particles.forEach((p, idx) => {
      if (!freezeDrift) {
        p.x += p.vx * (1 + smoothVelocity * 2.4 + (audio.isPlaying ? audio.bass * 1.8 : 0));
        if (p.x > 1.04) p.x = -0.04;
      }
      const px = p.x * viewportW;
      // Seamless vertical parallax wrap as user scrolls the page
      const rawPy = p.y * viewportH - smoothScrollY * 0.16 * p.depth;
      const py = (((rawPy % viewportH) + viewportH) % viewportH) + Math.sin(motionTime * 0.65 + p.phase) * 9;
      const radius = p.size + (audio.isPlaying ? audio.high * 1.5 : 0) + smoothVelocity * 0.35;

      tranceCtx.beginPath();
      tranceCtx.arc(px, py, radius, 0, Math.PI * 2);
      tranceCtx.fillStyle = idx % 3 === 0 ? palette.particleAlt : palette.particle;
      tranceCtx.fill();
    });
  }

  function drawPopoverScope(t, audio, palette) {
    if (!scopeCtx || !synthPopover || synthPopover.hidden || (panelSynth && panelSynth.hidden) || scopeW <= 0 || scopeH <= 0) return;

    scopeCtx.clearRect(0, 0, scopeW, scopeH);
    const midY = scopeH * 0.5;
    const pts = 72;

    scopeCtx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const u = i / pts;
      const x = u * scopeW;
      let v;
      if (audio.isPlaying && audio.timeData) {
        const idx = Math.floor(u * (audio.timeData.length - 1));
        v = ((audio.timeData[idx] - 128) / 128) * 0.9;
      } else {
        v = Math.sin(u * Math.PI * 5 + t * 2.2) * 0.22 * Math.sin(u * Math.PI);
      }
      const y = midY + v * (scopeH * 0.42);
      if (i === 0) scopeCtx.moveTo(x, y);
      else scopeCtx.lineTo(x, y);
    }

    scopeCtx.strokeStyle = palette.scopeGlow;
    scopeCtx.lineWidth = 4;
    scopeCtx.stroke();

    scopeCtx.strokeStyle = palette.scopeStroke;
    scopeCtx.lineWidth = 1.5;
    scopeCtx.stroke();
  }

  function renderFrame(now) {
    const t = now * 0.001;
    const audio = synth.sample();
    const palette = getTrancePalette();

    drawTranceBackground(t, audio, palette);
    drawPopoverScope(t, audio, palette);

    window.requestAnimationFrame(renderFrame);
  }

  window.requestAnimationFrame(renderFrame);
})();
