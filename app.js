(() => {
  "use strict";

  /* ==================== 常量与配置 ==================== */

  const STORAGE_KEYS = {
    city: "windowsill.city.v1",
    recentCities: "windowsill.recentCities.v1",
    weatherCache: "windowsill.weatherCache.v2",
    notes: "windowsill.notes.v1",
    draft: "windowsill.draft.v1",
    plant: "windowsill.plant.v1",
    prefs: "windowsill.prefs.v1",
    focusStats: "windowsill.focusStats.v1",
  };

  const MAX_NOTES = 100;
  const MAX_RECENT_CITIES = 5;
  const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000;

  const DEFAULT_CITY = {
    name: "深圳",
    sub: "广东 · 中国",
    lat: 22.5431,
    lon: 114.0579,
    utcOffset: 28800,
  };

  const PRESET_CITIES = [
    { name: "深圳", sub: "广东 · 中国", lat: 22.5431, lon: 114.0579, utcOffset: 28800 },
    { name: "上海", sub: "中国", lat: 31.2304, lon: 121.4737, utcOffset: 28800 },
    { name: "北京", sub: "中国", lat: 39.9042, lon: 116.4074, utcOffset: 28800 },
    { name: "成都", sub: "四川 · 中国", lat: 30.5728, lon: 104.0668, utcOffset: 28800 },
    { name: "台北", sub: "中国台湾", lat: 25.033, lon: 121.5654, utcOffset: 28800 },
    { name: "东京", sub: "日本", lat: 35.6762, lon: 139.6503, utcOffset: 32400 },
    { name: "伦敦", sub: "英国", lat: 51.5072, lon: -0.1276, utcOffset: 0 },
    { name: "雷克雅未克", sub: "冰岛", lat: 64.1466, lon: -21.9426, utcOffset: 0 },
  ];

  const WEATHER_META = {
    clear: { label: "晴", icon: "☀" },
    cloudy: { label: "多云", icon: "☁" },
    fog: { label: "雾", icon: "〰" },
    rain: { label: "雨", icon: "☂" },
    snow: { label: "雪", icon: "❄" },
    thunder: { label: "雷雨", icon: "⚡" },
  };

  const POETIC_TITLES = {
    dawn: {
      clear: "晨光初透",
      cloudy: "晓云微白",
      fog: "晨雾轻笼",
      rain: "晓雨沾窗",
      snow: "晨雪无声",
      thunder: "破晓雷声",
    },
    day: {
      clear: "白昼晴光",
      cloudy: "云影平缓",
      fog: "薄雾远城",
      rain: "白日听雨",
      snow: "晴昼飞雪",
      thunder: "午后雷雨",
    },
    dusk: {
      clear: "落日余温",
      cloudy: "暮色微云",
      fog: "黄昏淡雾",
      rain: "暮雨敲窗",
      snow: "晚雪轻落",
      thunder: "暮雷骤雨",
    },
    night: {
      clear: "晴夜星月",
      cloudy: "夜云遮月",
      fog: "夜雾深沉",
      rain: "夜雨听檐",
      snow: "静夜初雪",
      thunder: "夜雷急雨",
    },
  };

  const LAMP_LABELS = {
    auto: "吊灯：随天色自动",
    on: "吊灯：暖亮",
    dim: "吊灯：微亮",
    off: "吊灯：已关闭",
  };

  const MINDFUL_PROMPTS = {
    rain: [
      "听一听雨落在窗玻璃和落在远处的不同声音。",
      "今天适合把一杯热的东西捧在手心多暖一会儿。",
      "留意一下雨滴在玻璃上汇成一条线的那一刻。",
      "雨天空气里有种安静的味道，推开一点窗缝闻闻看。",
      "路面上被雨水照亮的倒影，比平时多了一层颜色。",
      "不必赶着把今天过完，雨声本身就很适合发呆。",
      "找一件触感柔软的东西，让手腕放松三秒钟。",
      "听听雨势是在变轻，还是正在轻轻加密。",
      "雨天光线偏低，室内那盏暖灯会显得格外温柔。",
      "留意屋檐或树叶上，正准备落下的下一滴水。",
      "如果待会儿要出门，记得慢半步踩过积水。",
      "把肩膀往下沉一点，听十秒钟窗外的白噪音。",
      "雨水把城市洗得慢了一些，你也跟着慢一点。",
      "今天适合写一句不用给任何人看的短话。",
    ],
    clear: [
      "找一种今天之前你没怎么注意过的绿色。",
      "看看光影此刻落在桌面或墙面的哪一个角落。",
      "抬头看三秒钟天际线，让眼睛从近处松开一会儿。",
      "留意一下风有没有轻轻吹动远处的树梢或云。",
      "今天的天色最亮的地方，大概偏向哪一种蓝或暖黄。",
      "把下巴和牙关松开，慢慢呼出一口长气。",
      "找一件今天做起来毫不费力的小事，认真享受它。",
      "晴天的影子轮廓很清楚，留意你手边物体的影子。",
      "喝一口水，感受它凉或温地经过喉咙。",
      "窗台上的光每小时都在移动，此刻刚好停在这里。",
      "记下今天听到的第一个让你觉得舒服的声音。",
      "伸展一下十根手指，再自然地放回桌面。",
      "看看远处云层的边缘，它正慢悠悠地换着形状。",
      "今天不必追求完美，能稳稳待在这一刻就很好。",
    ],
    cloudy: [
      "阴天没有刺眼的反光，适合静静看清物体的本色。",
      "留意云层里颜色最浅的那一块，光就藏在后面。",
      "今天适合做一件节奏平缓、不需要赶时间的事。",
      "把注意力放在呼吸上，数三下吸气、四下呼气。",
      "没有阳光直射的时候，屋里的颜色反而更柔和。",
      "听一听室内最细微的声响，比如钟表或远处的风。",
      "给手边的植物或杯子换一个更顺眼的位置。",
      "留意今天经过你身边的风，是干爽还是带点湿气。",
      "多云的天像一张铺开的灰白宣纸，很适合留白。",
      "想一件最近让你小小松了一口气的事情。",
      "让眼睛离开屏幕十秒钟，看看窗外最远的建筑轮廓。",
      "今天不需要急着给情绪找原因，允许它淡淡的。",
      "摸一摸桌面或衣服的纹理，把思绪拉回指尖。",
      "云走得很慢，但其实一直在往前移动。",
    ],
    snow: [
      "雪落下来几乎没有声音，却让整个世界安静了一格。",
      "留意窗外最慢的那一片雪，看它飘了多久才落下。",
      "下雪天适合把脚步放轻，把屋子暖起来。",
      "看看远处的屋顶与窗台，是不是悄悄多了一层白边。",
      "搓一搓手心，感受体温慢慢回到指尖。",
      "今天适合给未来的自己写一句暖一点的话。",
      "雪光把天色映得柔软，连阴影都带着淡淡的蓝。",
      "泡一杯热的，看雾气在冷空气里散开。",
      "世界变白的时候，平时忽略的线条都会显露出来。",
      "不用急着出门，先在窗边待满一分钟再说。",
      "听听极静时屋里细小的暖意与声响。",
      "冷空气会让思绪变清澈，挑一件最想做的事就好。",
      "记住今天窗外飘雪的节奏，以后想起会很安心。",
      "在纸条上留一个冬天才有的词吧。",
    ],
    night: [
      "数一数窗外对面亮着灯的窗口，每扇后面都在过着今晚。",
      "夜里可以把白天的未完成轻轻折叠起来，明天再打开。",
      "留意此刻屋里最柔和的一处光亮。",
      "听一听夜色里渐渐远去的车声或风声。",
      "今天已经够努力了，接下来的时间只属于休息。",
      "看看窗外有没有月亮，或者被云遮住的一点微光。",
      "回想一件今天发生过的小事，哪怕只持续了五秒钟。",
      "松开皱着的眉头，让眼皮轻松一点。",
      "夜晚的玻璃会轻轻映出屋里的暖色，像一幅静物画。",
      "写一句给今天的收尾，不需要很长。",
      "给明天留一点余地，今晚先好好待着。",
      "如果猫刚好在窗台，就和它一起发一会儿呆。",
      "此刻不需要回复任何人，先陪自己待三分钟。",
      "晚安之前，记得看看今天有没有喝够水。",
    ],
    general: [
      "把手机放下两分钟，单单看着窗外发一会儿呆。",
      "留意你此刻的坐姿，把紧绷的肩膀放低一厘米。",
      "今天有没有哪一瞬间，让你觉得时间刚好慢了下来。",
      "听一听你能分辨出的最远的一个声音。",
      "看看手边有没有一件陪伴了你很久的旧物。",
      "今天适合对自己说一句不带要求的「辛苦了」。",
      "用三十秒，只看窗外的颜色变化，不做任何判断。",
      "记住此刻空气的温度，这是今天独有的刻度。",
      "如果思绪有点乱，就把它写成一句不到二十字的话。",
      "窗外的天一直在变，屋里的节奏可以由你决定。",
      "给眼睛找一个四米以外的落点，轻轻歇一会儿。",
      "留意你今天第一次笑起来是什么时候。",
      "哪怕只是一杯白开水，也可以慢慢喝完。",
      "不必急着去下一站，窗台就在这里等你。",
    ],
  };

  /* ==================== 工具函数 ==================== */

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 存储配额满或隐私模式时静默降级
    }
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function getCityLocalDateObj(utcOffsetSeconds) {
    return new Date(Date.now() + (utcOffsetSeconds || 0) * 1000);
  }

  function formatLocalDateStr(d) {
    return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  }

  function formatLocalClock(d) {
    return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  }

  function getTodayLocalKey() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function daysBetween(dateStrA, dateStrB) {
    if (!dateStrA || !dateStrB) return 0;
    const a = new Date(`${dateStrA}T00:00:00`);
    const b = new Date(`${dateStrB}T00:00:00`);
    return Math.round((b - a) / 86400000);
  }

  function mapWmoCode(code) {
    if (code === 0 || code === 1) return "clear";
    if (code === 2 || code === 3) return "cloudy";
    if (code === 45 || code === 48) return "fog";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
    if ([95, 96, 99].includes(code)) return "thunder";
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
    return "cloudy";
  }

  function parseIsoMinutes(isoStr) {
    if (!isoStr || typeof isoStr !== "string") return null;
    const match = isoStr.match(/T(\d{2}):(\d{2})/);
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]);
  }

  function formatWeekday(isoDate, idx) {
    if (idx === 0) return "今天";
    if (idx === 1) return "明天";
    const d = new Date(`${isoDate}T12:00:00Z`);
    const names = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return names[d.getUTCDay()];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==================== 天文月相计算 ==================== */

  function computeMoonPhase(date = new Date()) {
    const synodicMonth = 29.530588853;
    const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
    const diffDays = (date.getTime() - knownNewMoon) / 86400000;
    let phase = (diffDays % synodicMonth) / synodicMonth;
    if (phase < 0) phase += 1;

    const names = ["新月", "蛾眉月", "上弦月", "盈凸月", "满月", "亏凸月", "下弦月", "残月"];
    const index = Math.floor(((phase + 1 / 16) % 1) * 8);
    return { phase, label: names[index] };
  }

  function renderMoonSVG(svgEl) {
    const { phase, label } = computeMoonPhase();
    const r = 22;
    const cx = 32;
    const cy = 32;
    const isWaxing = phase < 0.5;
    const cosVal = Math.cos(phase * Math.PI * 2);
    const rx = Math.abs(cosVal) * r;
    const outerSweep = isWaxing ? 1 : 0;
    const innerSweep = (isWaxing ? cosVal > 0 : cosVal < 0) ? 0 : 1;

    let litPath = "";
    if (phase >= 0.02 && phase <= 0.98) {
      if (Math.abs(phase - 0.5) < 0.02) {
        litPath = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f2edd8" />`;
      } else {
        const d = [
          `M ${cx} ${cy - r}`,
          `A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r}`,
          `A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r}`,
          "Z",
        ].join(" ");
        litPath = `<path d="${d}" fill="#f2edd8" />`;
      }
    }

    svgEl.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(216,228,244,0.1)" stroke="rgba(242,237,216,0.22)" stroke-width="0.9"/>
      ${litPath}
    `;
    svgEl.parentElement.title = `今晚月相：${label}`;
  }

  /* ==================== Web Audio 合成引擎（零外部音频） ==================== */

  class SoundEngine {
    constructor(initialVolume = 0.65, initialLayers = [], initialLayerVolumes = {}) {
      this.ctx = null;
      this.enabled = false;
      this.volume = initialVolume;
      this.layers = new Set(Array.isArray(initialLayers) ? initialLayers : []);
      this.layerVolumes = {
        fireplace: 0.7,
        windchime: 0.7,
        stream: 0.7,
        cafe: 0.7,
        nightbugs: 0.7,
        ...(initialLayerVolumes || {}),
      };
      this.masterGain = null;
      this.ambientFilter = null;
      this.ambientGain = null;
      this.fireplaceGain = null;
      this.streamGain = null;
      this.cafeGain = null;
      this.breezeLfo = null;
      this.breezeDepth = null;
      this.noiseSource = null;
      this.dropletTimer = null;
      this.birdTimer = null;
      this.crackleTimer = null;
      this.windchimeTimer = null;
      this.cafeClinkTimer = null;
      this.nightbugsTimer = null;
      this.currentWeather = "clear";
      this.timeOfDay = "day";
      this.windowOpen = false;
      this.pageHidden = false;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      const bufferSize = this.ctx.sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      this.noiseSource = this.ctx.createBufferSource();
      this.noiseSource.buffer = buffer;
      this.noiseSource.loop = true;

      this.ambientFilter = this.ctx.createBiquadFilter();
      this.ambientFilter.type = "lowpass";
      this.ambientFilter.frequency.value = 480;

      // 极缓微风呼吸调制，避免纯静态白噪
      this.breezeLfo = this.ctx.createOscillator();
      this.breezeLfo.type = "sine";
      this.breezeLfo.frequency.value = 0.08;
      this.breezeDepth = this.ctx.createGain();
      this.breezeDepth.gain.value = 60;
      this.breezeLfo.connect(this.breezeDepth);
      this.breezeDepth.connect(this.ambientFilter.frequency);
      this.breezeLfo.start();

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.0001;

      this.noiseSource.connect(this.ambientFilter);
      this.ambientFilter.connect(this.ambientGain);
      this.ambientGain.connect(this.masterGain);

      // 可叠加声景 1：暖炭低频底噪
      const fireFilter = this.ctx.createBiquadFilter();
      fireFilter.type = "lowpass";
      fireFilter.frequency.value = 185;
      this.fireplaceGain = this.ctx.createGain();
      this.fireplaceGain.gain.value = 0.0001;
      this.noiseSource.connect(fireFilter);
      fireFilter.connect(this.fireplaceGain);
      this.fireplaceGain.connect(this.masterGain);

      // 可叠加声景 2：远处溪流声（带缓慢流水调制）
      const streamFilter = this.ctx.createBiquadFilter();
      streamFilter.type = "bandpass";
      streamFilter.frequency.value = 920;
      streamFilter.Q.value = 0.72;
      const streamLfo = this.ctx.createOscillator();
      streamLfo.type = "sine";
      streamLfo.frequency.value = 0.14;
      const streamLfoDepth = this.ctx.createGain();
      streamLfoDepth.gain.value = 190;
      streamLfo.connect(streamLfoDepth);
      streamLfoDepth.connect(streamFilter.frequency);
      streamLfo.start();
      this.streamGain = this.ctx.createGain();
      this.streamGain.gain.value = 0.0001;
      this.noiseSource.connect(streamFilter);
      streamFilter.connect(this.streamGain);
      this.streamGain.connect(this.masterGain);

      // 可叠加声景 3：远巷咖啡馆柔和环境底噪
      const cafeFilter = this.ctx.createBiquadFilter();
      cafeFilter.type = "bandpass";
      cafeFilter.frequency.value = 390;
      cafeFilter.Q.value = 0.65;
      this.cafeGain = this.ctx.createGain();
      this.cafeGain.gain.value = 0.0001;
      this.noiseSource.connect(cafeFilter);
      cafeFilter.connect(this.cafeGain);
      this.cafeGain.connect(this.masterGain);

      this.noiseSource.start();
    }

    setLayers(layers) {
      this.layers = new Set(Array.isArray(layers) ? layers : []);
      this.syncLayerGains();
      this.syncAmbientEvents();
    }

    setLayerVolume(layer, vol01) {
      this.layerVolumes[layer] = Math.max(0, Math.min(1, Number(vol01) || 0));
      this.syncLayerGains();
    }

    syncLayerGains() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.fireplaceGain) {
        const v = this.layerVolumes.fireplace ?? 0.7;
        const fireVol = this.enabled && this.layers.has("fireplace") && v > 0.001 ? 0.21 * v : 0.0001;
        this.fireplaceGain.gain.setTargetAtTime(fireVol, now, 0.3);
      }
      if (this.streamGain) {
        const v = this.layerVolumes.stream ?? 0.7;
        const base = this.windowOpen ? 0.17 : 0.085;
        const streamVol = this.enabled && this.layers.has("stream") && v > 0.001 ? base * v : 0.0001;
        this.streamGain.gain.setTargetAtTime(streamVol, now, 0.35);
      }
      if (this.cafeGain) {
        const v = this.layerVolumes.cafe ?? 0.7;
        const cafeVol = this.enabled && this.layers.has("cafe") && v > 0.001 ? 0.155 * v : 0.0001;
        this.cafeGain.gain.setTargetAtTime(cafeVol, now, 0.35);
      }
    }

    setHidden(hidden) {
      this.pageHidden = hidden;
      this.syncAmbientEvents();
    }

    syncAmbientEvents() {
      clearInterval(this.dropletTimer);
      this.dropletTimer = null;
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
      clearTimeout(this.crackleTimer);
      this.crackleTimer = null;
      clearTimeout(this.windchimeTimer);
      this.windchimeTimer = null;
      clearTimeout(this.cafeClinkTimer);
      this.cafeClinkTimer = null;
      clearTimeout(this.nightbugsTimer);
      this.nightbugsTimer = null;
      if (!this.enabled || this.pageHidden) return;

      const isRainy = this.currentWeather === "rain" || this.currentWeather === "thunder";
      if (isRainy) {
        this.dropletTimer = setInterval(() => {
          if (Math.random() < 0.55) this.playRainTick();
        }, 420);
      } else if (
        this.windowOpen &&
        (this.timeOfDay === "day" || this.timeOfDay === "dawn") &&
        (this.currentWeather === "clear" || this.currentWeather === "cloudy")
      ) {
        this.scheduleNextBird();
      }

      if (this.layers.has("fireplace")) {
        this.scheduleNextCrackle();
      }
      if (this.layers.has("windchime")) {
        this.scheduleNextWindchime();
      }
      if (this.layers.has("cafe")) {
        this.scheduleNextCafeClink();
      }
      if (this.layers.has("nightbugs")) {
        this.scheduleNextNightbug();
      }
    }

    scheduleNextCrackle() {
      clearTimeout(this.crackleTimer);
      const delay = 220 + Math.random() * 980;
      this.crackleTimer = setTimeout(() => {
        if (!this.enabled || this.pageHidden || !this.layers.has("fireplace")) return;
        this.playFireCrackle();
        this.scheduleNextCrackle();
      }, delay);
    }

    playFireCrackle() {
      if (!this.enabled || !this.ctx) return;
      const lv = this.layerVolumes.fireplace ?? 0.7;
      if (lv <= 0.001) return;
      const now = this.ctx.currentTime;
      const dur = 0.016 + Math.random() * 0.022;
      const buf = this.ctx.createBuffer(1, Math.max(1, Math.floor(this.ctx.sampleRate * dur)), this.ctx.sampleRate);
      const out = buf.getChannelData(0);
      for (let i = 0; i < out.length; i++) {
        out[i] = (Math.random() * 2 - 1) * Math.exp(-i / (out.length * 0.35));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1800 + Math.random() * 2400;
      filter.Q.value = 2.2;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime((0.022 + Math.random() * 0.032) * lv, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
    }

    scheduleNextWindchime() {
      clearTimeout(this.windchimeTimer);
      const delay = this.windowOpen ? 2600 + Math.random() * 4400 : 5200 + Math.random() * 6800;
      this.windchimeTimer = setTimeout(() => {
        if (!this.enabled || this.pageHidden || !this.layers.has("windchime")) return;
        this.playWindchime();
        this.scheduleNextWindchime();
      }, delay);
    }

    playWindchime() {
      if (!this.enabled || !this.ctx) return;
      const lv = this.layerVolumes.windchime ?? 0.7;
      if (lv <= 0.001) return;
      const scale = [1046.5, 1174.66, 1318.5, 1567.98, 1760.0, 2093.0];
      const count = Math.random() < 0.45 ? 2 : 1;
      for (let c = 0; c < count; c++) {
        const now = this.ctx.currentTime + c * (0.14 + Math.random() * 0.14);
        const freq = scale[Math.floor(Math.random() * scale.length)];
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 2.756, now);
        const peak = (this.windowOpen ? 0.036 : 0.021) * lv;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
        const g2 = this.ctx.createGain();
        g2.gain.value = 0.25;
        osc1.connect(gain);
        osc2.connect(g2);
        g2.connect(gain);
        gain.connect(this.masterGain);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.4);
        osc2.stop(now + 1.4);
      }
    }

    scheduleNextCafeClink() {
      clearTimeout(this.cafeClinkTimer);
      const delay = 3600 + Math.random() * 6400;
      this.cafeClinkTimer = setTimeout(() => {
        if (!this.enabled || this.pageHidden || !this.layers.has("cafe")) return;
        this.playCafeClink();
        this.scheduleNextCafeClink();
      }, delay);
    }

    playCafeClink() {
      if (!this.enabled || !this.ctx) return;
      const lv = this.layerVolumes.cafe ?? 0.7;
      if (lv <= 0.001) return;
      const now = this.ctx.currentTime;
      const freq = 2200 + Math.random() * 900;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.08);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.02 * lv, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    scheduleNextNightbug() {
      clearTimeout(this.nightbugsTimer);
      const delay = 1400 + Math.random() * 2800;
      this.nightbugsTimer = setTimeout(() => {
        if (!this.enabled || this.pageHidden || !this.layers.has("nightbugs")) return;
        this.playNightbugChirp();
        this.scheduleNextNightbug();
      }, delay);
    }

    playNightbugChirp() {
      if (!this.enabled || !this.ctx) return;
      const lv = this.layerVolumes.nightbugs ?? 0.7;
      if (lv <= 0.001) return;
      const pulses = 3 + Math.floor(Math.random() * 2);
      const baseFreq = 3950 + Math.random() * 380;
      const peak = (this.windowOpen ? 0.017 : 0.0085) * lv;
      for (let i = 0; i < pulses; i++) {
        const now = this.ctx.currentTime + i * 0.068;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.058);
      }
    }

    playBreathCue(phase) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      const freq = phase === "inhale" ? 396 : phase === "hold" ? 440 : 330;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.6);
    }

    playBellChime() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      const bellGain = this.ctx.createGain();
      bellGain.gain.value = Math.max(0.32, this.volume) * 0.22;
      bellGain.connect(this.ctx.destination);
      [528, 792, 1056].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        g.gain.setValueAtTime(0.0001, now + idx * 0.06);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.55 : 0.24, now + idx * 0.06 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(g);
        g.connect(bellGain);
        osc.start(now + idx * 0.06);
        osc.stop(now + 2.45);
      });
    }

    playMatchStrike() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === "suspended") this.ctx.resume();
      const now = this.ctx.currentTime;
      const dur = 0.16;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const out = buf.getChannelData(0);
      for (let i = 0; i < out.length; i++) {
        const t = i / out.length;
        const env = Math.sin(t * Math.PI) * Math.exp(-t * 2.2);
        out[i] = (Math.random() * 2 - 1) * env;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2200, now);
      bp.frequency.exponentialRampToValueAtTime(980, now + dur);
      bp.Q.value = 1.4;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.24, this.volume) * 0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    }

    scheduleNextBird() {
      clearTimeout(this.birdTimer);
      const delay = 8500 + Math.random() * 10500;
      this.birdTimer = setTimeout(() => {
        if (!this.enabled || this.pageHidden || !this.windowOpen) return;
        if ((this.timeOfDay === "day" || this.timeOfDay === "dawn") && (this.currentWeather === "clear" || this.currentWeather === "cloudy")) {
          this.playDistantBird();
          this.scheduleNextBird();
        }
      }, delay);
    }

    playDistantBird() {
      if (!this.enabled || !this.ctx) return;
      const notes = Math.random() < 0.5 ? [0, 0.14] : [0, 0.13, 0.28];
      const baseFreq = 2100 + Math.random() * 750;
      notes.forEach((offset, idx) => {
        const now = this.ctx.currentTime + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const fStart = baseFreq * (idx % 2 === 0 ? 1 : 1.14);
        osc.frequency.setValueAtTime(fStart, now);
        osc.frequency.exponentialRampToValueAtTime(fStart * 1.24, now + 0.045);
        osc.frequency.exponentialRampToValueAtTime(fStart * 0.92, now + 0.11);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.011, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.13);
      });
    }

    setVolume(vol01) {
      this.volume = Math.max(0, Math.min(1, vol01));
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const target = this.enabled ? Math.max(0.0001, this.volume * 1.15) : 0.0001;
      this.masterGain.gain.setTargetAtTime(target, now, 0.1);
    }

    setEnabled(on) {
      this.enabled = on;
      if (on) {
        this.init();
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume();
        }
      }
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(on ? Math.max(0.0001, this.volume * 1.15) : 0.0001, now, 0.18);
      this.updateAmbience(this.currentWeather, this.windowOpen, this.timeOfDay);
    }

    updateAmbience(weather, windowOpen, timeOfDay = this.timeOfDay) {
      this.currentWeather = weather;
      this.windowOpen = windowOpen;
      this.timeOfDay = timeOfDay;
      if (!this.ctx || !this.ambientFilter || !this.ambientGain) return;

      const now = this.ctx.currentTime;
      const isRainy = weather === "rain" || weather === "thunder";
      const isSnow = weather === "snow";
      const targetFreq = isRainy
        ? (windowOpen ? 2300 : 520)
        : isSnow
        ? (windowOpen ? 440 : 210)
        : (windowOpen ? 680 : 280);
      const targetVol = isRainy
        ? (weather === "thunder" ? (windowOpen ? 0.32 : 0.16) : (windowOpen ? 0.24 : 0.12))
        : isSnow
        ? (windowOpen ? 0.036 : 0.016)
        : (windowOpen ? 0.055 : 0.022);

      this.ambientFilter.frequency.setTargetAtTime(targetFreq, now, 0.35);
      if (this.breezeDepth) {
        this.breezeDepth.gain.setTargetAtTime(isRainy ? (windowOpen ? 160 : 55) : (windowOpen ? 95 : 35), now, 0.4);
      }
      this.ambientGain.gain.setTargetAtTime(this.enabled ? targetVol : 0.0001, now, 0.35);
      this.syncLayerGains();
      this.syncAmbientEvents();
    }

    playRainTick() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      const base = this.windowOpen ? 1200 + Math.random() * 900 : 650 + Math.random() * 450;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.6, now + 0.045);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(this.windowOpen ? 0.018 : 0.009, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playThunder() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const dur = 1.8;
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
      const out = buf.getChannelData(0);
      for (let i = 0; i < out.length; i++) {
        out[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.7));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = this.windowOpen ? 160 : 95;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this.windowOpen ? 0.34 : 0.18, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
    }

    playWater() {
      if (!this.enabled || !this.ctx) return;
      [0, 0.11, 0.24].forEach((delay, idx) => {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const f0 = 420 + idx * 95;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.65, now + 0.09);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.065, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.13);
      });
    }

    playPaperFly() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const dur = 0.42;
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.18);
      filter.frequency.exponentialRampToValueAtTime(700, now + dur);
      filter.Q.value = 1.6;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
    }

    playCurtain() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const dur = 0.36;
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 620;
      filter.Q.value = 0.9;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
    }

    playWindowLatch() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.07);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    playTeaCup() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.16);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playCatMeow() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(490, now + 0.44);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1150, now);
      filter.frequency.linearRampToValueAtTime(1480, now + 0.16);
      filter.frequency.linearRampToValueAtTime(860, now + 0.44);
      filter.Q.value = 2.4;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.05);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.5);
    }

    playCatPurr() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const modGain = this.ctx.createGain();
      const envGain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(64, now);
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(24, now);
      modGain.gain.setValueAtTime(0.65, now);
      lfoGain.gain.setValueAtTime(0.35, now);

      envGain.gain.setValueAtTime(0.0001, now);
      envGain.gain.linearRampToValueAtTime(0.06, now + 0.14);
      envGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      lfo.connect(lfoGain);
      lfoGain.connect(modGain.gain);
      osc.connect(modGain);
      modGain.connect(envGain);
      envGain.connect(this.masterGain);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.88);
      lfo.stop(now + 0.88);
    }
  }

  /* ==================== Canvas 天气渲染器 ==================== */

  class WeatherCanvas {
    constructor(canvas, onLightning) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onLightning = onLightning;
      this.weather = "clear";
      this.timeOfDay = "day";
      this.scenery = "city";
      this.particles = [];
      this.glassDrops = [];
      this.motes = [];
      this.fireflies = [];
      this.rafId = null;
      this.lightningTimer = null;
      this.lastFrameTime = 0;
      this.pageHidden = false;
      this.w = 0;
      this.h = 0;

      this.resize();
      if (typeof ResizeObserver !== "undefined") {
        this.ro = new ResizeObserver(() => this.resize());
        this.ro.observe(this.canvas.parentElement);
      } else {
        window.addEventListener("resize", () => this.resize());
      }
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(Math.round(rect.width), 1);
      const nextH = Math.max(Math.round(rect.height), 1);
      if (nextW === this.w && nextH === this.h) return;
      this.w = nextW;
      this.h = nextH;
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.seedParticles();
      if (prefersReducedMotion()) {
        this.drawFrame(true, 1);
      }
    }

    setHidden(hidden) {
      this.pageHidden = hidden;
      if (hidden) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
        clearTimeout(this.lightningTimer);
      } else {
        this.lastFrameTime = 0;
        this.scheduleLightning();
        if (this.hasAnimatedWeather() && !prefersReducedMotion()) {
          this.loop(performance.now());
        }
      }
    }

    hasSunMotes() {
      return this.weather === "clear" && (this.timeOfDay === "day" || this.timeOfDay === "dawn" || this.timeOfDay === "dusk");
    }

    hasFireflies() {
      return (
        (this.timeOfDay === "night" || this.timeOfDay === "dusk") &&
        (this.weather === "clear" || this.weather === "cloudy") &&
        (this.scenery === "hills" || this.scenery === "bamboo")
      );
    }

    hasAnimatedWeather() {
      return (
        this.weather === "rain" ||
        this.weather === "thunder" ||
        this.weather === "snow" ||
        this.hasSunMotes() ||
        this.hasFireflies()
      );
    }

    setScene(weather, timeOfDay, scenery = this.scenery) {
      const changed = this.weather !== weather || this.timeOfDay !== timeOfDay || this.scenery !== scenery;
      this.weather = weather;
      this.timeOfDay = timeOfDay;
      this.scenery = scenery;

      if (changed) {
        this.seedParticles();
        this.scheduleLightning();
      }

      cancelAnimationFrame(this.rafId);
      this.rafId = null;
      if (this.hasAnimatedWeather()) {
        if (prefersReducedMotion()) {
          this.drawFrame(true, 1);
        } else if (!this.pageHidden) {
          this.lastFrameTime = 0;
          this.loop(performance.now());
        }
      } else {
        this.ctx.clearRect(0, 0, this.w, this.h);
      }
    }

    seedParticles() {
      this.particles = [];
      this.glassDrops = [];
      this.motes = [];
      this.fireflies = [];

      if (this.weather === "rain" || this.weather === "thunder") {
        const count = this.weather === "thunder" ? 130 : 84;
        for (let i = 0; i < count; i++) {
          this.particles.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            len: 12 + Math.random() * 18,
            speed: (this.weather === "thunder" ? 11 : 8) + Math.random() * 5,
            alpha: 0.16 + Math.random() * 0.24,
          });
        }
        const dropCount = this.weather === "thunder" ? 42 : 28;
        for (let i = 0; i < dropCount; i++) {
          this.glassDrops.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            r: 1.5 + Math.random() * 2.6,
            vy: 0.18 + Math.random() * 0.55,
            trail: 8 + Math.random() * 26,
            pause: Math.random() * 80,
          });
        }
      } else if (this.weather === "snow") {
        // 远近景双层雪花
        const count = 88;
        for (let i = 0; i < count; i++) {
          const near = i % 3 === 0;
          this.particles.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            r: near ? 2.1 + Math.random() * 1.9 : 0.9 + Math.random() * 1.2,
            speed: near ? 0.55 + Math.random() * 0.7 : 0.22 + Math.random() * 0.35,
            drift: Math.random() * Math.PI * 2,
            driftAmp: near ? 0.5 : 0.24,
            alpha: near ? 0.55 + Math.random() * 0.35 : 0.24 + Math.random() * 0.28,
          });
        }
      }

      if (this.hasSunMotes()) {
        for (let i = 0; i < 28; i++) {
          this.motes.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            r: 0.9 + Math.random() * 1.8,
            vx: 0.08 + Math.random() * 0.16,
            vy: -0.04 + Math.random() * 0.14,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.14 + Math.random() * 0.22,
          });
        }
      }

      if (this.hasFireflies()) {
        for (let i = 0; i < 18; i++) {
          this.fireflies.push({
            x: Math.random() * this.w,
            y: this.h * (0.45 + Math.random() * 0.5),
            r: 1.4 + Math.random() * 1.6,
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.2,
            phase: Math.random() * Math.PI * 2,
            speed: 0.018 + Math.random() * 0.025,
          });
        }
      }
    }

    scheduleLightning() {
      clearTimeout(this.lightningTimer);
      if (this.weather !== "thunder" || prefersReducedMotion() || this.pageHidden) return;
      const delay = 4500 + Math.random() * 6500;
      this.lightningTimer = setTimeout(() => {
        if (this.weather === "thunder" && !this.pageHidden) {
          this.onLightning();
          this.scheduleLightning();
        }
      }, delay);
    }

    drawFrame(isStatic = false, dt = 1) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      if (this.weather === "rain" || this.weather === "thunder") {
        const isDark = this.timeOfDay === "night" || this.timeOfDay === "dusk";
        ctx.lineWidth = 1;
        for (const p of this.particles) {
          ctx.strokeStyle = isDark
            ? `rgba(210, 226, 244, ${p.alpha})`
            : `rgba(236, 244, 250, ${p.alpha + 0.08})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2.2, p.y + p.len);
          ctx.stroke();

          if (!isStatic) {
            p.x -= 0.9 * dt;
            p.y += p.speed * dt;
            if (p.y > this.h) {
              p.y = -p.len;
              p.x = Math.random() * (this.w + 40);
            }
          }
        }

        for (const d of this.glassDrops) {
          ctx.strokeStyle = isDark ? "rgba(220, 234, 248, 0.14)" : "rgba(255, 255, 255, 0.22)";
          ctx.lineWidth = Math.max(1, d.r * 0.55);
          ctx.beginPath();
          ctx.moveTo(d.x, d.y - d.trail);
          ctx.lineTo(d.x, d.y);
          ctx.stroke();

          ctx.fillStyle = isDark ? "rgba(232, 242, 255, 0.34)" : "rgba(255, 255, 255, 0.48)";
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();

          if (!isStatic) {
            if (d.pause > 0) {
              d.pause -= dt;
            } else {
              d.y += d.vy * dt;
              if (Math.random() < 0.015 * dt) d.pause = 20 + Math.random() * 55;
            }
            if (d.y - d.trail > this.h) {
              d.y = -10;
              d.x = Math.random() * this.w;
            }
          }
        }
      } else if (this.weather === "snow") {
        for (const p of this.particles) {
          ctx.fillStyle = `rgba(250, 252, 255, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (!isStatic) {
            p.drift += 0.014 * dt;
            p.y += p.speed * dt;
            p.x += Math.sin(p.drift) * (p.driftAmp || 0.42) * dt;
            if (p.y > this.h + 6) {
              p.y = -6;
              p.x = Math.random() * this.w;
            }
          }
        }
      }

      if (this.motes.length) {
        const warm = this.timeOfDay === "dusk" || this.timeOfDay === "dawn";
        for (const m of this.motes) {
          const pulse = 0.55 + 0.45 * Math.sin(m.phase);
          ctx.fillStyle = warm
            ? `rgba(255, 232, 186, ${(m.alpha * pulse).toFixed(3)})`
            : `rgba(255, 252, 238, ${(m.alpha * pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
          if (!isStatic) {
            m.phase += 0.012 * dt;
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            if (m.x > this.w + 8) m.x = -8;
            if (m.y < -8) m.y = this.h + 8;
            if (m.y > this.h + 8) m.y = -8;
          }
        }
      }

      if (this.fireflies.length) {
        for (const f of this.fireflies) {
          const glow = Math.max(0.06, 0.5 + 0.5 * Math.sin(f.phase));
          const grad = ctx.createRadialGradient(f.x, f.y, 0.4, f.x, f.y, f.r * 3.8);
          grad.addColorStop(0, `rgba(244, 248, 168, ${(glow * 0.85).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(218, 238, 128, ${(glow * 0.28).toFixed(3)})`);
          grad.addColorStop(1, "rgba(218, 238, 128, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 3.8, 0, Math.PI * 2);
          ctx.fill();
          if (!isStatic) {
            f.phase += f.speed * dt;
            f.x += (f.vx + Math.sin(f.phase * 0.7) * 0.14) * dt;
            f.y += (f.vy + Math.cos(f.phase * 0.5) * 0.12) * dt;
            if (f.x < -10) f.x = this.w + 10;
            if (f.x > this.w + 10) f.x = -10;
            if (f.y < this.h * 0.35) f.y = this.h * 0.92;
            if (f.y > this.h + 8) f.y = this.h * 0.45;
          }
        }
      }
    }

    loop(now) {
      if (this.pageHidden) return;
      const dt = this.lastFrameTime ? Math.min((now - this.lastFrameTime) / 16.667, 2.5) : 1;
      this.lastFrameTime = now;
      this.drawFrame(false, dt);
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  /* ==================== DOM 引用与状态 ==================== */

  const dom = {
    body: document.body,
    themeColorMeta: document.getElementById("theme-color-meta"),
    cityBtn: document.getElementById("city-btn"),
    cityName: document.getElementById("city-name"),
    weatherBtn: document.getElementById("weather-btn"),
    weatherIcon: document.getElementById("weather-icon"),
    weatherText: document.getElementById("weather-text"),
    localClock: document.getElementById("local-clock"),
    previewBadge: document.getElementById("preview-badge"),
    windowToggleBtn: document.getElementById("window-toggle-btn"),
    windowToggleLabel: document.getElementById("window-toggle-label"),
    windowSashBtn: document.getElementById("window-sash-btn"),
    curtainToggleBtn: document.getElementById("curtain-toggle-btn"),
    curtainLeft: document.getElementById("curtain-left"),
    curtainRight: document.getElementById("curtain-right"),
    soundToggleBtn: document.getElementById("sound-toggle-btn"),
    soundToggleLabel: document.getElementById("sound-toggle-label"),
    timerToggleBtn: document.getElementById("timer-toggle-btn"),
    timerToggleLabel: document.getElementById("timer-toggle-label"),
    timerPopover: document.getElementById("timer-popover"),
    timerModeFocus: document.getElementById("timer-mode-focus"),
    timerModeBreath: document.getElementById("timer-mode-breath"),
    timerFocusPane: document.getElementById("timer-focus-pane"),
    timerBreathPane: document.getElementById("timer-breath-pane"),
    timerTodayStat: document.getElementById("timer-today-stat"),
    timerDisplay: document.getElementById("timer-display"),
    timerProgressFill: document.getElementById("timer-progress-fill"),
    timerPresets: document.getElementById("timer-presets"),
    timerAutoBreak: document.getElementById("timer-auto-break"),
    timerStartBtn: document.getElementById("timer-start-btn"),
    timerResetBtn: document.getElementById("timer-reset-btn"),
    breathOrb: document.getElementById("breath-orb"),
    breathPhaseLabel: document.getElementById("breath-phase-label"),
    breathRoundText: document.getElementById("breath-round-text"),
    breathPresets: document.getElementById("breath-presets"),
    breathToggleBtn: document.getElementById("breath-toggle-btn"),
    focusToggleBtn: document.getElementById("focus-toggle-btn"),
    focusDock: document.getElementById("focus-dock"),
    focusTimerBadge: document.getElementById("focus-timer-badge"),
    focusWindowBtn: document.getElementById("focus-window-btn"),
    focusSoundBtn: document.getElementById("focus-sound-btn"),
    focusExitBtn: document.getElementById("focus-exit-btn"),
    drawerTopBtn: document.getElementById("drawer-top-btn"),
    drawerSillBtn: document.getElementById("drawer-sill-btn"),
    drawerCount: document.getElementById("drawer-count"),
    shortcutHelpBtn: document.getElementById("shortcut-help-btn"),
    shortcutsBackdrop: document.getElementById("shortcuts-backdrop"),
    shortcutsModal: document.getElementById("shortcuts-modal"),
    shortcutsCloseBtn: document.getElementById("shortcuts-close-btn"),

    cityPopover: document.getElementById("city-popover"),
    geoBtn: document.getElementById("geo-btn"),
    citySearchForm: document.getElementById("city-search-form"),
    citySearchInput: document.getElementById("city-search-input"),
    citySearchStatus: document.getElementById("city-search-status"),
    cityResults: document.getElementById("city-results"),
    recentCitiesSection: document.getElementById("recent-cities-section"),
    recentCities: document.getElementById("recent-cities"),
    presetCities: document.getElementById("preset-cities"),

    previewPopover: document.getElementById("preview-popover"),
    atmospherePresets: document.getElementById("atmosphere-presets"),
    soundLayersGrid: document.getElementById("sound-layers-grid"),
    soundMixerList: document.getElementById("sound-mixer-list"),
    resetLiveBtn: document.getElementById("reset-live-btn"),
    volumeSlider: document.getElementById("volume-slider"),
    volumeValue: document.getElementById("volume-value"),
    catStatusLabel: document.getElementById("cat-status-label"),
    catSummonBtn: document.getElementById("cat-summon-btn"),
    sunMeta: document.getElementById("sun-meta"),
    openWeatherTabBtn: document.getElementById("open-weather-tab-btn"),

    starsLayer: document.getElementById("stars-layer"),
    moonLayer: document.getElementById("moon-layer"),
    moonSvg: document.getElementById("moon-svg"),
    cityLights: document.getElementById("city-lights"),
    lightningFlash: document.getElementById("lightning-flash"),
    weatherCanvas: document.getElementById("weather-canvas"),
    planeFlightLayer: document.getElementById("plane-flight-layer"),
    lampBtn: document.getElementById("lamp-btn"),
    windowPlaque: document.getElementById("window-plaque"),
    plaqueTitle: document.getElementById("plaque-title"),
    plaqueMeta: document.getElementById("plaque-meta"),
    sceneryCycleBtn: document.getElementById("scenery-cycle-btn"),
    sceneryCycleLabel: document.getElementById("scenery-cycle-label"),

    mugBtn: document.getElementById("mug-btn"),
    mugSteam: document.getElementById("mug-steam"),
    teaSurface: document.getElementById("tea-surface"),
    incenseBtn: document.getElementById("incense-btn"),
    dailyCard: document.getElementById("daily-card"),
    dailyDateLabel: document.getElementById("daily-date-label"),
    dailyPromptText: document.getElementById("daily-prompt-text"),

    notePaper: document.getElementById("note-paper"),
    noteMoodRow: document.getElementById("note-mood-row"),
    noteInput: document.getElementById("note-input"),
    noteCharCount: document.getElementById("note-char-count"),
    noteHint: document.getElementById("note-hint"),
    flyBtn: document.getElementById("fly-btn"),
    noteFocusBackdrop: document.getElementById("note-focus-backdrop"),

    plantZone: document.getElementById("plant-zone"),
    plantBtn: document.getElementById("plant-btn"),
    plantTooltip: document.getElementById("plant-tooltip"),
    plantNameBtn: document.getElementById("plant-name-btn"),
    plantRenameForm: document.getElementById("plant-rename-form"),
    plantRenameInput: document.getElementById("plant-rename-input"),
    plantDaysText: document.getElementById("plant-days-text"),
    plantStatusText: document.getElementById("plant-status-text"),
    plantProgressDots: document.getElementById("plant-progress-dots"),
    waterBtn: document.getElementById("water-btn"),
    plantFoliage: document.getElementById("plant-foliage"),
    waterDropsFx: document.getElementById("water-drops-fx"),

    catBtn: document.getElementById("cat-btn"),
    catBubble: document.getElementById("cat-bubble"),

    drawerBackdrop: document.getElementById("drawer-backdrop"),
    notesDrawer: document.getElementById("notes-drawer"),
    drawerCloseBtn: document.getElementById("drawer-close-btn"),
    tabNotes: document.getElementById("tab-notes"),
    tabWeather: document.getElementById("tab-weather"),
    panelNotes: document.getElementById("panel-notes"),
    panelWeather: document.getElementById("panel-weather"),
    drawerStatsBar: document.getElementById("drawer-stats-bar"),
    drawerHeatmap: document.getElementById("drawer-heatmap"),
    noteSearchInput: document.getElementById("note-search-input"),
    drawerSubtitle: document.getElementById("drawer-subtitle"),
    drawerList: document.getElementById("drawer-list"),
    drawerFilters: document.getElementById("drawer-filters"),
    randomNoteBtn: document.getElementById("random-note-btn"),
    randomSpotlight: document.getElementById("random-spotlight"),
    exportJsonBtn: document.getElementById("export-json-btn"),
    exportTxtBtn: document.getElementById("export-txt-btn"),
    importJsonInput: document.getElementById("import-json-input"),

    wxCityLine: document.getElementById("wx-city-line"),
    wxUpdatedLine: document.getElementById("wx-updated-line"),
    wxRefreshBtn: document.getElementById("wx-refresh-btn"),
    wxMetricsGrid: document.getElementById("wx-metrics-grid"),
    wxHourlyStrip: document.getElementById("wx-hourly-strip"),
    wxDailyList: document.getElementById("wx-daily-list"),

    toast: document.getElementById("toast"),
    toastMsg: document.getElementById("toast-msg"),
    toastAction: document.getElementById("toast-action"),
  };

  const savedPrefs = loadJSON(STORAGE_KEYS.prefs, {});
  const savedFocusStats = loadJSON(STORAGE_KEYS.focusStats, null);
  const todayFocusKey = getTodayLocalKey();
  const state = {
    city: loadJSON(STORAGE_KEYS.city, DEFAULT_CITY),
    recentCities: loadJSON(STORAGE_KEYS.recentCities, []),
    liveWeather: {
      weather: "clear",
      temp: 24,
      apparentTemp: 24,
      humidity: 58,
      windSpeed: 8,
      pressure: 1014,
      precipitation: 0,
      utcOffset: 28800,
      sunriseMin: 395,
      sunsetMin: 1095,
      sunriseLabel: "06:35",
      sunsetLabel: "18:15",
      hourly: [],
      daily: [],
      offline: false,
    },
    preview: {
      active: false,
      time: null,
      weather: null,
    },
    catOverride: "auto", // 'auto' | 'show' | 'hide'
    teaWarmUntil: 0,
    focusMode: false,
    prefs: {
      windowOpen: Boolean(savedPrefs.windowOpen),
      curtainClosed: Boolean(savedPrefs.curtainClosed),
      lampMode: savedPrefs.lampMode || "auto", // 'auto' | 'on' | 'dim' | 'off'
      scenery: savedPrefs.scenery || "auto", // 'auto' | 'city' | 'hills' | 'sea' | 'rooftops' | 'bamboo' | 'cabin' | 'canal'
      volume: typeof savedPrefs.volume === "number" ? savedPrefs.volume : 65,
      soundLayers: Array.isArray(savedPrefs.soundLayers) ? savedPrefs.soundLayers : [],
      layerVolumes: {
        fireplace: 70,
        windchime: 70,
        stream: 70,
        cafe: 70,
        nightbugs: 70,
        ...(savedPrefs.layerVolumes || {}),
      },
      autoBreak: savedPrefs.autoBreak !== undefined ? Boolean(savedPrefs.autoBreak) : true,
    },
    plant: loadJSON(STORAGE_KEYS.plant, null) || {
      name: "小绿萝",
      firstSeen: getTodayLocalKey(),
      wateredDays: [],
      lastWatered: null,
    },
    notes: loadJSON(STORAGE_KEYS.notes, []),
    selectedMood: "",
    teaIndex: 0,
    incense: {
      lit: false,
      scentIndex: 0,
      timerId: null,
    },
    editingNoteId: null,
    focusStats:
      savedFocusStats && savedFocusStats.date === todayFocusKey
        ? { date: todayFocusKey, minutes: Number(savedFocusStats.minutes) || 0, sessions: Number(savedFocusStats.sessions) || 0 }
        : { date: todayFocusKey, minutes: 0, sessions: 0 },
    timerMode: "focus",
    timer: {
      presetMins: 25,
      totalSec: 25 * 60,
      remainingSec: 25 * 60,
      phase: "focus",
      running: false,
      intervalId: null,
    },
    breath: {
      rounds: 3,
      currentRound: 0,
      running: false,
      phase: "idle",
      timeoutId: null,
    },
    drawerTab: "notes", // 'notes' | 'weather'
    drawerFilter: "all",
    noteQuery: "",
    dailyPromptOffset: 0,
    activeTime: "day",
    activeWeather: "clear",
  };

  saveJSON(STORAGE_KEYS.plant, state.plant);

  const initLayerVols01 = {};
  Object.keys(state.prefs.layerVolumes).forEach((k) => {
    initLayerVols01[k] = (Number(state.prefs.layerVolumes[k]) || 0) / 100;
  });
  const sound = new SoundEngine(state.prefs.volume / 100, state.prefs.soundLayers, initLayerVols01);
  const weatherCanvas = new WeatherCanvas(dom.weatherCanvas, triggerLightning);

  let toastTimer = null;
  let toastActionHandler = null;
  function showToast(msg, options = null) {
    dom.toastMsg.textContent = msg;
    if (options && options.actionLabel && typeof options.onAction === "function") {
      toastActionHandler = options.onAction;
      dom.toastAction.textContent = options.actionLabel;
      dom.toastAction.hidden = false;
      dom.toast.classList.add("has-action");
    } else {
      toastActionHandler = null;
      dom.toastAction.hidden = true;
      dom.toast.classList.remove("has-action");
    }
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
      dom.toast.classList.remove("has-action");
      toastActionHandler = null;
    }, options?.duration || 2400);
  }

  /* ==================== 星空与城市夜灯初始化 ==================== */

  function initSkyDetails() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 42; i++) {
      const s = document.createElement("span");
      s.className = "star-dot";
      const seed = hashString(`star-${i}`);
      const left = (seed % 960) / 10;
      const top = ((seed >> 6) % 880) / 10;
      const size = 1.2 + ((seed >> 12) % 18) / 10;
      s.style.left = `${left}%`;
      s.style.top = `${top}%`;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.setProperty("--twinkle-dur", `${3 + (i % 5)}s`);
      s.style.setProperty("--twinkle-delay", `${(i % 7) * 0.45}s`);
      frag.appendChild(s);
    }
    dom.starsLayer.appendChild(frag);

    const ns = "http://www.w3.org/2000/svg";
    const lightsFrag = document.createDocumentFragment();
    for (let i = 0; i < 58; i++) {
      const h = hashString(`win-${i}`);
      const x = 18 + (h % 1160);
      const y = 135 + ((h >> 8) % 92);
      const rect = document.createElementNS(ns, "rect");
      rect.setAttribute("x", x);
      rect.setAttribute("y", y);
      rect.setAttribute("width", h % 3 === 0 ? 5 : 3.5);
      rect.setAttribute("height", 4);
      rect.setAttribute("rx", 0.6);
      rect.setAttribute("fill", h % 4 === 0 ? "#ffe7b3" : "#f5c97b");
      rect.setAttribute("opacity", (0.45 + (h % 5) * 0.12).toFixed(2));
      lightsFrag.appendChild(rect);
    }
    dom.cityLights.appendChild(lightsFrag);

    renderMoonSVG(dom.moonSvg);
  }

  /* ==================== 天色、天气与城市时间 ==================== */

  function determineTimeOfDay(localMinutes, sunriseMin, sunsetMin) {
    const sr = sunriseMin ?? 390;
    const ss = sunsetMin ?? 1100;
    if (localMinutes >= sr - 45 && localMinutes < sr + 55) return "dawn";
    if (localMinutes >= sr + 55 && localMinutes < ss - 45) return "day";
    if (localMinutes >= ss - 45 && localMinutes < ss + 50) return "dusk";
    return "night";
  }

  const SCENERY_LABELS = {
    auto: "随城市",
    city: "城市",
    hills: "山湖",
    sea: "海港",
    rooftops: "屋檐",
    bamboo: "竹院",
    cabin: "雪原",
    canal: "水乡",
  };
  const SCENERY_ORDER = ["city", "hills", "sea", "rooftops", "bamboo", "cabin", "canal"];

  const THEME_COLORS = {
    dawn: "#cad8ee",
    day: "#cfe6ee",
    dusk: "#263654",
    night: "#142136",
  };

  function resolveScenery() {
    if (state.prefs.scenery && state.prefs.scenery !== "auto") {
      return state.prefs.scenery;
    }
    const name = state.city.name || "";
    const canalCities = ["乌镇", "周庄", "绍兴", "嘉兴", "扬州", "无锡", "威尼斯", "阿姆斯特丹", "布鲁日"];
    const cabinCities = ["雷克雅未克", "哈尔滨", "札幌", "奥斯陆", "赫尔辛基", "班夫", "特罗姆瑟"];
    const bambooCities = ["京都", "苏州", "杭州", "成都", "桂林", "奈良"];
    const seaCities = ["深圳", "台北", "三亚", "香港", "厦门", "青岛", "大连", "悉尼", "旧金山", "温哥华"];
    const hillCities = ["大理", "拉萨", "昆明", "苏黎世", "日内瓦"];
    const roofCities = ["北京", "西安", "南京", "巴黎", "罗马", "布拉格"];
    const metroCities = ["上海", "东京", "伦敦", "纽约", "首尔", "新加坡", "广州"];
    if (canalCities.includes(name)) return "canal";
    if (cabinCities.includes(name)) return "cabin";
    if (bambooCities.includes(name)) return "bamboo";
    if (seaCities.includes(name)) return "sea";
    if (hillCities.includes(name)) return "hills";
    if (roofCities.includes(name)) return "rooftops";
    if (metroCities.includes(name)) return "city";
    const list = ["city", "hills", "sea", "rooftops", "bamboo", "cabin", "canal"];
    return list[hashString(name) % list.length];
  }

  function updateDocumentTitle() {
    const prefix = state.timer.running
      ? `${state.timer.phase === "break" ? "小憩 " : ""}${formatTimerClock(state.timer.remainingSec)} · `
      : "";
    document.title = `${prefix}窗台 · ${state.city.name}`;
  }

  function applyScene() {
    const offset = state.liveWeather.utcOffset ?? state.city.utcOffset ?? 28800;
    const localDate = getCityLocalDateObj(offset);
    const localMin = localDate.getUTCHours() * 60 + localDate.getUTCMinutes();

    const liveTime = determineTimeOfDay(
      localMin,
      state.liveWeather.sunriseMin,
      state.liveWeather.sunsetMin
    );

    const activeTime = state.preview.active && state.preview.time ? state.preview.time : liveTime;
    const activeWeather =
      state.preview.active && state.preview.weather ? state.preview.weather : state.liveWeather.weather;
    const activeScenery = resolveScenery();
    const hasAurora = activeScenery === "cabin" || Math.abs(Number(state.city.lat) || 0) >= 58;

    state.activeTime = activeTime;
    state.activeWeather = activeWeather;

    dom.body.dataset.time = activeTime;
    dom.body.dataset.weather = activeWeather;
    dom.body.dataset.scenery = activeScenery;
    dom.body.dataset.aurora = hasAurora ? "on" : "off";
    dom.body.dataset.window = state.prefs.windowOpen ? "open" : "closed";
    dom.body.dataset.curtain = state.prefs.curtainClosed ? "closed" : "open";
    dom.body.dataset.lamp = state.prefs.lampMode;
    if (dom.themeColorMeta && THEME_COLORS[activeTime]) {
      dom.themeColorMeta.setAttribute("content", THEME_COLORS[activeTime]);
    }

    // 顶栏信息与页面标题
    dom.cityName.textContent = state.city.name;
    updateDocumentTitle();
    const meta = WEATHER_META[activeWeather] || WEATHER_META.clear;
    dom.weatherIcon.textContent = meta.icon;
    const tempText = Number.isFinite(state.liveWeather.temp)
      ? `${Math.round(state.liveWeather.temp)}°`
      : "--°";
    dom.weatherText.textContent = `${meta.label} · ${tempText}`;
    dom.localClock.textContent = formatLocalClock(localDate);
    dom.previewBadge.hidden = !state.preview.active;

    // 窗底铭牌与快速换窗景标签
    const poetic = POETIC_TITLES[activeTime]?.[activeWeather] || "窗外即景";
    dom.plaqueTitle.textContent = `《${poetic}》`;
    const feels = Number.isFinite(state.liveWeather.apparentTemp)
      ? `体感 ${Math.round(state.liveWeather.apparentTemp)}°`
      : `${meta.label} ${tempText}`;
    const hum = Number.isFinite(state.liveWeather.humidity) ? ` · 湿度 ${Math.round(state.liveWeather.humidity)}%` : "";
    dom.plaqueMeta.textContent = `${feels}${hum}`;
    if (dom.sceneryCycleLabel) {
      dom.sceneryCycleLabel.textContent = `窗景·${SCENERY_LABELS[activeScenery] || "城市"}`;
    }

    // 日出日落小字
    const sunInfo = `今日日出 ${state.liveWeather.sunriseLabel} · 日落 ${state.liveWeather.sunsetLabel}`;
    dom.sunMeta.textContent = state.liveWeather.offline
      ? `${sunInfo}（离线缓存）`
      : sunInfo;

    // 真实日间太阳弧线位置（预览模式下沿用 CSS 预设）
    const srMin = state.liveWeather.sunriseMin ?? 390;
    const ssMin = state.liveWeather.sunsetMin ?? 1100;
    if (!state.preview.active && activeTime !== "night" && ssMin > srMin) {
      const progress = Math.max(0, Math.min(1, (localMin - srMin) / (ssMin - srMin)));
      const sunLeft = 14 + progress * 72;
      const sunTop = 58 - Math.sin(progress * Math.PI) * 44;
      dom.body.style.setProperty("--sun-left", `${sunLeft.toFixed(1)}%`);
      dom.body.style.setProperty("--sun-top", `${sunTop.toFixed(1)}%`);
    } else {
      dom.body.style.removeProperty("--sun-left");
      dom.body.style.removeProperty("--sun-top");
    }

    // 月相可见度
    let moonOpacity = 0;
    if (activeTime === "night") {
      if (activeWeather === "clear") moonOpacity = 0.92;
      else if (activeWeather === "cloudy") moonOpacity = 0.36;
    } else if (activeTime === "dusk" && activeWeather === "clear") {
      moonOpacity = 0.25;
    }
    dom.moonLayer.style.setProperty("--moon-opacity", String(moonOpacity));

    // 热茶雾气（清晨自动冒气，或点击捧起热茶后 10 秒内冒气）
    const sr = state.liveWeather.sunriseMin ?? 390;
    const isMorning =
      activeTime === "dawn" || (!state.preview.active && localMin >= sr - 20 && localMin <= 630);
    const isTeaHot = Date.now() < state.teaWarmUntil;
    dom.mugSteam.classList.toggle("is-steaming", isMorning || isTeaHot);

    // 窗台小猫：随时间作息——白天/黎明蜷缩打盹，黄昏/夜晚坐起醒着看窗外
    const showCat = state.catOverride !== "hide";
    const isNightAwake = activeTime === "dusk" || activeTime === "night";
    dom.catBtn.hidden = !showCat;
    dom.catBtn.dataset.pose = isNightAwake ? "awake" : "sleep";
    dom.catBtn.title = isNightAwake ? "小猫醒着看窗外，摸一摸它" : "小猫正在窗台打盹，轻点摸一摸";
    if (dom.catStatusLabel) {
      dom.catStatusLabel.textContent = !showCat
        ? "窗台小猫：在屋里歇着"
        : isNightAwake
        ? "窗台小猫：醒着看夜景"
        : "窗台小猫：白天打盹中";
    }
    dom.catSummonBtn.textContent = showCat ? "暂离窗台" : "叫回窗台";
    dom.catSummonBtn.classList.toggle("is-active", showCat);

    // 顶栏与专注条按钮状态
    dom.windowToggleBtn.setAttribute("aria-pressed", String(state.prefs.windowOpen));
    dom.windowToggleLabel.textContent = state.prefs.windowOpen ? "关窗" : "开窗";
    if (dom.focusWindowBtn) {
      dom.focusWindowBtn.textContent = state.prefs.windowOpen ? "关窗" : "开窗";
      dom.focusWindowBtn.classList.toggle("is-active", state.prefs.windowOpen);
    }
    dom.curtainToggleBtn.setAttribute("aria-pressed", String(state.prefs.curtainClosed));
    dom.focusToggleBtn.setAttribute("aria-pressed", String(state.focusMode));

    // Canvas 天气与音频同步
    weatherCanvas.setScene(activeWeather, activeTime, activeScenery);
    sound.updateAmbience(activeWeather, state.prefs.windowOpen, activeTime);

    // 今日留意 & 天气面板
    updateDailyPrompt(localDate, activeWeather, activeTime);
    syncPreviewChips(activeTime, activeWeather);
    if (dom.notesDrawer.classList.contains("is-open") && state.drawerTab === "weather") {
      renderWeatherPanel();
    }
  }

  function triggerLightning() {
    dom.lightningFlash.classList.remove("is-flashing");
    void dom.lightningFlash.offsetWidth;
    dom.lightningFlash.classList.add("is-flashing");
    sound.playThunder();
  }

  function updateDailyPrompt(localDate, weather, timeOfDay) {
    const dateKey = formatLocalDateStr(localDate);
    dom.dailyDateLabel.textContent = `${localDate.getUTCMonth() + 1}月${localDate.getUTCDate()}日`;

    let bucket = "general";
    if (weather === "rain" || weather === "thunder") bucket = "rain";
    else if (weather === "snow") bucket = "snow";
    else if (timeOfDay === "night") bucket = "night";
    else if (weather === "clear") bucket = "clear";
    else if (weather === "cloudy" || weather === "fog") bucket = "cloudy";

    const pool = MINDFUL_PROMPTS[bucket].concat(MINDFUL_PROMPTS.general);
    const baseIdx = hashString(`${dateKey}:${bucket}`) % pool.length;
    const idx = (baseIdx + state.dailyPromptOffset) % pool.length;
    dom.dailyPromptText.textContent = pool[idx];
  }

  let weatherReqSeq = 0;
  let weatherAbortCtrl = null;

  async function fetchCityWeather(city, force = false) {
    const reqId = ++weatherReqSeq;
    if (weatherAbortCtrl) {
      weatherAbortCtrl.abort();
      weatherAbortCtrl = null;
    }

    const cacheKey = `${city.lat.toFixed(2)},${city.lon.toFixed(2)}`;
    const cache = loadJSON(STORAGE_KEYS.weatherCache, {});
    const cached = cache[cacheKey];

    if (!force && cached && Date.now() - cached.savedAt < WEATHER_CACHE_TTL_MS) {
      state.liveWeather = { ...cached.data, offline: false };
      applyScene();
      renderWeatherPanel();
      return;
    }

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(city.lat)}` +
      `&longitude=${encodeURIComponent(city.lon)}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,surface_pressure,precipitation,weather_code,is_day` +
      `&hourly=temperature_2m,weather_code,precipitation_probability` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max` +
      `&timezone=auto&forecast_days=5`;

    const controller = new AbortController();
    weatherAbortCtrl = controller;
    const timeout = setTimeout(() => controller.abort(), 7500);
    if (dom.wxRefreshBtn) {
      dom.wxRefreshBtn.disabled = true;
      dom.wxRefreshBtn.textContent = "刷新中…";
    }

    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (reqId !== weatherReqSeq) return;

      const sunriseIso = json.daily?.sunrise?.[0];
      const sunsetIso = json.daily?.sunset?.[0];
      const sunriseMin = parseIsoMinutes(sunriseIso) ?? 390;
      const sunsetMin = parseIsoMinutes(sunsetIso) ?? 1100;
      const utcOffset = typeof json.utc_offset_seconds === "number" ? json.utc_offset_seconds : (city.utcOffset ?? 28800);

      // 解析接下来 12 小时预报
      const nowLocal = getCityLocalDateObj(utcOffset);
      const nowPrefix = `${formatLocalDateStr(nowLocal)}T${pad2(nowLocal.getUTCHours())}:00`;
      const hTimes = json.hourly?.time || [];
      let startIdx = hTimes.findIndex((t) => t >= nowPrefix);
      if (startIdx < 0) startIdx = 0;
      const hourly = [];
      for (let i = startIdx; i < Math.min(startIdx + 12, hTimes.length); i++) {
        hourly.push({
          time: hTimes[i].slice(11, 16),
          temp: json.hourly.temperature_2m?.[i],
          weather: mapWmoCode(json.hourly.weather_code?.[i]),
          rainProb: json.hourly.precipitation_probability?.[i] ?? 0,
        });
      }

      // 解析未来 5 天预报
      const dTimes = json.daily?.time || [];
      const daily = [];
      for (let i = 0; i < Math.min(5, dTimes.length); i++) {
        daily.push({
          date: dTimes[i],
          label: formatWeekday(dTimes[i], i),
          weather: mapWmoCode(json.daily.weather_code?.[i]),
          min: json.daily.temperature_2m_min?.[i],
          max: json.daily.temperature_2m_max?.[i],
          rainProb: json.daily.precipitation_probability_max?.[i] ?? 0,
        });
      }

      const data = {
        weather: mapWmoCode(json.current?.weather_code),
        temp: json.current?.temperature_2m,
        apparentTemp: json.current?.apparent_temperature,
        humidity: json.current?.relative_humidity_2m,
        windSpeed: json.current?.wind_speed_10m,
        pressure: json.current?.surface_pressure,
        precipitation: json.current?.precipitation,
        utcOffset,
        sunriseMin,
        sunsetMin,
        sunriseLabel: `${pad2(Math.floor(sunriseMin / 60))}:${pad2(sunriseMin % 60)}`,
        sunsetLabel: `${pad2(Math.floor(sunsetMin / 60))}:${pad2(sunsetMin % 60)}`,
        hourly,
        daily,
        offline: false,
      };

      state.liveWeather = data;
      state.city.utcOffset = utcOffset;
      saveJSON(STORAGE_KEYS.city, state.city);

      cache[cacheKey] = { savedAt: Date.now(), data };
      saveJSON(STORAGE_KEYS.weatherCache, cache);
      applyScene();
      renderWeatherPanel();
    } catch {
      clearTimeout(timeout);
      if (reqId !== weatherReqSeq) return;
      if (cached?.data) {
        state.liveWeather = { ...cached.data, offline: true };
      } else {
        state.liveWeather = {
          ...state.liveWeather,
          utcOffset: city.utcOffset ?? 28800,
          offline: true,
        };
      }
      applyScene();
      renderWeatherPanel();
    } finally {
      if (reqId === weatherReqSeq && dom.wxRefreshBtn) {
        dom.wxRefreshBtn.disabled = false;
        dom.wxRefreshBtn.textContent = "刷新";
      }
    }
  }

  /* ==================== 抽屉天气预报 Tab 渲染 ==================== */

  function renderWeatherPanel() {
    const w = state.liveWeather;
    const meta = WEATHER_META[w.weather] || WEATHER_META.clear;
    const tempStr = Number.isFinite(w.temp) ? `${Math.round(w.temp)}°C` : "--";
    dom.wxCityLine.textContent = `${state.city.name} · ${meta.icon} ${meta.label} ${tempStr}`;
    dom.wxUpdatedLine.textContent = w.offline
      ? "当前处于离线缓存或默认状态"
      : `数据来自 Open-Meteo · 日出 ${w.sunriseLabel} / 日落 ${w.sunsetLabel}`;

    const metrics = [
      { label: "体感温度", val: Number.isFinite(w.apparentTemp) ? `${Math.round(w.apparentTemp)}°` : "--" },
      { label: "相对湿度", val: Number.isFinite(w.humidity) ? `${Math.round(w.humidity)}%` : "--" },
      { label: "风速", val: Number.isFinite(w.windSpeed) ? `${Math.round(w.windSpeed)} km/h` : "--" },
      { label: "海平面气压", val: Number.isFinite(w.pressure) ? `${Math.round(w.pressure)} hPa` : "--" },
      { label: "当前降水", val: Number.isFinite(w.precipitation) ? `${w.precipitation.toFixed(1)} mm` : "0.0 mm" },
      { label: "日照时段", val: `${w.sunriseLabel}–${w.sunsetLabel}` },
    ];

    dom.wxMetricsGrid.innerHTML = metrics
      .map((m) => `<div class="wx-metric-card"><dt>${m.label}</dt><dd>${escapeHtml(m.val)}</dd></div>`)
      .join("");

    // 接下来 12 小时温度趋势图
    if (!w.hourly || !w.hourly.length) {
      dom.wxHourlyStrip.innerHTML = `<div class="drawer-subtitle">暂无小时预报数据</div>`;
    } else {
      const items = w.hourly;
      const svgW = 680;
      const svgH = 162;
      const padX = 30;
      const topY = 30;
      const bottomY = 92;
      const temps = items.map((h) => (Number.isFinite(h.temp) ? h.temp : 20));
      const minT = Math.min(...temps);
      const maxT = Math.max(...temps);
      const spanT = Math.max(2, maxT - minT);

      const points = items.map((h, i) => {
        const x =
          items.length === 1
            ? svgW / 2
            : padX + (i / (items.length - 1)) * (svgW - padX * 2);
        const norm = (temps[i] - minT) / spanT;
        const y = bottomY - norm * (bottomY - topY);
        return { x, y, h, idx: i };
      });

      // 平滑三次贝塞尔曲线路径
      let lineD = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        lineD += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      const areaD = `${lineD} L ${points[points.length - 1].x.toFixed(1)} ${(bottomY + 14).toFixed(1)} L ${points[0].x.toFixed(1)} ${(bottomY + 14).toFixed(1)} Z`;

      const nodesMarkup = points
        .map(({ x, y, h, idx }) => {
          const hm = WEATHER_META[h.weather] || WEATHER_META.clear;
          const tempLabel = Number.isFinite(h.temp) ? `${Math.round(h.temp)}°` : "--";
          const rainLabel = h.rainProb >= 15 ? `${h.rainProb}%` : "";
          const timeLabel = idx === 0 ? "现在" : h.time;
          const tipText = `${timeLabel} · ${hm.label} ${tempLabel}${rainLabel ? ` · 降水概率 ${rainLabel}` : ""}`;
          return `
            <g>
              <title>${escapeHtml(tipText)}</title>
              <text x="${x.toFixed(1)}" y="${(y - 11).toFixed(1)}" class="wx-trend-temp">${tempLabel}</text>
              <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${idx === 0 ? 4.4 : 3.6}" class="wx-trend-dot${idx === 0 ? " is-now" : ""}" />
              <text x="${x.toFixed(1)}" y="122" class="wx-trend-icon">${hm.icon}</text>
              ${rainLabel ? `<text x="${x.toFixed(1)}" y="136" class="wx-trend-rain">${rainLabel}</text>` : ""}
              <text x="${x.toFixed(1)}" y="152" class="wx-trend-time">${escapeHtml(timeLabel)}</text>
            </g>
          `;
        })
        .join("");

      dom.wxHourlyStrip.innerHTML = `
        <svg class="wx-trend-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="接下来12小时温度变化趋势图">
          <defs>
            <linearGradient id="wxTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2d6a62" stop-opacity="0.24" />
              <stop offset="100%" stop-color="#2d6a62" stop-opacity="0.01" />
            </linearGradient>
          </defs>
          <line x1="${padX}" y1="${topY}" x2="${svgW - padX}" y2="${topY}" class="wx-trend-grid" />
          <line x1="${padX}" y1="${((topY + bottomY) / 2).toFixed(1)}" x2="${svgW - padX}" y2="${((topY + bottomY) / 2).toFixed(1)}" class="wx-trend-grid" />
          <line x1="${padX}" y1="${bottomY}" x2="${svgW - padX}" y2="${bottomY}" class="wx-trend-grid" />
          <path d="${areaD}" fill="url(#wxTrendFill)" />
          <path d="${lineD}" class="wx-trend-line" />
          ${nodesMarkup}
        </svg>
      `;
    }

    // 未来 5 天
    if (!w.daily || !w.daily.length) {
      dom.wxDailyList.innerHTML = `<li class="drawer-subtitle">暂无多日预报数据</li>`;
    } else {
      const allMins = w.daily.map((d) => d.min).filter(Number.isFinite);
      const allMaxs = w.daily.map((d) => d.max).filter(Number.isFinite);
      const globalMin = allMins.length ? Math.min(...allMins) : 0;
      const globalMax = allMaxs.length ? Math.max(...allMaxs) : 30;
      const span = Math.max(1, globalMax - globalMin);

      dom.wxDailyList.innerHTML = w.daily
        .map((d) => {
          const dm = WEATHER_META[d.weather] || WEATHER_META.clear;
          const leftPct = Number.isFinite(d.min) ? ((d.min - globalMin) / span) * 100 : 0;
          const widthPct =
            Number.isFinite(d.min) && Number.isFinite(d.max)
              ? Math.max(12, ((d.max - d.min) / span) * 100)
              : 40;
          const rain = d.rainProb >= 15 ? `${d.rainProb}%` : "";
          return `
            <li class="wx-day-row">
              <span class="wx-day-name">${escapeHtml(d.label)}</span>
              <span aria-hidden="true">${dm.icon}</span>
              <span class="wx-day-rain">${rain}</span>
              <div class="wx-bar-track"><span class="wx-bar-fill" style="left:${leftPct.toFixed(1)}%;width:${Math.min(100 - leftPct, widthPct).toFixed(1)}%"></span></div>
              <span class="wx-day-temps">${Number.isFinite(d.min) ? Math.round(d.min) : "--"}° / ${Number.isFinite(d.max) ? Math.round(d.max) : "--"}°</span>
            </li>
          `;
        })
        .join("");
    }
  }

  /* ==================== 城市搜索、最近看过与定位 ==================== */

  function recordRecentCity(cityObj) {
    const filtered = state.recentCities.filter((c) => c.name !== cityObj.name);
    filtered.unshift(cityObj);
    state.recentCities = filtered.slice(0, MAX_RECENT_CITIES);
    saveJSON(STORAGE_KEYS.recentCities, state.recentCities);
  }

  function renderCityChips() {
    // 最近看过
    if (state.recentCities.length) {
      dom.recentCitiesSection.hidden = false;
      dom.recentCities.innerHTML = "";
      state.recentCities.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn" + (c.name === state.city.name ? " is-active" : "");
        btn.textContent = c.name;
        btn.addEventListener("click", () => selectCity(c));
        dom.recentCities.appendChild(btn);
      });
    } else {
      dom.recentCitiesSection.hidden = true;
    }

    // 常见城市
    dom.presetCities.innerHTML = "";
    PRESET_CITIES.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn" + (c.name === state.city.name ? " is-active" : "");
      btn.textContent = c.name;
      btn.addEventListener("click", () => selectCity(c));
      dom.presetCities.appendChild(btn);
    });
  }

  function selectCity(cityObj) {
    state.city = {
      name: cityObj.name,
      sub: cityObj.sub || "",
      lat: Number(cityObj.lat),
      lon: Number(cityObj.lon),
      utcOffset: cityObj.utcOffset ?? 28800,
    };
    state.preview.active = false;
    saveJSON(STORAGE_KEYS.city, state.city);
    recordRecentCity(state.city);
    closePopovers();
    renderCityChips();
    fetchCityWeather(state.city, true);
    showToast(`窗外已切到 ${state.city.name}`);
  }

  let citySearchAbortCtrl = null;

  async function searchCities(query) {
    const q = query.trim();
    if (!q) return;
    if (citySearchAbortCtrl) citySearchAbortCtrl.abort();
    const controller = new AbortController();
    citySearchAbortCtrl = controller;

    dom.citySearchStatus.textContent = "正在寻找城市…";
    dom.cityResults.innerHTML = "";

    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=zh&format=json`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error("network");
      const data = await res.json();
      const results = data.results || [];
      if (!results.length) {
        dom.citySearchStatus.textContent = "没找到这个城市，换个名字试试。";
        return;
      }
      dom.citySearchStatus.textContent = "";
      results.forEach((item) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        const sub = [item.admin1, item.country].filter(Boolean).join(" · ");
        btn.innerHTML = `<span>${escapeHtml(item.name)}</span><span class="city-sub">${escapeHtml(sub)}</span>`;
        btn.addEventListener("click", () => {
          selectCity({
            name: item.name,
            sub,
            lat: item.latitude,
            lon: item.longitude,
            utcOffset: 28800,
          });
        });
        li.appendChild(btn);
        dom.cityResults.appendChild(li);
      });
    } catch (err) {
      if (err && err.name === "AbortError") return;
      dom.citySearchStatus.textContent = "暂时连不上地理编码服务，可先选下方常见城市。";
    }
  }

  function useGeolocation() {
    if (!navigator.geolocation) {
      dom.citySearchStatus.textContent = "当前浏览器不支持定位。";
      return;
    }
    dom.citySearchStatus.textContent = "正在获取你的位置…";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        dom.citySearchStatus.textContent = "";
        selectCity({
          name: "此刻所在",
          sub: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          utcOffset: -new Date().getTimezoneOffset() * 60,
        });
      },
      () => {
        dom.citySearchStatus.textContent = "未能获取定位权限，可以直接搜索城市名。";
      },
      { timeout: 8000 }
    );
  }

  /* ==================== 绿萝植物渲染与浇水 ==================== */

  const LEAF_SPECS = [
    { stem: "M65 95 Q62 72 52 56", cx: 47, cy: 50, rot: -34, scale: 1.0, fill: "#2fa866" },
    { stem: "M65 95 Q72 72 80 58", cx: 85, cy: 52, rot: 36, scale: 0.96, fill: "#41bd77" },
    { stem: "M65 95 Q65 66 64 42", cx: 64, cy: 35, rot: -4, scale: 1.04, fill: "#269458" },
    { stem: "M65 95 Q46 82 32 76", cx: 26, cy: 76, rot: -74, scale: 0.92, fill: "#38b36d" },
    { stem: "M65 95 Q84 82 98 76", cx: 104, cy: 77, rot: 72, scale: 0.92, fill: "#2a9e5e" },
    { stem: "M65 95 Q42 94 26 105", cx: 21, cy: 112, rot: -118, scale: 0.88, fill: "#48c47e" },
    { stem: "M65 95 Q88 94 103 106", cx: 108, cy: 113, rot: 118, scale: 0.88, fill: "#238a51" },
  ];

  function renderPlant() {
    const today = getTodayLocalKey();
    const wateredCount = state.plant.wateredDays.length;
    const leafCount = Math.min(7, Math.max(1, wateredCount + 1));
    const hasFlower = wateredCount >= 7;

    const daysCompanion = Math.max(1, daysBetween(state.plant.firstSeen, today) + 1);
    const daysSinceWater = state.plant.lastWatered
      ? daysBetween(state.plant.lastWatered, today)
      : daysBetween(state.plant.firstSeen, today);
    const isThirsty = state.plant.lastWatered ? daysSinceWater >= 3 : daysSinceWater >= 2;
    const wateredToday = state.plant.lastWatered === today;

    dom.plantZone.classList.toggle("is-thirsty", isThirsty);

    let markup = "";
    for (let i = 0; i < leafCount; i++) {
      const l = LEAF_SPECS[i];
      markup += `<path d="${l.stem}" fill="none" stroke="#1f7546" stroke-width="2.4" stroke-linecap="round"/>`;
      markup += `
        <g transform="translate(${l.cx}, ${l.cy}) rotate(${l.rot}) scale(${l.scale})">
          <path d="M0 12 C-12 5 -13 -8 0 -14 C13 -8 12 5 0 12 Z" fill="${l.fill}"/>
          <path d="M0 10 L0 -10" stroke="rgba(232,255,240,0.48)" stroke-width="1" stroke-linecap="round"/>
        </g>
      `;
    }

    if (hasFlower) {
      markup += `
        <path d="M65 95 Q70 55 74 26" fill="none" stroke="#288557" stroke-width="2" stroke-linecap="round"/>
        <g transform="translate(75, 22)">
          <circle cx="0" cy="-6" r="4.6" fill="#ffffff"/>
          <circle cx="5.7" cy="-1.8" r="4.6" fill="#ffffff"/>
          <circle cx="3.5" cy="4.8" r="4.6" fill="#ffffff"/>
          <circle cx="-3.5" cy="4.8" r="4.6" fill="#ffffff"/>
          <circle cx="-5.7" cy="-1.8" r="4.6" fill="#ffffff"/>
          <circle cx="0" cy="0" r="3.4" fill="#f5b83d"/>
        </g>
      `;
    }

    dom.plantFoliage.innerHTML = markup;
    dom.plantNameBtn.textContent = state.plant.name || "小绿萝";
    dom.plantDaysText.textContent = `陪你的第 ${daysCompanion} 天`;

    if (dom.plantProgressDots) {
      let dots = "";
      for (let i = 1; i <= 7; i++) {
        dots += `<span class="plant-dot${i <= leafCount ? " is-filled" : ""}"></span>`;
      }
      dots += `<span class="plant-dot is-flower${hasFlower ? " is-filled" : ""}"></span>`;
      dom.plantProgressDots.innerHTML = dots;
    }

    if (wateredToday) {
      dom.plantStatusText.textContent = hasFlower
        ? `今天浇过水了 · 已经开出小花（累计 ${wateredCount} 天）`
        : `今天浇过水了 · 已长出 ${leafCount} 片叶（累计 ${wateredCount} 天）`;
      dom.waterBtn.textContent = "今天已浇水（再润一下）";
    } else if (!state.plant.lastWatered) {
      dom.plantStatusText.textContent = "刚搬到窗台，还没浇过水";
      dom.waterBtn.textContent = "浇一点水";
    } else if (isThirsty) {
      dom.plantStatusText.textContent = `已经 ${daysSinceWater} 天没浇水，叶子有点耷拉了`;
      dom.waterBtn.textContent = "赶紧浇点水";
    } else {
      const when = daysSinceWater === 1 ? "昨天" : `${daysSinceWater} 天前`;
      dom.plantStatusText.textContent = `上次浇水在${when} · 累计 ${wateredCount} 天`;
      dom.waterBtn.textContent = "浇一点水";
    }
  }

  let plantGlowTimer = null;
  function waterPlant() {
    const today = getTodayLocalKey();
    const alreadyToday = state.plant.wateredDays.includes(today);
    const prevCount = state.plant.wateredDays.length;

    if (!alreadyToday) state.plant.wateredDays.push(today);
    state.plant.lastWatered = today;
    saveJSON(STORAGE_KEYS.plant, state.plant);

    sound.playWater();
    spawnWaterDrops();

    dom.plantZone.classList.remove("is-watered-glow");
    void dom.plantZone.offsetWidth;
    dom.plantZone.classList.add("is-watered-glow");
    clearTimeout(plantGlowTimer);
    plantGlowTimer = setTimeout(() => dom.plantZone.classList.remove("is-watered-glow"), 1200);

    renderPlant();

    const newCount = state.plant.wateredDays.length;
    if (!alreadyToday && newCount === 7 && prevCount < 7) {
      showToast(`${state.plant.name}开出一朵小花了`);
    } else if (!alreadyToday && newCount < 7) {
      showToast(`浇过水了，${state.plant.name}悄悄多长了一片叶`);
    } else {
      showToast(`给${state.plant.name}润了点水`);
    }
  }

  function spawnWaterDrops() {
    dom.waterDropsFx.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      const drop = document.createElement("span");
      drop.className = "water-drop";
      drop.style.left = `${28 + Math.random() * 44}%`;
      drop.style.top = `${16 + Math.random() * 14}%`;
      drop.style.animationDelay = `${i * 0.07}s`;
      dom.waterDropsFx.appendChild(drop);
    }
  }

  /* ==================== 纸条、纸飞机与双标签抽屉 ==================== */

  function launchPaperPlane() {
    const plane = document.createElement("div");
    plane.className = "flying-plane";
    plane.innerHTML = `
      <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true">
        <path d="M6 34 58 10 42 54 28 38 18 46 21 34 51 16 18 33 Z" fill="#f5f8fa" stroke="#c5d2dc" stroke-width="1.2" stroke-linejoin="round"/>
      </svg>
    `;
    dom.planeFlightLayer.appendChild(plane);
    setTimeout(() => plane.remove(), 2300);
  }

  let isSendingNote = false;

  function saveDraft(val) {
    try {
      if (val) localStorage.setItem(STORAGE_KEYS.draft, val);
      else localStorage.removeItem(STORAGE_KEYS.draft);
    } catch {
      // 静默降级
    }
  }

  function sendNote() {
    if (isSendingNote) return;
    const text = dom.noteInput.value.trim();
    if (!text) return;
    isSendingNote = true;

    exitMobileNoteFocus();

    let delay = 0;
    if (!state.prefs.windowOpen) {
      setWindowOpen(true, true);
      delay = 260;
    }

    const offset = state.liveWeather.utcOffset ?? state.city.utcOffset ?? 28800;
    const localDate = getCityLocalDateObj(offset);
    const meta = WEATHER_META[state.activeWeather] || WEATHER_META.clear;

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text,
      mood: state.selectedMood || "",
      starred: false,
      createdAt: new Date().toISOString(),
      dateLabel: `${localDate.getUTCFullYear()}.${pad2(localDate.getUTCMonth() + 1)}.${pad2(localDate.getUTCDate())} ${formatLocalClock(localDate)}`,
      city: state.city.name,
      weather: state.activeWeather,
      weatherIcon: meta.icon,
      weatherLabel: meta.label,
      temp: Number.isFinite(state.liveWeather.temp) ? Math.round(state.liveWeather.temp) : null,
    };

    state.notes.unshift(entry);
    if (state.notes.length > MAX_NOTES) {
      state.notes = state.notes.slice(0, MAX_NOTES);
    }
    saveJSON(STORAGE_KEYS.notes, state.notes);
    saveDraft("");
    state.selectedMood = "";
    if (dom.noteMoodRow) {
      dom.noteMoodRow.querySelectorAll(".mood-pill").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
    }

    dom.flyBtn.disabled = true;
    setTimeout(() => {
      sound.playPaperFly();
      dom.notePaper.classList.add("is-folding");
      launchPaperPlane();

      setTimeout(() => {
        dom.noteInput.value = "";
        isSendingNote = false;
        updateNoteCounter();
        dom.notePaper.classList.remove("is-folding");
        renderDrawer();
        showToast("纸飞机飞出去了，已收进抽屉");
      }, 520);
    }, delay);
  }

  function updateNoteCounter() {
    const val = dom.noteInput.value;
    dom.noteCharCount.textContent = `${val.length}/180`;
    dom.flyBtn.disabled = isSendingNote || val.trim().length === 0;
    if (!isSendingNote) saveDraft(val);
  }

  function matchesFilter(note, filter, query) {
    if (filter === "starred" && !note.starred) return false;
    if (filter === "clear" && note.weather !== "clear") return false;
    if (filter === "cloudy" && note.weather !== "cloudy" && note.weather !== "fog") return false;
    if (filter === "rain" && note.weather !== "rain" && note.weather !== "thunder") return false;
    if (filter === "snow" && note.weather !== "snow") return false;
    if (filter.startsWith("mood:") && note.mood !== filter.slice(5)) return false;

    if (query) {
      const hay = `${note.text} ${note.city || ""} ${note.weatherLabel || ""} ${note.dateLabel || ""} ${note.mood || ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  }

  function renderDrawerStats() {
    if (!dom.drawerStatsBar) return;
    const today = getTodayLocalKey();
    if (state.focusStats.date !== today) {
      state.focusStats = { date: today, minutes: 0, sessions: 0 };
    }
    const total = state.notes.length;
    const starred = state.notes.filter((n) => n.starred).length;
    const watered = state.plant.wateredDays.length;
    const focusMins = state.focusStats.minutes;
    dom.drawerStatsBar.innerHTML = `
      <span class="drawer-stat-chip">纸条 <strong>${total}</strong></span>
      <span class="drawer-stat-chip">收藏 <strong>${starred}</strong></span>
      <span class="drawer-stat-chip">浇水 <strong>${watered} 天</strong></span>
      <span class="drawer-stat-chip">今日专注 <strong>${focusMins} 分</strong></span>
    `;
    renderDrawerHeatmap();
  }

  function renderDrawerHeatmap() {
    if (!dom.drawerHeatmap) return;
    const counts = {};
    state.notes.forEach((n) => {
      const day = typeof n.createdAt === "string" ? n.createdAt.slice(0, 10) : "";
      if (day) counts[day] = (counts[day] || 0) + 1;
    });
    (state.plant.wateredDays || []).forEach((d) => {
      counts[d] = (counts[d] || 0) + 1;
    });
    const now = new Date();
    const todayKey = getTodayLocalKey();
    let activeDays = 0;
    let cells = "";
    for (let i = 27; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
      const c = counts[key] || 0;
      if (c > 0) activeDays += 1;
      const lvl = c === 0 ? 0 : c === 1 ? 1 : c === 2 ? 2 : 3;
      const tip = `${key}${c > 0 ? ` · ${c} 次窗台记录` : " · 静静路过"}`;
      cells += `<span class="heatmap-cell${key === todayKey ? " is-today" : ""}" data-level="${lvl}" title="${escapeHtml(tip)}"></span>`;
    }
    dom.drawerHeatmap.innerHTML = `
      <span>近 28 天足迹（活跃 ${activeDays} 天）</span>
      <div class="heatmap-grid" role="img" aria-label="近28天窗台活跃热力图">${cells}</div>
    `;
  }

  function exportNotePostcard(note) {
    const w = 960;
    const h = 1200;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palettes = {
      clear: ["#eef5f9", "#f8f1e1", "#25343f", "#6c7e8c", "#2d6a62"],
      cloudy: ["#e7edf2", "#f2f0ea", "#263440", "#6d7b87", "#42606e"],
      fog: ["#e8ecee", "#f0efeb", "#2b3842", "#727e86", "#4f676e"],
      rain: ["#d8e3ec", "#e9eef2", "#1f2f3c", "#5a6e7e", "#2a5e6b"],
      snow: ["#e8f1f8", "#f6f9fc", "#223342", "#687c8e", "#3c6e85"],
      thunder: ["#243243", "#364659", "#f1ece2", "#b5c2ce", "#e5c17b"],
    };
    const [cTop, cBot, ink, muted, accent] = palettes[note.weather] || palettes.clear;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, cTop);
    grad.addColorStop(1, cBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 柔和内框
    ctx.strokeStyle = note.weather === "thunder" ? "rgba(241,236,226,0.18)" : "rgba(45,106,98,0.18)";
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 64, w - 128, h - 128);

    // 顶部眉题
    ctx.fillStyle = muted;
    ctx.font = '500 24px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`窗台 · ${note.city || state.city.name}`, 120, 152);

    ctx.fillStyle = accent;
    ctx.font = '400 26px "Songti SC", "Noto Serif SC", Georgia, serif';
    const tempPart = note.temp !== null && note.temp !== undefined ? ` ${note.temp}°` : "";
    const wxStr = `${note.weatherIcon || ""} ${note.weatherLabel || ""}${tempPart}`.trim();
    ctx.textAlign = "right";
    ctx.fillText(wxStr, w - 120, 152);
    ctx.textAlign = "left";

    // 正文自动换行
    ctx.fillStyle = ink;
    ctx.font = '400 40px "Songti SC", "Noto Serif SC", Georgia, serif';
    const maxLineW = w - 240;
    const lines = [];
    const paragraphs = String(note.text || "").split(/\r?\n/);
    for (const para of paragraphs) {
      let line = "";
      for (const ch of Array.from(para)) {
        const test = line + ch;
        if (ctx.measureText(test).width > maxLineW && line) {
          lines.push(line);
          line = ch;
        } else {
          line = test;
        }
      }
      lines.push(line);
    }
    const lineHeight = 68;
    const totalTextH = lines.length * lineHeight;
    let startY = Math.max(290, (h - totalTextH) / 2 - 10);
    lines.slice(0, 10).forEach((ln) => {
      ctx.fillText(ln, 120, startY);
      startY += lineHeight;
    });

    // 心境朱砂印章（如有）
    if (note.mood) {
      const sx = w - 186;
      const sy = h - 284;
      ctx.strokeStyle = "#b84233";
      ctx.fillStyle = "rgba(184, 66, 51, 0.1)";
      ctx.lineWidth = 3;
      ctx.fillRect(sx, sy, 64, 64);
      ctx.strokeRect(sx, sy, 64, 64);
      ctx.fillStyle = "#b84233";
      ctx.font = '600 34px "Songti SC", "Noto Serif SC", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText(note.mood, sx + 32, sy + 44);
      ctx.textAlign = "left";
    }

    // 底部分割线与落款
    ctx.strokeStyle = note.weather === "thunder" ? "rgba(241,236,226,0.22)" : "rgba(45,106,98,0.2)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(120, h - 196);
    ctx.lineTo(w - 120, h - 196);
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = '400 24px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(note.dateLabel || getTodayLocalKey(), 120, h - 134);
    ctx.textAlign = "right";
    ctx.fillStyle = accent;
    ctx.font = '400 22px "Songti SC", "Noto Serif SC", Georgia, serif';
    ctx.fillText("Windowsill · 窗台", w - 120, h - 134);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `windowsill-postcard-${getTodayLocalKey()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast("已保存纸条明信片");
  }

  function renderDrawer() {
    renderDrawerStats();
    const total = state.notes.length;
    const starredCount = state.notes.filter((n) => n.starred).length;
    dom.drawerCount.textContent = String(total);
    dom.drawerCount.hidden = total === 0;
    dom.randomNoteBtn.hidden = state.drawerTab !== "notes" || total < 2;
    dom.drawerSubtitle.textContent =
      total === 0
        ? "还没有飞出去的纸条"
        : `已收好 ${total} 张纸条${starredCount ? ` · 收藏 ${starredCount} 张` : ""}（最多 ${MAX_NOTES} 张）`;

    const q = state.noteQuery.trim().toLowerCase();
    const filtered = state.notes.filter((n) => matchesFilter(n, state.drawerFilter, q));
    dom.drawerList.innerHTML = "";

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "drawer-empty";
      const msg = document.createElement("div");
      msg.textContent =
        total === 0
          ? "抽屉还是空的。\n在窗台上写一句今天，折成纸飞机放出去吧。"
          : q
          ? "没有找到包含这个关键词的纸条。"
          : state.drawerFilter === "starred"
          ? "还没有标星收藏的纸条，点一下卡片上的 ☆ 就能收好。"
          : state.drawerFilter.startsWith("mood:")
          ? `还没有盖上「${state.drawerFilter.slice(5)}」印记的纸条。`
          : "这一类天气下还没有收进来的纸条。";
      empty.appendChild(msg);
      if (total > 0 && (q || state.drawerFilter !== "all")) {
        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "chip-btn drawer-empty-reset";
        resetBtn.textContent = "重置筛选";
        resetBtn.addEventListener("click", () => {
          state.noteQuery = "";
          state.drawerFilter = "all";
          dom.noteSearchInput.value = "";
          dom.drawerFilters.querySelectorAll(".filter-chip").forEach((c) => {
            c.classList.toggle("is-active", c.dataset.filter === "all");
          });
          renderDrawer();
        });
        empty.appendChild(resetBtn);
      }
      dom.drawerList.appendChild(empty);
      return;
    }

    let lastMonthKey = "";
    filtered.forEach((note) => {
      let monthKey = "";
      if (typeof note.createdAt === "string" && /^\d{4}-\d{2}/.test(note.createdAt)) {
        monthKey = `${note.createdAt.slice(0, 4)} 年 ${Number(note.createdAt.slice(5, 7))} 月`;
      } else if (typeof note.dateLabel === "string") {
        const m = note.dateLabel.match(/^(\d{4})\.(\d{2})/);
        if (m) monthKey = `${m[1]} 年 ${Number(m[2])} 月`;
      }
      if (monthKey && monthKey !== lastMonthKey) {
        lastMonthKey = monthKey;
        const header = document.createElement("div");
        header.className = "notes-month-header";
        header.textContent = monthKey;
        dom.drawerList.appendChild(header);
      }

      const card = document.createElement("article");
      card.className = "saved-note-card";
      const tempPart = note.temp !== null && note.temp !== undefined ? ` ${note.temp}°` : "";
      if (state.editingNoteId === note.id) {
        card.innerHTML = `
          <textarea class="note-edit-area" maxlength="180" aria-label="编辑纸条内容">${escapeHtml(note.text)}</textarea>
          <div class="note-edit-actions">
            <button type="button" class="chip-btn" data-action="cancel-edit" data-id="${escapeHtml(note.id)}">取消</button>
            <button type="button" class="chip-btn is-active" data-action="save-edit" data-id="${escapeHtml(note.id)}">保存</button>
          </div>
        `;
      } else {
        const moodBadge = note.mood ? `<span class="saved-note-mood-seal">${escapeHtml(note.mood)}</span>` : "";
        card.innerHTML = `
          <p class="saved-note-text">${moodBadge}${escapeHtml(note.text)}</p>
          <div class="saved-note-meta">
            <span>${escapeHtml(note.dateLabel)} · ${escapeHtml(note.city || "")} · ${escapeHtml(note.weatherIcon || "")} ${escapeHtml(note.weatherLabel || "")}${tempPart}</span>
            <div class="note-card-actions">
              <button type="button" class="card-action-btn ${note.starred ? "is-starred" : ""}" data-action="star" data-id="${escapeHtml(note.id)}" title="${note.starred ? "取消收藏" : "收藏这条纸条"}">${note.starred ? "★" : "☆"}</button>
              <button type="button" class="card-action-btn" data-action="edit" data-id="${escapeHtml(note.id)}" title="编辑内容">编辑</button>
              <button type="button" class="card-action-btn" data-action="card" data-id="${escapeHtml(note.id)}" title="保存为明信片图片">存图</button>
              <button type="button" class="card-action-btn" data-action="copy" data-id="${escapeHtml(note.id)}" title="复制句子">复制</button>
              <button type="button" class="card-action-btn is-danger" data-action="delete" data-id="${escapeHtml(note.id)}" title="删除">删除</button>
            </div>
          </div>
        `;
      }
      dom.drawerList.appendChild(card);
    });
  }

  function setDrawerTab(tab) {
    state.drawerTab = tab;
    const isNotes = tab === "notes";
    dom.tabNotes.classList.toggle("is-active", isNotes);
    dom.tabNotes.setAttribute("aria-selected", String(isNotes));
    dom.tabWeather.classList.toggle("is-active", !isNotes);
    dom.tabWeather.setAttribute("aria-selected", String(!isNotes));
    dom.panelNotes.hidden = !isNotes;
    dom.panelWeather.hidden = isNotes;
    dom.randomNoteBtn.hidden = !isNotes || state.notes.length < 2;
    if (!isNotes) {
      renderWeatherPanel();
    } else {
      renderDrawer();
    }
  }

  let lastFocusBeforeDrawer = null;

  function openDrawer(tab = "notes") {
    lastFocusBeforeDrawer = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closePopovers();
    dom.randomSpotlight.hidden = true;
    setDrawerTab(tab);
    dom.drawerBackdrop.hidden = false;
    dom.notesDrawer.classList.add("is-open");
    dom.notesDrawer.setAttribute("aria-hidden", "false");
    dom.drawerTopBtn.setAttribute("aria-expanded", "true");
    dom.drawerSillBtn.setAttribute("aria-expanded", "true");
    (tab === "notes" ? dom.tabNotes : dom.tabWeather).focus();
  }

  function closeDrawer() {
    const wasOpen = dom.notesDrawer.classList.contains("is-open");
    dom.notesDrawer.classList.remove("is-open");
    dom.notesDrawer.setAttribute("aria-hidden", "true");
    dom.drawerBackdrop.hidden = true;
    dom.drawerTopBtn.setAttribute("aria-expanded", "false");
    dom.drawerSillBtn.setAttribute("aria-expanded", "false");
    if (wasOpen && lastFocusBeforeDrawer && document.contains(lastFocusBeforeDrawer)) {
      lastFocusBeforeDrawer.focus();
    }
    lastFocusBeforeDrawer = null;
  }

  function showRandomNote() {
    if (!state.notes.length) return;
    const pick = state.notes[Math.floor(Math.random() * state.notes.length)];
    const tempPart = pick.temp !== null && pick.temp !== undefined ? ` ${pick.temp}°` : "";
    dom.randomSpotlight.innerHTML = `
      <div class="random-spotlight-tag">随机翻到的一张纸条</div>
      <p class="saved-note-text">${escapeHtml(pick.text)}</p>
      <div class="saved-note-meta">
        <span>${escapeHtml(pick.dateLabel)} · ${escapeHtml(pick.city || "")} · ${escapeHtml(pick.weatherIcon || "")} ${escapeHtml(pick.weatherLabel || "")}${tempPart}</span>
      </div>
    `;
    dom.randomSpotlight.hidden = false;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("已复制这句话");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("已复制这句话");
    }
  }

  /* ==================== 备份导出 / 导入 ==================== */

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportJsonBackup() {
    const payload = {
      app: "windowsill",
      version: 1,
      exportedAt: new Date().toISOString(),
      city: state.city,
      plant: state.plant,
      notes: state.notes,
    };
    downloadFile(
      `windowsill-backup-${getTodayLocalKey()}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    );
    showToast("已导出 JSON 备份");
  }

  function exportTxtDiary() {
    if (!state.notes.length) {
      showToast("抽屉里还没有纸条");
      return;
    }
    const lines = ["窗台 · 抽屉纸条备份", "====================", ""];
    state.notes.forEach((n) => {
      const tempPart = n.temp !== null && n.temp !== undefined ? ` ${n.temp}°` : "";
      const star = n.starred ? "★ " : "";
      lines.push(`${star}[${n.dateLabel}] ${n.city || ""} · ${n.weatherLabel || ""}${tempPart}`);
      lines.push(n.text);
      lines.push("");
    });
    downloadFile(
      `windowsill-notes-${getTodayLocalKey()}.txt`,
      lines.join("\n"),
      "text/plain;charset=utf-8"
    );
    showToast("已导出纯文本");
  }

  function importJsonBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== "object") throw new Error("invalid");
        let importedSomething = false;
        if (Array.isArray(data.notes)) {
          const seenIds = new Set();
          state.notes = data.notes
            .filter((n) => n && typeof n === "object" && typeof n.text === "string" && n.text.trim())
            .slice(0, MAX_NOTES)
            .map((n, idx) => {
              let id = typeof n.id === "string" && n.id ? n.id : `imp-${Date.now()}-${idx}`;
              if (seenIds.has(id)) id = `${id}-${idx}`;
              seenIds.add(id);
              const weather = WEATHER_META[n.weather] ? n.weather : "clear";
              const wm = WEATHER_META[weather];
              return {
                id,
                text: n.text.trim().slice(0, 180),
                starred: Boolean(n.starred),
                createdAt: typeof n.createdAt === "string" ? n.createdAt : new Date().toISOString(),
                dateLabel: typeof n.dateLabel === "string" ? n.dateLabel : getTodayLocalKey(),
                city: typeof n.city === "string" ? n.city : state.city.name,
                weather,
                weatherIcon: typeof n.weatherIcon === "string" ? n.weatherIcon : wm.icon,
                weatherLabel: typeof n.weatherLabel === "string" ? n.weatherLabel : wm.label,
                temp: Number.isFinite(n.temp) ? Math.round(n.temp) : null,
              };
            });
          saveJSON(STORAGE_KEYS.notes, state.notes);
          importedSomething = true;
        }
        if (data.plant && Array.isArray(data.plant.wateredDays)) {
          const validDays = Array.from(new Set(data.plant.wateredDays.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d))));
          state.plant = {
            name: (typeof data.plant.name === "string" && data.plant.name.trim() ? data.plant.name.trim() : "小绿萝").slice(0, 12),
            firstSeen: typeof data.plant.firstSeen === "string" ? data.plant.firstSeen : getTodayLocalKey(),
            wateredDays: validDays,
            lastWatered: typeof data.plant.lastWatered === "string" ? data.plant.lastWatered : null,
          };
          saveJSON(STORAGE_KEYS.plant, state.plant);
          importedSomething = true;
        }
        if (!importedSomething) throw new Error("empty");
        renderPlant();
        renderDrawer();
        showToast("已恢复窗台记录");
      } catch {
        showToast("备份文件格式不对，未能导入");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  /* ==================== 交互控制：窗、灯、窗帘、专注、热茶、猫 ==================== */

  function setWindowOpen(open, silentToast = false) {
    let openedCurtain = false;
    if (open && state.prefs.curtainClosed) {
      state.prefs.curtainClosed = false;
      openedCurtain = true;
      sound.playCurtain();
    }
    state.prefs.windowOpen = open;
    saveJSON(STORAGE_KEYS.prefs, state.prefs);
    sound.playWindowLatch();
    applyScene();
    if (!silentToast) {
      showToast(
        open
          ? (openedCurtain ? "拉开窗帘，推开了一道窗缝" : "推开了一道窗缝")
          : "合上了窗户"
      );
    }
  }

  function toggleCurtain() {
    state.prefs.curtainClosed = !state.prefs.curtainClosed;
    saveJSON(STORAGE_KEYS.prefs, state.prefs);
    sound.playCurtain();
    applyScene();
  }

  function cycleLamp() {
    const order = ["auto", "on", "dim", "off"];
    const next = order[(order.indexOf(state.prefs.lampMode) + 1) % order.length];
    state.prefs.lampMode = next;
    saveJSON(STORAGE_KEYS.prefs, state.prefs);
    sound.playWindowLatch();
    applyScene();
    showToast(LAMP_LABELS[next]);
  }

  function setFocusMode(on) {
    state.focusMode = on;
    closePopovers();
    if (on) closeDrawer();
    dom.body.classList.toggle("is-focus", on);
    if (dom.focusDock) dom.focusDock.hidden = !on;
    dom.focusToggleBtn.setAttribute("aria-pressed", String(on));
    setTimeout(() => weatherCanvas.resize(), 120);
    if (on) showToast("只看窗外，按 Esc 回到窗台");
  }

  function toggleSound() {
    const next = !sound.enabled;
    sound.setEnabled(next);
    dom.soundToggleBtn.setAttribute("aria-pressed", String(next));
    dom.soundToggleLabel.textContent = next ? "声音开" : "静音";
    if (dom.focusSoundBtn) {
      dom.focusSoundBtn.textContent = next ? "声音开" : "静音";
      dom.focusSoundBtn.classList.toggle("is-active", next);
    }
    showToast(next ? "窗边环境音已开启" : "已静音");
  }

  const TEA_TYPES = [
    { name: "暖乌龙", color: "#8b4e2b", toast: "捧起一杯暖乌龙，暖一暖手" },
    { name: "清绿茶", color: "#8ea868", toast: "换了一杯清绿茶，茶气微甘" },
    { name: "红糖姜茶", color: "#b5622c", toast: "泡了一杯红糖姜茶，驱散寒意" },
  ];

  let teaTimer = null;
  function holdWarmTea() {
    const wasWarm = Date.now() < state.teaWarmUntil;
    if (wasWarm) {
      state.teaIndex = (state.teaIndex + 1) % TEA_TYPES.length;
    }
    const tea = TEA_TYPES[state.teaIndex];
    if (dom.teaSurface) dom.teaSurface.setAttribute("fill", tea.color);
    state.teaWarmUntil = Date.now() + 10000;
    sound.playTeaCup();
    applyScene();
    showToast(tea.toast);
    clearTimeout(teaTimer);
    teaTimer = setTimeout(() => applyScene(), 10200);
  }

  function closePopovers() {
    dom.cityPopover.hidden = true;
    dom.previewPopover.hidden = true;
    if (dom.timerPopover) dom.timerPopover.hidden = true;
    dom.plantTooltip.hidden = true;
    if (dom.plantRenameForm) dom.plantRenameForm.hidden = true;
    dom.cityBtn.setAttribute("aria-expanded", "false");
    dom.weatherBtn.setAttribute("aria-expanded", "false");
    if (dom.timerToggleBtn) dom.timerToggleBtn.setAttribute("aria-expanded", "false");
  }

  function syncPreviewChips(activeTime, activeWeather) {
    dom.previewPopover.querySelectorAll("[data-preview-group='time'] .chip-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.val === activeTime);
    });
    dom.previewPopover.querySelectorAll("[data-preview-group='weather'] .chip-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.val === activeWeather);
    });
    dom.previewPopover.querySelectorAll("[data-preview-group='scenery'] .chip-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.val === (state.prefs.scenery || "auto"));
    });
  }

  const LAYER_MIXER_LABELS = {
    fireplace: "暖炭微响",
    windchime: "窗边风铃",
    stream: "远处溪流",
    cafe: "远巷咖啡",
    nightbugs: "夏夜虫鸣",
  };

  function renderSoundMixer() {
    if (!dom.soundMixerList) return;
    const active = state.prefs.soundLayers || [];
    if (!active.length) {
      dom.soundMixerList.hidden = true;
      dom.soundMixerList.innerHTML = "";
      return;
    }
    dom.soundMixerList.hidden = false;
    dom.soundMixerList.innerHTML = active
      .map((layer) => {
        const label = LAYER_MIXER_LABELS[layer] || layer;
        const val = Math.max(0, Math.min(100, Number(state.prefs.layerVolumes?.[layer] ?? 70)));
        return `
          <label class="layer-mixer-row">
            <span>${escapeHtml(label)}</span>
            <input type="range" class="layer-mixer-slider" min="0" max="100" value="${val}" data-mixer-layer="${escapeHtml(layer)}" aria-label="${escapeHtml(label)}音量" />
            <span class="layer-mixer-pct">${val}%</span>
          </label>
        `;
      })
      .join("");
  }

  function syncSoundLayerChips() {
    if (!dom.soundLayersGrid) return;
    const activeSet = new Set(state.prefs.soundLayers || []);
    dom.soundLayersGrid.querySelectorAll("[data-sound-layer]").forEach((btn) => {
      const on = activeSet.has(btn.dataset.soundLayer);
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    renderSoundMixer();
  }

  const INCENSE_SCENTS = ["白檀", "雪松", "桂花"];

  function extinguishIncense(silent = false) {
    clearTimeout(state.incense.timerId);
    state.incense.timerId = null;
    state.incense.lit = false;
    state.incense.scentIndex = 0;
    if (dom.incenseBtn) {
      dom.incenseBtn.classList.remove("is-lit");
      dom.incenseBtn.setAttribute("aria-pressed", "false");
      dom.incenseBtn.title = "点一炷线香（I）";
    }
    if (!silent) showToast("轻熄了窗台线香");
  }

  function toggleIncense() {
    if (!dom.incenseBtn) return;
    if (!state.incense.lit) {
      state.incense.lit = true;
      state.incense.scentIndex = 0;
      const scent = INCENSE_SCENTS[0];
      dom.incenseBtn.classList.add("is-lit");
      dom.incenseBtn.setAttribute("aria-pressed", "true");
      dom.incenseBtn.title = `正在燃着「${scent}」线香 · 轻点换香（I）`;
      sound.playMatchStrike();
      clearTimeout(state.incense.timerId);
      state.incense.timerId = setTimeout(() => extinguishIncense(true), 15 * 60 * 1000);
      showToast(`点燃了一炷「${scent}」线香`);
      return;
    }
    if (state.incense.scentIndex < INCENSE_SCENTS.length - 1) {
      state.incense.scentIndex += 1;
      const scent = INCENSE_SCENTS[state.incense.scentIndex];
      dom.incenseBtn.title = `正在燃着「${scent}」线香 · 轻点熄灭（I）`;
      sound.playMatchStrike();
      clearTimeout(state.incense.timerId);
      state.incense.timerId = setTimeout(() => extinguishIncense(true), 15 * 60 * 1000);
      showToast(`换了一炷「${scent}」线香`);
      return;
    }
    extinguishIncense(false);
  }

  /* ==================== 窗边专注计时器 ==================== */

  function formatTimerClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }

  function syncTimerUI() {
    const t = state.timer;
    const isBreak = t.phase === "break";
    const clockStr = formatTimerClock(t.remainingSec);
    const pct = t.totalSec > 0 ? Math.min(100, Math.max(0, ((t.totalSec - t.remainingSec) / t.totalSec) * 100)) : 0;

    if (dom.timerDisplay) dom.timerDisplay.textContent = isBreak ? `小憩 ${clockStr}` : clockStr;
    if (dom.timerProgressFill) dom.timerProgressFill.style.width = `${pct.toFixed(1)}%`;
    if (dom.timerStartBtn) {
      if (isBreak) {
        dom.timerStartBtn.textContent = t.running ? "暂停小憩" : "继续小憩";
      } else {
        dom.timerStartBtn.textContent = t.running ? "暂停专注" : t.remainingSec < t.totalSec ? "继续专注" : "开始专注";
      }
    }
    if (dom.timerToggleBtn) dom.timerToggleBtn.classList.toggle("is-running", t.running);
    if (dom.timerToggleLabel) {
      dom.timerToggleLabel.textContent = t.running ? (isBreak ? `小憩 ${clockStr}` : clockStr) : "计时";
    }
    if (dom.focusTimerBadge) {
      dom.focusTimerBadge.hidden = !t.running;
      dom.focusTimerBadge.textContent = isBreak ? `☕ 小憩 ${clockStr}` : `⏱ ${clockStr}`;
    }
    if (dom.timerTodayStat) {
      const today = getTodayLocalKey();
      if (state.focusStats.date !== today) {
        state.focusStats = { date: today, minutes: 0, sessions: 0 };
      }
      dom.timerTodayStat.textContent = `今日 ${state.focusStats.minutes} 分钟`;
    }
    if (dom.timerPresets) {
      dom.timerPresets.querySelectorAll("[data-mins]").forEach((btn) => {
        btn.classList.toggle("is-active", !isBreak && Number(btn.dataset.mins) === t.presetMins);
      });
    }
    updateDocumentTitle();
  }

  function stopTimerInterval() {
    if (state.timer.intervalId) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
    }
    state.timer.running = false;
  }

  function setTimerPreset(mins) {
    stopTimerInterval();
    state.timer.phase = "focus";
    state.timer.presetMins = mins;
    state.timer.totalSec = mins * 60;
    state.timer.remainingSec = mins * 60;
    syncTimerUI();
  }

  function startTimerLoop() {
    state.timer.running = true;
    state.timer.intervalId = setInterval(() => {
      state.timer.remainingSec -= 1;
      if (state.timer.remainingSec <= 0) {
        stopTimerInterval();
        if (state.timer.phase === "focus") {
          const today = getTodayLocalKey();
          if (state.focusStats.date !== today) {
            state.focusStats = { date: today, minutes: 0, sessions: 0 };
          }
          state.focusStats.minutes += state.timer.presetMins;
          state.focusStats.sessions += 1;
          saveJSON(STORAGE_KEYS.focusStats, state.focusStats);
          sound.playBellChime();
          renderDrawerStats();
          if (state.prefs.autoBreak) {
            state.timer.phase = "break";
            state.timer.totalSec = 5 * 60;
            state.timer.remainingSec = 5 * 60;
            startTimerLoop();
            showToast(`专注 ${state.timer.presetMins} 分钟完成，自动进入 5 分钟小憩`, { duration: 4200 });
          } else {
            state.timer.remainingSec = state.timer.totalSec;
            syncTimerUI();
            showToast(`专注 ${state.timer.presetMins} 分钟完成，歇一歇眼睛吧`, { duration: 4200 });
          }
        } else {
          state.timer.phase = "focus";
          state.timer.totalSec = state.timer.presetMins * 60;
          state.timer.remainingSec = state.timer.totalSec;
          sound.playBellChime();
          syncTimerUI();
          showToast("5 分钟小憩结束，精神饱满地继续吧", { duration: 4200 });
        }
      } else {
        syncTimerUI();
      }
    }, 1000);
    syncTimerUI();
  }

  function toggleTimer() {
    if (state.timer.running) {
      stopTimerInterval();
      syncTimerUI();
      showToast(state.timer.phase === "break" ? "已暂停小憩倒计时" : "已暂停专注计时");
      return;
    }
    if (state.timer.remainingSec <= 0) {
      state.timer.remainingSec = state.timer.totalSec;
    }
    startTimerLoop();
  }

  function resetTimer() {
    stopTimerInterval();
    state.timer.phase = "focus";
    state.timer.totalSec = state.timer.presetMins * 60;
    state.timer.remainingSec = state.timer.totalSec;
    syncTimerUI();
  }

  /* ==================== 一分钟呼吸静心（4-4-6） ==================== */

  function setTimerMode(mode) {
    state.timerMode = mode === "breath" ? "breath" : "focus";
    const isFocus = state.timerMode === "focus";
    if (dom.timerModeFocus) {
      dom.timerModeFocus.classList.toggle("is-active", isFocus);
      dom.timerModeFocus.setAttribute("aria-selected", String(isFocus));
    }
    if (dom.timerModeBreath) {
      dom.timerModeBreath.classList.toggle("is-active", !isFocus);
      dom.timerModeBreath.setAttribute("aria-selected", String(!isFocus));
    }
    if (dom.timerFocusPane) dom.timerFocusPane.hidden = !isFocus;
    if (dom.timerBreathPane) dom.timerBreathPane.hidden = isFocus;
  }

  function stopBreath(silent = false) {
    clearTimeout(state.breath.timeoutId);
    state.breath.timeoutId = null;
    state.breath.running = false;
    state.breath.phase = "idle";
    state.breath.currentRound = 0;
    if (dom.breathOrb) dom.breathOrb.dataset.phase = "idle";
    if (dom.breathPhaseLabel) dom.breathPhaseLabel.textContent = "4-4-6 静心";
    if (dom.breathRoundText) dom.breathRoundText.textContent = "吸气 4 秒 · 屏息 4 秒 · 呼气 6 秒";
    if (dom.breathToggleBtn) dom.breathToggleBtn.textContent = "开始呼吸";
    if (!silent) showToast("已结束呼吸练习");
  }

  function runBreathStep(phaseIdx) {
    if (!state.breath.running) return;
    const steps = [
      { key: "inhale", label: "慢慢吸气", ms: 4000 },
      { key: "hold", label: "轻轻屏息", ms: 4000 },
      { key: "exhale", label: "缓缓呼气", ms: 6000 },
    ];
    const step = steps[phaseIdx];
    state.breath.phase = step.key;
    if (dom.breathOrb) dom.breathOrb.dataset.phase = step.key;
    if (dom.breathPhaseLabel) dom.breathPhaseLabel.textContent = step.label;
    if (dom.breathRoundText) {
      dom.breathRoundText.textContent = `第 ${state.breath.currentRound} / ${state.breath.rounds} 轮 · ${step.label} ${step.ms / 1000} 秒`;
    }
    sound.playBreathCue(step.key);
    state.breath.timeoutId = setTimeout(() => {
      if (!state.breath.running) return;
      if (phaseIdx < steps.length - 1) {
        runBreathStep(phaseIdx + 1);
      } else if (state.breath.currentRound < state.breath.rounds) {
        state.breath.currentRound += 1;
        runBreathStep(0);
      } else {
        sound.playBellChime();
        const doneRounds = state.breath.rounds;
        stopBreath(true);
        showToast(`完成 ${doneRounds} 轮呼吸静心，此刻更松弛了`, { duration: 3600 });
      }
    }, step.ms);
  }

  function toggleBreath() {
    if (state.breath.running) {
      stopBreath(false);
      return;
    }
    state.breath.running = true;
    state.breath.currentRound = 1;
    if (dom.breathToggleBtn) dom.breathToggleBtn.textContent = "停止呼吸";
    runBreathStep(0);
  }

  /* ==================== 快捷键速查弹层 ==================== */

  function openShortcutsModal() {
    if (!dom.shortcutsModal || !dom.shortcutsBackdrop) return;
    closePopovers();
    dom.shortcutsBackdrop.hidden = false;
    dom.shortcutsModal.hidden = false;
    if (dom.shortcutsCloseBtn) dom.shortcutsCloseBtn.focus();
  }

  function closeShortcutsModal() {
    if (!dom.shortcutsModal || !dom.shortcutsBackdrop) return;
    dom.shortcutsModal.hidden = true;
    dom.shortcutsBackdrop.hidden = true;
  }

  function exitMobileNoteFocus() {
    dom.notePaper.classList.remove("is-mobile-focused");
    dom.noteFocusBackdrop.hidden = true;
  }

  /* ==================== 事件绑定 ==================== */

  function bindEvents() {
    // 城市浮层
    dom.cityBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = dom.cityPopover.hidden;
      closePopovers();
      if (willOpen) {
        dom.cityPopover.hidden = false;
        dom.cityBtn.setAttribute("aria-expanded", "true");
        dom.citySearchInput.focus();
      }
    });

    let citySearchTimer = null;
    dom.citySearchInput.addEventListener("input", () => {
      clearTimeout(citySearchTimer);
      const q = dom.citySearchInput.value.trim();
      if (!q) {
        dom.citySearchStatus.textContent = "";
        dom.cityResults.innerHTML = "";
        return;
      }
      if (q.length >= 2) {
        citySearchTimer = setTimeout(() => searchCities(q), 400);
      }
    });

    dom.citySearchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearTimeout(citySearchTimer);
      searchCities(dom.citySearchInput.value);
    });

    dom.geoBtn.addEventListener("click", useGeolocation);

    // 拨动天色、窗景、音量与小猫浮层
    dom.weatherBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = dom.previewPopover.hidden;
      closePopovers();
      if (willOpen) {
        dom.previewPopover.hidden = false;
        dom.weatherBtn.setAttribute("aria-expanded", "true");
      }
    });

    function setScenery(val) {
      state.prefs.scenery = val;
      saveJSON(STORAGE_KEYS.prefs, state.prefs);
      applyScene();
      const label = val === "auto" ? `随城市（${SCENERY_LABELS[resolveScenery()]}）` : SCENERY_LABELS[val];
      showToast(`窗景已切换为「${label}」`);
    }

    function cycleScenery() {
      const current = resolveScenery();
      const next = SCENERY_ORDER[(SCENERY_ORDER.indexOf(current) + 1) % SCENERY_ORDER.length];
      setScenery(next);
    }

    const ATMOSPHERE_PRESETS = {
      "rainy-study": { label: "雨夜读书", time: "night", weather: "rain", scenery: "rooftops", lamp: "on", layers: ["fireplace"] },
      "morning-bamboo": { label: "清晨竹院", time: "dawn", weather: "clear", scenery: "bamboo", lamp: "off", layers: ["windchime", "stream"] },
      "snow-cabin": { label: "雪夜暖炉", time: "night", weather: "snow", scenery: "cabin", lamp: "on", layers: ["fireplace"] },
      "dusk-harbor": { label: "海港黄昏", time: "dusk", weather: "clear", scenery: "sea", lamp: "dim", layers: ["cafe"] },
      "canal-rain": { label: "水乡夜雨", time: "night", weather: "rain", scenery: "canal", lamp: "on", layers: ["stream"] },
      "autumn-rooftop": { label: "午后檐影", time: "day", weather: "clear", scenery: "rooftops", lamp: "off", layers: ["windchime", "cafe"] },
    };

    if (dom.atmospherePresets) {
      dom.atmospherePresets.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-atmosphere]");
        if (!btn) return;
        const preset = ATMOSPHERE_PRESETS[btn.dataset.atmosphere];
        if (!preset) return;
        state.preview = { active: true, time: preset.time, weather: preset.weather };
        state.prefs.scenery = preset.scenery;
        state.prefs.lampMode = preset.lamp;
        state.prefs.soundLayers = [...preset.layers];
        saveJSON(STORAGE_KEYS.prefs, state.prefs);
        sound.setLayers(state.prefs.soundLayers);
        syncSoundLayerChips();
        applyScene();
        showToast(`已切换至「${preset.label}」氛围`);
      });
    }

    dom.previewPopover.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-preview-group] .chip-btn");
      if (!btn) return;
      const group = btn.parentElement.dataset.previewGroup;
      if (group === "scenery") {
        setScenery(btn.dataset.val);
        return;
      }
      state.preview.active = true;
      if (group === "time") state.preview.time = btn.dataset.val;
      if (group === "weather") state.preview.weather = btn.dataset.val;
      applyScene();
    });

    dom.resetLiveBtn.addEventListener("click", () => {
      state.preview = { active: false, time: null, weather: null };
      state.catOverride = "auto";
      applyScene();
      closePopovers();
      showToast("已回到此刻真实天色");
    });

    dom.volumeSlider.value = String(state.prefs.volume);
    dom.volumeValue.textContent = `${state.prefs.volume}%`;
    dom.volumeSlider.addEventListener("input", () => {
      const val = Number(dom.volumeSlider.value);
      state.prefs.volume = val;
      dom.volumeValue.textContent = `${val}%`;
      saveJSON(STORAGE_KEYS.prefs, state.prefs);
      sound.setVolume(val / 100);
    });

    dom.catSummonBtn.addEventListener("click", () => {
      const isShowing = !dom.catBtn.hidden;
      state.catOverride = isShowing ? "hide" : "show";
      applyScene();
      showToast(isShowing ? "小猫回屋里歇会儿了" : "小猫回到窗台啦");
    });

    dom.openWeatherTabBtn.addEventListener("click", () => openDrawer("weather"));
    dom.windowPlaque.addEventListener("click", () => openDrawer("weather"));
    if (dom.sceneryCycleBtn) {
      dom.sceneryCycleBtn.addEventListener("click", cycleScenery);
    }

    // 窗、窗帘、吊灯、声音、专注、热茶
    dom.windowToggleBtn.addEventListener("click", () => setWindowOpen(!state.prefs.windowOpen));
    dom.windowSashBtn.addEventListener("click", () => setWindowOpen(!state.prefs.windowOpen));
    dom.curtainToggleBtn.addEventListener("click", toggleCurtain);
    dom.curtainLeft.addEventListener("click", toggleCurtain);
    dom.curtainRight.addEventListener("click", toggleCurtain);
    dom.lampBtn.addEventListener("click", cycleLamp);
    dom.soundToggleBtn.addEventListener("click", toggleSound);
    dom.focusToggleBtn.addEventListener("click", () => setFocusMode(!state.focusMode));
    dom.focusExitBtn.addEventListener("click", () => setFocusMode(false));
    if (dom.focusWindowBtn) {
      dom.focusWindowBtn.addEventListener("click", () => setWindowOpen(!state.prefs.windowOpen));
    }
    if (dom.focusSoundBtn) {
      dom.focusSoundBtn.addEventListener("click", toggleSound);
    }
    dom.mugBtn.addEventListener("click", holdWarmTea);
    if (dom.incenseBtn) {
      dom.incenseBtn.addEventListener("click", toggleIncense);
    }
    if (dom.soundMixerList) {
      dom.soundMixerList.addEventListener("input", (e) => {
        const slider = e.target.closest("[data-mixer-layer]");
        if (!slider) return;
        const layer = slider.dataset.mixerLayer;
        const val = Math.max(0, Math.min(100, Number(slider.value) || 0));
        state.prefs.layerVolumes = { ...(state.prefs.layerVolumes || {}), [layer]: val };
        saveJSON(STORAGE_KEYS.prefs, state.prefs);
        sound.setLayerVolume(layer, val / 100);
        const pctEl = slider.parentElement?.querySelector(".layer-mixer-pct");
        if (pctEl) pctEl.textContent = `${val}%`;
      });
    }
    if (dom.timerAutoBreak) {
      dom.timerAutoBreak.addEventListener("change", () => {
        state.prefs.autoBreak = Boolean(dom.timerAutoBreak.checked);
        saveJSON(STORAGE_KEYS.prefs, state.prefs);
      });
    }

    // 今日留意：轻点柔和换一句
    if (dom.dailyCard) {
      let promptSwapTimer = null;
      dom.dailyCard.addEventListener("click", () => {
        state.dailyPromptOffset += 1;
        dom.dailyPromptText.classList.add("is-swapping");
        clearTimeout(promptSwapTimer);
        promptSwapTimer = setTimeout(() => {
          const offset = state.liveWeather.utcOffset ?? state.city.utcOffset ?? 28800;
          updateDailyPrompt(getCityLocalDateObj(offset), state.activeWeather, state.activeTime);
          dom.dailyPromptText.classList.remove("is-swapping");
        }, 160);
      });
    }

    // 纸条输入与放飞
    dom.noteInput.addEventListener("input", updateNoteCounter);
    dom.noteInput.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        sendNote();
      }
    });
    dom.noteInput.addEventListener("focus", () => {
      if (window.innerWidth <= 860) {
        dom.notePaper.classList.add("is-mobile-focused");
        dom.noteFocusBackdrop.hidden = false;
      }
    });
    dom.noteFocusBackdrop.addEventListener("click", () => {
      dom.noteInput.blur();
      exitMobileNoteFocus();
    });
    dom.flyBtn.addEventListener("click", sendNote);

    // 植物交互
    dom.plantBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = dom.plantTooltip.hidden;
      closePopovers();
      dom.plantTooltip.hidden = !willOpen;
    });

    dom.waterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      waterPlant();
    });

    dom.plantNameBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!dom.plantRenameForm) return;
      const willShow = dom.plantRenameForm.hidden;
      dom.plantRenameForm.hidden = !willShow;
      if (willShow) {
        dom.plantRenameInput.value = state.plant.name || "小绿萝";
        dom.plantRenameInput.focus();
        dom.plantRenameInput.select();
      }
    });

    if (dom.plantRenameForm) {
      dom.plantRenameForm.addEventListener("submit", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const next = dom.plantRenameInput.value.trim().slice(0, 12);
        if (next) {
          state.plant.name = next;
          saveJSON(STORAGE_KEYS.plant, state.plant);
          renderPlant();
          showToast(`以后就叫它「${next}」了`);
        }
        dom.plantRenameForm.hidden = true;
      });
    }

    // 猫咪交互（白天打盹时轻呼噜，黄昏/夜晚醒着时轻喵）
    let catMeowTimer = null;
    dom.catBtn.addEventListener("click", () => {
      const isSleeping = dom.catBtn.dataset.pose === "sleep";
      dom.catBubble.textContent = isSleeping ? "呼噜呼噜…" : "喵～";
      if (isSleeping) {
        sound.playCatPurr();
      } else {
        sound.playCatMeow();
      }
      dom.catBtn.classList.remove("is-meowing");
      void dom.catBtn.offsetWidth;
      dom.catBtn.classList.add("is-meowing");
      clearTimeout(catMeowTimer);
      catMeowTimer = setTimeout(() => dom.catBtn.classList.remove("is-meowing"), 1150);
    });

    // Toast 内联操作按钮（如撤销删除）
    dom.toastAction.addEventListener("click", () => {
      if (typeof toastActionHandler === "function") {
        const fn = toastActionHandler;
        toastActionHandler = null;
        clearTimeout(toastTimer);
        dom.toast.hidden = true;
        dom.toast.classList.remove("has-action");
        fn();
      }
    });

    // 抽屉与双 Tab
    dom.drawerTopBtn.addEventListener("click", () => openDrawer("notes"));
    dom.drawerSillBtn.addEventListener("click", () => openDrawer("notes"));
    dom.drawerCloseBtn.addEventListener("click", closeDrawer);
    dom.drawerBackdrop.addEventListener("click", closeDrawer);
    dom.tabNotes.addEventListener("click", () => setDrawerTab("notes"));
    dom.tabWeather.addEventListener("click", () => setDrawerTab("weather"));
    [dom.tabNotes, dom.tabWeather].forEach((tabEl) => {
      tabEl.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const nextTab = state.drawerTab === "notes" ? "weather" : "notes";
          setDrawerTab(nextTab);
          (nextTab === "notes" ? dom.tabNotes : dom.tabWeather).focus();
        }
      });
    });
    dom.wxRefreshBtn.addEventListener("click", () => {
      fetchCityWeather(state.city, true);
      showToast("正在刷新天气预报…");
    });

    // 移动端抽屉顶部下滑关闭
    let drawerTouchStartY = null;
    const drawerHeader = dom.notesDrawer.querySelector(".drawer-header");
    const handleDrawerTouchStart = (e) => {
      if (e.touches.length === 1) drawerTouchStartY = e.touches[0].clientY;
    };
    const handleDrawerTouchEnd = (e) => {
      if (drawerTouchStartY !== null && e.changedTouches.length === 1) {
        if (e.changedTouches[0].clientY - drawerTouchStartY > 68) closeDrawer();
      }
      drawerTouchStartY = null;
    };
    if (drawerHeader) {
      drawerHeader.addEventListener("touchstart", handleDrawerTouchStart, { passive: true });
      drawerHeader.addEventListener("touchend", handleDrawerTouchEnd, { passive: true });
    }

    dom.randomNoteBtn.addEventListener("click", showRandomNote);

    dom.noteSearchInput.addEventListener("input", () => {
      state.noteQuery = dom.noteSearchInput.value;
      renderDrawer();
    });

    dom.drawerFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-chip");
      if (!btn) return;
      state.drawerFilter = btn.dataset.filter;
      dom.drawerFilters.querySelectorAll(".filter-chip").forEach((c) => {
        c.classList.toggle("is-active", c === btn);
      });
      renderDrawer();
    });

    // 可叠加环境声景开关
    if (dom.soundLayersGrid) {
      dom.soundLayersGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-sound-layer]");
        if (!btn) return;
        const layer = btn.dataset.soundLayer;
        const set = new Set(state.prefs.soundLayers || []);
        if (set.has(layer)) set.delete(layer);
        else set.add(layer);
        state.prefs.soundLayers = Array.from(set);
        saveJSON(STORAGE_KEYS.prefs, state.prefs);
        sound.setLayers(state.prefs.soundLayers);
        syncSoundLayerChips();
        if (set.has(layer) && !sound.enabled) {
          toggleSound();
        }
      });
    }

    // 纸条心境印记
    if (dom.noteMoodRow) {
      dom.noteMoodRow.addEventListener("click", (e) => {
        const btn = e.target.closest(".mood-pill");
        if (!btn) return;
        const val = btn.dataset.mood || "";
        state.selectedMood = state.selectedMood === val ? "" : val;
        dom.noteMoodRow.querySelectorAll(".mood-pill").forEach((b) => {
          const on = b.dataset.mood === state.selectedMood;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
      });
    }

    // 专注计时器与呼吸静心浮层
    if (dom.timerToggleBtn && dom.timerPopover) {
      dom.timerToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = dom.timerPopover.hidden;
        closePopovers();
        if (willOpen) {
          dom.timerPopover.hidden = false;
          dom.timerToggleBtn.setAttribute("aria-expanded", "true");
          syncTimerUI();
        }
      });
    }
    if (dom.timerModeFocus) dom.timerModeFocus.addEventListener("click", () => setTimerMode("focus"));
    if (dom.timerModeBreath) dom.timerModeBreath.addEventListener("click", () => setTimerMode("breath"));
    if (dom.timerPresets) {
      dom.timerPresets.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-mins]");
        if (!btn) return;
        setTimerPreset(Number(btn.dataset.mins));
      });
    }
    if (dom.timerStartBtn) dom.timerStartBtn.addEventListener("click", toggleTimer);
    if (dom.timerResetBtn) dom.timerResetBtn.addEventListener("click", resetTimer);
    if (dom.breathPresets) {
      dom.breathPresets.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-rounds]");
        if (!btn) return;
        if (state.breath.running) stopBreath(true);
        state.breath.rounds = Number(btn.dataset.rounds) || 3;
        dom.breathPresets.querySelectorAll("[data-rounds]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
      });
    }
    if (dom.breathToggleBtn) dom.breathToggleBtn.addEventListener("click", toggleBreath);

    // 桌面端窗外微距视差
    const aperture = document.getElementById("window-aperture");
    if (aperture && window.matchMedia && window.matchMedia("(hover: hover)").matches) {
      aperture.addEventListener("mousemove", (e) => {
        if (prefersReducedMotion()) return;
        const rect = aperture.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        dom.body.style.setProperty("--px", `${(-nx * 14).toFixed(1)}px`);
        dom.body.style.setProperty("--py", `${(-ny * 8).toFixed(1)}px`);
      });
      aperture.addEventListener("mouseleave", () => {
        dom.body.style.setProperty("--px", "0px");
        dom.body.style.setProperty("--py", "0px");
      });
    }

    // 快捷键速查表
    if (dom.shortcutHelpBtn) dom.shortcutHelpBtn.addEventListener("click", openShortcutsModal);
    if (dom.shortcutsCloseBtn) dom.shortcutsCloseBtn.addEventListener("click", closeShortcutsModal);
    if (dom.shortcutsBackdrop) dom.shortcutsBackdrop.addEventListener("click", closeShortcutsModal);

    dom.drawerList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      const idx = state.notes.findIndex((n) => n.id === id);
      if (idx < 0) return;
      const target = state.notes[idx];

      if (action === "star") {
        target.starred = !target.starred;
        saveJSON(STORAGE_KEYS.notes, state.notes);
        renderDrawer();
      } else if (action === "edit") {
        state.editingNoteId = target.id;
        renderDrawer();
        const area = dom.drawerList.querySelector(".note-edit-area");
        if (area) {
          area.focus();
          area.setSelectionRange(area.value.length, area.value.length);
        }
      } else if (action === "cancel-edit") {
        state.editingNoteId = null;
        renderDrawer();
      } else if (action === "save-edit") {
        const card = btn.closest(".saved-note-card");
        const area = card?.querySelector(".note-edit-area");
        const nextText = area ? area.value.trim().slice(0, 180) : "";
        if (!nextText) {
          showToast("纸条内容不能为空");
          return;
        }
        target.text = nextText;
        state.editingNoteId = null;
        saveJSON(STORAGE_KEYS.notes, state.notes);
        renderDrawer();
        showToast("已更新这张纸条");
      } else if (action === "card") {
        exportNotePostcard(target);
      } else if (action === "copy") {
        copyText(target.text);
      } else if (action === "delete") {
        const removed = target;
        if (state.editingNoteId === removed.id) state.editingNoteId = null;
        state.notes.splice(idx, 1);
        saveJSON(STORAGE_KEYS.notes, state.notes);
        renderDrawer();
        showToast("已移出这张纸条", {
          actionLabel: "撤销",
          duration: 5000,
          onAction: () => {
            const insertAt = Math.min(idx, state.notes.length);
            state.notes.splice(insertAt, 0, removed);
            saveJSON(STORAGE_KEYS.notes, state.notes);
            renderDrawer();
            showToast("已放回抽屉");
          },
        });
      }
    });

    dom.exportJsonBtn.addEventListener("click", exportJsonBackup);
    dom.exportTxtBtn.addEventListener("click", exportTxtDiary);
    dom.importJsonInput.addEventListener("change", (e) => {
      importJsonBackup(e.target.files?.[0]);
      e.target.value = "";
    });

    // 点击空白关闭浮层
    document.addEventListener("click", (e) => {
      if (!dom.cityPopover.hidden && !dom.cityPopover.contains(e.target) && e.target !== dom.cityBtn) {
        dom.cityPopover.hidden = true;
        dom.cityBtn.setAttribute("aria-expanded", "false");
      }
      if (!dom.previewPopover.hidden && !dom.previewPopover.contains(e.target) && e.target !== dom.weatherBtn) {
        dom.previewPopover.hidden = true;
        dom.weatherBtn.setAttribute("aria-expanded", "false");
      }
      if (dom.timerPopover && !dom.timerPopover.hidden && !dom.timerPopover.contains(e.target) && e.target !== dom.timerToggleBtn) {
        dom.timerPopover.hidden = true;
        if (dom.timerToggleBtn) dom.timerToggleBtn.setAttribute("aria-expanded", "false");
      }
      if (!dom.plantTooltip.hidden && !dom.plantZone.contains(e.target)) {
        dom.plantTooltip.hidden = true;
      }
    });

    // 全局键盘快捷键
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (dom.shortcutsModal && !dom.shortcutsModal.hidden) {
          closeShortcutsModal();
          return;
        }
        if (state.focusMode) {
          setFocusMode(false);
          return;
        }
        closePopovers();
        closeDrawer();
        exitMobileNoteFocus();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) return;

      if (e.key === "?" || e.key === "？") {
        e.preventDefault();
        if (dom.shortcutsModal && !dom.shortcutsModal.hidden) closeShortcutsModal();
        else openShortcutsModal();
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "n") {
        e.preventDefault();
        if (state.focusMode) setFocusMode(false);
        dom.noteInput.focus();
      } else if (key === "c") {
        e.preventDefault();
        if (state.focusMode) setFocusMode(false);
        dom.cityBtn.click();
      } else if (key === "t") {
        e.preventDefault();
        if (state.focusMode) setFocusMode(false);
        setTimerMode("focus");
        if (dom.timerToggleBtn) dom.timerToggleBtn.click();
      } else if (key === "b") {
        e.preventDefault();
        if (state.focusMode) setFocusMode(false);
        setTimerMode("breath");
        if (dom.timerPopover && dom.timerPopover.hidden && dom.timerToggleBtn) {
          dom.timerToggleBtn.click();
        }
      } else if (key === "v") {
        e.preventDefault();
        cycleScenery();
      } else if (key === "l") {
        e.preventDefault();
        cycleLamp();
      } else if (key === "o") {
        e.preventDefault();
        setWindowOpen(!state.prefs.windowOpen);
      } else if (key === "s") {
        e.preventDefault();
        toggleSound();
      } else if (key === "i") {
        e.preventDefault();
        toggleIncense();
      } else if (key === "f") {
        e.preventDefault();
        setFocusMode(!state.focusMode);
      } else if (key === "d") {
        e.preventDefault();
        if (dom.notesDrawer.classList.contains("is-open") && state.drawerTab === "notes") {
          closeDrawer();
        } else {
          openDrawer("notes");
        }
      } else if (key === "w") {
        e.preventDefault();
        if (dom.notesDrawer.classList.contains("is-open") && state.drawerTab === "weather") {
          closeDrawer();
        } else {
          openDrawer("weather");
        }
      }
    });
  }

  /* ==================== 启动 ==================== */

  function bootstrap() {
    initSkyDetails();
    renderCityChips();
    renderPlant();
    renderDrawer();
    renderWeatherPanel();
    if (dom.timerAutoBreak) dom.timerAutoBreak.checked = Boolean(state.prefs.autoBreak);
    syncSoundLayerChips();
    syncTimerUI();

    // 恢复未发出的纸条草稿 & 按平台显示快捷键提示
    try {
      const savedDraft = localStorage.getItem(STORAGE_KEYS.draft);
      if (savedDraft) dom.noteInput.value = savedDraft.slice(0, 180);
    } catch {
      // 静默降级
    }
    if (dom.noteHint) {
      const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
      dom.noteHint.textContent = `${isApple ? "⌘↵" : "Ctrl+↵"} 折成纸飞机，收进抽屉`;
    }

    updateNoteCounter();
    bindEvents();

    document.addEventListener("visibilitychange", () => {
      const hidden = document.hidden;
      weatherCanvas.setHidden(hidden);
      sound.setHidden(hidden);
      if (!hidden) applyScene();
    });

    applyScene();
    fetchCityWeather(state.city);

    setInterval(() => {
      if (!document.hidden) applyScene();
    }, 30 * 1000);
    setInterval(() => fetchCityWeather(state.city, true), WEATHER_CACHE_TTL_MS);
  }

  bootstrap();
})();
