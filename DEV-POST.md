---
title: "Don't Wake the Cat: a stealth game controlled by your breathing"
published: false
tags: presagechallenge, gamedev, javascript, webdev
---

*This is a submission for the [Presage SmartSpectra SDK Challenge: Round Two](https://dev.to/challenges/presage-2026-12-09).*

## What it does

A black cat is asleep next to a fish bowl, and you are the thief. There is no
keyboard control and no mouse control: **your breathing is the controller.**

Breathe slow and steady and the stealth bar fills while the fish bowl slides
toward you. Breathe fast, or let your pulse spike, and the cat stirs - ears
twitch, tail lashes, the Zzz shrink. Stir it three times and it wakes up,
eyes open, game over. Every stolen fish raises the level: the cat sleeps
lighter, so the calm threshold drops and stealth fills slower.

It is a real cause-and-effect loop, not a dashboard with numbers glued on:
the live breathing and pulse signals from the SmartSpectra SDK are the only
input the game accepts.

Code: https://github.com/dankezo/dont-wake-the-cat (public repo, setup in README)

## How it works

A small zero-dependency Node server runs `@smartspectra/node-sdk` locally:

```
camera -> SmartSpectra SDK (Node, local)
       -> breathing.rate / cardio.pulseRate / confidence
       -> Server-Sent Events
       -> canvas pixel game (stealth vs stir)
```

- The SDK is created with `breathingMetrics` + `cardioMetrics` and
  `enableTelemetry: false`. Each `metrics` event is decoded and the latest
  breathing rate, pulse rate, and confidence are pushed to the page over SSE.
- Game rule: breathing at or below the level threshold (17/min at level 1,
  down to 13/min at level 5) with pulse at or below 92 bpm fills stealth.
  Faster breathing or a pulse spike fills the stir meter instead, faster the
  further you are over the line.
- **Simulation mode** runs the identical game with synthetic signals and
  calm/fast breathing buttons, so judges can test the full loop without a
  camera or API key. Live mode is one env var and one consent click away.
- The cat is drawn with plain canvas rectangles - pixel sprite, breathing
  body, ear twitches driven by the stir meter, tail that lashes harder the
  closer you are to waking it.

## Demo

<!-- VIDEO: embed demo video here before publishing.
     Must show: consent screen, live breathing/pulse numbers moving,
     calm breathing filling stealth, fast breathing stirring the cat,
     one wake-up, one stolen fish. -->

## Consent and Data Handling

- A consent screen explains the camera use before anything starts; live mode
  only begins after an explicit "I consent" click.
- No video or frames are stored, uploaded, or displayed anywhere. The SDK
  processes frames locally on the player's machine; only breathing rate,
  pulse rate, and a confidence score reach the game page.
- SDK telemetry is disabled in code (`enableTelemetry: false`).
- The API key is read from an environment variable, never hardcoded or
  committed.
- This is a game, not a medical device. It makes no health, diagnostic, or
  wellness claims; the signals are gameplay inputs only.

## Setup

```bash
npm install
npm start                       # simulation mode, no key needed
PRESAGE_API_KEY=your_key npm start   # live camera mode
# open http://localhost:4173
```

Node.js >= 20 for the SDK, >= 18 for simulation only. Free API key from
physiology.presagetech.com.
