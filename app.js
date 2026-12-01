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
     Web Audio API Progressive Trance Synthesizer (Self-Contained)
     ------------------------------------------------------------------------ */
  const PRESETS = {
    deep: {
      name: 'Deep Progressive',
      bpm: 124,
      defaultCutoff: 2400,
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
      arpGain: 0.115,
    },
    melodic: {
      name: 'Melodic Pulse',
      bpm: 132,
      defaultCutoff: 3400,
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
      arpGain: 0.13,
    },
    nocturne: {
      name: 'Nocturne Arp',
      bpm: 138,
      defaultCutoff: 2900,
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
      arpGain: 0.135,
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
      this.masterFilter.Q.value = 1.55;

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
      this.analyser.smoothingTimeConstant = 0.84;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.analyser.fftSize);

      this.padBus = ctx.createGain();
      this.arpBus = ctx.createGain();
      this.bassBus = ctx.createGain();
      this.kickBus = ctx.createGain();

      this.delayNode = ctx.createDelay(1.2);
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.value = 0.34;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2500;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.35;

      this.arpBus.connect(this.delayNode);
      this.padBus.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(this.delayNode);
      delayFilter.connect(delayWet);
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
      const dottedEighth = (60 / this.getPreset().bpm) * 0.75;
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
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.62), this.ctx.currentTime, 0.12);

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
                // Already ended
              }
            });
            this.activeNodes.clear();
            if (this.ctx && this.ctx.state === 'running') {
              this.ctx.suspend().catch(() => {});
            }
          }
        }, 250);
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
        this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.62), this.ctx.currentTime, 0.04);
      }
    }

    schedule() {
      if (!this.isPlaying || !this.ctx) return;
      const preset = this.getPreset();
      const stepDuration = 60 / preset.bpm / 4;
      const lookahead = 0.14;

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

      if (stepInBar % 4 === 0) {
        this.playKick(time);
        this.padBus.gain.cancelScheduledValues(time);
        this.padBus.gain.setValueAtTime(0.62, time);
        this.padBus.gain.exponentialRampToValueAtTime(1.0, time + stepDur * 3.1);
      }

      if (stepInBar === 0) {
        this.playPadChord(chord, time, stepDur * 16, preset.padGain);
      }

      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) {
        this.playBassNote(bassFreq, time, stepDur * 2.4);
      }

      const noteIdx = preset.arpPattern[stepInBar] % chord.length;
      const arpFreq = chord[noteIdx] * (stepInBar % 8 === 7 ? preset.arpOctave * 1.5 : preset.arpOctave);
      const accent = stepInBar % 4 === 0 ? 1.0 : stepInBar % 2 === 0 ? 0.82 : 0.64;
      this.playArpPluck(arpFreq, time, preset.arpDecay, preset.arpGain * accent);
    }

    playKick(time) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.085);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.3, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

      osc.connect(gain);
      gain.connect(this.kickBus);
      osc.start(time);
      this.registerOsc(osc, time + 0.24);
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
      filter.Q.value = 2.0;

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
     Minimal Top-Bar Synth Pill & Popover Controls
     ------------------------------------------------------------------------ */
  const synthPillGroup = document.getElementById('synth-pill-group');
  const synthToggleBtn = document.getElementById('synth-toggle-btn');
  const synthPillLabel = document.getElementById('synth-pill-label');
  const synthPopoverBtn = document.getElementById('synth-popover-btn');
  const synthPopover = document.getElementById('synth-popover');
  const popoverState = document.getElementById('popover-state');
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn[data-preset]'));
  const filterSlider = document.getElementById('filter-slider');
  const filterValue = document.getElementById('filter-value');
  const volumeSlider = document.getElementById('volume-slider');
  const volumeValue = document.getElementById('volume-value');
  const communitySynthBtn = document.getElementById('community-synth-btn');
  const communitySynthLabel = document.getElementById('community-synth-label');

  function syncSynthUI() {
    const playing = synth.isPlaying;
    const preset = synth.getPreset();

    if (synthPillGroup) synthPillGroup.classList.toggle('is-playing', playing);
    if (synthToggleBtn) synthToggleBtn.setAttribute('aria-pressed', String(playing));
    if (synthPillLabel) synthPillLabel.textContent = playing ? `${preset.bpm} BPM` : 'Synth';

    if (popoverState) {
      popoverState.textContent = playing ? `LIVE · ${preset.bpm} BPM` : `IDLE · ${preset.bpm} BPM`;
      popoverState.classList.toggle('is-live', playing);
    }

    if (communitySynthBtn) {
      communitySynthBtn.classList.toggle('is-playing', playing);
      communitySynthBtn.setAttribute('aria-pressed', String(playing));
    }
    if (communitySynthLabel) {
      communitySynthLabel.textContent = playing
        ? `Stop ambient trance synth (${preset.bpm} BPM)`
        : 'Play ambient trance synth';
    }
  }

  async function toggleSynth() {
    if (synth.isPlaying) {
      synth.stop();
    } else {
      await synth.start();
    }
    syncSynthUI();
  }

  function setPopoverOpen(open) {
    if (!synthPopover || !synthPopoverBtn) return;
    synthPopover.hidden = !open;
    synthPopoverBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      resizeScopeCanvas();
    }
  }

  if (synthToggleBtn) synthToggleBtn.addEventListener('click', toggleSynth);
  if (communitySynthBtn) communitySynthBtn.addEventListener('click', toggleSynth);

  if (synthPopoverBtn && synthPopover) {
    synthPopoverBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopoverOpen(synthPopover.hidden);
    });

    document.addEventListener('click', (e) => {
      if (!synthPopover.hidden && !synthPopover.contains(e.target) && !synthPillGroup.contains(e.target)) {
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
    if (!scopeCanvas || !scopeCtx || (synthPopover && synthPopover.hidden)) return;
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
    if (!scopeCtx || !synthPopover || synthPopover.hidden || scopeW <= 0 || scopeH <= 0) return;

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
