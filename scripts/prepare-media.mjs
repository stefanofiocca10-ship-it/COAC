import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "Materiale per sito internet");
const outDir = path.join(root, "contenuti", "uploads");
fs.mkdirSync(outDir, { recursive: true });

const images = [
  ["IMG_1365.jpg", "lago-alpino.jpg"],
  ["IMG_4293.jpg", "fienagione.jpg"],
  ["F8CE1AC3-503D-4BA9-8945-5338985D6A32.JPG", "valle.jpg"],
  ["IMG_6326.JPG", "cappella.jpg"],
  ["IMG_6316.JPG", "festa.jpg"],
  ["IMG_1733.jpg", "polenta.jpg"],
  ["IMG_0965.jpg", "ruscello.jpg"],
  ["IMG_6304.JPG", "tavoli.jpg"],
  ["IMG_6300.JPG", "gazebo.jpg"],
  ["IMG_2051.jpg", "abeti.jpg"],
  ["IMG_0171.jpg", "bosco-muschio.jpg"],
  ["IMG_5925.jpg", "paesaggio-1.jpg"],
  ["IMG_5928.JPG", "paesaggio-2.jpg"],
  ["IMG_20200517_122622.jpg", "paesaggio-3.jpg"],
  ["IMG_6306.JPG", "paesaggio-4.jpg"],
  ["IMG_6308.JPG", "paesaggio-5.jpg"],
  ["IMG_6309.JPG", "paesaggio-6.jpg"],
  ["IMG_6310.JPG", "paesaggio-7.jpg"],
  ["IMG_6312.JPG", "paesaggio-8.jpg"],
  ["IMG_6314.JPG", "paesaggio-9.jpg"],
  ["IMG_6319.JPG", "paesaggio-10.jpg"],
  ["IMG_6325.JPG", "paesaggio-11.jpg"],
  ["IMG_6327.JPG", "paesaggio-12.jpg"],
];

const videos = [
  ["DJI_0553.MP4", "volo-1.mp4"],
  ["DJI_0554.MP4", "volo-2.mp4"],
  ["2clip.mp4", "video-territorio.mp4"],
];

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, { stdio: ["ignore", "inherit", "inherit"] });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
  });
}

async function prepareImage(srcName, destName) {
  const dest = path.join(outDir, destName);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 50_000) {
    console.log("foto già in alta definizione", destName);
    return;
  }
  const src = path.join(srcDir, srcName);
  if (!fs.existsSync(src)) {
    console.warn("manca", srcName);
    return;
  }
  await sharp(src)
    .rotate()
    .resize({ width: 4096, height: 4096, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(dest);
  const mb = (fs.statSync(dest).size / 1024 / 1024).toFixed(2);
  console.log("foto", destName, mb, "MB");
}

async function prepareVideo(srcName, destName) {
  const dest = path.join(outDir, destName);
  const src = path.join(srcDir, srcName);
  if (!fs.existsSync(src)) {
    console.warn("manca", srcName);
    return;
  }
  console.log("comprimo", srcName, "→", destName);
  const tmp = `${dest}.tmp.mp4`;
  await run([
    "-y",
    "-i",
    src,
    "-map",
    "0:v:0",
    "-map",
    "0:a:0?",
    "-vf",
    "fps=30",
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "18",
    "-maxrate",
    "12M",
    "-bufsize",
    "24M",
    "-pix_fmt",
    "yuv420p",
    "-profile:v",
    "high",
    "-level",
    "4.1",
    "-c:a",
    "aac",
    "-b:a",
    "160k",
    "-movflags",
    "+faststart",
    tmp,
  ]);
  fs.renameSync(tmp, dest);
  const mb = (fs.statSync(dest).size / 1024 / 1024).toFixed(1);
  console.log("video", destName, mb, "MB");
}

for (const [src, dest] of images) {
  await prepareImage(src, dest);
}
for (const [src, dest] of videos) {
  await prepareVideo(src, dest);
}
console.log("materiale pronto");
