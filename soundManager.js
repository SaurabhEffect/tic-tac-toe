import { gameState } from "./gameState.js";

let context;
let master;

function play(notes, wave = "sine") {
  if (!gameState.soundEnabled || !window.AudioContext) return;
  try {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.connect(context.destination);
    }
    if (context.state === "suspended") context.resume().catch(() => {});
    master.gain.value = 0.12;
    notes.forEach((frequency, index) => {
      const start = context.currentTime + index * 0.085;
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = wave;
      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(.001, start);
      envelope.gain.exponentialRampToValueAtTime(1, start + .008);
      envelope.gain.exponentialRampToValueAtTime(.001, start + .25);
      tone.connect(envelope).connect(master);
      tone.start(start);
      tone.stop(start + .26);
    });
  } catch (error) {
    console.warn("Audio unavailable", error);
  }
}

export const sounds = {
  move: player => play(player === "X" ? [523, 784] : [392, 523], "triangle"),
  click: () => play([561]),
  hint: () => play([784, 988]),
  win: () => play([523,659,784,1047,1319], "triangle"),
  loss: () => play([392,311,262], "triangle"),
  draw: () => play([440,392,440]),
  mute: () => { if (master) master.gain.value = 0; },
};
