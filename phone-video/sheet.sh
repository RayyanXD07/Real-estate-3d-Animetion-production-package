#!/bin/bash
# ./sheet.sh folder out.jpg [columns]   contact sheet of all frames in a folder
n=$(ls $1/*.jpg | wc -l); c=${3:-6}; ffmpeg -v error -y -pattern_type glob -i "$1/*.jpg" -vf "scale=360:-1,tile=${c}x$(( (n+c-1)/c )):padding=6" -frames:v 1 -q:v 3 $2
