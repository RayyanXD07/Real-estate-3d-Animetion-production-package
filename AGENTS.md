# Survivor's Row: handover for a coding agent

3D cartoon Shorts and Reels with a desi Mummy and her son, for YouTube (https://youtube.com/@survivorsrow) and Instagram.
The videos are drawn by code, not by paid AI video tools. Read NOTES.md for the history and what each video taught.

## How to work with the creator
- Reply in simple English, short lines. Hinglish only for dialogue, captions and post text.
- For a new video, tell the story first and wait for an OK.
- This GitHub repository is public. Never commit keys, passwords, .env files, installed packages, private numbers (for example YouTube Studio data) or personal details.
- The creator asked for finished work to be committed and pushed to `main`, without a pull request.
- Do not spend paid credits (AI video or voice services) without asking.

## The creator's rules for videos
- The hook is extremely engaging and the idea is clear within 2 seconds. Suspense, ending on a question (A or B).
- The zombie series is unusual, not everyday family jokes. Try not to make it funny.
- About 30 to 35 seconds. The series goes on both Instagram and YouTube.
- Voices: only the Mummy (a little strict but sweet) and the boy (soft, childish, cute). No narrator. Every word must be clear, with zero errors.
- Camera keeps moving, with a zoom about every half second. Faces stay complete in the frame.
- First frame: wide and sharp, people and place visible. No face close-up, blur or white flash in the first second.
- Captions small (56 px). Background music clearly audible.
- Matte look, not too 3D. No thorn-like hair (keep the boy's hair as it is now). Eyes never look crossed.

## With every finished video, give (in chat and in the folder's post.md)
Cover, Instagram caption with hashtags, pinned comment, YouTube title, description and tags, and which video to set as "Related video".

## Where things are
- `ai-band-video/`: newest "what if" video (kid + narrator, no Mummy). Copy it for the next "what if" video; its city, traffic and terrace are in `city.js`.
- `zombie-episode-3/`: newest zombie episode. Copy it to start the next one.
  - `timing.py` cuts, captions, timing from the recorded lines
  - `direct.js` camera and acting (`SHOT`), props, cover (`coverPose`)
  - `music.py` music, `mix.py` voices and effects, `master.sh` loudness, `build.sh` video file
  - `align.py` word timing and mouth data (the line texts are in its `T` list)
  - `prep_voices.py` cuts chosen takes into `audio/`
- `voices/`: `ref_mummy.wav` and `ref_boy.wav` are the approved voices. `ref_narrator.wav` was rejected. No pitch change on the boy in recent videos.
- `tools/voice/`: record takes and check them. `lines_part3.json` shows the format.

## Setup
Built on Linux. On Windows use WSL (Ubuntu), or the paths and shell scripts need changes. Ask before installing anything.
- Node 22: in the episode folder `npm install`, then `npm install playwright` and `npx playwright install --with-deps chromium`
- System: `ffmpeg`, `fluidsynth`, `fluid-soundfont-gm`, the Inter font (`fonts-inter`)
- Voices, Python 3.11: `setuptools<81`, `chatterbox-tts` (CPU torch), `librosa`, `transformers`
- Mix and checks, Python 3: `numpy`, `scipy`, `pillow`, `librosa`, `faster-whisper` (1.2.1 was used)
- The voice and listening models download on first use and are large.

## Making a new episode (run inside the episode folder unless said)
1. Write the lines in a JSON file. From the project root: `python tools/voice/gen_takes.py lines.json takes 0 5`
2. Check the takes with `tools/voice/letter_test.py` and `tools/voice/listen.py`. Pick the clearest one for each line.
3. `python3 prep_voices.py ../takes baj=1@0.05-2.6 ...` (name=take@from-to seconds; cut off noise after the last word)
4. Update the lines in `timing.py` and `align.py`. Run `python timing.py`, `python align.py`, `python timing.py`.
5. Draw test pictures and look at them: `FAST=1 W=4 node render.js 0,45,90,200 stills`. Fix framing before the full render.
6. `python music.py`, `python mix.py 1.15`, `./master.sh` (about -14 LUFS)
7. `W=4 node render.js all frames N` (N = the frame count timing.py prints), then `CRF=18.9 ./build.sh frames video.mp4` (keep it under 50 MB)
8. `node render.js cover`

`render.js` skips frames that already exist: delete the ones whose scene changed.

## Checks before sending a video
- `python glitch_test.py frames`: no odd, frozen or black frames
- Look at pictures from the whole video: nothing cut off, faces complete, text readable
- Run `tools/voice/listen.py` on the final sound. A word can be clear in the raw take and unclear after mixing
  (in Part 3 "peeche" sounded like "beeche" with the first take chosen).
- Do not run the full render, voice recording and Whisper at the same time: memory runs out.

## Where the series stands (31 December 2026)
Parts 1 and 2 are posted. Part 3 is made, with post text in `zombie-episode-3/post.md`; ask whether it is posted.
Part 3 ends: the boy has been scratched, his ears grow, Mummy must choose: A. MUMMY JAO or B. SAATH RAHO, and his eyes start to glow.
Before writing Part 4, ask what the comments on Part 3 chose.

## "What if" videos
First one: `ai-band-video/` (Agar AI 1 din ke liye BAND ho jaye?). Kid as the only main character, narrator, drone shots, look like the skill `zach-d-films`. The narrator is a stand-in until the owner sends a clean recording of the real one.
Second one: `mummy-gayab-video/` (Agar Mummy 1 din ke liye GAYAB ho jaye?, 27 s). Mummy is never shown, only her dupatta and chappals. The lost sock sits on the kid's shoulder in every shot until the chappal knocks it off. No numbered parts on YouTube: "Part 2" in a title did badly there.
