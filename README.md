# 🌿 Animal Crossing: Wild World — EmulatorJS

A fullscreen NDS emulation deployment powered by [EmulatorJS](https://emulatorjs.org/), ready for [Render](https://render.com).

## Deploy to Render

1. **Push this repo to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Create a new Web Service on Render**
   - Go to [render.com](https://render.com) → New → Web Service
   - Connect your GitHub repo
   - Render auto-detects `render.yaml` — just click **Deploy**

3. **That's it!** Your game will be live at `https://your-service.onrender.com`

## Local dev

```bash
npm install
node server.js
# Open http://localhost:3000
```

## Structure

```
acww-emulator/
├── rom/
│   └── acww.nds          ← NDS ROM (served via /rom/acww.nds)
├── public/
│   └── index.html        ← Fullscreen EmulatorJS frontend
├── server.js             ← Express server with range-request support
├── package.json
└── render.yaml
```

## Notes

- The ROM is served with `Accept-Ranges: bytes` so EmulatorJS can stream it in chunks.
- Save states are handled in-browser by EmulatorJS (IndexedDB).
- The game launches fullscreen automatically after the play button is clicked.
