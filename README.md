# Don't Wake the Cat

Steal five fish before the cat wakes up three times. The bowl tracks stealth and the cat's ears, eyes and tail track risk. Two inputs control the room in live play — breathing rate and pulse from Presage SmartSpectra.

[Watch the 80-second demo](https://youtu.be/gosh95se53U) · [Challenge entry](DEV-POST.md)

## Run on the computer with the webcam

Use Node.js 22.9+ (tested with Node 24 on Windows x64). From the project root:

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:4173/ on the same computer. No web build or account is required for **Try simulation**. **Breathe calm** and **Breathe fast** change synthetic inputs. The tab stays playable if the server stops after loading. A fresh page load needs the local server.

## Optional camera setup

Use your own Presage key from https://physiology.presagetech.com with access to breathing rate and pulse. Put the variable `PRESAGE_API_KEY` in an untracked `.env` file in this directory before starting. Never share it. Alternatively, on Windows run `.\start-live.ps1` in PowerShell after installing dependencies. Its hidden prompt uses process memory if there is no file. Keep this window open and off camera. Do not paste a key into a shell command.

Choose **Play with camera**, read the notice and opt in. Windows must allow desktop apps to use the webcam. Close video call software and face a light. Wait for both measurements. Breathe comfortably. Use simulation for deliberate extremes. These are game thresholds only.

## Rules and signals

A maximum of 17 breaths/min and 92 bpm advances stealth on level one. The breathing threshold falls by one each level, to 13. Exceeding either threshold raises the stirring meter. Full stealth earns one fish. A full stirring meter costs one strike. Each event resets both meters and allows a short recovery. Five fish win, three strikes end the run.

- `server.mjs` serves five public paths and one exclusive, same-origin camera stream on loopback. The status endpoint exposes two booleans. No raw errors or secrets are returned.
- `sensor.mjs` uses the native Node SDK in a child process with muted output. `pair.mjs` combines the two streams. Values expire after 4.5 seconds. Framing warnings suspend scoring and clear the pair. The server stops after 45 seconds without a complete pair or 15 minutes total.
- `public/engine.js` owns the game rules. `public/art.js` draws the scene. `public/app.js` handles animation, Web Audio, tracking and consent.
- Stop camera, leave the tab or finish to end capture. To clear the final in-memory range, exit the round or reload. No images, audio or signal history are written to disk by the game. The browser receives numbers and state codes only. No runtime AI, analytics or other web service is integrated. SDK authentication and usage may require Presage connectivity. Read [SDK privacy](https://smartspectra.presagetech.com/docs/telemetry-and-privacy).
- `npm test` checks thresholds, terminal states, split and stale samples, synthetic inputs, HTTP access, cleanup and injected failures. It uses a test double for camera sessions. It cannot certify device readings or a working API key.

See [demo script](DEMO-SCRIPT.md) and [unpublished DEV draft](DEV-POST.md).
