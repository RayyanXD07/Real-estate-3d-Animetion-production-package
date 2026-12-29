#!/bin/bash
# ./build.sh folder-with-frames [out.mp4]      CRF=18.7 makes a smaller file (GitHub warns above 50 MB)
ffmpeg -v error -y -framerate 30 -i $1/%04d.jpg -i audio/final.wav -c:v libx264 -crf ${CRF:-17} -preset slow -profile:v high -pix_fmt yuv420p -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=pc:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -ar 44100 -movflags +faststart -shortest ${2:-zombie-hook.mp4}
