(function () {
    const $ = (sel) => document.querySelector(sel);

    const TOTAL_ROUNDS = 5;
    const EDGE_PADDING = 60;
    const DOT_SHOW_DURATION = 80;

    const params = new URLSearchParams(window.location.search);
    const challengeScore = parseFloat(params.get('c'));
    const challengeUser = params.get('u') || null;

    const state = {
        round: 0,
        distances: [],
        target: { x: 0, y: 0 },
        waitingForTap: false,
    };

    // Show challenge on title screen if present
    if (challengeScore && !isNaN(challengeScore)) {
        const el = $('#challenge-text');
        const who = challengeUser ? `@${challengeUser}` : 'Someone';
        el.textContent = `${who} scored ${challengeScore}px. Can you beat it?`;
        el.classList.remove('hidden');
    }

    // Restore saved username
    const savedUser = localStorage.getItem('spoton_username');
    if (savedUser) $('#username').value = savedUser;

    function showScreen(name) {
        document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
        $(`#${name}-screen`).classList.add('active');
    }

    function vibrate(ms) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function getDistance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    function randomTarget() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        return {
            x: EDGE_PADDING + Math.random() * (w - EDGE_PADDING * 2),
            y: EDGE_PADDING + Math.random() * (h - EDGE_PADDING * 2),
        };
    }

    function showTargetDot() {
        state.waitingForTap = false;
        state.target = randomTarget();

        const dot = $('#target-dot');
        dot.style.left = state.target.x + 'px';
        dot.style.top = state.target.y + 'px';
        dot.classList.remove('hidden');

        setTimeout(() => {
            dot.classList.add('hidden');
            state.waitingForTap = true;
        }, DOT_SHOW_DURATION);
    }

    function showReveal(tapX, tapY) {
        const target = state.target;
        const dist = getDistance(tapX, tapY, target.x, target.y);

        state.distances.push(dist);

        const overlay = $('#reveal-overlay');
        const centerEl = $('#crosshair-center');
        const tapEl = $('#crosshair-tap');
        const lineEl = $('#distance-line');
        const labelEl = $('#distance-label');

        centerEl.style.left = target.x + 'px';
        centerEl.style.top = target.y + 'px';

        tapEl.style.left = tapX + 'px';
        tapEl.style.top = tapY + 'px';

        const angle = Math.atan2(target.y - tapY, target.x - tapX);
        lineEl.style.left = tapX + 'px';
        lineEl.style.top = tapY + 'px';
        lineEl.style.width = dist + 'px';
        lineEl.style.transform = `rotate(${angle}rad)`;

        labelEl.style.left = (tapX + target.x) / 2 + 'px';
        labelEl.style.top = (tapY + target.y) / 2 - 20 + 'px';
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
            showTargetDot();
        }, 800);
    }

    function handleTap(e) {
        if (!state.waitingForTap) return;

        let x, y;
        if (e.type === 'touchstart') {
            e.preventDefault();
            x = e.touches[0].clientX;
            y = e.touches[0].clientY;
        } else {
            x = e.clientX;
            y = e.clientY;
        }

        state.waitingForTap = false;
        state.round++;
        showReveal(x, y);
    }

    function gradeDistance(avg) {
        if (avg < 5) return 'S';
        if (avg < 10) return 'A+';
        if (avg < 15) return 'A';
        if (avg < 25) return 'B';
        if (avg < 40) return 'C';
        return 'D';
    }

    function getComment(grade) {
        const comments = {
            'S': 'Inhuman.',
            'A+': 'Surgically precise.',
            'A': 'Not bad. Not bad at all.',
            'B': 'Is that the best you could do?',
            'C': 'Your eyes okay?',
            'D': 'Were you even looking?',
        };
        return comments[grade];
    }

    function showResults() {
        const avg = state.distances.reduce((a, b) => a + b, 0) / state.distances.length;
        const grade = gradeDistance(avg);

        $('#final-distance').textContent = avg.toFixed(1);
        $('#final-grade').textContent = grade;
        $('#final-comment').textContent = getComment(grade);

        const detail = $('#rounds-detail');
        detail.innerHTML = '';
        state.distances.forEach((d) => {
            const dot = document.createElement('div');
            dot.className = 'round-dot ' + (d < 20 ? 'good' : d < 50 ? 'ok' : 'bad');
            detail.appendChild(dot);
        });

        // Challenge comparison
        if (challengeScore && !isNaN(challengeScore)) {
            const el = $('#challenge-result');
            const won = avg < challengeScore;
            const them = challengeUser ? `@${challengeUser}` : 'THEM';
            el.classList.remove('hidden', 'win', 'lose');
            el.classList.add(won ? 'win' : 'lose');
            el.textContent = won
                ? `YOU WIN — ${avg.toFixed(1)}px vs ${them} ${challengeScore}px`
                : `YOU LOSE — ${avg.toFixed(1)}px vs ${them} ${challengeScore}px`;
        }

        $('#game-hud').classList.add('hidden');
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

    function getUsername() {
        const val = $('#username').value.trim().replace(/^@/, '');
        if (val) localStorage.setItem('spoton_username', val);
        return val;
    }

    function startGame() {
        state.round = 0;
        state.distances = [];
        state.waitingForTap = false;
        $('#target-dot').classList.add('hidden');
        $('#reveal-overlay').classList.add('hidden');
        $('#game-hud').classList.remove('hidden');
        showScreen('game');
        $('#round-indicator').textContent = `1 / ${TOTAL_ROUNDS}`;

        runCountdown(() => {
            showTargetDot();
        });
    }

    function buildEmojiGrid() {
        return state.distances.map((d) => {
            if (d < 20) return '\u{1F7E2}';
            if (d < 50) return '\u{1F7E1}';
            return '\u{1F534}';
        }).join('');
    }

    function shareOnX() {
        const dist = $('#final-distance').textContent;
        const grade = $('#final-grade').textContent;
        const comment = getComment(grade);
        const emoji = buildEmojiGrid();
        const user = getUsername();
        const userParam = user ? `&u=${encodeURIComponent(user)}` : '';
        const link = `spoton.dylanbrodeur.org?c=${dist}${userParam}`;

        const text = encodeURIComponent(
            `SPOT ON \u{1F3AF}\n${emoji}\nAVG: ${dist}px | Grade: ${grade}\n"${comment}"\n\n${link}`
        );
        window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
    }

    // Events
    $('#start-btn').addEventListener('click', startGame);
    $('#share-btn').addEventListener('click', shareOnX);
    $('#replay-btn').addEventListener('click', () => {
        $('#game-hud').classList.add('hidden');
        showScreen('title');
    });

    $('#tap-area').addEventListener('touchstart', handleTap);
    $('#tap-area').addEventListener('mousedown', handleTap);
})();
