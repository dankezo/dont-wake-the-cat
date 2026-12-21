---
title: "Don't Wake the Cat — a stealth game you play by breathing"
published: false
tags: devchallenge, presagechallenge, gamedev, javascript
---

*This is a submission for the [Presage SmartSpectra SDK Challenge: Round Two](https://dev.to/challenges/presage-2026-12-09).*

## What I Built

The first warning is a twitch of the cat's ears. The next is a flick of its tail. If you want that goldfish, keep the room quiet.

In live play, my hands have nothing to do. Two camera-derived inputs move a fishbowl across the counter and decide whether a sleeping cat wakes up. Steal five fish to win. Get caught three times and the kitchen closes for the night.

## Demo

[Watch the 80-second demo on YouTube](https://youtu.be/gosh95se53U)

The first run cost me three strikes and I left without a fish. The camera section uses screenshots captured during that run. You can see the bowl moving when both readings fall below the level limits and the score freezing when tracking drops. The recorded gameplay at the end uses the labeled simulation controls to show the theft animation and the three-strike rule.

## How It Responds to Human Signals

The Node process asks SmartSpectra for `BREATHING_RATE` and `PULSE_RATE`. Its metrics handler decodes the latest `breathing.rate` and `cardio.pulseRate` samples. The browser draws an original pixel scene and synthesizes its sound effects with Web Audio.

At level one, readings at or below 17 breaths per minute and 92 bpm advance the bowl. Each stolen fish lowers the breathing threshold by one, down to 13. Crossing either limit fills the cat's stirring meter. The further you go past it, the faster it fills. These thresholds set the difficulty of the game.

The tricky part was deciding what silence means. A missing measurement could look like a very quiet player. The two readings can arrive separately, so the game pairs them only while both are recent. If the camera loses its subject, scoring pauses. There is no free fish for walking away.

## Code

[Source and setup](https://github.com/dankezo/dont-wake-the-cat). Use Node.js 22.9 or newer, run `npm ci` and `npm start`, then visit `http://127.0.0.1:4173/`. Choose **Try simulation** to play with clearly labeled synthetic signals. For camera play, supply your own `PRESAGE_API_KEY` locally as described in the README. The key stays out of the browser.

## Consent and Data Handling

The camera stays off until the player explicitly agrees. A local SmartSpectra worker uses the default webcam. Only numeric readings and state codes pass to the game page on the same machine. The game never displays, uploads or saves camera frames. Current readings and a per-round range stay in memory. Exiting or reloading clears the round. There is no stored player history to delete.

Stop camera, switching away, closing the tab or ending the game stops the session. SDK session telemetry is disabled with `enableTelemetry: false`. The SDK can contact Presage for authentication and usage. See [Presage's privacy notes](https://smartspectra.presagetech.com/docs/telemetry-and-privacy). There are no analytics or optional AI services during play. Any recorded demo is a separate, deliberate screen capture. The game makes no medical claims.

## Prize Categories

Best Game or Interactive Experience.
