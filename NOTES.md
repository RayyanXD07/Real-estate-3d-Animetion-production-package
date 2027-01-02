# Survivor's Row: session notes

Channel: https://youtube.com/@survivorsrow

## Style (from 4 cover images and 3 transcripts, 25 December 2026)
- Vertical Shorts, rounded 3D cartoon characters.
- Hindi audio, Hinglish on-screen captions, white text with the key word in yellow.
- Characters: boy (spiky black hair, yellow top); Mummy (long black hair, red bindi, glasses on head, pink top). Naani and Papa are mentioned.
- Structure: relatable desi situation, escalation, twist, comment question in the description.
- Earlier uploads include true-story and "what if" Shorts.

## Latest 4 (view totals on 25 December 2026)
| Video | ID | Published (UTC) | Length | Views | Likes | Comments |
|---|---|---|---|---|---|---|
| Kitna Bada Ho Gaya | CqoT6BNK4wY | 24 Dec | 20s | 33,700 | 61 | 5 |
| Ice Cream Dabba | BUr30TjZUMo | 22 Dec | 41s | 4,130 | 24 | 7 |
| Mummy Ka "Woh" | eOQmB2jqtB4 | 21 Dec | 34s | 3,138 | 29 | 10 |
| Mummy Ki Chappal | pka8RRQHAOw | 20 Dec | 49s | 2,774 | 19 | 8 |

## Still unknown
- Animation tool and voice tool
- The boy's name
- Instagram link

## Quality bar for new videos (creator's words, summarised)
- Concept is clear from the hook itself.
- Proper story with a payoff.
- Natural, human-sounding voices.
- Check voice, animation, engagement, hook and concept carefully.

## "Kitna Bada Ho Gaya" script pattern (from auto transcript)
1. Hook: a relative says the familiar line.
2. Rule: every time they say it, he really grows.
3. Escalation: taller, water tank, "Mummy mujhe neeche utaaro", whole family says it, moon.
4. Reversal: "Haay Ram kitna dubla ho gaya", he shrinks to 4 kg and asks "Ab theek hai?"
5. Loop: he opens the door, another aunty has her arms out, and the video restarts on "Arey!".

## Frame-by-frame findings (from the two MP4 files)
| | Kitna Bada (33.7K) | Ice Cream Dabba (4.1K) |
|---|---|---|
| Length | 19.7s | 40.5s |
| First big visual | starts at 0.3s, done by 0.6s | rajma close-up at about 2.1s |
| Average shot | about 1.5s | about 2.4s |
| Captions | big, 2 to 4 words at a time | small, whole sentence at once |
| Counter | height, changes 4 ft to 3,84,400 km, then weight | "Ice cream found: 0", never changes |
| Ending | loops into the start | 2.5s black end card |

## Rules for new videos
- 12 to 18 seconds (was 18 to 25 until 27 December, see "Why views stop at about 34K"), one idea that can be seen on mute.
- First frame is a wide, sharp shot: people and place visible, no face close-up, no blur or white flash in the first second.
- Visual change inside the first second.
- Small captions (56px, creator's request), a few words at a time. Never show the punchline before the picture does.
- A counter that keeps changing.
- New location or bigger scale at each step.
- Last shot leads back into the first shot. No black end card.
- Audio around -14 LUFS, music under the whole video.

## Production setup (rebuilt here)
- `roti-test/`: 3D scene in Three.js. Order: `lip.py`, `mix.py`, `node render.js all`, `build.sh`. Run `npm i` first; `lip.py` and `mix.py` need numpy.
- `voices/`: boy and Mummy voice samples taken from the two published videos, and `make_voice.py`, which copies them with Chatterbox. vidIQ voices were rejected.
- Boy: soft, childish, cute. Mummy: a little strict but sweet.
- The original voice tool is still not confirmed. Kokoro, Piper and Edge voices did not match.

## House style, version 2 (roti-test/direct.js)
- Method matches `artemnovitckii/claude-animation-skills`, folder `zach-d-films` (MIT, Three.js). Probably what the originals were made with; not confirmed.
- Camera: whip in from the side in about 0.2s, keep circling the subject, zoom punch about every half second, slight tilt.
- A new shot about every second. Faces stay fully in frame during zooms.
- Characters: matte, not glossy. Wide-set eyes, thin brows, big oval mouth, tiny hair spikes.
- Captions: Inter Black 92px, thin black outline, 1 to 3 words, yellow key word, pop in over 3 frames, at 72% of the height.
- Voices (Chatterbox copies of the boy and Mummy) approved by the creator.

## Full roti video (roti-test/roti-full.mp4)
- Story: "ek aur roti" -> the pile grows to 100, breaks the ceiling, rises past the clouds (999) -> boy begs -> Mummy says eat quietly -> he eats all 999 -> "Haay Ram! Kuch khaya hi nahi isne!" -> 3 new rotis land, which loops into the first shot.
- Files: `full.js` (shots, acting, camera), `house.js` (outside scene), `timing.py` (line starts, cuts, captions), `audio/words.json` (word times inside each line).
- Build: `python3 timing.py && python3 lip.py && python3 mix.py && node render.js all frames_full 703 && ./build.sh frames_full roti-full.mp4`
- Creator feedback: eyes must never look crossed (both pupils share one look direction). Captions stay small: 66px, one or two words.
- The boy's voice does not say "toot" clearly. Pick simple words for him and check every line with speech recognition.

## Reel cover
- `node render.js cover` makes `reel-cover.png` (posed still, `renderCover` in `full.js`). Keep faces, text and counter between y=240 and y=1680, the part the 3:4 profile grid shows.

## Results and feedback: roti video
- Creator reported about 6K views and 2 new subscribers within hours of posting on 25 December 2026.
- Mummy and boy voices: perfect, keep them.
- Narrator voice: rejected. Sounded like AI and not like the channel's narrator. Do not reuse `ref_narrator.wav` takes. Tell the story without a narrator, or use a real recording from the creator.
- Hook: needs more camera movement in the first 2 seconds.

## Phone Mein Hi Ghus Ja (phone-video/phone-mein-ghus-ja.mp4)
- Script: `scripts/phone-mein-ghus-ja.md`. Creator asked for: an extremely engaging hook, concept clear within 2 seconds, smaller captions, zero voice errors, non-stop crazy camera, audible background music.
- Files: `characters.js` (boy, Mummy, faces, the stretch-into-the-phone effect), `world.js` (room, phone world, props), `direct.js` (all shots, camera, on-screen text), `index.html`.
- Everything sits on a 120 BPM grid: cuts on quarter seconds, a small zoom bump every half second.
- Captions 56px. Title box in the first 2 seconds.
- Needs: `apt install fonts-lobster fluidsynth fluid-soundfont-gm`, `npm i`, Python with numpy and scipy.
- Build: `python3 align.py` (word times), `python3 timing.py` (cuts, captions, mouth), `python3 music.py`, `python3 mix.py 1.35`, `./master.sh`, `node render.js all <folder> 848`, `./build.sh <folder>`.
- Before a full render run the order test: draw the same frames in two different orders into two folders, then `python3 order_test.py A B`. Any difference means something is left over from another shot and will flicker.
- `node render.js motion` writes how many pixels the picture moves in each frame, to find calm spots.
- After the render run `python3 glitch_test.py <folder>`: finds single odd frames, frozen frames and black frames.
- Motion blur counts how far every visible object moves, not only the camera. Otherwise a hopping character shows double edges. A camera shake may only start between two frames.

### Voices: how to get clean lines
- Make 4 or more takes per line with Chatterbox and pick by checks, not by hope: Whisper, a letter-level Hindi model, likeness to the approved roti voices, and a look at the spectrogram (cut-off endings, noise after the last word, broken screams).
- Judge a line together with the line before it. Alone, "ghus" is often heard as "gus" or "khus".
- The boy's voice is weak on "kh" and "bh" (khaana, bhookh). "Roti" is clean.
- A silent hole after an "s" makes "sach" sound like "stach", and a weak "f" makes "phone" sound like "poon". `bridge.py` repairs both.
- One bad syllable can be swapped for a clean one of the same voice: `splice.py`. "Ghus" in "main sach mein ghus gaya" comes from "ghus jao".
- Boy pitch: plain resampling (about 1.10) in `prep_voices.py` is cleaner than pitch-shift filters.

### Music target (measured from the channel's own videos)
- About 8 to 9 dB under the voice while someone talks, 4 to 6 dB under in the gaps, with enough energy above 400 Hz to be heard on a phone speaker. `mix.py` prints both.
- `mix.py` has a word guard: while a word is said, music and effects are held under the voice in each pitch range (most between 1 and 4 kHz), then come straight back.
- Whooshes and slaps go just before a word, never on it. Only the deep part of a hit may land on a word.
- Always run speech recognition on the finished mix too, not only on the clean voices.

### Final checks for this video
- 28.25 seconds, 848 frames, 1080x1920, 30 fps, -14 LUFS.
- Speech recognition on the finished sound (music and effects on) hears every line correctly.
- Post text (title, description, tags, pinned comment): `phone-video/post.md`. Cover: `phone-video/reel-cover.jpg` (`node render.js cover`).

## Mummy Ke "Do Minute" (do-minute-video/mummy-ke-do-minute.mp4)
- Script with the final lines: `scripts/do-minute.md`. Joke: "do minute" becomes 1000 years while he waits with the sabzi bags; he keeps his child voice at every age.
- Same method, files and voices as the phone video. New: four ages of the boy plus a skeleton (`characters.js`), street, towers, neon city, desert, dog, robot, wedding ring (`world.js`).
- 29.5 seconds, 885 frames, 15 shots. Last shot ends on the first frame.
- Build: `python3 align.py`, `python3 timing.py`, `python3 music.py`, `python3 mix.py 1.35 --stems`, `./master.sh`, `node render.js all <folder> 885`, `./build.sh <folder>`. `align.py` needs torch and transformers (Hindi letter model), `mix.py` needs scipy.
- Checks before posting: `order_test.py` (two drawing orders), `glitch_test.py`, speech recognition on the finished sound, contact sheets of all frames (`sheet.sh`).
- Post text: `do-minute-video/post.md`. Cover: `do-minute-video/reel-cover.jpg`.

### More about the voices
- The boy's voice cannot say "daant" or "chalein" clearly: about 30 takes came out as "baat", "daad" or "daan". "Daanton ko kya hua" and "chalo na" are clean.
- Calmer settings help hard words: exaggeration .45, cfg .5, temperature .6.
- `prep_voices.py` cuts a take and closes long pauses: `name=take@end~from-to`.
- When two quick words run together ("toh phir", "toh batana"), take the word start from the letter model, not from the loudness dip, or the yellow word shows too early.

### Picture lessons
- Keep one thing per moment in the clear middle: hands beside the face, not in front of the mouth; nothing important in the outer tenth of the frame.
- Something that runs away with a prize (the dog and the bone) needs about half a second in full view, looking at the camera.
- A head close to the camera hides the caption area. Move the camera up instead of the caption.

## Mummy Ke TAANE Sach Ho Gaye (taane-video/mummy-ke-taane.mp4)
- Script with the final lines: `scripts/taane.md`. Joke: five taunts come true one after the other and the damage stays on him (button eyes, no brain, a clay pot of dahi in his mouth and later in his empty head, donkey). Mummy notices only the money tree. His last question leads straight into her first line.
- 18.0 s, 540 frames, 13 shots, 9 voice lines. Counter "TAANA 2/5", question box from the money party on, music and mix made for the cuts.
- Build, inside `taane-video/`: `prep_voices.py` (raw takes to lines), `sharpen_p.py` (a soft p made clear), `align.py` (word starts), `timing.py` (cuts, captions, lips), `music.py`, `mix.py`, `master.sh`, `node render.js all <folder> 540`, `./build.sh <folder>`, `node render.js cover`.
- `characters.js` has the new cast: head that opens, button eyes, dahi pot, donkey, brain, cow. `world.js`: room with ceiling, lawn and house with the channel's name plate, money trees, note rain, smoke, magnifier, spoon.
- Post text: `taane-video/post.md`. Cover: `taane-video/reel-cover.jpg`.

### What this video taught
- **The camera must arrive before the joke.** The first version was still flying when the buttons landed, and the picture smeared exactly there. Now the camera stops about 0.05 to 0.1 s before each gag, camera moves start softly (`CE` in `direct.js`), and the shutter is 0.3 of a frame.
- Always look at the fastest frames at full quality, not only at quick previews: previews have no motion blur.
- A joke object must be readable without sound or caption. The first dahi was only white drips under his nose and nobody could have said what it was. A clay pot with DAHI written on it is clear at once, and it gave us a second joke.
- White things (notes, signs, dahi, donkey's mouth) wash out in this light. Paint them darker than you think and keep the glow low (`.11, .45, 1.4`).
- Flying notes shrink away when they come near the lens, so faces stay free.
- "Paise" turns into "baise" and "ped" into "bed" when deep music plays in the tiny silence before the p. `mix.py` takes the deep part away for 0.13 s there.
- If it is still heard as "bed", the take itself is the problem: the voice starts less than about 10 ms after the lips open. `sharpen_p.py` puts the small puff of air from a clear "p" of the same voice in front of it. Test the voice alone first, then voice with music, then everything.
- Voice tool: "ghaas" often comes out as "khaas", and "ugte" as "ukte". Make 5 to 10 takes and check each one. "Ped par ugte" came out cleaner than "ped pe ugte". The boy cannot say "dhenchu": the donkey's hee-haw is made in `mix.py`.

## Posting pattern (checked 26 December 2026, 2:20 PM India time)
- Roti: 27,484 views about 17 hours after posting. "Kitna Bada": 33,700 in its first 21 hours, then only about 270 more in the next 20. A video seems to run for about a day.
- All five family videos went up between 8:38 and 10:57 PM India time and got 2.8K to 34K. The video matters more than the hour.
- Suggested routine: one strong video a day around 8:30 PM. A second one only if it is just as strong.
- Instagram needs its own caption: news sites report a limit of 5 hashtags per reel since December 2025 (not confirmed on an official Instagram page). Write "sabse famous" and not "#1", because "#1" can count as a hashtag.

## Why views stop at about 34K (checked 27 December 2026, 12:00 PM India time)
| Video | Length | Views at the same age | Latest | Likes per 100 views | Opens on |
|---|---|---|---|---|---|
| Kitna Bada | 20s | 33,700 at 21 h | 33,989 at 63 h | 0.18 | wide shot |
| Phone | 29s | 23,222 at 21 h | same | 0.70 | face close-up |
| Roti | 24s | 27,484 at 17 h | 33,857 at 38 h | 0.22 | face close-up |
| Do Minute | 30s | 13,156 at 15 h | same | 0.59 | face close-up |

- Each video gets one push of about a day, then stops. Roti's last 6,373 views brought 3 likes and no comments.
- **Corrected at 6:06 PM the same day: length is not the wall.** Phone (29s) reached 32,751 after 27.6 hours and Do Minute (30s) 28,874 after 21.3 hours, both still far above their noon numbers. The long ones get to the same 28K to 34K, only later.
- The two newest get about three times more likes per view than the two at 34K: keep the voices, characters and jokes.
- 39 desi family, mom and animation Shorts that passed 100K: median length 22s (16 of them 28s or longer), median 1.1 likes plus comments per 100 views.
- Ten winter ones among them and on the same channels (184K to 7M views): all 11 to 25 seconds, six from a channel with about 7K subscribers.
- Real first frames of 12 winners (`i.ytimg.com/vi/<id>/frame0.jpg`): all 12 are wide shots with people and place.
- Not known from outside: "Stayed to watch" and "Average percentage viewed". Only the creator's YouTube Studio shows them.
- Topic rule: pick what people are living through this week (now: winter).

### Second look: the format is the wall (27 December 2026, 6 PM India time; wrong, see the 29 December check at the end of this file)
- Compare videos at the same age, never by the number of the day. Taane had 6,151 views after 3.2 hours. Roti also had about 6K after 3.2 hours and went on to 33.9K. A new video needs about a day.
- **Taane, checked again on 28 December 2026, 3:40 PM India time:** 6,151 views after 3.2 hours, 7,899 after 6.9 hours, **31,064 after 24.8 hours** (72 likes). The "only 6K" of the first evening said nothing: most views come between hour 7 and hour 25. Same end point as the four before it.
- Five videos in a row (literal joke, many different gags, new place every second or two) all head for the same 28K to 34K, whatever the length, hour or topic. The last big jump (3K to 34K) came from a new format, not from more polish.
- People watch ours but do not react: 1.9 to 7.1 likes plus comments per 1,000 views, against a median of 11 for the 39 hits.
- Looked at four still frames each of eight hits: five carry one title on top from the first second to the last, four stay in one place almost the whole time, and two are built on **one answer that Mummy gives to everything**: "Mom had an answer to every question, except the last one" (2.2M views, channel with 1.6K subscribers, 19s) and "SAAG!! SAAG!!" (208K, 1.7K subscribers, 18s). Still frames of winners only, so a clue, not proof.
- New format to test: **one line that comes back every time, then it backfires.** Title on top all the way through.

### Two more lessons (27 December 2026)
- The opening is not the only thing to fix: length and the middle of the video matter just as much. (The creator's own YouTube Studio numbers are private, so they are not written in this public repo.)
- Comments still come from a small group of the same people. More viewers have to feel asked, so every video now ends with one question that everybody can answer.

### Ideas: what the creator said (27 December 2026)
- Liked, in this order of work: "Mummy ke TAANE sach" (made), "TEEN tak ginungi!" (Mummy counts EK, DO, DHAAI, the city shakes while he races to clean up, and after TEEN she whispers "Mujhe bhi nahi pata!"), "MEHMAAN aa rahe hain!" (red alert, action-film cleaning, the boy is stuffed into the cupboard, "Sorry, ghar thoda BIKHRA hua hai").
- Not liked: winter sweater, "Mummy ko SAB mil jaata hai" (cupboard), Mummy against a film villain, "Papa se pooch", "EK number kahan gaya". Reason given: **not funny enough**.
- So every idea needs a real joke about every two seconds, one situation every desi child knows, and an ending that makes the first line funny again.
- Kept for later (the creator picked the question format first): **"Aur Chalao PHONE!"** (`scripts/aur-chalao-phone.md`), the first video in the new format. It was sent as a sound sketch: real voices, music and effects over simple cards, so the joke can be judged by ear before any animation. Making one takes about half an hour.
- A New Year idea (2027 arrives as a guest and gets scolded) was dropped before pitching: slippers off, shrinking and roti are the same beats as the rejected villain idea.

## Asli Mummy KAUN? (asli-mummy-video/asli-mummy-kaun.mp4)
- The creator's wish on 27 December 2026: keep characters, voices and style, change only the content to a suspense story that ends on a question ("questionable style"), like https://www.instagram.com/reel/DhPmdRZuTG3/ (2D cartoon, 42 s: Mom locks the door, Mom knocks, Mom calls, "do you unlock the door or stay?"). Only the format is borrowed.
- Script, clues and the idea for Part 2: `scripts/asli-mummy.md`. Post text with the solution and ready replies: `asli-mummy-video/post.md`.
- 31.3 s, 938 frames: an opening of 68 frames (2.27 s), then the story of 29 s (870 frames, 17 shots, 21 voice lines). The title stays on top the whole time (off only in the split screen, big at the start and at the end).
- Build, inside `asli-mummy-video/`: `prep_voices.py`, `align.py`, `timing.py`, `music.py`, `mix.py 1.35 --stems`, `master.sh`, then the opening: `timing.py opening`, `music.py opening`, `mix.py 1.35 opening --stems` (puts it in front of the finished story: `audio/full.wav`), `node render.js all <folder> 938`, `./build.sh <folder>`, `node render.js cover`.
- **The opening was added after the creator approved the story ("just improve the hook a little bit, else it's too good").** The first version (29 s, starts calmly with "MUMMY!") is in commit 3462ce6. The new one starts with the wildest picture of the whole video: all three already pull the boy, "BACHAO!!", "Main ASLI hoon!!", then everything runs backwards ("1 MIN pehle") and lands exactly on the old first frame. The story itself is untouched, picture and sound.
- `audio/m2.wav`, one of the two quieter voices in the opening, is `s3.wav` played 5% faster (`ffmpeg -i s3.wav -af asetrate=46421,aresample=44100 m2.wav`).
- **Uploaded on 28 December 2026, 3:37 PM India time**, video ID `JY5PPH566cI`, title "Ghar Mein TEEN Mummy?! 😱 ASLI Kaun Hai? #shorts". First test of the question format. Compare it with Taane and Phone, both also posted in the afternoon, at the same age: about 6K after 3 hours, 8K after 7 hours, 31K after a day is what the old format does. More than 34K, or clearly more comments, means that the question works.
- New parts: three Mummies from one model (`makePerson({mum,genie})`), arms like rubber for the tug of war (`H.to(..., true)`), ears that stretch (`earTo`), eyes that glow (`glow`), genie tail (`makeTail`), storm behind a barred door, a live second scene on the phone (`makeCall`), split screen with three cameras (`BANDS`), dark light (`dark`).

### What this video taught
- A story with three people needs their name on the screen: tags A, B, C on the chest, never over a face.
- In the dark, light the faces with a weak blue lamp from the front. Glowing eyes alone turn the rest into brown shapes.
- Text on a phone screen and the title on top fight each other in a close-up: fade the phone's text out.
- When somebody speaks in a group, move the camera until that face is completely inside the picture.
- "Light", "bhoot" at the start and "batao" needed more than ten takes. "Nahi! Bhoot to kitchen mein hai" came out clean only with a word in front of "bhoot".
- Check every line twice: the single take, and the same line cut out of the finished mix. "TEEN TEEN Mummy" was perfect alone, but a clap and high notes in the music turned it into "ken ken". Now the music almost stops for that second, which is also funnier (`mix.py`, list after the word guard).
- Two listeners are better than one: a big model that knows Hindi sentences (faster-whisper large-v3) and a strict one that only hears letters (wav2vec2 Hindi). If the strict one does not hear a letter, look closer.
- The boy at 1.07 instead of 1.10 (`prep_voices.py`) is much easier to understand and still sounds like the same boy. Used here for "teen", "test", "teeno" and "light".
- Three voices saying the same line are only clear if the last word of all three falls on the same moment (`timing.py` shifts p1 to p3).
- Even better: one voice leads (.95) and the other two stay behind it (.5). With three equal voices "asli" turned into "aski".
- A single short shout needs its own moment. "BACHAO" was swallowed as long as the next line started before it had ended, and its soft b needs the music to step aside for a tenth of a second.
- The very first picture has to be a turning point of the movement (nothing moves for an instant) and gets no motion blur at all. With blur his face was smeared.

## 24-hour check of "Asli Mummy KAUN?" (29 December 2026, 3:47 PM India time)
Views and likes from the public feed, comments include the channel's own replies.

| Video | Length | Views | Likes | Comments | Likes plus comments per 1,000 views |
|---|---|---|---|---|---|
| **Asli Mummy** (24 h old) | 31s | 30,254 | 152 | **19** | **5.7** |
| Taane (49 h) | 19s | 31,705 | 71 | 1 | 2.3 |
| Do Minute | 30s | 32,508 | 119 | 9 | 3.9 |
| Phone | 29s | 33,253 | 178 | 3 | 5.4 |
| Roti | 24s | 34,004 | 75 | 10 | 2.5 |
| Kitna Bada | 20s | 34,044 | 61 | 5 | 1.9 |

- **First evening twice as strong:** 16,597 views at 10:12 PM. Taane had 7,899 at the same time of day, posted 40 minutes earlier in the day.
- **Best reaction of the six, same end point.** Nine viewers wrote, six picked a letter (B 3, A 2, C 1), three explained their choice with real clues: no bindi, the keys, the room behind the video call.
- **Correction: the format is not the wall.** This one had a new format, a new hook, another length and another hour, and still lands at about 30K after a day. All six get about 24 to 26 hours, in waves (evening, pause from 2 to 9 AM, next day until the afternoon), then it stops at 30K to 34K.
- What the hourly numbers show: the first 16.6K views brought 128 likes, the next 13.7K only 24. Taane got 15,000 views between 10 PM and midnight without a single new like, Roti's last 6,373 views brought 3. The first audience likes the videos, the wider audience passes by, then YouTube stops.
- Best guess, not proven: the wider audience has to understand the video in one second, even without Hindi and without sound. Next test: one very simple idea, big numbers or pictures instead of sentences, and one question that is only answered at the very end.
- Idea offered next, waiting for the creator's OK: "TEEN tak ginungi!" with the title question "TEEN ke baad KYA hota hai?" (1, 2, 2.5, 2.75, 3, silence, Mummy does not know either, then her own Mummy starts to count). After that "Asli Mummy" Part 2, which was promised in the comments.

## 29 December 2026: beach video stopped, new ideas
- The creator asked for Mummy and the boy at the beach with a giant wave behind them. Halfway through (voices, sound and all shots roughly done) the creator stopped it: "didn't like it". Do not bring it back.
- The unfinished source is in `leher-video/` (no finished video). Kept only for parts that can be used again: giant wave with a face and arms of water, beach at sunset, crabs with signs, palm that runs away, Mummy sitting in a beach chair.
- Next time: show a 5-second hook first and wait for the OK before building the whole video.
- Pitched instead, waiting for the creator's pick (same Mummy, boy and voices, suspense with a question at the end):
  1. **ASLI BETA KAUN?!** (Asli Mummy Part 2): "Mere BED ke NEECHE koi hai!" Under the bed is the same boy: "Mere BED ke UPAR koi hai!" Mummy tests both with homework and lauki, then prefers the fake one.
  2. **MUMMY itni SWEET kyun hai?!**: pizza, no school, free phone. The nicer she is, the scarier it gets. Reason: guests are sitting behind him.
  3. **SHEESHE mein KAUN hai?!**: in the mirror Mummy stands behind him, but when he turns round nobody is there.

## Zombie Apocalypse, a series (zombie-video/), started 29 December 2026
**Why:** the creator says everyday, relatable content is stuck at 30K. So now something unusual: a zombie apocalypse with the same Mummy and boy, same voices, same moving camera. None of the three ideas above was picked. No everyday jokes in this series (a pressure-cooker joke was already dropped for that reason).

**The rule of the series, clear even without sound or Hindi:** the zombies are BLIND (milky, glowing eyes) and have huge ears. They only HEAR. So every sound is dangerous.

**Hook (9.25 s, the creator said "pretty good"):**
1. Mummy looks out of the window, whips round, finger on the lips: "Beta! AWAAZ mat karna!"
2. The camera flies out over a street full of zombies: "Woh SUN LENGE!"
3. Behind Mummy: a hand on the glass, another hand, a zombie's head. She notices nothing.
4. The boy sees it, but must not make a sound. Both hands on his mouth, then he points.
5. Mummy, sweetly: "Kya hua, beta?" The zombie breathes on the glass right behind her neck.
6. He cannot hold it any longer: "Mummy! PEECHE!!"
7. Rings of sound run down the street, all ears go up, all heads turn.
8. They come running, one bites the camera, black.

**What the creator changed after the hook:** the window must have real GLASS (they called it "mirror", they mean window glass), and TORN CURTAINS at the very sides. Both are in `world.js` now: panes with shine, a mirror image of the room, one broken corner, cracks that grow.

**Episode 1 (zombie-episode-1.mp4, 32 s, 960 pictures):**
- 9.25 The crowd slams into the glass. The glass holds, first cracks.
- 10.25 Mummy waves a hand right in front of their eyes: "Yeh DEKH nahi sakte! Sirf SUNTE hain!"
- 12.75 The boy, from fear: "HIC!" All heads turn, more cracks.
- 14.25 "Saans ROKO!" His cheeks puff up, his face turns red... "HIC!!" The glass is about to break.
- 17.0 Heroic drums, glasses drop onto her nose: "Ab CHAPPAL bolegi!" It flies out through the broken corner, over the whole crowd, onto a far-away taxi. The alarm pulls every zombie there.
- 21.75 Both breathe out. Then: KNOCK, KNOCK, KNOCK.
- 23.75 The boy: "Mummy! Zombie KNOCK nahi karte!" Two feet behind the door. Her own chappal slides back in.
- 27.5 From outside, in Mummy's voice: "Beta! DARWAZA kholo!" But Mummy stands next to him, both hands on her mouth.
- 29.5 The boy asks the viewer: "KHOLUN ya NAHI?" Buttons A. KHOLO / B. MAT KHOLO. Behind him Mummy's ears pop into long green ZOMBIE EARS, and she smiles.

**Open for Episode 2 (the comments decide, promised in the pinned comment):** which Mummy is real? The one outside brought the chappal back, the one inside has the ears. Start with the answer that got more comments.

**Build order** (inside `zombie-video/`):
1. Voices: `python3 prep_voices.py <raw takes> 'awaaz=awaaz2:6@0-2.02~.56-.80' 'sunle=5@1.37-2.42' 'kya=kyahua:1@0-1.05' 'peeche=1@.80-2.27~1.42-1.57' 'mmf=peeche:4@.27-1.02' 'dekh=dekh:2@.16-2.48' 'hic=hicc:1@1.02-1.45^1.3,1.3' 'saans=saans:2@0-.97' 'hik=hicc:1@1.02-1.45^1.15,1.9' 'chap=chape:4@0-1.72' 'knock=knock:0@.08-2.86~.74-1.14' 'bahar=bahar:0@.10-1.94' 'khol=kholb:0@1.05-2.40'`, then `python3 vowel.py audio/khol.wav audio/khol.wav` (once). The finished lines are in `audio/`. Then `python3 align.py`, `python3 timing.py`.
2. Sound: `python3 music.py`, `python3 mix.py 1.35 --stems`, `./master.sh`.
3. Picture: `node render.js all frames 960`, `python3 glitch_test.py frames`, `./build.sh frames zombie-episode-1.mp4`. Cover: `node render.js cover`.
4. Fast test pictures: `FAST=1 W=3 node render.js 278,282,286 test`, then `./sheet.sh test test.jpg 7`.

**Ready to use again in the next episodes:** `wall()` zombies at the glass, `pushing()` crowd behind them, `far()` crowd in a ring around the taxi, `rear()` shots towards the door, `sound()` rings, `slipper()` and `flight()` for the chappal, `zEars()` for the ears, `aim()` puts a hand exactly where it should point, and the door with planks, handle, feet and light under it.

**Learned here:**
- "PEECHE!!" was lost under the drum hit and in too much echo. Fix: another take, almost no echo, only a deep drum under the word. The strict sound test hears all words, alone and in the mix.
- Zombie sounds made on the computer sounded like a synthesizer, a crowd of growls alone like an engine. Now real public-domain groans are used (`audio/zombies/SOURCE.md`), two of three voices in a crowd moan like people.
- Sparks right in front of the lens look like flying blades: `street.clearLens()` hides them.
- Scared, not angry: eyebrows below the hair line, inner ends up (`brow:-.5, browY:.3`). A pointing hand must be big and seen from the side (`pointL`).
- A crowd running to one point piles up in a line and hides that point. `horde.to(..., {ring: 7.6})` spreads it in a circle around the taxi, and the camera looks down from above.
- A hand that waves next to Mummy's face disappears behind her hair. It has to be clearly to the side, or higher than the hair.
- Mummy must never turn her back to the camera for a gag: turn her to the side at most, so her face stays visible.
- A boy's "KHOLUN" sounded like "kholo". No take was clean enough, moving one resonance of the vowel fixed it (`vowel.py`). Also: no orchestra hit on the first beat of a word.
- The mirror image and the shadows are drawn once per picture, not once per blur step. Same look, much faster.
- One voice recorder, or one listening test, at a time. Three big programs together ran out of memory.
- Big camera hits: at full speed the shake flips from one picture to the next and looks like flicker. For strong hits give the shake a 4th number around .5 (`shake:[[.0,1.3,.5,.46]]`), then it swings slower and feels heavy. `glitch_test.py` finds such places.

### Part 2 (zombie-episode-2/), 29 December 2026, second version (the one to post)
**Where it goes:** Instagram only. Part 1 got 15K on Instagram and 2-3K on YouTube, so the creator continues the series there. YouTube needs other content (ideas at the end of this part).

**What the creator asked for:** end with the boy saying "Bhaag jaaun ya chup rahun?", more force and a real zombie-apocalypse feeling, a start that people understand who did not see Part 1, and it must connect to Part 1. No jokes. (The first version, 35 s, is in the git history, commit 1bcc1d7.)

**zombie-episode-2.mp4, 35.5 s, 1065 pictures:**
- 0.0 Where Part 1 stopped: KNOCK KNOCK, from behind the door "Beta! DARWAZA kholo!" (the very recording of Part 1), Mummy stands next to him. On screen: "ANDAR bhi MUMMY... BAHAR bhi?!". Then HER zombie ears and blind eyes come out. He does not see it.
- 2.75 The street full of zombies, the house under siege: "Shhh! Zombies DEKH nahi sakte... sirf SUNTE hain!"
- 5.75 TRRRING. Hundreds of heads turn, they run at the house.
- 7.25 "MUMMY calling". "Mummy ka CALL?! Toh PHIR yeh KAUN hai?!" The phone: "Jo tumhare SAATH hai, woh MAIN NAHI hoon!"
- 13.25 The claw: "Kya hua, beta?" The phone: "Zombies ROOP badal rahe hain!" The zombies at the window turn into Mummies one by one. The glass bursts.
- 18.75 Dark, lightning, more Mummies with every flash. A drop of sweat. "MIL GAYE!"
- 24.75 The door is torn open: "BHAAGO, beta!" (the Mummy who knocked at the start). Up the stairs, the whole house behind them, iron door.
- 29.5 On the roof over the burning city, helicopter: "Main AA GAYI, beta!" The phone rings again: "MUMMY calling".
- 33.0 The boy, last words: "BHAAG jaaun... ya CHUP rahun?!" Buttons A / B. Her head turns round, and it loops into the knock.

**Sound:** real public-domain recordings now (siren, fire, breaking glass, iron gates, thunder, helicopter, running feet; `audio/world/SOURCE.md`) on top of the zombie voices. The computer-made versions did not sound like a city under attack.

**Build order** (inside `zombie-episode-2/`): the finished voice lines are in `audio/`. `python3 align.py`, `python3 timing.py`, `python3 music.py`, `python3 mix.py 1.35 --stems`, `./master.sh`. Picture: `W=4 node render.js all frames 1065`, `python3 glitch_test.py frames`, `CRF=18.7 ./build.sh frames zombie-episode-2.mp4`. Cover: `node render.js cover`. `prep_world.sh FOLDER` cuts the recordings again if they are downloaded anew.

**Ready to use again:** `apocalypse.js` (burning street front, roof, stairs, army of Mummies, glass bursting), `siege()`, `lurk()`, `ghost()`, `huddle()`, `onRoof()` in `direct.js`.

**Learned here:**
- A recording of the real thing beats any computer-made effect for sirens, glass and iron.
- A short silence in a voice line can be the closed mouth before a k or t: cutting it took the "te" out of "sakte". Check every cut line with the letter test.
- A new episode should open on the last moment of the old one, with that very recording.
- The last words matter most: try two takes of them in both listening tests.

**YouTube ideas (not yet chosen).** The videos where Mummy's words come true got 32-34K (Phone, Taane, Do Minute), the zombie story 2K on YouTube. So stay with that family and end on a question:
1. "Tarbooz ka BEEJ nigla toh pet mein PED ugega!"
2. "Raat ko SEETI mat bajao... SAANP aayega!"
3. "Chewing gum NIGLI toh pet mein CHIPAK jayegi!"

**30 December, 11:38 UTC (public numbers):** Part 1 on YouTube grew from 2.1K (29 December) to 9.7K with 108 likes (1.1 %, two to three times our usual). The public feed can lag by hours behind the real count, so ask the creator before saying that a video has stopped. The creator now continues the series on YouTube too, so "Instagram only" above no longer holds. "Teen Mummy" stands at 31.6K.

## Why do the videos stop at 31 to 34 thousand views? (public numbers, 29 December 2026)
- Six videos in a row stopped between 31 and 34 thousand, whatever the topic was. So it is not the topic: YouTube shows every video to a first group of that size, and the reaction is not strong enough for the next, bigger group. (No official number exists for this, it is what our own row of videos shows.)
- Likes: ours 0.33 %. Videos of 43 other animation channels (625 videos): 30 to 50 thousand views 1.75 %, 1 to 3 million views 1.36 %, above that 1.43 % (medians). People watch ours, but they do not react.
- Small channels that suddenly got millions: strong feeling about Maa and family, a surprise at the end, a series people wait for. Hardly ever a joke alone.
- What follows for every video: one real feeling, one twist, one question that is easy to answer with A or B, an end that runs into the beginning.
- Tools used for this: SnapUGC_Engagement (an AI that watches a clip and guesses how many people stay longer than 5 seconds, made from Snapchat videos, so it only helps to compare our own versions) and youtube-agent-skill (reads a retention file from YouTube Studio and names the second where people leave). Both are on GitHub, neither is stored here.
- Scores of our videos, all with the same neutral text (share of viewers the tool expects after 5 seconds): Roti .39, Do Minute .43, Phone .47, Episode 1 .54, Taane .61, Asli Mummy .61, Episode 2 .47 to .50. The openings got better in the eyes of the tool, the views stayed the same. So the first seconds alone do not lift us above 34 thousand. What is missing is the reaction afterwards: likes, comments, sending it to somebody.
- The title moves the score more than small changes in the picture: the same film gets .43 without a title and .72 to .75 with the best ones. Short sentences with a danger in them win ("She cannot see, she can only hear"), a plain series title or "wait for the end" loses. From now on every title is tested.
- The tool did not like the glowing eyes at the start (.50 without, .47 with). They stay: the difference is small, and the viewer must know the danger before the boy does.

### Part 3 (zombie-episode-3/), 30 December 2026
- Story: he throws the ringing phone off the roof and all of them jump after the sound. A helicopter brings the real Mummy, who proves it with his teddy. Then he hears everything, even her heartbeat, the scratch turns green and his ears grow. Ending question: A. MUMMY JAO or B. SAATH RAHO. 30 s.
- Only the two approved voices, so Mummy says the line about not taking a zombie up (no new voice for the helicopter man).
- Edit `direct.js` for camera and acting. Timing comes from the recorded lines (`timing.py`), mix with `python mix.py 1.15`, then `master.sh`.
- Learned: with the mix, the take first chosen for "jao" made "peeche" sound like "beeche". Always listen to the finished film, not only the raw take.

## "Agar AI 1 din ke liye BAND ho jaye?" (folder ai-band-video)
- First "what if" video with the kid as the only main character (no Mummy) and the narrator. Look and shot rules follow the skill `zach-d-films` in `artemnovitckii/claude-animation-skills`: clean blue sky, simple shapes, whip cuts, one ripple ring, captions of 1 to 3 words. No code of it is used, only the style.
- The city, traffic, terrace, phone, messages, bank machine and desk are in `city.js` and can be used again. `level(-80)` = we are up on the terrace, `level(0)` = down in the street. `screens(t,R,A,B)` switches the city's screens in a wave (R = radius).
- Drone shots: near houses the camera must go up along a road (yaw near 0) until it is above the roofs (about 110 units), and only then turn. Otherwise it flies through a house and the picture is one flat colour.
- The narrator is a stand-in made from the channel's two old videos: `ref_narrator.wav` (saved in `voices/`), or only pieces of one of the two videos. Text with commas in the right places and "एआई" as one word sounded best. Replace it when the owner sends a real recording.
- Boy: "जीत ली" is clear, "जीती" is not.
- Glyph test: every picture letter is drawn with Noto Color Emoji on a canvas, so that font has to be installed.
- "भूल" was heard as "भूज" in one narrator take, also without music. Listen to the raw take first (`tools/voice/listen.py`) before changing the mix.
- Version 2 (32 s instead of 37): lively voice takes, fewer gaps, colour grade, gravity and textures.
  - "Robotic" voice: takes whose pitch hardly moves (spread under about 7 half tones) sound like a machine. Exaggeration .6 to .85 and text without extra commas helped. In the mix, a room echo, a fast leveller and too much 2 to 5 kHz made it worse; they are gone.
  - A deep boom or a buzz on top of "भूल" hides the last letter. Put such hits after the word.
  - `textures.js`: surfaces worked out in the shader (cloth, denim, plaster, wood, paper...). Keep the bumps small or the shirt looks like corn.
  - Gravity: `GR`, `drop()`, `jump()`, `wob()` in `direct.js`. Everything that falls uses them. `GR_` changes the colour grade (`LOOKS`) inside one shot.
  - A change that happens in the middle of a frame gives one mixed picture: snap its time to a whole frame.

## mummy-gayab-video
- `house.js`: kitchen, hall and bedroom side by side like a doll's house, open at the front, so one camera can fly from a face to the whole colony.
- Running gag: something the viewer can find (the sock on his shoulder). The pinned comment asks for it.
- Smoke looks like clay, not like balloons, with 110 to 170 small balls instead of 40 big ones.
- Cloth (`makeClothes`), dupatta (`fall`, `shawl`), noodles and chips are all worked out from the time alone, like everything else.
- Short shouts and whispers ("Aazadi", "Mummy...?"): the voice tool keeps talking after the word. Cut right after it and check the cut piece.
