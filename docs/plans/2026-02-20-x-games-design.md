# X Games Collection - Design Document

## Overview

Three standalone vanilla HTML/JS/CSS mobile games optimized for the X (Twitter) experience. Goal: grow audience through viral, shareable micro-games.

## Hosting

Each game deployed as a subdomain of `dylanbrodeur.org`:
- `thumbrace.dylanbrodeur.org`
- `deadcenter.dylanbrodeur.org`
- `tempotap.dylanbrodeur.org`

## Tech Stack

- Vanilla HTML/CSS/JS - no frameworks, no build step
- Static site deployment (Vercel)
- Web Audio API (Tempo Tap)
- Canvas API (shareable result images)

## Project Structure

```
X_app/
├── thumb-race/
│   ├── index.html
│   ├── style.css
│   ├── game.js
│   └── og-image.png
├── dead-center/
│   ├── index.html
│   ├── style.css
│   ├── game.js
│   └── og-image.png
├── tempo-tap/
│   ├── index.html
│   ├── style.css
│   ├── game.js
│   └── og-image.png
└── docs/
    └── plans/
```

## Shared Design Principles

- Dark theme by default (matches X dark mode)
- Full viewport, no scrolling
- Touch-optimized: large targets, `touch-action: manipulation`, no hover states
- Game flow: Title screen -> Game -> Results -> Share to X
- OG meta tags for rich Twitter card previews
- Share button generates pre-filled tweet with score + link
- Canvas-based result card generated client-side
- Haptic feedback via `navigator.vibrate()` where supported
- All games < 30 seconds to play

## Game 1: Thumb Race

**Concept:** Two-thumb alternating tap sprint. Left/right zones on screen light up alternately. Tap the lit zone. 10-second timer.

**Flow:**
1. Title screen with "TAP TO START"
2. 3-2-1 countdown
3. Left/right zones light up alternately - tap the lit zone
4. Miss or tap wrong side = small penalty
5. Timer hits 0 -> results screen
6. Score: taps/second, accuracy %, overall score
7. Share tweet: "I hit X.X taps/sec on Thumb Race! Can you beat me?"

**UX:** Full viewport split left/right. Large touch targets. Haptic on tap.

## Game 2: Dead Center

**Concept:** Tap exactly the center of the screen. No guides, no crosshair. Score = distance from true center in pixels.

**Flow:**
1. Title screen explaining the concept
2. Blank screen - tap where you think center is
3. Animated reveal: your tap point, true center, distance
4. Best of 5 rounds (screen disrupted between rounds to prevent memorization)
5. Final score: average distance from center (lower = better)
6. Share tweet: "I was X.Xpx off Dead Center. Think you can do better?"

**UX:** Minimal UI to avoid giving visual reference points. Brief animation between rounds covers the screen.

## Game 3: Tempo Tap

**Concept:** Hear/see a rhythm pattern, then tap it back. Score based on timing accuracy.

**Flow:**
1. Title screen with headphones recommendation
2. Visual + audio beat plays (pulsing circle + tap sound)
3. "Your turn" - tap to reproduce the rhythm
4. Score each tap's timing deviation in milliseconds
5. 5 rounds, progressively harder patterns
6. Final score: average timing accuracy percentage
7. Share tweet: "My rhythm accuracy: X% on Tempo Tap!"

**UX:** Single large tap zone (whole screen). Web Audio API for precise timing. Visual fallback (pulsing animation) for muted phones.
