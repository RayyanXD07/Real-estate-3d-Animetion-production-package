#!/bin/bash
# cuts the pieces we need out of the downloaded recordings (audio/world/SOURCE.md): prep_world.sh FOLDER_WITH_DOWNLOADS
c(){ ffmpeg -nostdin -v error -y -ss "$3" -t "$4" -i "$D/$2.mp3" -ac 1 -ar 44100 -c:a libvorbis -q:a 5 "audio/world/$1.ogg"; }
D=$1
c siren 3259 8 14; c glass1 0148 0 1.9; c glass2 0387 0 1.45; c glass3 0771 1.95 0.7; c glass4 0771 3.8 0.5
c fire 0987 2 14; c flames 1341 2 14; c heli 0263 0 6.3; c boom 1023 0 1.8; c thunder 3114 0.4 7; c thunder2 2718 0.2 5
c gate1 2360 0.26 1.6; c gate2 2359 1.1 1.2; c gate3 2358 1.88 1.0; c gate4 2359 0.36 0.72; c door 0103 2.02 0.7; c barn 0538 32.7 1.7; c lock 1540 0.2 1.9
c hand1 0198 0.05 0.75; c hand2 0198 1.88 0.72; c hand3 0198 5.7 0.5; c steps 1318 2 20; c stairs 3025 4 20; c creaks 0181 2.0 7.0; c wind 0147 2 10
