import express from "express";
import ytdl from "@distube/ytdl-core";
import * as SoundCloud from "soundcloud-scraper";

const app = express();

async function resolveYouTube(url) {
  const info = await ytdl.getInfo(url);
  const fmt = ytdl.filterFormats(info.formats, "audioonly")[0];
  if (!fmt?.url) throw new Error("Kein Audio-Format gefunden");
  return { direct: fmt.url, title: info.videoDetails?.title || "YouTube" };
}

async function resolveSoundCloud(url) {
  const track = await SoundCloud.getSongInfo(url);
  if (!track?.streamURL) throw new Error("Kein Stream gefunden");
  return { direct: track.streamURL, title: track.title || "SoundCloud" };
}

app.get("/resolve", async (req, res) => {
  try {
    const url = req.query.url;
    if (!url) return res.status(400).json({ error: "Keine URL angegeben" });
    if (/youtu\.be|youtube\.com/.test(url)) return res.json(await resolveYouTube(url));
    if (/soundcloud\.com/.test(url)) return res.json(await resolveSoundCloud(url));
    res.status(400).json({ error: "Nicht unterstützte Plattform" });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

app.listen(10000, () =>
  console.log("✅ Resolver läuft auf Port 10000")
);
