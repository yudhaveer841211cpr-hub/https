# Boundary Live

Open `index.html` in a modern browser. The prototype includes:

- mobile camera preview with a TV-style score overlay;
- scoring for 0/1/2/3/4/6, wides, no-balls, wickets, undo, and score correction;
- two batters, striker selection, automatic batting figures, bowler figures, run rate, target and last-six balls;
- match setup, local persistence, screen-awake request, fullscreen broadcast mode, and a viewer link containing the current scorecard state.

## Production setup for remote viewers

The browser can show the phone camera locally, but it cannot automatically send that camera to remote viewers. For a real shared live link, deploy the page over HTTPS and connect it to:

1. a realtime database or websocket service for score updates;
2. a WebRTC/SFU provider such as LiveKit, Daily, or Cloudflare Calls for the camera feed, or an RTMP ingest + HLS service for larger audiences;
3. authentication / room access so the broadcaster can publish and viewers can subscribe.

## Live score room

For live score updates between phones, run the included server:

```bash
node server.js
```

Open `http://localhost:4173` on the broadcaster phone, tap **Copy live viewer link**, and share that link. The viewer page listens to the room with Server-Sent Events, so score edits, striker changes, wickets, and match settings update automatically.

For phones outside the same network, deploy this folder to an HTTPS Node host and expose the port. A public host is required; `localhost` only works on the device running the server.

The current live room syncs the scoreboard. The camera still needs a WebRTC/SFU provider such as LiveKit, Daily, or Cloudflare Calls, or an RTMP ingest + HLS service for remote video.
