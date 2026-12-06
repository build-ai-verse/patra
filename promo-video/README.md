# Patra™ launch promo video

A 22.5-second launch promo built with [Remotion](https://remotion.dev). It renders the **real document templates** from the web app (`../src`), so what people see in the ad is exactly what they get. One source file, two formats:

| File | Size | Use it for |
|---|---|---|
| `out/patra-reel.mp4` | 1080×1920 (9:16) | Instagram Reels, YouTube Shorts, WhatsApp Status, Facebook Reels |
| `out/patra-youtube.mp4` | 1920×1080 (16:9) | Regular YouTube video, website, Facebook feed |
| `out/cover.png` | 1080×1920 | Reel cover image |
| `out/youtube-thumbnail.jpg` | 1280×720 | YouTube thumbnail |

All videos: H.264, 30 fps, no audio (see posting tips).

## Storyboard (Hinglish, for an Indian audience)

| Time | Scene |
|------|-------|
| 0-3 s | Hook: "Shaadi ka biodata abhi bhi Word mein? 😅", a plain Word doc gets a red **BORING** stamp |
| 3-7 s | "Beautiful Biodata sirf 5 minute mein ✨", name types in live and fields fill the Royal Heritage biodata |
| 7-10 s | "Hindi mein bhi! हिन्दी में भी", the English/हिन्दी toggle flips and the biodata turns Hindi |
| 10-13.3 s | "Apna style chuniye", colours cycle and the design flips to Lotus Modern |
| 13.3-16.5 s | "Job-winning Resume", both resume templates fly in, "ATS-friendly" + "FREE ATS score checker" |
| 16.5-19.5 s | 🎉 **LAUNCH OFFER**: ~~₹10~~ **FREE**, "Limited time only", Instant PDF / Email pe copy / No signup |
| 19.5-22.5 s | Logo, **Patra™**, URL pill, "Link in bio" (vertical) / "Link in description" (YouTube) |

In the vertical version, all key text stays above the bottom ~20% of the frame, where Instagram shows the caption and buttons.

## Edit & re-render

```bash
cd promo-video
npm install
npm run studio          # live editor in the browser (http://localhost:3410)
npm run render          # renders all 4 files into out/
npm run render:reel     # or just one of them
npm run render:youtube
```

- Text, timing and layout live in `src/Promo.tsx` (the `SCENES` array at the bottom controls timing). Each scene has a vertical and a landscape layout (`useLandscape()`).
- **When the launch offer ends:** set `LAUNCH_OFFER = false` at the top of `src/Promo.tsx` and re-render. The offer scene switches back to "Download sirf ₹10 se shuru".
- Brand name, price and URL come from `../src/config/site.ts`.
- Renders use port 3420, so they work while the Next.js dev server is running on 3000.

## More shorts

Each short after the launch promo is its own composition in `src/shorts/`. **The full list, plus the idea
backlog, is in [SHORTS.md](SHORTS.md).** Check it before starting a new one so every short stays fresh.

| Short | Render | Output |
|---|---|---|
| #02 "Biodata ki 3 galtiyan" | `npm run render:short02` | `out/short02-biodata-mistakes.mp4` + `out/short02-cover.png` (25 s, with music + SFX) |
| #03 "Aapki shaadi ka VIBE kya hai?" | `npm run render:short03` | `out/short03-vibe-check.mp4` + `out/short03-cover.png` (24 s, with music + SFX) |
| #04 "Recruiter sirf 6 second deta hai" (ready resume profiles) | `npm run render:short04` | `out/short04-resume-paths.mp4` + `out/short04-cover.png` (28 s, with music + SFX) |

## Long-form product walkthrough

| Video | Render | Output |
|---|---|---|
| Full walkthrough with simulated UPI payment (LinkedIn + YouTube) | `npm run render:walkthrough` | `out/patra-walkthrough.mp4` (1920×1080, 113 s, music + SFX) + `out/walkthrough-thumbnail.jpg` |

Storyboard, posting copy, YouTube chapters and a voice-over script: [WALKTHROUGH.md](WALKTHROUGH.md).

Music and sound effects are original, synthesized by `scripts/make-audio.mjs` (`npm run audio`) into `public/audio/`.

### Short #02 posting kit

**YouTube Shorts title** (under 100 chars):

> Biodata bhejne se pehle RUKO ✋ 3 galtiyan jo rishta rok deti hain #shorts

**YouTube Shorts description:**

> Marriage biodata WhatsApp pe bhejne se pehle ye 3 galtiyan zaroor check karo ✋
>
> ❌ Galti #1: Photo hi nahi lagayi 📵
> ✅ Saaf, smiling, recent photo lagaiye
>
> ❌ Galti #2: Janam samay aur kundli details gayab ⏰
> ✅ Date of birth, time of birth, place of birth, rashi / nakshatra aur manglik status likhiye
>
> ❌ Galti #3: Family details adhoori 👨‍👩‍👧
> ✅ Pita, mata, bhai-behen, family type aur native place, sab poora likhiye
>
> ⭐ Bonus tip: shubh shuruaat bhagwan ke naam se 🙏 (Shree Ganesh, Radha Krishna, Shiv Parvati, Vishnu Lakshmi)
>
> Patra pe yeh sab already set hai: beautiful biodata designs, English + हिन्दी, photo upload, live preview aur print-ready PDF.
> 🎉 Launch offer: PDF download FREE (limited time)
>
> 👉 Abhi banaiye: https://patra.build-ai-verse.com
>
> 🔖 Save karo aur family / rishta wale group mein share karo.
>
> #biodata #marriagebiodata #biodatatips #shaadi #rishta #hindibiodata #biodataformat #indianwedding #shorts

**YouTube tags:** marriage biodata, biodata for marriage, biodata mistakes, biodata tips, biodata format, hindi biodata, shaadi biodata, kundli details in biodata, biodata with photo, biodata maker online

**Instagram Reel caption** (cover: `out/short02-cover.png`):

> Biodata bhejne se pehle RUKO ✋ ye 3 galtiyan rishta rok deti hain 🚫
>
> 1️⃣ Photo nahi 📵 → saaf, smiling photo lagao
> 2️⃣ Janam samay / kundli details gayab ⏰ → DOB, time, place, rashi likho
> 3️⃣ Family details adhoori 👨‍👩‍👧 → poori jaankari do
> ⭐ Bonus: shubh shuruaat bhagwan ke naam se 🙏
>
> Patra pe yeh sab already set hai, English + हिन्दी, PDF FREE (launch offer) 🎉
> 👉 patra.build-ai-verse.com (link in bio)
>
> 🔖 Save karo · 📲 Rishta wale group mein share karo
>
> #biodata #marriagebiodata #biodatatips #shaadi #rishta #hindibiodata #indianwedding #arrangedmarriage #shaadiseason #madeinindia

**Pinned comment (YouTube) / first comment (Instagram):**

> Aapke biodata pe kaunsa bhagwan? 🙏 Comment karo: Ganesh ji, Radha Krishna, Shiv Parvati ya Vishnu Lakshmi 👇

### Short #03 posting kit

**YouTube Shorts title** (under 100 chars):

> Aapki shaadi ka VIBE kya hai? 🎨 1, 2, 3, 4 ya 5? Comment karo 👇 #shorts

**YouTube Shorts description:**

> Ek hi biodata, 5 alag vibes ✨ Aapka number kaunsa? Comment mein batao 👇
>
> 1️⃣ Shahi Mahal 👑 (Maroon): royal, regal, rajwada
> 2️⃣ Chandni Raat 🌙 (Royal Blue): calm, classy, dreamy
> 3️⃣ Mehendi Morning 🌿 (Emerald): fresh, gharelu, pyaara
> 4️⃣ Diyon ki Roshni 🪔 (Terracotta): warm, traditional, shubh
> 5️⃣ Sangeet Night 💃 (Purple): fun, filmy, full dhamaal
>
> Patra pe apna marriage biodata banaiye, apni shaadi ke vibe wale colour mein. English + हिन्दी, photo upload, live preview aur print-ready PDF. Lotus template ke 5 aur colours bhi hain 🌸
> 🎉 Launch offer: PDF download FREE (limited time)
>
> 👉 Abhi banaiye: https://patra.build-ai-verse.com
>
> 🔖 Save karo aur jiski shaadi hone wali hai usse share karo.
>
> #biodata #marriagebiodata #shaadi #weddingvibes #rishta #hindibiodata #biodataformat #indianwedding #shorts

**YouTube tags:** marriage biodata, biodata for marriage, biodata design, colourful biodata, biodata format, hindi biodata, shaadi biodata, wedding theme colours, biodata maker online, free biodata maker

**Instagram Reel caption** (cover: `out/short03-cover.png`):

> Aapki shaadi ka VIBE kya hai? 🎨 Biodata bhi wahi rang pehnega ✨
>
> 1️⃣ Shahi Mahal 👑
> 2️⃣ Chandni Raat 🌙
> 3️⃣ Mehendi Morning 🌿
> 4️⃣ Diyon ki Roshni 🪔
> 5️⃣ Sangeet Night 💃
>
> 💬 Comment karo apna number 👇
>
> Patra pe English + हिन्दी biodata, 5 colours, PDF FREE (launch offer) 🎉
> 👉 patra.build-ai-verse.com (link in bio)
>
> 🔖 Save karo · 📲 Jiski shaadi hone wali hai usse tag karo
>
> #biodata #marriagebiodata #shaadi #weddingvibes #rishta #hindibiodata #indianwedding #arrangedmarriage #shaadiseason #weddingaesthetic

**Pinned comment (YouTube) / first comment (Instagram):**

> Mera vote: 1️⃣ Shahi Mahal 👑 Aapka kaunsa? 1, 2, 3, 4 ya 5 👇

### Short #04 posting kit

**YouTube Shorts title** (under 100 chars):

> Recruiter sirf 6 second deta hai 👀 Ready resume: Python, Java, UI + AI, Accountant #shorts

**YouTube Shorts description:**

> Recruiter aapka resume sirf 6 second dekhta hai ⏱️ Toh pehli nazar mein impress karna zaroori hai 😎
>
> Patra pe ab 8 READY resume profiles hain, poori details pehle se bhari hui. Bas apna path chuno 👇
>
> 💻 Software Engineer (sab mein AI skills 🤖)
> 🐍 Python + AI: RAG chatbot, LLM apps, ML
> ☕ Java + AI: Spring Boot, microservices, Spring AI
> 🎨 UI / Frontend + AI: React, Next.js, AI chat UI
>
> 🧾 Accounting & Finance
> 📗 Entry level: B.Com / CA Inter, Tally, GST, articleship
> 📘 Experienced: CA, Ind AS, SAP S/4HANA, audit, FP&A
>
> 🎓 Har profile ka Entry level (fresher) aur 🏆 Experienced version
> ✅ Sab ATS score 100/100 (hamare free ATS checker pe)
> ✏️ Naam aur details badlo → PDF download
>
> 👉 Resume Maker → "Start from a ready profile": https://patra.build-ai-verse.com/resume-maker
> 🎉 Launch offer: PDF download FREE (limited time)
>
> 🔖 Save karo aur job dhundh rahe dost ko bhejo.
>
> #resume #resumetips #fresherjobs #softwareengineer #python #java #frontenddeveloper #accountant #CA #atsresume #jobsearch #naukri #shorts

**YouTube tags:** resume for freshers, software engineer resume, python developer resume, java developer resume, frontend developer resume, ui developer resume, AI skills resume, accountant resume, CA resume, fresher resume format, experienced resume format, ATS friendly resume, resume template free, resume maker online

**Instagram Reel caption** (cover: `out/short04-cover.png`):

> Recruiter sirf 6 second deta hai 👀 Aapka resume pass hoga?
>
> 8 ready resume profiles, poori details pehle se bhari 👇
> 🐍 Python + AI · ☕ Java + AI · 🎨 UI + AI · 🧾 Accountant / CA
> 🎓 Entry level + 🏆 Experienced, sab ATS 100/100 ✅
>
> Naam badlo, details badlo, PDF download 📄
> 👉 patra.build-ai-verse.com (link in bio) → Resume Maker
>
> 🔖 Save karo · 📲 Job dhundh rahe dost ko tag karo
>
> #resume #resumetips #fresherjobs #softwareengineer #python #java #frontenddeveloper #accountant #CA #atsresume #jobsearch #careertips

**Pinned comment (YouTube) / first comment (Instagram):**

> Aapka path kaunsa? 🐍 Python, ☕ Java, 🎨 UI ya 🧾 Accounting? Comment karo, agla video usi pe 👇

**Deep links** (open a profile directly): `/create/resume-classic?preset=se-python-entry`, `se-python-experienced`,
`se-java-entry`, `se-java-experienced`, `se-ui-entry`, `se-ui-experienced`, `acc-entry`, `acc-experienced`.

## Posting tips

**Audio:** the videos are silent on purpose. Add a trending song from Instagram's audio library (better reach than embedded music). On YouTube, use a track from the free YouTube Audio Library in YouTube Studio's editor.

### Instagram Reel (`patra-reel.mp4` + `cover.png`)

> Shaadi ka biodata ho ya naukri ka resume, ab banaiye **5 minute mein** ✨
> 💍 Beautiful marriage biodata designs, English + हिन्दी
> 💼 ATS-friendly resumes + FREE ATS score checker
> 🎨 5 colours · photo upload · live preview
> 🎉 **Launch offer: PDF download FREE** (limited time)
>
> 👉 patra.build-ai-verse.com (link in bio)
>
> #biodata #marriagebiodata #hindibiodata #shaadi #rishta #indianwedding #resume #resumetips #jobsearch #naukri #freshers #cv #madeinindia #ThakurVentures

### YouTube Shorts (`patra-reel.mp4`)

- **Title:** Shaadi Biodata 5 minute mein, FREE (English + Hindi) #shorts
- **Description:** use the Instagram caption above; replace "link in bio" with the full link `https://patra.build-ai-verse.com`.

### YouTube (`patra-youtube.mp4` + `youtube-thumbnail.jpg`)

- **Title:** Marriage Biodata Maker Online FREE | Hindi & English Biodata + ATS Resume in 5 Minutes | Patra
- **Description:**

> Create a beautiful marriage biodata or a job-winning, ATS-friendly resume in 5 minutes, free during our launch offer.
>
> 👉 Start now: https://patra.build-ai-verse.com
>
> ✅ Royal Heritage & Lotus Modern biodata designs, 5 colours each
> ✅ English + हिन्दी biodata, switch in one click
> ✅ Divine symbols: Shree Ganesh, Radha Krishna, Shiv Parvati and more
> ✅ Photo upload and live preview
> ✅ ATS-friendly resume templates + free ATS score checker
> ✅ Print-ready PDF, instantly and on email
>
> 🎉 Launch offer: PDF downloads are FREE for a limited time.
>
> #marriagebiodata #biodata #hindibiodata #resume #atsresume

- **Tags:** marriage biodata, biodata format, biodata for marriage, hindi biodata, shaadi biodata, biodata maker, resume maker, ats resume, free resume builder, cv maker india

> Licensing note: Remotion is free for individuals and companies with up to 3 employees; larger companies need a Remotion company license.
