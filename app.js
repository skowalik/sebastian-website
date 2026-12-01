/* ==========================================================================
   Sebastian Kowalik // Hermes Agent Console Runtime
   - Theme switcher (Dark default + Light mode, persisted in localStorage)
   - Mobile drawer & IntersectionObserver scrollspy
   - Self-contained Web Audio API progressive trance synthesizer
   - Audio-reactive Hero particle/waveform canvas + Audio Lab visualizer
   ========================================================================== */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'sk-console-theme';
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lightSchemeQuery = window.matchMedia('(prefers-color-scheme: light)');

  /* ------------------------------------------------------------------------
     Theme Management
     ------------------------------------------------------------------------ */
  const themeSegButtons = Array.from(document.querySelectorAll('[data-set-theme]'));
  const topbarThemeBtn = document.getElementById('topbar-theme-btn');
  const topbarThemeLabel = document.getElementById('topbar-theme-label');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme, persist) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', normalized);

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, normalized);
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    themeSegButtons.forEach((btn) => {
      const active = btn.getAttribute('data-set-theme') === normalized;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (topbarThemeLabel) {
      topbarThemeLabel.textContent = normalized.toUpperCase();
    }

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', normalized === 'light' ? '#f3f6f5' : '#091112');
    }
  }

  applyTheme(getCurrentTheme(), false);

  themeSegButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.getAttribute('data-set-theme'), true);
    });
  });

  if (topbarThemeBtn) {
    topbarThemeBtn.addEventListener('click', () => {
      const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  if (lightSchemeQuery && typeof lightSchemeQuery.addEventListener === 'function') {
    lightSchemeQuery.addEventListener('change', (e) => {
      try {
        if (!localStorage.getItem(THEME_STORAGE_KEY)) {
          applyTheme(e.matches ? 'light' : 'dark', false);
        }
      } catch (_) {
        applyTheme(e.matches ? 'light' : 'dark', false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Sidebar Drawer & Scrollspy
     ------------------------------------------------------------------------ */
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const menuToggle = document.getElementById('menu-toggle');
  const sidebarClose = document.getElementById('sidebar-close');
  const navItems = Array.from(document.querySelectorAll('.nav-item[data-section]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const activeRouteEl = document.getElementById('active-route');

  function setDrawerOpen(open) {
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', String(open));
    }
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => setDrawerOpen(!sidebar.classList.contains('is-open')));
  }
  if (sidebarClose) {
    sidebarClose.addEventListener('click', () => setDrawerOpen(false));
  }
  if (backdrop) {
    backdrop.addEventListener('click', () => setDrawerOpen(false));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  function setActiveNav(sectionId) {
    navItems.forEach((item) => {
      item.classList.toggle('is-active', item.getAttribute('data-section') === sectionId);
    });
    const matched = sections.find((sec) => sec.id === sectionId);
    if (matched && activeRouteEl) {
      activeRouteEl.textContent = matched.getAttribute('data-title') || sectionId.toUpperCase();
    }
  }

  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      const targetId = item.getAttribute('data-section');
      if (targetId) setActiveNav(targetId);
      setDrawerOpen(false);
    });
  });

  if ('IntersectionObserver' in window && sections.length) {
    const visibleRatios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = null;
        let bestRatio = 0;
        visibleRatios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });
        if (bestId) {
          setActiveNav(bestId);
        }
      },
      {
        rootMargin: '-18% 0px -52% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.9],
      }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     Web Audio API Progressive Trance Synthesizer
     ------------------------------------------------------------------------ */
  const PRESETS = {
    deep: {
      name: 'Deep Progressive',
      bpm: 124,
      defaultCutoff: 2400,
      // Am9 -> Fmaj7 -> Cmaj7 -> G6 (warm Anjunadeep / Marsh palette)
      chords: [
        [220.0, 261.63, 329.63, 392.0, 493.88],
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [196.0, 261.63, 329.63, 392.0, 493.88],
        [196.0, 246.94, 293.66, 329.63, 440.0],
      ],
      bass: [55.0, 43.65, 65.41, 49.0],
      arpPattern: [0, 2, 1, 3, 2, 4, 3, 1, 0, 3, 2, 4, 1, 2, 3, 2],
      arpOctave: 2,
      arpDecay: 0.24,
      padGain: 0.11,
      arpGain: 0.12,
    },
    melodic: {
      name: 'Melodic Pulse',
      bpm: 132,
      defaultCutoff: 3400,
      // F#m9 -> Dmaj7 -> Amaj7 -> E6
      chords: [
        [185.0, 220.0, 277.18, 329.63, 415.3],
        [146.83, 220.0, 277.18, 369.99, 440.0],
        [220.0, 277.18, 329.63, 415.3, 493.88],
        [164.81, 207.65, 246.94, 329.63, 415.3],
      ],
      bass: [46.25, 73.42, 55.0, 41.2],
      arpPattern: [0, 1, 3, 4, 2, 3, 4, 1, 0, 2, 4, 3, 2, 1, 3, 4],
      arpOctave: 2,
      arpDecay: 0.19,
      padGain: 0.105,
      arpGain: 0.135,
    },
    nocturne: {
      name: 'Nocturne Arp',
      bpm: 138,
      defaultCutoff: 2900,
      // Cm9 -> Abmaj7 -> Ebmaj7 -> Bb6
      chords: [
        [130.81, 155.56, 196.0, 233.08, 293.66],
        [155.56, 207.65, 246.94, 311.13, 392.0],
        [155.56, 196.0, 233.08, 293.66, 349.23],
        [174.61, 233.08, 293.66, 349.23, 392.0],
      ],
      bass: [65.41, 51.91, 77.78, 58.27],
      arpPattern: [0, 3, 1, 4, 2, 3, 0, 4, 1, 2, 4, 3, 0, 2, 3, 1],
      arpOctave: 2,
      arpDecay: 0.15,
      padGain: 0.095,
      arpGain: 0.14,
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
      this.kickBus = null;
      this.delayNode = null;
      this.delayFeedback = null;
      this.delayFilter = null;

      this.isPlaying = false;
      this.presetKey = 'deep';
      this.cutoffHz = PRESETS.deep.defaultCutoff;
      this.volume = 0.55;

      this.schedulerTimer = null;
      this.nextNoteTime = 0;
      this.currentStep = 0;
      this.activeNodes = new Set();

      this.freqData = new Uint8Array(512);
      this.timeData = new Uint8Array(1024);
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
      this.masterFilter.Q.value = 1.6;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.18;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.analyser.fftSize);

      this.padBus = ctx.createGain();
      this.arpBus = ctx.createGain();
      this.bassBus = ctx.createGain();
      this.kickBus = ctx.createGain();

      // Dotted-8th atmospheric trance delay
      this.delayNode = ctx.createDelay(1.2);
      this.delayFeedback = ctx.createGain();
      this.delayFeedback.gain.value = 0.34;
      this.delayFilter = ctx.createBiquadFilter();
      this.delayFilter.type = 'lowpass';
      this.delayFilter.frequency.value = 2600;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.36;

      this.arpBus.connect(this.delayNode);
      this.padBus.connect(this.delayNode);
      this.delayNode.connect(this.delayFilter);
      this.delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayFilter.connect(delayWet);
      delayWet.connect(this.masterFilter);

      this.padBus.connect(this.masterFilter);
      this.arpBus.connect(this.masterFilter);
      this.bassBus.connect(this.masterFilter);

      this.masterFilter.connect(this.masterGain);
      this.kickBus.connect(this.masterGain);

      this.masterGain.connect(compressor);
      compressor.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      this.updateDelayTime();
    }

    getPreset() {
      return PRESETS[this.presetKey] || PRESETS.deep;
    }

    updateDelayTime() {
      if (!this.ctx || !this.delayNode) return;
      const bpm = this.getPreset().bpm;
      const dottedEighth = (60 / bpm) * 0.75;
      this.delayNode.delayTime.setTargetAtTime(dottedEighth, this.ctx.currentTime, 0.04);
    }

    async start() {
      this.initContext();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      this.isPlaying = true;
      this.currentStep = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.updateDelayTime();

      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.65), this.ctx.currentTime, 0.12);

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
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
        setTimeout(() => {
          if (!this.isPlaying) {
            this.activeNodes.forEach((node) => {
              try {
                node.stop();
              } catch (_) {
                // Already stopped
              }
            });
            this.activeNodes.clear();
            if (this.ctx && this.ctx.state === 'running') {
              this.ctx.suspend().catch(() => {});
            }
          }
        }, 260);
      }
    }

    setPreset(key) {
      if (!PRESETS[key]) return;
      this.presetKey = key;
      this.updateDelayTime();
    }

    setCutoff(hz) {
      this.cutoffHz = Math.max(320, Math.min(8000, Number(hz) || 2400));
      if (this.ctx && this.masterFilter) {
        this.masterFilter.frequency.setTargetAtTime(this.cutoffHz, this.ctx.currentTime, 0.03);
      }
    }

    setVolume(ratio) {
      this.volume = Math.max(0, Math.min(1, Number(ratio)));
      if (this.ctx && this.masterGain && this.isPlaying) {
        this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.65), this.ctx.currentTime, 0.04);
      }
    }

    schedule() {
      if (!this.isPlaying || !this.ctx) return;
      const preset = this.getPreset();
      const stepDuration = 60 / preset.bpm / 4; // 16th note
      const scheduleAhead = 0.14;

      while (this.nextNoteTime < this.ctx.currentTime + scheduleAhead) {
        this.triggerStep(this.currentStep, this.nextNoteTime, stepDuration, preset);
        this.nextNoteTime += stepDuration;
        this.currentStep = (this.currentStep + 1) % 64; // 4-bar phrase
      }
    }

    registerOsc(osc, stopAt) {
      this.activeNodes.add(osc);
      osc.onended = () => {
        this.activeNodes.delete(osc);
      };
      osc.stop(stopAt);
    }

    triggerStep(step, time, stepDur, preset) {
      const barIndex = Math.floor(step / 16) % preset.chords.length;
      const stepInBar = step % 16;
      const chord = preset.chords[barIndex];
      const bassFreq = preset.bass[barIndex];

      // 1. Soft progressive kick on every quarter note + gentle pad ducking
      if (stepInBar % 4 === 0) {
        this.playKick(time);
        this.padBus.gain.cancelScheduledValues(time);
        this.padBus.gain.setValueAtTime(0.62, time);
        this.padBus.gain.exponentialRampToValueAtTime(1.0, time + stepDur * 3.1);
      }

      // 2. Warm supersaw-inspired pad swell on bar downbeat
      if (stepInBar === 0) {
        this.playPadChord(chord, time, stepDur * 16, preset.padGain);
      }

      // 3. Rolling sub-bass pulse on off-beat / progressive pattern
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) {
        this.playBassNote(bassFreq, time, stepDur * 2.4);
      }

      // 4. Melodic 16th-note trance arpeggio pluck
      const noteIdx = preset.arpPattern[stepInBar] % chord.length;
      const arpFreq = chord[noteIdx] * (stepInBar % 8 === 7 ? preset.arpOctave * 1.5 : preset.arpOctave);
      const accent = stepInBar % 4 === 0 ? 1.0 : stepInBar % 2 === 0 ? 0.82 : 0.65;
      this.playArpPluck(arpFreq, time, preset.arpDecay, preset.arpGain * accent);
    }

    playKick(time) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.085);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.32, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

      osc.connect(gain);
      gain.connect(this.kickBus);
      osc.start(time);
      this.registerOsc(osc, time + 0.25);
    }

    playPadChord(freqs, time, duration, baseGain) {
      const ctx = this.ctx;
      const perVoice = baseGain / freqs.length;

      freqs.slice(0, 4).forEach((freq, idx) => {
        [-5, 5].forEach((detuneCents) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 0 ? 'triangle' : 'sawtooth';
          osc.frequency.setValueAtTime(freq, time);
          osc.detune.setValueAtTime(detuneCents, time);

          gain.gain.setValueAtTime(0.0001, time);
          gain.gain.linearRampToValueAtTime(perVoice * 0.55, time + 0.55);
          gain.gain.setValueAtTime(perVoice * 0.52, time + Math.max(0.7, duration - 0.55));
          gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.2);

          osc.connect(gain);
          gain.connect(this.padBus);
          osc.start(time);
          this.registerOsc(osc, time + duration + 0.25);
        });
      });
    }

    playBassNote(freq, time, duration) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, time);
      filter.frequency.exponentialRampToValueAtTime(115, time + duration);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.24, time + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bassBus);
      osc.start(time);
      this.registerOsc(osc, time + duration + 0.04);
    }

    playArpPluck(freq, time, decay, level) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(5400, this.cutoffHz * 1.45), time);
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, this.cutoffHz * 0.35), time + decay);
      filter.Q.value = 2.1;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(level, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + decay + 0.06);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.arpBus);
      osc.start(time);
      this.registerOsc(osc, time + decay + 0.1);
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

        let sq = 0;
        for (let i = 0; i < this.timeData.length; i++) {
          const n = (this.timeData[i] - 128) / 128;
          sq += n * n;
        }
        const rms = Math.sqrt(sq / this.timeData.length);
        const peakDb = rms > 0.001 ? Math.max(-60, 20 * Math.log10(rms)) : -60;

        return {
          isPlaying: true,
          bpm: preset.bpm,
          cutoff: this.cutoffHz,
          freqData: this.freqData,
          timeData: this.timeData,
          bass,
          mid,
          high,
          rms,
          peakDb,
        };
      }

      return {
        isPlaying: false,
        bpm: preset.bpm,
        cutoff: this.cutoffHz,
        freqData: null,
        timeData: null,
        bass: 0.12,
        mid: 0.1,
        high: 0.06,
        rms: 0.04,
        peakDb: null,
      };
    }
  }

  const synth = new TranceSynthEngine();

  /* ------------------------------------------------------------------------
     Audio UI Wiring (Synced across Hero, Sidebar, Topbar, and Audio Lab)
     ------------------------------------------------------------------------ */
  const heroAudioBtn = document.getElementById('hero-audio-btn');
  const heroAudioLabel = document.getElementById('hero-audio-label');
  const heroSignalChip = document.getElementById('hero-signal-chip');

  const sidebarAudioBtn = document.getElementById('sidebar-audio-btn');
  const sidebarAudioLabel = document.getElementById('sidebar-audio-label');
  const sidebarAudioBpm = document.getElementById('sidebar-audio-bpm');
  const navAudioBadge = document.getElementById('nav-audio-badge');

  const topbarAudioBtn = document.getElementById('topbar-audio-btn');
  const topbarAudioLabel = document.getElementById('topbar-audio-label');

  const audioPlayBtn = document.getElementById('audio-play-btn');
  const audioPlayIcon = document.getElementById('audio-play-icon');
  const audioPlayText = document.getElementById('audio-play-text');
  const audioStatusChip = document.getElementById('audio-status-chip');

  const hudState = document.getElementById('hud-state');
  const hudBpm = document.getElementById('hud-bpm');
  const hudCutoff = document.getElementById('hud-cutoff');
  const hudPeak = document.getElementById('hud-peak');

  const filterSlider = document.getElementById('filter-slider');
  const filterValue = document.getElementById('filter-value');
  const volumeSlider = document.getElementById('volume-slider');
  const volumeValue = document.getElementById('volume-value');

  const presetButtons = Array.from(document.querySelectorAll('[data-preset]'));
  const vizButtons = Array.from(document.querySelectorAll('[data-viz]'));

  let vizMode = 'spectrum';

  function syncAudioUI() {
    const playing = synth.isPlaying;
    const preset = synth.getPreset();

    if (heroAudioBtn) heroAudioBtn.setAttribute('aria-pressed', String(playing));
    if (heroAudioLabel) heroAudioLabel.textContent = playing ? 'Stop Audio Synth' : 'Pulse Audio Synth';
    if (heroSignalChip) {
      heroSignalChip.textContent = playing
        ? `WAVEFORM · LIVE ${preset.bpm} BPM`
        : 'WAVEFORM · AMBIENT HARMONIC';
      heroSignalChip.classList.toggle('is-live', playing);
    }

    if (sidebarAudioBtn) {
      sidebarAudioBtn.classList.toggle('is-playing', playing);
      sidebarAudioBtn.setAttribute('aria-pressed', String(playing));
    }
    if (sidebarAudioLabel) sidebarAudioLabel.textContent = playing ? 'Synth Running' : 'Start Audio Pulse';
    if (sidebarAudioBpm) sidebarAudioBpm.textContent = String(preset.bpm);
    if (navAudioBadge) {
      navAudioBadge.textContent = playing ? 'LIVE' : 'IDLE';
      navAudioBadge.classList.toggle('is-live', playing);
    }

    if (topbarAudioBtn) {
      topbarAudioBtn.classList.toggle('is-active', playing);
      topbarAudioBtn.setAttribute('aria-pressed', String(playing));
    }
    if (topbarAudioLabel) {
      topbarAudioLabel.textContent = playing ? `AUDIO: ${preset.bpm} BPM` : 'AUDIO: AMBIENT';
    }

    if (audioPlayBtn) audioPlayBtn.setAttribute('aria-pressed', String(playing));
    if (audioPlayIcon) audioPlayIcon.textContent = playing ? '■' : '▶';
    if (audioPlayText) audioPlayText.textContent = playing ? 'Stop Synth' : 'Start Synth';
    if (audioStatusChip) {
      audioStatusChip.textContent = playing
        ? `WEB AUDIO // ${preset.bpm} BPM LIVE`
        : 'WEB AUDIO // IDLE';
      audioStatusChip.classList.toggle('is-live', playing);
    }

    if (hudState) hudState.textContent = playing ? 'SYNTH LIVE' : 'IDLE';
    if (hudBpm) hudBpm.textContent = `${preset.bpm} BPM`;
    if (hudCutoff) hudCutoff.textContent = `${synth.cutoffHz} Hz`;
    if (!playing && hudPeak) hudPeak.textContent = '-∞ dB';
  }

  async function toggleAudio() {
    if (synth.isPlaying) {
      synth.stop();
    } else {
      await synth.start();
    }
    syncAudioUI();
  }

  [heroAudioBtn, sidebarAudioBtn, topbarAudioBtn, audioPlayBtn].forEach((btn) => {
    if (btn) btn.addEventListener('click', toggleAudio);
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preset');
      if (!PRESETS[key]) return;
      synth.setPreset(key);

      // Update default cutoff smoothly to match preset character
      const targetCutoff = PRESETS[key].defaultCutoff;
      synth.setCutoff(targetCutoff);
      if (filterSlider) filterSlider.value = String(targetCutoff);
      if (filterValue) filterValue.textContent = `${targetCutoff} Hz`;

      presetButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      syncAudioUI();
    });
  });

  vizButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      vizMode = btn.getAttribute('data-viz') || 'spectrum';
      vizButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });

  if (filterSlider) {
    filterSlider.addEventListener('input', () => {
      const hz = Number(filterSlider.value);
      synth.setCutoff(hz);
      if (filterValue) filterValue.textContent = `${hz} Hz`;
      if (hudCutoff) hudCutoff.textContent = `${hz} Hz`;
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', () => {
      const pct = Number(volumeSlider.value);
      synth.setVolume(pct / 100);
      if (volumeValue) volumeValue.textContent = `${pct}%`;
    });
  }

  syncAudioUI();

  /* ------------------------------------------------------------------------
     Canvas Rendering: Hero Particle/Waveform + Audio Lab Visualizer
     ------------------------------------------------------------------------ */
  const heroCanvas = document.getElementById('hero-canvas');
  const audioCanvas = document.getElementById('audio-canvas');

  const heroCtx = heroCanvas ? heroCanvas.getContext('2d') : null;
  const audioCtx2d = audioCanvas ? audioCanvas.getContext('2d') : null;

  function resizeCanvas(canvas) {
    if (!canvas) return { width: 0, height: 0 };
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: w, height: h };
  }

  let heroSize = resizeCanvas(heroCanvas);
  let audioSize = resizeCanvas(audioCanvas);

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => {
      heroSize = resizeCanvas(heroCanvas);
      audioSize = resizeCanvas(audioCanvas);
    });
    if (heroCanvas) ro.observe(heroCanvas);
    if (audioCanvas) ro.observe(audioCanvas);
  } else {
    window.addEventListener('resize', () => {
      heroSize = resizeCanvas(heroCanvas);
      audioSize = resizeCanvas(audioCanvas);
    });
  }

  // Drifting telemetry particles for Hero canvas
  const PARTICLE_COUNT = 54;
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: 0.14 + (((i * 41) % 72) / 100),
    vx: 0.00018 + ((i % 7) * 0.00004),
    phase: i * 0.47,
    radius: 1.15 + (i % 3) * 0.45,
  }));

  // Peak hold array for Audio Lab spectrum bars
  const SPECTRUM_BARS = 48;
  const peakHolds = new Float32Array(SPECTRUM_BARS);

  function getCanvasPalette() {
    const isLight = getCurrentTheme() === 'light';
    if (isLight) {
      return {
        grid: 'rgba(15, 118, 110, 0.09)',
        wavePrimary: 'rgba(15, 118, 110, 0.56)',
        waveSecondary: 'rgba(5, 150, 105, 0.36)',
        waveTertiary: 'rgba(2, 132, 199, 0.28)',
        fillTop: 'rgba(15, 118, 110, 0.16)',
        fillBottom: 'rgba(15, 118, 110, 0.0)',
        particle: 'rgba(15, 118, 110, 0.56)',
        link: 'rgba(15, 118, 110, 0.17)',
        barTop: '#059669',
        barBottom: '#0f766e',
        peakCap: '#b45309',
        scopeMain: '#0f766e',
        scopeGlow: 'rgba(15, 118, 110, 0.24)',
        vizBg: '#edf4f3',
      };
    }
    return {
      grid: 'rgba(45, 212, 191, 0.075)',
      wavePrimary: 'rgba(45, 212, 191, 0.52)',
      waveSecondary: 'rgba(52, 211, 153, 0.34)',
      waveTertiary: 'rgba(56, 189, 248, 0.24)',
      fillTop: 'rgba(45, 212, 191, 0.18)',
      fillBottom: 'rgba(45, 212, 191, 0.0)',
      particle: 'rgba(45, 212, 191, 0.56)',
      link: 'rgba(45, 212, 191, 0.15)',
      barTop: '#34d399',
      barBottom: '#14b8a6',
      peakCap: '#f59e0b',
      scopeMain: '#2dd4bf',
      scopeGlow: 'rgba(45, 212, 191, 0.28)',
      vizBg: '#070f10',
    };
  }

  function drawHero(t, audio, palette) {
    if (!heroCtx || heroSize.width <= 0 || heroSize.height <= 0) return;
    const { width: w, height: h } = heroSize;
    heroCtx.clearRect(0, 0, w, h);

    // Subtle console grid lines
    heroCtx.strokeStyle = palette.grid;
    heroCtx.lineWidth = 1;
    const stepY = 48;
    heroCtx.beginPath();
    for (let y = stepY; y < h; y += stepY) {
      heroCtx.moveTo(0, y + 0.5);
      heroCtx.lineTo(w, y + 0.5);
    }
    const stepX = 96;
    for (let x = stepX; x < w; x += stepX) {
      heroCtx.moveTo(x + 0.5, 0);
      heroCtx.lineTo(x + 0.5, h);
    }
    heroCtx.stroke();

    const baseLine = h * 0.62;
    const energy = audio.isPlaying ? 0.45 + audio.bass * 1.4 + audio.mid * 0.8 : 0.34;
    const speed = audio.isPlaying ? 1.45 + audio.bass * 1.1 : 0.72;

    // Three layered trance harmonic ribbons
    const layers = [
      { color: palette.waveTertiary, amp: 20 * energy, freq: 0.0055, phase: t * 0.75 * speed + 1.8, width: 1.1, fill: false },
      { color: palette.waveSecondary, amp: 28 * energy, freq: 0.0075, phase: t * 1.05 * speed + 0.8, width: 1.35, fill: false },
      { color: palette.wavePrimary, amp: 36 * energy, freq: 0.0095, phase: t * 1.35 * speed, width: 1.8, fill: true },
    ];

    const samples = 84;
    layers.forEach((layer, layerIdx) => {
      heroCtx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * w;
        let mod = 0;
        if (audio.isPlaying && audio.freqData) {
          const bin = Math.min(audio.freqData.length - 1, Math.floor(u * 96) + layerIdx * 8);
          mod = (audio.freqData[bin] / 255) * 34 * (layerIdx === 2 ? 1.15 : 0.75);
        }
        const envelope = Math.sin(u * Math.PI);
        const harmonic =
          Math.sin(x * layer.freq + layer.phase) * layer.amp +
          Math.cos(x * layer.freq * 1.9 - layer.phase * 0.7) * (layer.amp * 0.38);
        const y = baseLine + (harmonic - mod) * (0.35 + envelope * 0.65);

        if (i === 0) heroCtx.moveTo(x, y);
        else heroCtx.lineTo(x, y);
      }

      heroCtx.strokeStyle = layer.color;
      heroCtx.lineWidth = layer.width;
      heroCtx.stroke();

      if (layer.fill) {
        heroCtx.lineTo(w, h);
        heroCtx.lineTo(0, h);
        heroCtx.closePath();
        const grad = heroCtx.createLinearGradient(0, baseLine - 50, 0, h);
        grad.addColorStop(0, palette.fillTop);
        grad.addColorStop(1, palette.fillBottom);
        heroCtx.fillStyle = grad;
        heroCtx.fill();
      }
    });

    // Phase-locked drifting telemetry particles + subtle constellation links
    const positions = [];
    const driftBoost = audio.isPlaying ? 1 + audio.bass * 2.1 : 1;
    const frozen = reducedMotionQuery.matches && !audio.isPlaying;

    particles.forEach((p) => {
      if (!frozen) {
        p.x += p.vx * driftBoost;
        if (p.x > 1.03) p.x = -0.03;
      }
      const px = p.x * w;
      const waveOffset = Math.sin(t * 0.9 + p.phase) * (10 + (audio.isPlaying ? audio.mid * 26 : 0));
      const py = p.y * h + waveOffset;
      positions.push({ x: px, y: py, r: p.radius + (audio.isPlaying ? audio.high * 1.6 : 0) });
    });

    heroCtx.strokeStyle = palette.link;
    heroCtx.lineWidth = 0.8;
    const maxDist = 118;
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          heroCtx.globalAlpha = (1 - dist / maxDist) * 0.7;
          heroCtx.beginPath();
          heroCtx.moveTo(positions[i].x, positions[i].y);
          heroCtx.lineTo(positions[j].x, positions[j].y);
          heroCtx.stroke();
        }
      }
    }
    heroCtx.globalAlpha = 1;

    heroCtx.fillStyle = palette.particle;
    positions.forEach((pt) => {
      heroCtx.beginPath();
      heroCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      heroCtx.fill();
    });
  }

  function drawAudioLab(t, audio, palette) {
    if (!audioCtx2d || audioSize.width <= 0 || audioSize.height <= 0) return;
    const { width: w, height: h } = audioSize;
    audioCtx2d.clearRect(0, 0, w, h);

    // Background graticule
    audioCtx2d.strokeStyle = palette.grid;
    audioCtx2d.lineWidth = 1;
    audioCtx2d.beginPath();
    for (let i = 1; i < 4; i++) {
      const y = Math.round((h / 4) * i) + 0.5;
      audioCtx2d.moveTo(0, y);
      audioCtx2d.lineTo(w, y);
    }
    for (let i = 1; i < 8; i++) {
      const x = Math.round((w / 8) * i) + 0.5;
      audioCtx2d.moveTo(x, 0);
      audioCtx2d.lineTo(x, h);
    }
    audioCtx2d.stroke();

    if (vizMode === 'spectrum') {
      const padX = 16;
      const padBottom = 14;
      const usableW = w - padX * 2;
      const usableH = h - padBottom - 16;
      const gap = 4;
      const barW = Math.max(3, (usableW - gap * (SPECTRUM_BARS - 1)) / SPECTRUM_BARS);

      const grad = audioCtx2d.createLinearGradient(0, 14, 0, h - padBottom);
      grad.addColorStop(0, palette.barTop);
      grad.addColorStop(1, palette.barBottom);

      for (let i = 0; i < SPECTRUM_BARS; i++) {
        let norm;
        if (audio.isPlaying && audio.freqData) {
          // Logarithmic-leaning bin map so bass & mids look rich
          const ratio = i / (SPECTRUM_BARS - 1);
          const bin = Math.min(audio.freqData.length - 1, Math.floor(Math.pow(ratio, 1.45) * 190) + 1);
          norm = audio.freqData[bin] / 255;
        } else {
          // Ambient breathing preview when idle
          const wave = Math.sin(t * 1.8 + i * 0.28) * 0.5 + 0.5;
          const arch = Math.sin((i / (SPECTRUM_BARS - 1)) * Math.PI);
          norm = (0.08 + wave * 0.22) * (0.4 + arch * 0.6);
        }

        if (norm > peakHolds[i]) peakHolds[i] = norm;
        else peakHolds[i] = Math.max(0.02, peakHolds[i] - 0.009);

        const barH = Math.max(3, norm * usableH);
        const x = padX + i * (barW + gap);
        const y = h - padBottom - barH;

        audioCtx2d.fillStyle = grad;
        audioCtx2d.fillRect(x, y, barW, barH);

        const peakY = h - padBottom - Math.max(4, peakHolds[i] * usableH) - 3;
        audioCtx2d.fillStyle = palette.peakCap;
        audioCtx2d.fillRect(x, peakY, barW, 2);
      }
    } else if (vizMode === 'waveform') {
      const midY = h * 0.5;
      const points = 160;

      // Secondary harmonic trace
      audioCtx2d.beginPath();
      for (let i = 0; i <= points; i++) {
        const u = i / points;
        const x = u * w;
        let v;
        if (audio.isPlaying && audio.timeData) {
          const idx = Math.floor(u * (audio.timeData.length - 1));
          v = ((audio.timeData[idx] - 128) / 128) * 0.72;
        } else {
          v = Math.sin(u * Math.PI * 5 + t * 2.1) * 0.16 * Math.sin(u * Math.PI);
        }
        const y = midY + v * (h * 0.42);
        if (i === 0) audioCtx2d.moveTo(x, y);
        else audioCtx2d.lineTo(x, y);
      }
      audioCtx2d.strokeStyle = palette.scopeGlow;
      audioCtx2d.lineWidth = 5;
      audioCtx2d.stroke();

      // Primary sharp trace
      audioCtx2d.beginPath();
      for (let i = 0; i <= points; i++) {
        const u = i / points;
        const x = u * w;
        let v;
        if (audio.isPlaying && audio.timeData) {
          const idx = Math.floor(u * (audio.timeData.length - 1));
          v = (audio.timeData[idx] - 128) / 128;
        } else {
          v =
            (Math.sin(u * Math.PI * 6 + t * 2.4) * 0.19 +
              Math.cos(u * Math.PI * 12 - t * 1.6) * 0.07) *
            Math.sin(u * Math.PI);
        }
        const y = midY + v * (h * 0.44);
        if (i === 0) audioCtx2d.moveTo(x, y);
        else audioCtx2d.lineTo(x, y);
      }
      audioCtx2d.strokeStyle = palette.scopeMain;
      audioCtx2d.lineWidth = 2;
      audioCtx2d.stroke();
    } else {
      // Harmonic Field (polar phase-locked trance rings)
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.4;
      const rings = 3;
      const segments = 72;

      for (let rIdx = 0; rIdx < rings; rIdx++) {
        const baseR = maxR * (0.42 + rIdx * 0.27);
        audioCtx2d.beginPath();
        for (let i = 0; i <= segments; i++) {
          const a = (i / segments) * Math.PI * 2;
          let radialMod;
          if (audio.isPlaying && audio.freqData) {
            const bin = Math.floor(((i % segments) / segments) * 64) + rIdx * 14;
            radialMod = (audio.freqData[bin] / 255) * 26;
          } else {
            radialMod = Math.sin(a * (3 + rIdx) + t * (1.4 + rIdx * 0.4)) * 7;
          }
          const r = baseR + radialMod;
          const x = cx + Math.cos(a + t * 0.12 * (rIdx % 2 === 0 ? 1 : -1)) * r;
          const y = cy + Math.sin(a + t * 0.12 * (rIdx % 2 === 0 ? 1 : -1)) * r;
          if (i === 0) audioCtx2d.moveTo(x, y);
          else audioCtx2d.lineTo(x, y);
        }
        audioCtx2d.closePath();
        audioCtx2d.strokeStyle =
          rIdx === 2 ? palette.wavePrimary : rIdx === 1 ? palette.waveSecondary : palette.waveTertiary;
        audioCtx2d.lineWidth = rIdx === 2 ? 1.8 : 1.25;
        audioCtx2d.stroke();
      }

      // Center resonant core
      const coreR = 5 + (audio.isPlaying ? audio.bass * 12 : Math.sin(t * 2) * 1.5);
      audioCtx2d.beginPath();
      audioCtx2d.arc(cx, cy, coreR, 0, Math.PI * 2);
      audioCtx2d.fillStyle = palette.scopeMain;
      audioCtx2d.fill();
    }
  }

  let lastHudUpdate = 0;

  function renderFrame(now) {
    const t = now * 0.001;
    const audio = synth.sample();
    const palette = getCanvasPalette();

    drawHero(t, audio, palette);
    drawAudioLab(t, audio, palette);

    if (audio.isPlaying && hudPeak && now - lastHudUpdate > 90) {
      hudPeak.textContent = `${audio.peakDb.toFixed(1)} dB`;
      lastHudUpdate = now;
    }

    window.requestAnimationFrame(renderFrame);
  }

  window.requestAnimationFrame(renderFrame);
})();
