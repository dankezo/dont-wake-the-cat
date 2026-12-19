# Don't Wake the Cat

A pixel stealth game where **your breathing is the controller**. A black cat is
asleep next to a fish bowl. Breathe slow and steady and the stealth bar fills
while the bowl slides toward you. Breathe fast, or let your pulse spike, and
the cat stirs - ears twitch, tail lashes. Stir it three times and it wakes up.
Each stolen fish raises the level: the cat sleeps lighter and you must stay
calm longer.

Built for the Presage SmartSpectra SDK Challenge (Round Two), Game/Interactive
track. Live signals come from `@smartspectra/node-sdk`; a simulation mode runs
the full game with synthetic signals so anyone can test without a camera or
API key.

## Run it

Requires Node.js >= 20 for the SDK (simulation mode works on Node >= 18).

```bash
npm install
npm start
# open http://localhost:4173
```

### Simulation mode (no key, no camera)

Default. Click **Play in simulation mode**, then use the
**Breathe calm / Breathe fast** buttons to drive the synthetic breathing and
pulse signals. This is the mode judges can test anywhere.

### Live camera mode

1. Get a free API key at https://physiology.presagetech.com
2. Start the server with the key in the environment (never hardcode it):

```bash
PRESAGE_API_KEY=your_key_here npm start
```

3. Open the page, read the consent screen, click
   **I consent - use my camera (live)**. The Node process opens the default
   camera through the SDK; breathing rate, pulse rate, and confidence are
   pushed to the page over Server-Sent Events.

## How it works

```
camera -> @smartspectra/node-sdk (Node, local)
       -> breathing.rate / cardio.pulseRate / confidence
       -> SSE (/api/events)
       -> canvas game (stealth vs stir)
```

- `server.mjs` - zero-dependency Node HTTP server. Endpoints:
  `GET /api/status`, `GET /api/events` (SSE), `POST /api/mode`
  (`simulation`|`live`), `POST /api/sim-profile` (`calm`|`restless`).
- `public/index.html` - consent screen + canvas pixel game, no build step.
- Game rule: breathing at or below the level threshold (17/min at level 1,
  dropping to 13/min) and pulse at or below 92 bpm fills stealth. Faster
  breathing or a pulse spike fills the stir meter instead.

## Consent and data handling

- A consent screen explains everything before the camera can start; live mode
  only starts after an explicit click.
- No video or frames are stored, uploaded, or displayed. The SDK processes
  frames locally; only breathing rate, pulse rate, and confidence reach the
  browser page.
- SDK telemetry is disabled (`enableTelemetry: false`).
- The API key is read from the `PRESAGE_API_KEY` environment variable only.
- This is a game, not a medical device. It makes no health or diagnostic
  claims, and the numbers are gameplay inputs, not measurements to act on.

## License

MIT
