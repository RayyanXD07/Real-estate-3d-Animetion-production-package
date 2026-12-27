# Aur Chalao PHONE! (idea, 27 December 2026; waiting for the creator's OK)
About 19 seconds. Voices: Mummy and boy only. One title on top the whole time: **MUMMY KA EK HI JAWAB**
Joke: whatever goes wrong, Mummy gives the same answer. Then her own kitchen burns while SHE is on the phone, and he gives it back. Then he tells on the viewer, who is of course on a phone too.

| Beat | Picture | Line |
|---|---|---|
| 1 | A chappal hits him and his head spins like a top. | Boy: "Mera sar GOL GOL ghoom raha hai!" Mummy: "Aur chalao PHONE!" |
| 2 | All his hair falls off. Mummy's face shows up in his shiny bald head. | Boy: "Main GANJA ho gaya!" Mummy: "Aur chalao PHONE!" |
| 3 | He looks up from his phone: fireworks, the whole year is over. Mummy bursts out of the calendar. | Boy: "Poora SAAL nikal gaya!" Mummy: "Aur chalao PHONE!" |
| 4 | History book, then the jungle: a T-Rex kid scrolls with tiny arms and does not see the meteor. Mummy-Rex has a bindi and glasses. BOOM. | Boy: "DINOSAUR kaise mare?" Mummy: "Aur chalao PHONE!!" |
| 5 | The kitchen is on fire. Mummy laughs at a reel on her own phone. The music stops. He puts on sunglasses. | Boy, very calm: "Mummy... AAG lag gayi." Then: "Aur chalao PHONE!" |
| 6 | Mummy picks up the chappal. He gets scared and points at the viewer. She turns and looks straight at us. | Boy: "Mummy! YEH bhi PHONE pe hai!" Mummy: "PHONE RAKH!!" |
| loop | The chappal breaks the viewer's screen, bounces back and hits his head: beat 1. | |

Question in the pinned comment: "Sach batao: abhi kitni der se PHONE chala rahe ho?"

Why this one: two small-channel hits are built on one answer that Mummy gives to everything (2.2M and 208K views, see `NOTES.md`), and our own phone video has the most likes of all our videos.

## Clean voice takes (Chatterbox, same recipe as `voices/make_voice.py`)
Seed is 2100 + take x 17. "calm" is exaggeration .5, cfg .5, temperature .65. "lively" is .65, .4, .8.

| Line | Text given to the tool | Take | Setting |
|---|---|---|---|
| Boy, head | मम्मी! मेरा सर गोल गोल घूम रहा है! | 1 | calm |
| Boy, bald | मम्मी! मैं गंजा हो गया! | 2 | lively |
| Boy, year | मम्मी! पूरा साल निकल गया! | 2 | lively |
| Boy, dinosaur | मम्मी, डायनासोर कैसे मरे? | 0 | lively |
| Boy, fire | मम्मी... आग लग गई। | 5 | calm |
| Boy, comeback | और चलाओ फोन! | 5 | calm |
| Boy, viewer | मम्मी! ये भी फोन पे है! | 2 | lively |
| Mummy x4 | और चलाओ फोन! | 0 and 2 at exaggeration .5 and .6, 0 and 2 at .95 and 1.05 | cfg .4 and temperature .8 |
| Mummy, end | फोन रख!! | 2 | exaggeration 1.0, cfg .4, temperature .8 |

- "Dard" cannot be said by the boy's voice (it comes out as "tarat"), and "jal gayi" turns into "chal gayi". "Ghoom", "ganja" and "aag lag gayi" are clean.
- Never speed up the boy with a time-stretch filter: "ganja" turns into "kanja". Plain resampling (1.09 to 1.15) keeps the g clear.
