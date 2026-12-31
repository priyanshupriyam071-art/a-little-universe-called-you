Put your short film / montage here.

  1. Export it as an MP4 (H.264 video, AAC audio) and name it:  our-story.mp4
     so the path is:  public/videos/our-story.mp4
  2. Open src/data/personalData.js and set  video.src  to  "/videos/our-story.mp4".
  3. Optional: change  video.poster  and  video.captions  to match your film.

Until `video.src` is set — or if the file is missing and fails to load — the site
automatically plays a cinematic 4-slide photo placeholder built from
`video.slides`, so the section is never empty.

Keep it light: 1080p, roughly 20–60 seconds, ideally under ~30 MB so it loads
smoothly on phones. A quick compress example with ffmpeg:

  ffmpeg -i original.mov -vf "scale=1920:-2" -c:v libx264 -crf 24 -preset slow ^
         -c:a aac -b:a 128k -movflags +faststart public/videos/our-story.mp4

Only add footage you own or have permission to use.
