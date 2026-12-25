#!/bin/bash
# python3 lip.py && python3 mix.py && node render.js all frames_v2 && ./build.sh frames_v2 roti-test-v2.mp4
ffmpeg -v error -y -framerate 30 -i ${1:-frames}/%04d.jpg -i audio/mix.wav -af "loudnorm=I=-14:TP=-1.5" -ar 44100 -ac 2 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest ${2:-roti-test.mp4}
