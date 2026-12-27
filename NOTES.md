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

## Posting pattern (checked 26 December 2026, 2:20 PM India time)
- Roti: 27,484 views about 17 hours after posting. "Kitna Bada": 33,700 in its first 21 hours, then only about 270 more in the next 20. A video seems to run for about a day.
- All five family videos went up between 8:38 and 10:57 PM India time and got 2.8K to 34K. The video matters more than the hour.
- Suggested routine: one strong video a day around 8:30 PM. A second one only if it is just as strong.

## Why views stop at about 34K (checked 27 December 2026, 12:00 PM India time)
| Video | Length | Views at the same age | Latest | Likes per 100 views | Opens on |
|---|---|---|---|---|---|
| Kitna Bada | 20s | 33,700 at 21 h | 33,989 at 63 h | 0.18 | wide shot |
| Phone | 29s | 23,222 at 21 h | same | 0.70 | face close-up |
| Roti | 24s | 27,484 at 17 h | 33,857 at 38 h | 0.22 | face close-up |
| Do Minute | 30s | 13,156 at 15 h | same | 0.59 | face close-up |

- Each video gets one push of about a day, then stops. Roti's last 6,373 views brought 3 likes and no comments.
- Shorter ones are ahead at the same age. Over 11 uploads, length and views have a rank correlation of -0.88. Topics changed too, so this is a strong hint, not proof.
- The two newest get about three times more likes per view than the two at 34K: keep the voices, characters and jokes.
- 39 desi family, mom and animation Shorts that passed 100K: median length 22s (16 of them 28s or longer), median 1.1 likes plus comments per 100 views.
- Ten winter ones among them and on the same channels (184K to 7M views): all 11 to 25 seconds, six from a channel with about 7K subscribers.
- Real first frames of 12 winners (`i.ytimg.com/vi/<id>/frame0.jpg`): all 12 are wide shots with people and place.
- Not known from outside: "Stayed to watch" and "Average percentage viewed". Only the creator's YouTube Studio shows them.
- Topic rule: pick what people are living through this week (now: winter).
