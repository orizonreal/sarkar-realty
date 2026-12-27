/**
 * Sara's face in the chat window: one quiet loop, and four short expressions that each play once.
 *
 * - Nothing is downloaded before the chat opens. Idle comes first, the others only when they are needed.
 * - A new clip fades in over the old one, and only once it can play, so there is never an empty frame.
 * - Expressions keep 8 seconds between them. One that comes too soon is dropped, never saved for later.
 * - Still pictures are used while a clip cannot play: a failed download, blocked autoplay, reduced motion, data saver.
 */
export type Mood = "idle" | "curious" | "thinking" | "happy" | "caring";

const FADE = 400;
/** Quiet time after one expression before the next. */
const GAP = 8_000;
/** Without any activity for this long she becomes a still picture. */
const REST = 20_000;
/** A clip that is this slow shows its still picture meanwhile, and is given up after LOST. */
const SLOW = 1_200;
const LOST = 8_000;
/** Some Safari versions say they can play webm and then wait for ever. After this long the mp4 is tried instead. */
const STUCK = 2_500;
/** How long a still expression stays. */
const HOLD = 4_000;

export interface Sara {
  /** The chat window opened or closed. */
  open: (open: boolean) => void;
  /** `now` is for a confirmed enquiry or an error, which do not wait for the 8 seconds. */
  feel: (mood: Exclude<Mood, "idle">, now?: boolean) => void;
  /** The buyer did something. */
  active: () => void;
  destroy: () => void;
}

export const saraFile = (mood: Mood, type: "webm" | "mp4" | "still") => `/sara/sara-${mood}${type === "still" ? "-still.jpg" : `.${type}`}`;

export function createSara(stage: HTMLElement): Sara {
  const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const lessData = matchMedia("(prefers-reduced-data: reduce)");
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const clips = new Map<Mood, HTMLVideoElement>();
  const stills = new Map<Mood, HTMLImageElement>();
  let opened = false;
  /** The browser refused to start a clip by itself, as iPhones do in Low Power Mode. */
  let refused = false;
  let webm = true;
  let resting = false;
  let mood: Mood = "idle";
  /** The moment from which the next expression may start. */
  let freeAt = 0;
  /** Goes up with every change, so that a late clip knows it is no longer wanted. */
  let turn = 0;
  let top: HTMLElement | null = null;
  let z = 0;
  let fading = 0;
  let restTimer = 0;
  let holdTimer = 0;

  const stillOnly = () => refused || lessMotion.matches || lessData.matches || Boolean(connection?.saveData);
  const awake = () => opened && !document.hidden;
  const report = () => {
    stage.dataset.mood = resting ? "rest" : mood;
    stage.dataset.showing = top instanceof HTMLVideoElement ? "clip" : "still";
  };

  const still = (m: Mood) => {
    let el = stills.get(m);
    if (!el) {
      el = new Image(480, 480);
      el.alt = "";
      el.src = saraFile(m, "still");
      el.dataset.face = `${m}-still`;
      el.style.opacity = "0"; // until show()
      stage.append(el);
      stills.set(m, el);
    }
    return el;
  };
  const clip = (m: Mood) => {
    let el = clips.get(m);
    if (!el) {
      el = document.createElement("video");
      el.muted = true;
      el.defaultMuted = true;
      el.playsInline = true;
      el.setAttribute("playsinline", "");
      el.loop = m === "idle";
      el.preload = "auto";
      el.tabIndex = -1;
      el.disablePictureInPicture = true;
      el.dataset.face = m;
      el.style.opacity = "0"; // until show()
      for (const type of webm ? (["webm", "mp4"] as const) : (["mp4"] as const)) {
        const source = document.createElement("source");
        source.src = saraFile(m, type);
        source.type = `video/${type}`;
        el.append(source);
      }
      stage.append(el);
      clips.set(m, el);
    }
    return el;
  };
  const forget = (m: Mood) => {
    const el = clips.get(m);
    if (!el || el === top) return;
    clips.delete(m);
    el.remove();
  };

  /** True once the clip can play, false when it cannot be loaded. */
  const ready = (m: Mood, el: HTMLVideoElement) =>
    new Promise<boolean>((done) => {
      if (el.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) return done(true);
      const last = el.lastElementChild!;
      const end = (ok: boolean) => {
        clearTimeout(timer);
        clearTimeout(stuck);
        el.removeEventListener("canplay", good);
        el.removeEventListener("error", bad);
        last.removeEventListener("error", bad);
        done(ok);
      };
      const good = () => end(true);
      const bad = () => end(false);
      const timer = setTimeout(bad, LOST);
      const stuck = setTimeout(() => {
        webm &&= el.readyState > HTMLMediaElement.HAVE_NOTHING;
        // Nothing has arrived, and the mp4 has not been tried yet
        if (el.readyState > HTMLMediaElement.HAVE_NOTHING || el.children.length < 2) return;
        el.src = saraFile(m, "mp4");
        el.load();
      }, STUCK);
      el.addEventListener("canplay", good);
      el.addEventListener("error", bad);
      last.addEventListener("error", bad); // the mp4, after the webm has failed too
    });

  /** Fades one picture or clip in over whatever is showing. */
  const show = (el: HTMLElement) => {
    if (el === top) return;
    el.style.transition = "none";
    el.style.opacity = "0";
    el.style.zIndex = String(++z);
    void el.offsetWidth;
    el.style.transition = "";
    el.style.opacity = "1";
    top = el;
    report();
    clearTimeout(fading);
    // What lies underneath is only put away once it is fully covered
    fading = window.setTimeout(() => {
      for (const other of [...clips.values(), ...stills.values()]) {
        if (other === top) continue;
        other.style.opacity = "0";
        if (other instanceof HTMLVideoElement) other.pause();
      }
    }, FADE + 60);
  };
  /** Starts a clip and shows it. False when the browser or the network does not allow it. */
  const start = async (m: Mood, mine: number) => {
    const el = clip(m);
    if (!(await ready(m, el))) {
      forget(m);
      return false;
    }
    if (mine !== turn || !awake()) return true;
    if (m !== "idle") el.currentTime = 0;
    try {
      await el.play();
    } catch (e) {
      if (mine !== turn) return true;
      if (e instanceof DOMException && e.name === "NotAllowedError") refused = true;
      return false;
    }
    if (mine === turn) show(el);
    else if (el !== top) el.pause();
    return true;
  };

  const idle = async () => {
    const mine = ++turn;
    clearTimeout(holdTimer);
    mood = "idle";
    report();
    if (!stillOnly() && !resting && (await start("idle", mine))) return;
    const el = await loaded("idle");
    if (mine === turn) show(el);
  };
  /** A still picture, once it has arrived. */
  const loaded = async (m: Mood) => {
    const el = still(m);
    await el.decode().catch(() => {});
    return el;
  };

  const active = () => {
    clearTimeout(restTimer);
    if (!awake()) return;
    restTimer = window.setTimeout(() => {
      if (mood !== "idle") return active();
      resting = true;
      idle();
    }, REST);
    if (resting) {
      resting = false;
      if (mood === "idle") idle();
    }
  };

  const feel: Sara["feel"] = async (next, now = false) => {
    if (!awake() || (!now && performance.now() < freeAt)) return;
    const mine = ++turn;
    clearTimeout(holdTimer);
    resting = false;
    mood = next;
    freeAt = Infinity;
    active();
    report();
    const finish = () => {
      if (mine !== turn) return;
      freeAt = performance.now() + GAP;
      idle();
    };
    let playing = false;
    const picture = async () => {
      const el = await loaded(next);
      if (mine === turn && !playing) show(el);
    };
    if (!stillOnly()) {
      const slow = setTimeout(picture, SLOW);
      playing = await start(next, mine);
      clearTimeout(slow);
      if (mine !== turn) return;
      if (playing) {
        const el = clip(next);
        el.addEventListener("ended", finish, { once: true });
        // In case the browser stops it half way
        holdTimer = window.setTimeout(finish, (el.duration || 8) * 1000 + 3_000);
        return;
      }
    }
    await picture();
    if (mine === turn) holdTimer = window.setTimeout(finish, HOLD);
  };

  /** Closed, or on a hidden tab: everything stops. When she is back she simply carries on being idle. */
  const wake = () => {
    if (awake()) {
      resting = false;
      active();
      idle();
      return;
    }
    turn++;
    clearTimeout(restTimer);
    clearTimeout(holdTimer);
    if (mood !== "idle") freeAt = performance.now() + GAP;
    mood = "idle";
    for (const el of clips.values()) el.pause();
    report();
  };
  const settings = () => awake() && mood === "idle" && idle();
  document.addEventListener("visibilitychange", wake);
  lessMotion.addEventListener("change", settings);

  return {
    open: (value) => {
      if (opened === value) return;
      opened = value;
      wake();
    },
    feel,
    active,
    destroy: () => {
      opened = false;
      turn++;
      for (const t of [fading, restTimer, holdTimer]) clearTimeout(t);
      document.removeEventListener("visibilitychange", wake);
      lessMotion.removeEventListener("change", settings);
      for (const el of clips.values()) el.pause();
      stage.replaceChildren();
    },
  };
}
