#!/bin/bash
# measure first, then bring the mix to -14 LUFS with peaks under -1.5 dB -> audio/final.wav
m=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 audio/mix.wav)      # the last 6 ms fade out, so the loop does not click
g(){ echo "$m" | grep "\"$1\"" | cut -d'"' -f4; }
ffmpeg -v error -y -i audio/mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.84:level=false,afade=t=out:st=$(awk "BEGIN{print $d-0.006}"):d=0.006" -ar 44100 -ac 2 audio/final.wav
ffmpeg -hide_banner -i audio/final.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):"
