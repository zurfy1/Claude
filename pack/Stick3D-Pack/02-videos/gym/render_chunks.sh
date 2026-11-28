#!/usr/bin/env bash
# render 1080x1920 (scale 1.5 of the 720x1280 comp) in chunks (a failure only loses one chunk), then concat + mux
cd "$(dirname "$0")/../../engine"; OUT=../02-videos/gym/out; GL=$(cat ../.gl-flag); mkdir -p $OUT
for r in "0-249" "250-499" "500-749" "750-999" "1000-1249" "1250-1487"; do
  f=$OUT/part_${r}.mp4; [ -s "$f" ] && continue
  for try in 1 2; do npx remotion render GymEconomics "$f" --gl=$GL --concurrency=4 --muted --log=error --timeout=180000 --scale=1.5 --frames=$r >> $OUT/render.log 2>&1 && break; done
  echo "chunk $r done: $(ls -la $f 2>/dev/null | awk '{print $5}')"
done
cd $OUT; ls part_*.mp4 | sort -t_ -k2 -n | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy video.mp4
ffmpeg -y -v error -i video.mp4 -i ../../../engine/public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest ../final/how-do-gyms-work.mp4
echo ALL DONE
