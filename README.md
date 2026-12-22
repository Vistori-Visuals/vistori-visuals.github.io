# Vistori Visuals — portfolio site

A single-page site with no build step. Upload the files as they are and it works.

## What's inside
- `index.html`: page structure and styles
- `assets/js/`: the scripts, one file per feature
  - `loader.js`: loading screen (orange dot → eye opens and blinks → flies into the nav logo)
  - `showcase.js`: first screen (scroll into the eye on the "i" → the pupil opens onto the background reel → full screen with the studio headline; also the living eyes and letter reveal)
  - `cursor.js`: custom orange cursor with magnetic buttons (mouse only)
  - `compare.js`: blockout ↔ final drag slider
- `assets/video/`: `bg-reel.mp4` (the intro background reel), the synced blockout and final clips for the slider, and the three spots (arcade, bubbletea, proposal), which aren't shown on the page right now
- `assets/img/`: posters, logos and the favicon

## Put it on GitHub Pages
1. Go to github.com → **New repository**. Name it, for example, `vistori`, and make it **Public**.
2. In the new repo, click **Add file → Upload files**. Drag in `index.html`, `README.md` and the whole `assets` folder (including `assets/js`), keeping the folder structure. Click **Commit changes**.
3. Go to **Settings → Pages**. Under "Build and deployment", set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, then **Save**.
4. After a minute or two the site is live at `https://YOUR-USERNAME.github.io/vistori/`.

Want it on its own domain later (e.g. vistorivisuals.com)? Add it under **Settings → Pages → Custom domain**.

## Things to edit
In `index.html`, search for `EDIT:`
- your real email address (it appears twice in the contact buttons)
- your Instagram link


## Swapping in the intro reel
The full-screen video you land on after scrolling through the eye is a muted, looping background reel.
1. Export the reel as **1920×1080 (or 1280×720), H.264 MP4, no audio**, ideally under 6 MB (CRF 24–26 in HandBrake or ffmpeg). Make the last frame flow into the first so the loop doesn't jump.
2. Name it `bg-reel.mp4` and replace `assets/video/bg-reel.mp4`.
3. Replace `assets/img/poster-bg-reel.jpg` with a still from the reel (it shows while the video loads).
4. Keep the bottom-left and bottom-right of the frame calm: the headline and the "What we make" card sit there.

The headline, description, buttons and the "What we make" card are in the `#work` section of `index.html`.

## Pages
- `index.html`: home (eye loader, scroll into the eye, studio intro, client logos, Selected work, contact)
- `about.html`: About (opening film, who we are, our story, how we work with the blockout ↔ final slider, a note from our creative director, client logos, contact)
- `assets/css/site.css`: styles shared by both pages
- `assets/js/work.js`: the Selected work overview (all films at once with short silent previews, click to watch with sound)

## Adding a project to Selected work
In `index.html`, copy one `<figure class="work-card">` block inside `.work-grid`, then change the video, poster, title and the line under it. `data-video` is the full film; `data-src` is a short silent preview (about 6 to 8 seconds, 854×480) in `assets/video/previews/`. Add `<span class="tag">Spec ad</span>` for unofficial concepts for real brands. Add the class `vert` for upright 9:16 films and keep those last. The desktop layout is made for four wide films and two upright ones.
