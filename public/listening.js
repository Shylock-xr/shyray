(() => {
  if (customElements.get("sky-player")) return;

  // Three original eight-bar phrases. Each row is a bass note, three inner
  // voices, and two notes for the melody. Pitch numbers follow MIDI tuning.
  const songs = [
    {
      name: "Moonrise", voices: "Piano & bells", beat: 60 / 72, meter: 4,
      bars: [
        [50, 57, 62, 66, 69, 76], [49, 57, 61, 64, 71, 69],
        [47, 54, 59, 62, 66, 69], [43, 55, 59, 62, 71, 69],
        [40, 55, 59, 62, 67, 71], [42, 54, 57, 61, 69, 73],
        [45, 52, 57, 62, 71, 69], [50, 57, 62, 66, 69, 74],
      ],
    },
    {
      name: "Glass Lake", voices: "Harp & chimes", beat: .5, meter: 6,
      bars: [
        [48, 55, 60, 64, 72, 76], [43, 55, 59, 62, 71, 74],
        [45, 52, 57, 60, 69, 72], [40, 52, 55, 59, 67, 71],
        [41, 53, 57, 60, 65, 69], [48, 55, 60, 64, 67, 72],
        [43, 55, 59, 62, 74, 71], [48, 55, 60, 64, 72, 67],
      ],
    },
    {
      name: "First Light", voices: "Felt piano", beat: .625, meter: 4,
      bars: [
        [41, 53, 57, 60, 69, 72], [45, 52, 57, 60, 67, 69],
        [43, 53, 58, 62, 70, 74], [48, 55, 60, 64, 67, 72],
        [50, 57, 62, 65, 69, 77], [46, 53, 58, 62, 74, 70],
        [48, 55, 60, 64, 72, 67], [41, 53, 57, 60, 69, 65],
      ],
    },
  ];
  const lengthOf = song => Math.round(24 * song.meter * song.beat) + 4;
  const clock = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  const rate = 22050;

  // Make only the pitches needed for the current piece. The high partials
  // decay faster than the fundamental, as a hammer or bell strike would.
  function strike(key, bell) {
    const hz = 440 * Math.pow(2, (key - 69) / 12);
    const sound = new Float32Array(Math.round(rate * (bell ? 4 : 3)));
    const partials = bell
      ? [[1, .7, 1.04], [2.006, .2, .62], [2.993, .09, .42], [4.2, .025, .21]]
      : [[1, .75, .84], [1.002, .22, .86], [2.001, .24, .32], [3.005, .085, .13]];
    for (const [multiple, amplitude, decay] of partials) {
      const phase = 2 * Math.PI * hz * multiple / rate;
      const step = 2 * Math.cos(phase);
      const loss = Math.exp(-1 / (rate * decay));
      let prev = 0, next = Math.sin(phase), gain = amplitude;
      for (let i = 0; i < sound.length; i++) {
        sound[i] += gain * next;
        const future = step * next - prev;
        prev = next;
        next = future;
        gain *= loss;
      }
    }
    const attack = Math.round(rate * (bell ? .018 : .009));
    const fade = Math.round(.18 * rate);
    for (let i = 0; i < attack; i++) sound[i] *= i / attack;
    for (let i = 0; i < fade; i++) sound[sound.length - 1 - i] *= i / fade;
    return sound;
  }

  // A finite local stereo buffer keeps the beat stable when a tab is hidden.
  function render(context, song) {
    const buffer = context.createBuffer(2, rate * lengthOf(song), rate);
    const l = buffer.getChannelData(0), r = buffer.getChannelData(1);
    const cache = new Map();
    for (let bar = 0; bar < 24; bar++) {
      const chord = song.bars[bar % 8];
      const middle = bar >= 8 && bar < 16;
      const note = (at, voice, gain, bell = false) => {
        const id = chord[voice] + (bell ? 128 : 0);
        if (!cache.has(id)) cache.set(id, strike(chord[voice], bell));
        const sample = cache.get(id);
        const start = Math.round((.025 + (bar * song.meter + at) * song.beat) * rate);
        const pan = [.02, -.22, -.11, .16, .12, .28][voice];
        const velocity = gain * (bar % 2 ? .92 : 1) * (bar > 20 ? .85 : 1);
        for (let i = 0; i < sample.length && i + start < l.length; i++) {
          const value = sample[i] * velocity;
          l[start + i] += value * (1 - pan);
          r[start + i] += value * (1 + pan);
        }
      };
      note(0, 0, .36);
      if (bar === 23) {
        note(.12, 1, .19); note(.24, 2, .18); note(.39, 3, .18);
        note(.65, 5, .27, song !== songs[2]);
      } else if (song === songs[0]) {
        note(.54, 1, .21); note(1, 2, .22); note(1.53, 3, .19);
        note(2, middle ? 5 : 4, .28, true);
        if (middle || bar % 2 === 0) note(3.02, middle ? 4 : 5, .16, true);
        if (bar > 7) note(3.51, 2, .13);
      } else if (song === songs[1]) {
        note(1, 1, .16); note(2, 2, .19); note(3, 3, .23);
        note(4, middle ? 5 : 4, .21, true); note(5, 2, .13);
        if (bar % 2 === 0) note(.1, middle ? 4 : 5, .22, true);
      } else {
        note(.05, 1, .17); note(.09, 3, .14);
        note(.68, middle ? 5 : 4, .27); note(1.5, 2, .2);
        note(2.03, 1, .19); note(2.67, 3, .21);
        if (middle || bar % 2 === 0) note(3.04, middle ? 4 : 5, .23);
      }
    }
    const near = Math.round(rate * .168), far = Math.round(rate * .241);
    let peak = .01;
    for (let i = 0; i < l.length; i++) {
      if (i >= near) l[i] += r[i - near] * .16;
      if (i >= far) r[i] += l[i - far] * .14;
      peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    }
    for (let i = 0; i < l.length; i++) {
      const gain = .78 / peak * Math.min(1, (l.length - 1 - i) / rate);
      l[i] *= gain;
      r[i] *= gain;
    }
    return buffer;
  }

  class SkyPlayer extends HTMLElement {
    connectedCallback() {
      queueMicrotask(() => {
        if (this.isConnected && !this.events && this.querySelector("[data-play]")) this.setup();
      });
    }

    setup() {
      this.events = new AbortController();
      const find = key => this.querySelector("[data-" + key + "]");
      const on = (target, event, fn) => target.addEventListener(event, fn, {signal: this.events.signal});
      const label = (button, text) => {
        button.title = text;
        button.setAttribute("aria-label", text);
      };
      let index = 0, offset = 0, started = 0, repeat = false, volume = 55, muted = false;
      let context, master, buffer, source, gate, timer;
      const position = find("position");
      const level = find("level");
      const seconds = () => source ? Math.min(context.currentTime - started, lengthOf(songs[index])) : offset;
      const display = () => {
        const now = seconds();
        const duration = lengthOf(songs[index]);
        position.max = duration;
        position.value = now;
        position.style.setProperty("--pct", 100 * now / duration + "%");
        position.setAttribute("aria-valuetext", clock(now) + " of " + clock(duration));
        find("current").textContent = clock(now);
        find("length").textContent = clock(duration);
        this.toggleAttribute("data-playing", !!source);
        label(find("play"), source ? "Pause" : "Play");
      };
      const loudness = () => {
        const v = muted ? 0 : volume;
        level.value = v;
        level.style.setProperty("--pct", v + "%");
        level.setAttribute("aria-valuetext", v + "%");
        this.toggleAttribute("data-muted", !v);
        label(find("mute"), v ? "Mute" : "Unmute");
        if (master) master.gain.setTargetAtTime(v / 100, context.currentTime, .015);
      };
      const stop = () => {
        if (!source) return;
        offset = seconds();
        clearInterval(timer);
        source.onended = null;
        gate.gain.cancelScheduledValues(context.currentTime);
        gate.gain.setTargetAtTime(0, context.currentTime, .009);
        source.stop(context.currentTime + .06);
        source = null;
        gate = null;
        display();
      };
      const failed = () => {
        stop();
        this.querySelector(".notice").textContent = "Audio unavailable. Check browser audio permissions.";
      };
      const play = () => {
        try {
          this.querySelector(".notice").textContent = "";
          if (!context || context.state === "closed") {
            const Engine = window.AudioContext || Reflect.get(window, "webkitAudioContext");
            context = new Engine();
            master = context.createGain();
            master.gain.value = muted ? 0 : volume / 100;
            master.connect(context.destination);
          }
          const current = context;
          context.resume().catch(() => { if (current === context) failed(); });
          if (!buffer) buffer = render(context, songs[index]);
          if (offset >= buffer.duration) offset = 0;
          source = context.createBufferSource();
          source.buffer = buffer;
          gate = context.createGain();
          gate.gain.value = 0;
          gate.gain.setTargetAtTime(1, context.currentTime, .009);
          source.connect(gate);
          gate.connect(master);
          source.onended = () => {
            if (repeat) change(0, true);
            else if (index + 1 < songs.length) change(1, true);
            else change(0, false);
          };
          started = context.currentTime - offset;
          source.start(0, offset);
          timer = setInterval(display, 200);
          display();
        } catch {
          failed();
        }
      };
      const change = (by, resume = !!source) => {
        stop();
        index = (index + by + songs.length) % songs.length;
        offset = 0;
        if (by) buffer = null;
        this.dataset.track = index;
        find("title").textContent = songs[index].name;
        find("instruments").textContent = songs[index].voices;
        if (resume) play();
        else display();
      };
      const close = () => {
        stop();
        if (context && context.state !== "closed") context.close().catch(() => {});
        context = master = buffer = null;
      };
      on(find("play"), "click", () => source ? stop() : play());
      on(find("next"), "click", () => change(1));
      on(find("prev"), "click", () => change(-1));
      on(find("repeat"), "click", () => {
        repeat = !repeat;
        find("repeat").setAttribute("aria-pressed", String(repeat));
      });
      on(position, "input", () => {
        const value = Number(position.value);
        const resume = !!source;
        stop();
        offset = value;
        if (resume && offset < lengthOf(songs[index])) play();
        else display();
      });
      on(find("mute"), "click", () => {
        if (!volume) { volume = 55; muted = false; }
        else muted = !muted;
        loudness();
      });
      on(level, "input", () => { volume = Number(level.value); muted = false; loudness(); });
      on(window, "pagehide", close);
      this.cleanup = close;
      find("repeat").setAttribute("aria-pressed", "false");
      loudness();
      change(0);
    }

    disconnectedCallback() {
      this.events?.abort();
      this.cleanup?.();
      this.cleanup = this.events = null;
    }
  }
  customElements.define("sky-player", SkyPlayer);
})();
