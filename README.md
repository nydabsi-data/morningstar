# Morning Star

A dashboard for tracking pilot exam preparation: overall readiness, study status, scores by subject, monthly averages, daily study time and an exam/task calendar.

## Run it

Open the folder with any static server (VS Code *Live Server*, or deploy to GitHub Pages / Vercel). No build step: plain HTML, CSS and JavaScript.

## Structure

```
index.html            Dashboard shell (sidebar, header, #view)
css/dash.css          Dashboard styles (light + dark)
js/dash.js            Pages, cards, charts, study log, schedule
login.html            Sign-in page (Supabase auth, or continue as guest)
js/config.js          Supabase public URL + publishable key
sw.js                 Service worker (offline cache) - bump CACHE on each release
```

Study logs and calendar items are stored on the device (`localStorage`, key `ohh_dash_v1`).
The question bank and lessons were removed; the "การเรียน" menu pages are empty, ready for new content.
