let ctx = null;
let wakeLock = null;

export function beep(freq = 880, ms = 150) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.15;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + ms / 1000);
  } catch (e) {
    /* ignoré */
  }
}

export function vibrate(pattern = [200, 100, 200]) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (e) {
    /* ignoré */
  }
}

export async function keepAwake() {
  try {
    if (navigator.wakeLock) wakeLock = await navigator.wakeLock.request('screen');
  } catch (e) {
    /* ignoré */
  }
}

export async function releaseAwake() {
  try {
    if (wakeLock) await wakeLock.release();
  } catch (e) {
    /* ignoré */
  }
  wakeLock = null;
}
