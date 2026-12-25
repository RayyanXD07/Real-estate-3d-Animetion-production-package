#!/bin/bash
# ./build.sh folder-with-frames [out.mp4]
ffmpeg -v error -y -framerate 30 -i $1/%04d.jpg -i audio/final.wav -c:v libx264 -crf 17 -preset slow -profile:v high -pix_fmt yuv420p -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=pc:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -ar 44100 -movflags +faststart -t ${3:-28.25} ${2:-phone-mein-ghus-ja.mp4}
