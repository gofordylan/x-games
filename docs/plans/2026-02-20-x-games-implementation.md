# X Games Collection Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build three standalone vanilla HTML/JS/CSS mobile games (Thumb Race, Dead Center, Tempo Tap) optimized for the X mobile experience with shareable results.

**Architecture:** Each game is a self-contained folder with `index.html`, `style.css`, and `game.js`. No frameworks, no build step. Each game follows the same flow: title screen -> gameplay -> results -> share to X. Games share a common dark-theme visual language but have no shared code dependencies.

**Tech Stack:** Vanilla HTML5, CSS3, JavaScript (ES6+), Web Audio API, Canvas API, Vercel static deployment.

**Design doc:** `docs/plans/2026-02-20-x-games-design.md`

---

### Task 1: Thumb Race - HTML scaffold and base styles

**Files:**
- Create: `thumb-race/index.html`
- Create: `thumb-race/style.css`

**Step 1: Create the HTML file**

Create `thumb-race/index.html` with:
- Viewport meta tag: `<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">`
- OG meta tags for X card: `twitter:card` = `summary_large_image`, `twitter:title` = `Thumb Race`, `twitter:description` = `How fast can your thumbs go? 10-second sprint.`
- Three screen divs: `#title-screen`, `#game-screen`, `#result-screen` - only one visible at a time
- Title screen: game name "THUMB RACE", tagline "How fast can your thumbs go?", "TAP TO START" button
- Game screen: `#countdown` overlay, `#timer` display, `#tap-count` display, two zones `#left-zone` and `#right-zone`
- Result screen: `#final-tps` (taps per second), `#final-accuracy`, `#final-score`, "SHARE ON X" button, "PLAY AGAIN" button
- Link to `style.css` and `game.js`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <meta property="og:title" content="Thumb Race">
    <meta property="og:description" content="How fast can your thumbs go? 10-second sprint.">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Thumb Race">
    <meta name="twitter:description" content="How fast can your thumbs go? 10-second sprint.">
    <title>Thumb Race</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div id="title-screen" class="screen active">
        <h1>THUMB<br>RACE</h1>
        <p class="tagline">How fast can your thumbs go?</p>
        <button id="start-btn">TAP TO START</button>
    </div>

    <div id="game-screen" class="screen">
        <div id="countdown"></div>
        <div id="hud">
            <span id="timer">10.0</span>
            <span id="tap-count">0</span>
        </div>
        <div id="zones">
            <div id="left-zone" class="zone">L</div>
            <div id="right-zone" class="zone">R</div>
        </div>
    </div>

    <div id="result-screen" class="screen">
        <h2>RESULTS</h2>
        <div class="stat">
            <span class="stat-value" id="final-tps">0.0</span>
            <span class="stat-label">taps/sec</span>
        </div>
        <div class="stat">
            <span class="stat-value" id="final-accuracy">0%</span>
            <span class="stat-label">accuracy</span>
        </div>
        <div class="stat">
            <span class="stat-value" id="final-score">0</span>
            <span class="stat-label">score</span>
        </div>
        <button id="share-btn">SHARE ON X</button>
        <button id="replay-btn">PLAY AGAIN</button>
    </div>

    <script src="game.js"></script>
</body>
</html>
```

**Step 2: Create the CSS file**

Create `thumb-race/style.css` with:
- Dark theme: `background: #000`, `color: #fff`
- `touch-action: manipulation` on body to kill 300ms tap delay
- Full viewport: `html, body { margin: 0; height: 100dvh; overflow: hidden; }`
- `.screen` base: `display: none; position: fixed; inset: 0;` centered with flexbox
- `.screen.active`: `display: flex;`
- Title screen: centered vertically, `h1` large (clamp-based), neon-style glow
- Game screen zones: each 50% width, full height, with active state glow
- `.zone.active` background highlight (left = blue, right = red)
- `.zone.hit` brief green flash on correct tap
- `.zone.miss` brief red flash on wrong tap
- HUD: fixed top, timer left, tap count right
- Countdown overlay: centered, large font, `z-index: 10`
- Result screen: centered stats, large values, smaller labels
- Buttons: large touch targets (min 48px height), rounded, bold text
- Share button: X brand-adjacent dark style
- All transitions smooth, 100-200ms

```css
*, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

html, body {
    height: 100dvh;
    overflow: hidden;
    background: #000;
    color: #fff;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
    touch-action: manipulation;
    -webkit-user-select: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}

.screen {
    display: none;
    position: fixed;
    inset: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.screen.active {
    display: flex;
}

/* Title Screen */
#title-screen h1 {
    font-size: clamp(3rem, 15vw, 6rem);
    font-weight: 900;
    text-align: center;
    letter-spacing: 0.05em;
    text-shadow: 0 0 40px rgba(59, 130, 246, 0.5);
}

.tagline {
    font-size: clamp(0.9rem, 4vw, 1.2rem);
    color: #888;
    margin-top: 0.5rem;
}

#start-btn {
    margin-top: 3rem;
    padding: 1rem 2.5rem;
    font-size: 1.1rem;
    font-weight: 700;
    background: #fff;
    color: #000;
    border: none;
    border-radius: 100px;
    cursor: pointer;
    letter-spacing: 0.1em;
}

/* Game Screen */
#game-screen {
    flex-direction: column;
}

#hud {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
    padding: 1rem 1.5rem;
    font-size: 1.5rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    z-index: 5;
}

#countdown {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: clamp(5rem, 25vw, 10rem);
    font-weight: 900;
    z-index: 10;
    background: rgba(0, 0, 0, 0.8);
}

#countdown.hidden {
    display: none;
}

#zones {
    display: flex;
    width: 100%;
    height: 100%;
}

.zone {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    font-weight: 700;
    color: #333;
    transition: background 0.1s;
    border: 1px solid #111;
}

.zone.active {
    color: #fff;
}

#left-zone.active {
    background: rgba(59, 130, 246, 0.3);
    box-shadow: inset 0 0 60px rgba(59, 130, 246, 0.2);
}

#right-zone.active {
    background: rgba(239, 68, 68, 0.3);
    box-shadow: inset 0 0 60px rgba(239, 68, 68, 0.2);
}

.zone.hit {
    background: rgba(34, 197, 94, 0.4) !important;
}

.zone.miss {
    background: rgba(239, 68, 68, 0.4) !important;
}

/* Result Screen */
#result-screen h2 {
    font-size: 1.2rem;
    letter-spacing: 0.2em;
    color: #888;
    margin-bottom: 2rem;
}

.stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 1.5rem;
}

.stat-value {
    font-size: clamp(2.5rem, 12vw, 4rem);
    font-weight: 900;
    font-variant-numeric: tabular-nums;
}

.stat-label {
    font-size: 0.85rem;
    color: #888;
    letter-spacing: 0.15em;
    text-transform: uppercase;
}

#share-btn {
    margin-top: 2rem;
    padding: 1rem 2.5rem;
    font-size: 1rem;
    font-weight: 700;
    background: #fff;
    color: #000;
    border: none;
    border-radius: 100px;
    cursor: pointer;
    letter-spacing: 0.05em;
}

#replay-btn {
    margin-top: 1rem;
    padding: 0.8rem 2rem;
    font-size: 0.9rem;
    font-weight: 600;
    background: transparent;
    color: #888;
    border: 1px solid #333;
    border-radius: 100px;
    cursor: pointer;
    letter-spacing: 0.05em;
}
```

**Step 3: Verify in browser**

Run: `open thumb-race/index.html` (or use a local server)
Expected: Dark screen, "THUMB RACE" title centered, "TAP TO START" button. Only title screen visible.

**Step 4: Commit**

```bash
git add thumb-race/index.html thumb-race/style.css
git commit -m "feat(thumb-race): add HTML scaffold and base styles"
```

---

### Task 2: Thumb Race - Game logic

**Files:**
- Create: `thumb-race/game.js`

**Step 1: Write the game logic**

Create `thumb-race/game.js` with:
- State object: `{ screen, taps, hits, misses, activeSide, timeLeft, timerInterval, gameActive }`
- `showScreen(name)`: removes `.active` from all screens, adds to target
- `startGame()`: called from TAP TO START. Shows game screen, runs countdown (3, 2, 1, GO!), then starts game loop
- `countdown()`: shows 3, 2, 1 with 1-second intervals, then hides countdown overlay and calls `startRound()`
- `startRound()`: sets random active side (left/right), highlights that zone
- `handleTap(side)`: if `side === activeSide`, increment hits, flash green, haptic, start next round. Else increment misses, flash red.
- `startTimer()`: `setInterval` every 100ms, decrements `timeLeft`, updates `#timer`. At 0, calls `endGame()`
- `endGame()`: clears interval, calculates scores, shows result screen
- Score calculation: `tps = hits / 10`, `accuracy = hits / (hits + misses) * 100`, `score = Math.round(tps * accuracy)`
- `shareOnX()`: opens `https://twitter.com/intent/tweet?text=...` with score and link
- `replay()`: resets state, shows title screen
- Event listeners: touch events on zones (use `touchstart` to avoid delay), click on buttons

```javascript
(function () {
    const $ = (sel) => document.querySelector(sel);

    const state = {
        taps: 0,
        hits: 0,
        misses: 0,
        activeSide: null,
        timeLeft: 10.0,
        timerInterval: null,
        gameActive: false,
    };

    function showScreen(name) {
        document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
        $(`#${name}-screen`).classList.add('active');
    }

    function vibrate(ms) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function flashZone(zone, cls) {
        zone.classList.add(cls);
        setTimeout(() => zone.classList.remove(cls), 150);
    }

    function setActiveZone() {
        const sides = ['left', 'right'];
        const side = sides[Math.floor(Math.random() * 2)];
        state.activeSide = side;

        $('#left-zone').classList.toggle('active', side === 'left');
        $('#right-zone').classList.toggle('active', side === 'right');
    }

    function handleTap(side) {
        if (!state.gameActive) return;

        state.taps++;
        const zone = $(`#${side}-zone`);

        if (side === state.activeSide) {
            state.hits++;
            flashZone(zone, 'hit');
            vibrate(10);
            setActiveZone();
        } else {
            state.misses++;
            flashZone(zone, 'miss');
            vibrate([30, 20, 30]);
        }

        $('#tap-count').textContent = state.hits;
    }

    function startTimer() {
        state.timeLeft = 10.0;
        $('#timer').textContent = '10.0';

        state.timerInterval = setInterval(() => {
            state.timeLeft = Math.max(0, state.timeLeft - 0.1);
            $('#timer').textContent = state.timeLeft.toFixed(1);

            if (state.timeLeft <= 0) {
                endGame();
            }
        }, 100);
    }

    function endGame() {
        state.gameActive = false;
        clearInterval(state.timerInterval);

        const tps = (state.hits / 10).toFixed(1);
        const accuracy = state.taps > 0 ? Math.round((state.hits / state.taps) * 100) : 0;
        const score = Math.round(parseFloat(tps) * accuracy);

        $('#final-tps').textContent = tps;
        $('#final-accuracy').textContent = accuracy + '%';
        $('#final-score').textContent = score;

        showScreen('result');
    }

    function runCountdown(cb) {
        const el = $('#countdown');
        el.classList.remove('hidden');
        let count = 3;
        el.textContent = count;

        const interval = setInterval(() => {
            count--;
            if (count > 0) {
                el.textContent = count;
            } else if (count === 0) {
                el.textContent = 'GO!';
            } else {
                clearInterval(interval);
                el.classList.add('hidden');
                cb();
            }
        }, 800);
    }

    function startGame() {
        state.taps = 0;
        state.hits = 0;
        state.misses = 0;
        state.gameActive = false;
        $('#tap-count').textContent = '0';

        showScreen('game');

        runCountdown(() => {
            state.gameActive = true;
            setActiveZone();
            startTimer();
        });
    }

    function shareOnX() {
        const tps = $('#final-tps').textContent;
        const accuracy = $('#final-accuracy').textContent;
        const text = encodeURIComponent(
            `I hit ${tps} taps/sec with ${accuracy} accuracy on Thumb Race! Can you beat me?\n\nthumbrace.dylanbrodeur.org`
        );
        window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
    }

    // Event listeners
    $('#start-btn').addEventListener('click', startGame);
    $('#share-btn').addEventListener('click', shareOnX);
    $('#replay-btn').addEventListener('click', () => showScreen('title'));

    // Touch events for zones (touchstart for zero delay)
    $('#left-zone').addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleTap('left');
    });
    $('#right-zone').addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleTap('right');
    });

    // Mouse fallback for desktop testing
    $('#left-zone').addEventListener('mousedown', () => handleTap('left'));
    $('#right-zone').addEventListener('mousedown', () => handleTap('right'));
})();
```

**Step 2: Test in browser**

Run: `npx serve thumb-race` (or `python3 -m http.server 8000 -d thumb-race`)
Expected: Full game flow works - title -> countdown -> alternating zones -> tap -> timer -> results -> share link opens X intent

**Step 3: Commit**

```bash
git add thumb-race/game.js
git commit -m "feat(thumb-race): add game logic"
```

---

### Task 3: Dead Center - HTML scaffold and base styles

**Files:**
- Create: `dead-center/index.html`
- Create: `dead-center/style.css`

**Step 1: Create the HTML file**

Create `dead-center/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <meta property="og:title" content="Dead Center">
    <meta property="og:description" content="Tap the exact center of your screen. Sounds easy.">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Dead Center">
    <meta name="twitter:description" content="Tap the exact center of your screen. Sounds easy.">
    <title>Dead Center</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div id="title-screen" class="screen active">
        <h1>DEAD<br>CENTER</h1>
        <p class="tagline">Tap the exact center of your screen.</p>
        <p class="tagline-sub">Sounds easy.</p>
        <button id="start-btn">TAP TO START</button>
    </div>

    <div id="game-screen" class="screen">
        <div id="round-indicator"></div>
        <div id="tap-area"></div>
        <div id="reveal-overlay" class="hidden">
            <div id="crosshair-center"></div>
            <div id="crosshair-tap"></div>
            <div id="distance-line"></div>
            <div id="distance-label"></div>
        </div>
    </div>

    <div id="disruption-screen" class="screen">
        <div id="disruption-animation"></div>
    </div>

    <div id="result-screen" class="screen">
        <h2>RESULTS</h2>
        <div class="rounds-detail" id="rounds-detail"></div>
        <div class="stat">
            <span class="stat-value" id="final-distance">0.0</span>
            <span class="stat-label">avg pixels off</span>
        </div>
        <div class="stat">
            <span class="stat-value" id="final-grade"></span>
            <span class="stat-label">grade</span>
        </div>
        <button id="share-btn">SHARE ON X</button>
        <button id="replay-btn">PLAY AGAIN</button>
    </div>

    <script src="game.js"></script>
</body>
</html>
```

**Step 2: Create the CSS file**

Create `dead-center/style.css`:

```css
*, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

html, body {
    height: 100dvh;
    overflow: hidden;
    background: #000;
    color: #fff;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
    touch-action: manipulation;
    -webkit-user-select: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}

.screen {
    display: none;
    position: fixed;
    inset: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.screen.active {
    display: flex;
}

/* Title */
#title-screen h1 {
    font-size: clamp(3rem, 15vw, 6rem);
    font-weight: 900;
    text-align: center;
    letter-spacing: 0.05em;
    text-shadow: 0 0 40px rgba(168, 85, 247, 0.5);
}

.tagline {
    font-size: clamp(0.9rem, 4vw, 1.2rem);
    color: #aaa;
    margin-top: 0.5rem;
}

.tagline-sub {
    font-size: clamp(0.8rem, 3.5vw, 1rem);
    color: #555;
    margin-top: 0.3rem;
    font-style: italic;
}

#start-btn, #share-btn {
    margin-top: 3rem;
    padding: 1rem 2.5rem;
    font-size: 1.1rem;
    font-weight: 700;
    background: #fff;
    color: #000;
    border: none;
    border-radius: 100px;
    cursor: pointer;
    letter-spacing: 0.1em;
}

#replay-btn {
    margin-top: 1rem;
    padding: 0.8rem 2rem;
    font-size: 0.9rem;
    font-weight: 600;
    background: transparent;
    color: #888;
    border: 1px solid #333;
    border-radius: 100px;
    cursor: pointer;
}

/* Game */
#game-screen {
    cursor: crosshair;
}

#round-indicator {
    position: absolute;
    top: 1rem;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.85rem;
    color: #444;
    letter-spacing: 0.2em;
    z-index: 5;
}

#tap-area {
    position: absolute;
    inset: 0;
}

#reveal-overlay {
    position: absolute;
    inset: 0;
    z-index: 10;
}

#reveal-overlay.hidden {
    display: none;
}

#crosshair-center {
    position: absolute;
    width: 20px;
    height: 20px;
    border: 2px solid rgba(168, 85, 247, 0.8);
    border-radius: 50%;
    transform: translate(-50%, -50%);
}

#crosshair-tap {
    position: absolute;
    width: 16px;
    height: 16px;
    background: #fff;
    border-radius: 50%;
    transform: translate(-50%, -50%);
}

#distance-line {
    position: absolute;
    height: 2px;
    background: rgba(255, 255, 255, 0.3);
    transform-origin: left center;
}

#distance-label {
    position: absolute;
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
    transform: translate(-50%, -50%);
}

/* Disruption */
#disruption-screen {
    background: #000;
}

#disruption-animation {
    width: 100%;
    height: 100%;
    background: linear-gradient(45deg, #111 25%, #0a0a0a 50%, #111 75%);
    background-size: 200% 200%;
    animation: disrupt 0.8s ease-in-out;
}

@keyframes disrupt {
    0% { background-position: 0% 0%; opacity: 1; }
    50% { background-position: 100% 100%; opacity: 0.5; }
    100% { background-position: 0% 0%; opacity: 1; }
}

/* Results */
#result-screen h2 {
    font-size: 1.2rem;
    letter-spacing: 0.2em;
    color: #888;
    margin-bottom: 1rem;
}

.rounds-detail {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 2rem;
}

.round-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #333;
}

.round-dot.good { background: #22c55e; }
.round-dot.ok { background: #eab308; }
.round-dot.bad { background: #ef4444; }

.stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 1.5rem;
}

.stat-value {
    font-size: clamp(2.5rem, 12vw, 4rem);
    font-weight: 900;
    font-variant-numeric: tabular-nums;
}

.stat-label {
    font-size: 0.85rem;
    color: #888;
    letter-spacing: 0.15em;
    text-transform: uppercase;
}
```

**Step 3: Verify in browser**

Expected: Dark screen, "DEAD CENTER" title with purple glow, subtitle, start button.

**Step 4: Commit**

```bash
git add dead-center/index.html dead-center/style.css
git commit -m "feat(dead-center): add HTML scaffold and base styles"
```

---

### Task 4: Dead Center - Game logic

**Files:**
- Create: `dead-center/game.js`

**Step 1: Write the game logic**

Create `dead-center/game.js`:

```javascript
(function () {
    const $ = (sel) => document.querySelector(sel);

    const TOTAL_ROUNDS = 5;

    const state = {
        round: 0,
        distances: [],
    };

    function showScreen(name) {
        document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
        $(`#${name}-screen`).classList.add('active');
    }

    function vibrate(ms) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function getCenter() {
        return {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
        };
    }

    function getDistance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    function showReveal(tapX, tapY) {
        const center = getCenter();
        const dist = getDistance(tapX, tapY, center.x, center.y);

        state.distances.push(dist);

        // Position elements
        const overlay = $('#reveal-overlay');
        const centerEl = $('#crosshair-center');
        const tapEl = $('#crosshair-tap');
        const lineEl = $('#distance-line');
        const labelEl = $('#distance-label');

        centerEl.style.left = center.x + 'px';
        centerEl.style.top = center.y + 'px';

        tapEl.style.left = tapX + 'px';
        tapEl.style.top = tapY + 'px';

        // Line between points
        const angle = Math.atan2(center.y - tapY, center.x - tapX);
        lineEl.style.left = tapX + 'px';
        lineEl.style.top = tapY + 'px';
        lineEl.style.width = dist + 'px';
        lineEl.style.transform = `rotate(${angle}rad)`;

        // Distance label at midpoint
        labelEl.style.left = (tapX + center.x) / 2 + 'px';
        labelEl.style.top = (tapY + center.y) / 2 - 20 + 'px';
        labelEl.textContent = dist.toFixed(1) + 'px';

        overlay.classList.remove('hidden');
        vibrate(dist < 10 ? 10 : dist < 30 ? 20 : 40);

        setTimeout(() => {
            overlay.classList.add('hidden');
            if (state.round < TOTAL_ROUNDS) {
                showDisruption();
            } else {
                showResults();
            }
        }, 1500);
    }

    function showDisruption() {
        showScreen('disruption');
        setTimeout(() => {
            showScreen('game');
            $('#round-indicator').textContent = `${state.round + 1} / ${TOTAL_ROUNDS}`;
        }, 800);
    }

    function handleTap(e) {
        if (state.round >= TOTAL_ROUNDS) return;

        let x, y;
        if (e.type === 'touchstart') {
            e.preventDefault();
            x = e.touches[0].clientX;
            y = e.touches[0].clientY;
        } else {
            x = e.clientX;
            y = e.clientY;
        }

        state.round++;
        showReveal(x, y);
    }

    function gradeDistance(avg) {
        if (avg < 5) return 'S';
        if (avg < 10) return 'A+';
        if (avg < 20) return 'A';
        if (avg < 35) return 'B';
        if (avg < 50) return 'C';
        return 'D';
    }

    function showResults() {
        const avg = state.distances.reduce((a, b) => a + b, 0) / state.distances.length;
        const grade = gradeDistance(avg);

        $('#final-distance').textContent = avg.toFixed(1);
        $('#final-grade').textContent = grade;

        // Round dots
        const detail = $('#rounds-detail');
        detail.innerHTML = '';
        state.distances.forEach((d) => {
            const dot = document.createElement('div');
            dot.className = 'round-dot ' + (d < 15 ? 'good' : d < 40 ? 'ok' : 'bad');
            detail.appendChild(dot);
        });

        showScreen('result');
    }

    function startGame() {
        state.round = 0;
        state.distances = [];
        showScreen('game');
        $('#round-indicator').textContent = `1 / ${TOTAL_ROUNDS}`;
        $('#reveal-overlay').classList.add('hidden');
    }

    function shareOnX() {
        const dist = $('#final-distance').textContent;
        const grade = $('#final-grade').textContent;
        const text = encodeURIComponent(
            `I was ${dist}px off Dead Center (Grade: ${grade}). Think you can do better?\n\ndeadcenter.dylanbrodeur.org`
        );
        window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
    }

    // Events
    $('#start-btn').addEventListener('click', startGame);
    $('#share-btn').addEventListener('click', shareOnX);
    $('#replay-btn').addEventListener('click', () => showScreen('title'));

    $('#tap-area').addEventListener('touchstart', handleTap);
    $('#tap-area').addEventListener('mousedown', handleTap);
})();
```

**Step 2: Test in browser**

Expected: Tap anywhere -> shows distance from center with line animation -> disruption screen -> next round -> after 5 rounds shows results with grade.

**Step 3: Commit**

```bash
git add dead-center/game.js
git commit -m "feat(dead-center): add game logic"
```

---

### Task 5: Tempo Tap - HTML scaffold and base styles

**Files:**
- Create: `tempo-tap/index.html`
- Create: `tempo-tap/style.css`

**Step 1: Create the HTML file**

Create `tempo-tap/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <meta property="og:title" content="Tempo Tap">
    <meta property="og:description" content="Can you keep the beat? Tap the rhythm back.">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Tempo Tap">
    <meta name="twitter:description" content="Can you keep the beat? Tap the rhythm back.">
    <title>Tempo Tap</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div id="title-screen" class="screen active">
        <h1>TEMPO<br>TAP</h1>
        <p class="tagline">Can you keep the beat?</p>
        <p class="tagline-sub">🎧 Headphones recommended</p>
        <button id="start-btn">TAP TO START</button>
    </div>

    <div id="game-screen" class="screen">
        <div id="round-indicator"></div>
        <div id="phase-label"></div>
        <div id="pulse-ring"></div>
        <div id="tap-zone"></div>
        <div id="feedback"></div>
    </div>

    <div id="result-screen" class="screen">
        <h2>RESULTS</h2>
        <div class="rounds-detail" id="rounds-detail"></div>
        <div class="stat">
            <span class="stat-value" id="final-accuracy">0%</span>
            <span class="stat-label">rhythm accuracy</span>
        </div>
        <div class="stat">
            <span class="stat-value" id="final-grade"></span>
            <span class="stat-label">grade</span>
        </div>
        <button id="share-btn">SHARE ON X</button>
        <button id="replay-btn">PLAY AGAIN</button>
    </div>

    <script src="game.js"></script>
</body>
</html>
```

**Step 2: Create the CSS file**

Create `tempo-tap/style.css`:

```css
*, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

html, body {
    height: 100dvh;
    overflow: hidden;
    background: #000;
    color: #fff;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
    touch-action: manipulation;
    -webkit-user-select: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}

.screen {
    display: none;
    position: fixed;
    inset: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.screen.active {
    display: flex;
}

/* Title */
#title-screen h1 {
    font-size: clamp(3rem, 15vw, 6rem);
    font-weight: 900;
    text-align: center;
    letter-spacing: 0.05em;
    text-shadow: 0 0 40px rgba(234, 179, 8, 0.5);
}

.tagline {
    font-size: clamp(0.9rem, 4vw, 1.2rem);
    color: #aaa;
    margin-top: 0.5rem;
}

.tagline-sub {
    font-size: clamp(0.8rem, 3.5vw, 1rem);
    color: #555;
    margin-top: 0.3rem;
}

#start-btn, #share-btn {
    margin-top: 3rem;
    padding: 1rem 2.5rem;
    font-size: 1.1rem;
    font-weight: 700;
    background: #fff;
    color: #000;
    border: none;
    border-radius: 100px;
    cursor: pointer;
    letter-spacing: 0.1em;
}

#replay-btn {
    margin-top: 1rem;
    padding: 0.8rem 2rem;
    font-size: 0.9rem;
    font-weight: 600;
    background: transparent;
    color: #888;
    border: 1px solid #333;
    border-radius: 100px;
    cursor: pointer;
}

/* Game */
#round-indicator {
    position: absolute;
    top: 1rem;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.85rem;
    color: #444;
    letter-spacing: 0.2em;
    z-index: 5;
}

#phase-label {
    font-size: 1.2rem;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: #888;
    margin-bottom: 2rem;
    min-height: 1.5em;
}

#pulse-ring {
    width: clamp(120px, 40vw, 200px);
    height: clamp(120px, 40vw, 200px);
    border-radius: 50%;
    border: 3px solid #333;
    transition: transform 0.08s, border-color 0.08s, box-shadow 0.08s;
}

#pulse-ring.beat {
    transform: scale(1.2);
    border-color: #eab308;
    box-shadow: 0 0 40px rgba(234, 179, 8, 0.4);
}

#pulse-ring.tap {
    transform: scale(1.15);
    border-color: #fff;
    box-shadow: 0 0 30px rgba(255, 255, 255, 0.3);
}

#tap-zone {
    position: absolute;
    inset: 0;
    z-index: 2;
}

#feedback {
    margin-top: 2rem;
    font-size: 1rem;
    font-weight: 600;
    min-height: 1.5em;
    color: #555;
}

/* Results */
#result-screen h2 {
    font-size: 1.2rem;
    letter-spacing: 0.2em;
    color: #888;
    margin-bottom: 1rem;
}

.rounds-detail {
    display: flex;
    gap: 0.8rem;
    margin-bottom: 2rem;
}

.round-score {
    font-size: 0.8rem;
    font-weight: 600;
    color: #555;
}

.round-score.good { color: #22c55e; }
.round-score.ok { color: #eab308; }
.round-score.bad { color: #ef4444; }

.stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 1.5rem;
}

.stat-value {
    font-size: clamp(2.5rem, 12vw, 4rem);
    font-weight: 900;
    font-variant-numeric: tabular-nums;
}

.stat-label {
    font-size: 0.85rem;
    color: #888;
    letter-spacing: 0.15em;
    text-transform: uppercase;
}
```

**Step 3: Verify in browser**

Expected: Dark screen, "TEMPO TAP" with gold glow, headphones note, start button.

**Step 4: Commit**

```bash
git add tempo-tap/index.html tempo-tap/style.css
git commit -m "feat(tempo-tap): add HTML scaffold and base styles"
```

---

### Task 6: Tempo Tap - Game logic

**Files:**
- Create: `tempo-tap/game.js`

**Step 1: Write the game logic**

Create `tempo-tap/game.js` with:
- Web Audio API for precise beat timing and sound generation
- 5 rounds, patterns get harder (3 beats -> 4 -> 4 -> 5 -> 6)
- Pattern = array of time intervals in ms between beats (e.g., `[500, 500, 300]`)
- Listen phase: play beats with visual pulse + audio click
- Tap phase: record tap timestamps, compare intervals to pattern
- Score: average deviation percentage per round

```javascript
(function () {
    const $ = (sel) => document.querySelector(sel);

    let audioCtx = null;

    const TOTAL_ROUNDS = 5;

    const PATTERNS = [
        [500, 500, 500],
        [400, 400, 600, 400],
        [300, 600, 300, 600],
        [350, 350, 350, 700, 350],
        [300, 300, 450, 300, 300, 450],
    ];

    const state = {
        round: 0,
        phase: 'idle',
        patternTimestamps: [],
        tapTimestamps: [],
        roundScores: [],
    };

    function showScreen(name) {
        document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
        $(`#${name}-screen`).classList.add('active');
    }

    function vibrate(ms) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playClick(freq) {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = freq || 800;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    }

    function pulseRing(cls) {
        const ring = $('#pulse-ring');
        ring.classList.add(cls);
        setTimeout(() => ring.classList.remove(cls), 150);
    }

    function playPattern(pattern, cb) {
        state.phase = 'listen';
        $('#phase-label').textContent = 'LISTEN';

        const intervals = pattern;
        let i = 0;

        function beat() {
            playClick(800);
            pulseRing('beat');
            vibrate(15);
            i++;
            if (i <= intervals.length) {
                setTimeout(beat, intervals[i - 1]);
            } else {
                setTimeout(cb, 600);
            }
        }

        beat();
    }

    function startTapPhase() {
        state.phase = 'tap';
        state.tapTimestamps = [];
        const pattern = PATTERNS[state.round];
        const expectedTaps = pattern.length + 1;

        $('#phase-label').textContent = 'YOUR TURN';
        $('#feedback').textContent = `Tap ${expectedTaps} beats`;
    }

    function handleTap() {
        if (state.phase !== 'tap') return;

        const now = performance.now();
        state.tapTimestamps.push(now);
        playClick(600);
        pulseRing('tap');
        vibrate(10);

        const pattern = PATTERNS[state.round];
        const expectedTaps = pattern.length + 1;
        const remaining = expectedTaps - state.tapTimestamps.length;

        if (remaining > 0) {
            $('#feedback').textContent = `${remaining} more`;
        } else {
            $('#feedback').textContent = '';
            state.phase = 'idle';
            scoreRound();
        }
    }

    function scoreRound() {
        const pattern = PATTERNS[state.round];
        const taps = state.tapTimestamps;

        // Calculate intervals from taps
        const tapIntervals = [];
        for (let i = 1; i < taps.length; i++) {
            tapIntervals.push(taps[i] - taps[i - 1]);
        }

        // Compare each interval
        let totalDeviation = 0;
        const count = Math.min(tapIntervals.length, pattern.length);

        for (let i = 0; i < count; i++) {
            const deviation = Math.abs(tapIntervals[i] - pattern[i]) / pattern[i];
            totalDeviation += deviation;
        }

        // Penalize missing or extra taps
        const missingTaps = Math.abs(tapIntervals.length - pattern.length);
        totalDeviation += missingTaps * 0.5;

        const accuracy = Math.max(0, Math.round((1 - totalDeviation / pattern.length) * 100));
        state.roundScores.push(accuracy);

        // Brief feedback
        $('#feedback').textContent = accuracy + '%';

        state.round++;

        setTimeout(() => {
            if (state.round < TOTAL_ROUNDS) {
                startRound();
            } else {
                showResults();
            }
        }, 1200);
    }

    function startRound() {
        $('#round-indicator').textContent = `${state.round + 1} / ${TOTAL_ROUNDS}`;
        $('#feedback').textContent = '';

        playPattern(PATTERNS[state.round], startTapPhase);
    }

    function gradeAccuracy(avg) {
        if (avg >= 95) return 'S';
        if (avg >= 85) return 'A';
        if (avg >= 70) return 'B';
        if (avg >= 50) return 'C';
        return 'D';
    }

    function showResults() {
        const avg = Math.round(state.roundScores.reduce((a, b) => a + b, 0) / state.roundScores.length);
        const grade = gradeAccuracy(avg);

        $('#final-accuracy').textContent = avg + '%';
        $('#final-grade').textContent = grade;

        const detail = $('#rounds-detail');
        detail.innerHTML = '';
        state.roundScores.forEach((s) => {
            const el = document.createElement('span');
            el.className = 'round-score ' + (s >= 80 ? 'good' : s >= 50 ? 'ok' : 'bad');
            el.textContent = s + '%';
            detail.appendChild(el);
        });

        showScreen('result');
    }

    function startGame() {
        initAudio();
        state.round = 0;
        state.roundScores = [];
        showScreen('game');
        startRound();
    }

    function shareOnX() {
        const accuracy = $('#final-accuracy').textContent;
        const grade = $('#final-grade').textContent;
        const text = encodeURIComponent(
            `My rhythm accuracy: ${accuracy} (Grade: ${grade}) on Tempo Tap!\n\ntempotap.dylanbrodeur.org`
        );
        window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
    }

    // Events
    $('#start-btn').addEventListener('click', startGame);
    $('#share-btn').addEventListener('click', shareOnX);
    $('#replay-btn').addEventListener('click', () => showScreen('title'));

    $('#tap-zone').addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleTap();
    });
    $('#tap-zone').addEventListener('mousedown', handleTap);
})();
```

**Step 2: Test in browser**

Expected: Hear/see beat pattern -> tap it back -> see accuracy per round -> 5 rounds -> results with grade.

**Step 3: Commit**

```bash
git add tempo-tap/game.js
git commit -m "feat(tempo-tap): add game logic with Web Audio API"
```

---

### Task 7: Polish and final testing

**Files:**
- Modify: all three games

**Step 1: Test all three games on mobile**

Run: `npx serve .` from project root
Test on phone via local network or deploy preview.
Verify:
- Touch responsiveness (no 300ms delay)
- Full viewport (no address bar scroll issues)
- Haptic feedback
- Share button opens X intent with correct text
- No horizontal scroll
- Works in both portrait and landscape

**Step 2: Add favicon and final OG meta tags**

Each game's `index.html` should have `<meta name="theme-color" content="#000000">` for mobile browser chrome.

**Step 3: Commit**

```bash
git add -A
git commit -m "polish: add theme-color meta, mobile testing fixes"
```

---

### Task 8: Deploy to Vercel

**Step 1: Deploy each game as a separate Vercel project**

For each game folder, create a `vercel.json` if needed or deploy directly:

```bash
cd thumb-race && npx vercel --prod
cd ../dead-center && npx vercel --prod
cd ../tempo-tap && npx vercel --prod
```

**Step 2: Configure subdomains**

In Vercel dashboard or CLI, add custom domains:
- `thumbrace.dylanbrodeur.org` -> thumb-race project
- `deadcenter.dylanbrodeur.org` -> dead-center project
- `tempotap.dylanbrodeur.org` -> tempo-tap project

**Step 3: Verify live deployments**

Test each subdomain on mobile. Verify OG card previews using Twitter Card Validator.

**Step 4: Commit any deployment config**

```bash
git add -A
git commit -m "chore: add Vercel deployment config"
```
