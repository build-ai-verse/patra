# Product walkthrough (long-form, LinkedIn + YouTube)

`Walkthrough` composition, 1920×1080, 113 s, with music + SFX.

```bash
npm run render:walkthrough   # out/patra-walkthrough.mp4 + out/walkthrough-thumbnail.jpg
```

**Upload `out/patra-walkthrough-upload.mp4`**: the same video with audio loudness-normalised to -14 LUFS
(the level LinkedIn / YouTube play at), made with:
`ffmpeg -i out/patra-walkthrough.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k out/patra-walkthrough-upload.mp4`

Source: `src/walkthrough/Walkthrough.tsx` (scenes) and `src/walkthrough/ui.tsx` (browser, camera, cursor, fields).
The product UI is rebuilt in the video, but every document is rendered by the app's own templates, so the
biodata and resumes look exactly like the real PDFs.

## Storyboard

| Time | Scene | What happens |
|---|---|---|
| 0:00 | Hook | "Every Indian family needs a marriage biodata… yet most still fight with Word for hours." A frozen `biodata_FINAL_v7 (2).docx`, then "There's a better way." |
| 0:08 | Brand | Patra™ logo, tagline, the 5-chapter agenda |
| 0:12 | 01 Pick a template | Landing page, scroll to the 4 templates, click Royal Heritage |
| 0:20 | 02 Fill your details | Sample content replaced by typing (name, photo, DOB, place, education, job), the rest sped up, zoom into the live preview |
| 0:36 | 03 Make it yours | Radha Krishna symbol, 3 colour themes, one click to हिन्दी (details auto-translated) |
| 0:48 | 04 Pay & download | Download → checkout (email + mobile typed) → UPI QR sheet → phone approves with PIN → **Payment successful** + confetti → PDF generated → download bubble + email notification → clean PDF reveal |
| 1:12 | 05 Resume + ATS | Ready-made profile picker (Software Engineer → Python + AI → Experienced), name replaced, ATS score counts up (real score from `src/lib/ats.ts`), switch to Modern Sidebar |
| 1:32 | Recap | 6 reasons tiles |
| 1:40 | CTA | URL, prices, "Link in the description" |

**Identity:** everyone on screen is fictional: Ananya Iyer (biodata), Kabir Malhotra (resume), `@example.com`
emails, `+91 90000 …` numbers, `pay_DEMO…` payment ID, `ananya@okdemo` UPI ID. The payment sheet carries a
"DEMO · SIMULATED PAYMENT" tag, a caption says the real checkout runs on Razorpay, and the end card says all
names and the payment are fictional. No real UPI app or bank branding is shown.

**Prices** come from `src/lib/templates.ts` (₹10 biodata, ₹50/₹100 resumes). If the free launch offer is still
on in production, either switch it off before posting or tell viewers in the post text that downloads are free
for now.

## Audio (why it sounds the way it does)

`public/audio/music-walkthrough.wav`, synthesized by `scripts/make-audio.mjs` (original, no Content ID risk).
120 BPM in D major, 1 bar = 2 s = 60 frames, so every scene cut lands on a downbeat.

- **Hook (bars 0-3):** minor chords, a clock-tick hi-hat and sparse piano: mild tension that matches the Word pain.
- **Brand reveal (bar 4):** riser → impact → major key. The relief moment.
- **Groove (bars 4-23):** warm, optimistic pop pulse with a plucked arpeggio: confident, "this is easy".
- **Payment (bars 24-30):** drums drop to a heartbeat kick and ticking 8ths, arpeggio builds. Keeps attention through the part people worry about.
- **Payment success (bar 31):** riser + full drop exactly on the success tick, with a bright chime and confetti. This is the emotional peak: payment = reward, not risk.
- **Recap (bars 46-49):** lighter, so the 6 tiles read calmly; **finale (50-54):** lifted melody and a resolved ring-out under the URL.
- **SFX:** soft mouse clicks, keyboard typing, a temple bell on the divine symbol, pops on colour swaps, UPI PIN ticks, success chime, email "notify". Small, satisfying feedback sounds make a screen demo feel real and keep sound-on viewers engaged.

The video is fully understandable on mute (LinkedIn autoplays muted): every step has a chapter title and a caption.

## LinkedIn post (copy-paste)

> Upload the MP4 natively (don't paste a YouTube link: native video gets far more reach). Add
> `out/walkthrough-thumbnail.jpg` as the cover and upload captions if you record a voice-over.

```
Every Indian family needs a marriage biodata. Every job seeker needs a resume that gets past the ATS.

Most still spend hours fighting with Word.

So I built Patra™: pick a template, type your details, watch the design build itself, pay ₹10 by UPI and get a print-ready PDF in your inbox. Under 5 minutes, start to finish.

Here's the full 2-minute walkthrough, including checkout 👇

What's inside:
→ Live preview as you type
→ One-click English ↔ हिन्दी (details auto-translated)
→ 5 divine symbols, 20 colour themes
→ Secure UPI / cards (Razorpay), PDF on email instantly
→ Ready-made resume profiles (Python, Java, UI + AI, Accounting) with a built-in ATS score
→ No signup, no app

It's live: patra.build-ai-verse.com

I'd love your honest feedback, and if you know someone making a biodata or job-hunting this month, please share it with them 🙏

(Everyone shown in the demo is fictional and the payment is simulated.)

#BuildInPublic #IndianStartups #MadeInIndia #ResumeTips #JobSearch #Bootstrapping
```

First comment (post it yourself right after publishing): `Try it here: https://patra.build-ai-verse.com`
(LinkedIn shows posts with outbound links to fewer people, so keep the link out of the main text, or in both
if you'd rather be safe).

## YouTube

**Title (pick one):**
- `Make a Marriage Biodata & ATS Resume in 5 Minutes (Full Demo, English + Hindi)`
- `Shaadi Biodata Maker + Resume Builder: Full Walkthrough with UPI Payment | Patra`

**Description:**
```
Create a beautiful marriage biodata (English or हिन्दी) or an ATS-friendly resume in under 5 minutes.
Live preview free, pay only when you download (biodata from ₹10), PDF delivered instantly to your email.

👉 Try it: https://patra.build-ai-verse.com

Chapters
0:00 Why Word biodata & resumes waste hours
0:12 Pick a template and fill your details
0:36 Personalise: divine symbol, colours, Hindi
0:48 Secure UPI payment & instant PDF
1:12 Ready-made resume profiles + ATS score
1:32 Why Patra & how to start

All names, numbers and the payment shown are fictional (demo). Real payments are processed securely by Razorpay.

#biodata #marriagebiodata #resume #atsresume #resumebuilder #hindi
```

**Tags:** marriage biodata, biodata format, biodata for marriage, shaadi biodata, biodata in hindi, resume
builder, ATS resume, ATS score checker, resume for freshers, python developer resume, CA resume

**Thumbnail:** `out/walkthrough-thumbnail.jpg` (1280×720).

## Optional voice-over script (~110 s, read calmly over the music)

> 0:00 Every Indian family needs a marriage biodata. Every job seeker needs a resume that gets past the ATS.
> Yet most of us still fight with Word for hours. There's a better way.
> 0:08 This is Patra.
> 0:12 Open the website, no signup and no app, and pick a template.
> 0:20 It starts with sample content. Just type over it. Add a photo. Watch the biodata design itself as you type.
> 0:36 Choose a divine symbol, pick a colour, and with one click switch the whole biodata to Hindi. Your details are translated too.
> 0:48 Happy with it? Click download, enter your email, and pay by UPI. Approve it on your phone, and it's done.
> Your PDF downloads instantly, and a copy lands in your inbox. Blank page to PDF in under five minutes.
> 1:12 Job hunting? Start from a ready-made profile for your role and experience, replace the details, and check your ATS score right there.
> 1:32 Fast, secure, bilingual, and you only pay when you download.
> 1:40 Try it today at patra.build-ai-verse.com. Link in the description.
