// Assemble the test capture and locally generated narration on a common timeline.
const fs = require("node:fs");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const ffmpeg = require("ffmpeg-static");
const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
const scenes = require("./scenes.json");
const dir = ".local/video";
const take = JSON.parse(fs.readFileSync(dir + "/take.json"));
const fps = 10,
  width = 1600,
  height = 900;
const sampleRate = 22050,
  block = (sampleRate * 2) / fps;
const samples = [],
  subtitles = [];
let elapsed = 0;
const output = "submission/Nemo-Walkthrough";
fs.mkdirSync("submission", { recursive: true });
const formatTime = (seconds) =>
  new Date(Math.round(seconds * 1000))
    .toISOString()
    .slice(11, 23)
    .replace(".", ",");
function narration(index) {
  const wav = fs.readFileSync(dir + "/" + index + ".wav");
  if (wav.readUInt32LE(24) !== sampleRate)
    throw Error("Expected 22050 Hz audio");
  const pos = wav.indexOf("data", 36);
  const audio = wav.subarray(pos + 8, pos + 8 + wav.readUInt32LE(pos + 4));
  const count = Math.ceil(audio.length / block) + 8;
  samples.push(
    Buffer.alloc(block * 3),
    audio,
    Buffer.alloc((count - 3) * block - audio.length),
  );
  const words = scenes[index][3].split(" ");
  const lines = Math.ceil(words.length / 11);
  const size = Math.ceil(words.length / lines);
  for (let j = 0; j < words.length; j += size) {
    const start = elapsed + 0.3 + ((j / words.length) * (count - 8)) / fps;
    const end =
      elapsed +
      0.3 +
      ((Math.min(j + size, words.length) / words.length) * (count - 8)) / fps;
    subtitles.push(
      [
        subtitles.length + 1,
        formatTime(start) + " --> " + formatTime(end),
        words.slice(j, j + size).join(" "),
      ].join("\n"),
    );
  }
  elapsed += count / fps;
  return count;
}
GlobalFonts.registerFromPath(
  "node_modules/@expo-google-fonts/manrope/800ExtraBold/Manrope_800ExtraBold.ttf",
  "NemoBold",
);
GlobalFonts.registerFromPath(
  "node_modules/@expo-google-fonts/manrope/600SemiBold/Manrope_600SemiBold.ttf",
  "NemoBody",
);
const canvas = createCanvas(width, height),
  c = canvas.getContext("2d");
function rect(x, y, w, h, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function label(t, x, y, size, color, bold = true, max = 820) {
  c.fillStyle = color;
  c.font = size + "px " + (bold ? "NemoBold" : "NemoBody") + ", Segoe UI";
  c.fillText(t, x, y, max);
}
function backdrop(i) {
  const [section, title, copy] = scenes[i];
  let g = c.createRadialGradient(1225, 360, 80, 1225, 360, 1160);
  g.addColorStop(0, "#255be8");
  g.addColorStop(0.42, "#113578");
  g.addColorStop(1, "#081630");
  rect(0, 0, width, height, 0, g);
  for (let n = 0; n < 4; n++) {
    c.strokeStyle = "#7fb2ff25";
    c.lineWidth = 1.7;
    c.beginPath();
    c.arc(1225, 395, 330 + n * 79, 0, 2 * Math.PI);
    c.stroke();
  }
  for (const [x, y, r] of [
    [975, 140, 8],
    [1454, 722, 11],
    [1530, 182, 6],
    [902, 632, 4],
    [888, 183, 3],
  ]) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = "#60caff52";
    c.fill();
  }
  label("Nemo", 105, 103, 43, "white");
  label("PERSONAL FINANCE COMPANION", 267, 99, 18, "#9eb9e8");
  label(
    String(i + 1).padStart(2, "0") + "    /    " + section.toUpperCase(),
    108,
    245,
    22,
    "#73edda",
  );
  title
    .split("|")
    .forEach((line, n) =>
      label(line, 100, 362 + n * 105, 88, n ? "#84f2e3" : "white"),
    );
  let line = "",
    y = 563;
  c.font = "32px NemoBody, Segoe UI";
  for (const part of copy.split("|")) {
    for (const word of part.split(" ")) {
      if (c.measureText(line + " " + word).width > 765) {
        label(line, 108, y, 32, "#dbe9ff", false);
        line = "";
        y += 48;
      }
      line = (line + " " + word).trim();
    }
    label(line, 108, y, 32, "#dbe9ff", false);
    line = "";
    y += 48;
  }
  label(
    "EXPO WEB PREVIEW    /    FICTIONAL DATA    /    LOCAL INSIGHTS",
    108,
    796,
    17,
    "#a8c3ea",
  );
  for (let j = 0; j < 13; j++)
    rect(108 + j * 56, 825, 47, 5, 2, j < i ? "#69eddb" : "#335386");
  c.shadowBlur = 55;
  c.shadowColor = "#020c28ab";
  c.shadowOffsetY = 19;
  rect(1028, 29, 394, 842, 42, "#050f26");
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  rect(1031, 32, 388, 836, 39, "#6e93d7");
  rect(1033, 34, 384, 832, 38, "#08132c");
}
async function compose() {
  if (take.length !== scenes.length)
    throw Error("Complete the test recording first.");
  const durations = scenes.map((_, i) => narration(i));
  fs.writeFileSync(dir + "/voice.pcm", Buffer.concat(samples));
  fs.writeFileSync(output + ".srt", subtitles.join("\n\n") + "\n");
  const encoder = spawn(
    ffmpeg,
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      "1600x900",
      "-r",
      String(fps),
      "-i",
      "pipe:0",
      "-f",
      "s16le",
      "-ar",
      "22050",
      "-ac",
      "1",
      "-i",
      dir + "/voice.pcm",
      "-i",
      output + ".srt",
      "-map",
      "0:v",
      "-map",
      "1:a",
      "-map",
      "2:s",
      "-vf",
      "fps=30,fade=t=out:st=" + (elapsed - 0.5) + ":d=0.5",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "veryfast",
      "-crf",
      "18",
      "-threads",
      "4",
      "-c:a",
      "aac",
      "-af",
      "loudnorm=I=-16:TP=-1.5:LRA=8",
      "-ar",
      "44100",
      "-b:a",
      "128k",
      "-c:s",
      "mov_text",
      "-metadata:s:s:0",
      "language=eng",
      "-movflags",
      "+faststart",
      output + ".mp4",
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const finished = once(encoder, "close");
  for (const [i, scene] of take.entries()) {
    console.log(i, scene.frames.length, durations[i]);
    backdrop(i);
    let last = -1,
      im;
    const count = durations[i];
    for (let n = 0; n < count; n++) {
      const t = n / (count - 1),
        idx = Math.min(
          scene.frames.length - 1,
          Math.floor(t * scene.frames.length),
        );
      if (last !== idx) {
        im = await loadImage(dir + "/" + scene.frames[idx].file);
        last = idx;
      }
      c.save();
      c.beginPath();
      c.roundRect(1037, 44, 376, 812, 30);
      c.clip();
      c.drawImage(im, 1037, 44, 376, 812);
      c.restore();
      rect(108 + i * 56, 825, 47 * t, 5, 2, "#69eddb");
      if (n === Math.floor(count * 0.7))
        fs.writeFileSync(
          dir + "/scene" + i + ".png",
          canvas.toBuffer("image/png"),
        );
      if (!encoder.stdin.write(canvas.data()))
        await once(encoder.stdin, "drain");
    }
  }
  encoder.stdin.end();
  const [code] = await finished;
  if (code) throw Error("FFmpeg failed with " + code);
  console.log("Encoded", elapsed, "seconds");
}
compose().catch((e) => {
  console.error(e);
  process.exit(1);
});
