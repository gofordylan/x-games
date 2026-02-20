(function () {
    const $ = (sel) => document.querySelector(sel);

    const TOTAL_ROUNDS = 5;
    const EDGE_PADDING = 60;
    const DOT_SHOW_DURATION = 80;

    const state = {
        round: 0,
        distances: [],
        target: { x: 0, y: 0 },
        waitingForTap: false,
    };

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

    function generateProofImage(avg, grade, comment, distances) {
        const canvas = $('#proof-canvas');
        const scale = 2;
        const w = 600;
        const h = 400;
        canvas.width = w * scale;
        canvas.height = h * scale;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';

        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);

        // Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);

        // Border
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

        // Font setup
        const mono = '"JetBrains Mono", monospace';

        // Header
        ctx.fillStyle = '#999999';
        ctx.font = `400 11px ${mono}`;
        ctx.textAlign = 'left';
        ctx.fillText('SPOT ON', 40, 50);
        ctx.textAlign = 'right';
        ctx.fillText('RESULTS', w - 40, 50);

        // Rule
        ctx.strokeStyle = '#e0e0e0';
        ctx.beginPath();
        ctx.moveTo(40, 65);
        ctx.lineTo(w - 40, 65);
        ctx.stroke();

        // Round dots
        const dotSize = 10;
        const dotGap = 14;
        const totalDotsWidth = distances.length * dotSize + (distances.length - 1) * dotGap;
        let dotX = (w - totalDotsWidth) / 2;
        const dotY = 90;

        distances.forEach((d) => {
            ctx.beginPath();
            ctx.arc(dotX + dotSize / 2, dotY, dotSize / 2, 0, Math.PI * 2);
            ctx.fillStyle = d < 20 ? '#22c55e' : d < 50 ? '#eab308' : '#ff3333';
            ctx.fill();
            dotX += dotSize + dotGap;
        });

        // Rule
        ctx.strokeStyle = '#e0e0e0';
        ctx.beginPath();
        ctx.moveTo(40, 115);
        ctx.lineTo(w - 40, 115);
        ctx.stroke();

        // AVG DISTANCE
        ctx.fillStyle = '#999999';
        ctx.font = `400 11px ${mono}`;
        ctx.textAlign = 'left';
        ctx.fillText('AVG DISTANCE', 40, 150);

        ctx.fillStyle = '#111111';
        ctx.font = `700 13px ${mono}`;
        ctx.textAlign = 'right';
        const distText = avg.toFixed(1);
        const pxWidth = ctx.measureText('px').width;
        ctx.fillText(distText, w - 40 - pxWidth - 2, 150);
        ctx.fillStyle = '#999999';
        ctx.font = `400 11px ${mono}`;
        ctx.fillText('px', w - 40, 150);

        // GRADE
        ctx.fillStyle = '#999999';
        ctx.font = `400 11px ${mono}`;
        ctx.textAlign = 'left';
        ctx.fillText('GRADE', 40, 180);

        ctx.fillStyle = '#111111';
        ctx.font = `700 13px ${mono}`;
        ctx.textAlign = 'right';
        ctx.fillText(grade, w - 40, 180);

        // Rule
        ctx.strokeStyle = '#e0e0e0';
        ctx.beginPath();
        ctx.moveTo(40, 200);
        ctx.lineTo(w - 40, 200);
        ctx.stroke();

        // Comment
        ctx.fillStyle = '#999999';
        ctx.font = `italic 400 11px ${mono}`;
        ctx.textAlign = 'center';
        ctx.fillText('"' + comment + '"', w / 2, 235);

        // Individual round scores
        ctx.font = `400 10px ${mono}`;
        ctx.fillStyle = '#999999';
        const roundY = 270;
        const roundWidth = (w - 80) / distances.length;
        distances.forEach((d, i) => {
            const rx = 40 + roundWidth * i + roundWidth / 2;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#999999';
            ctx.fillText(`R${i + 1}`, rx, roundY);
            ctx.fillStyle = d < 20 ? '#22c55e' : d < 50 ? '#eab308' : '#ff3333';
            ctx.font = `700 11px ${mono}`;
            ctx.fillText(d.toFixed(1) + 'px', rx, roundY + 18);
            ctx.font = `400 10px ${mono}`;
        });

        // Footer
        ctx.fillStyle = '#e0e0e0';
        ctx.font = `400 10px ${mono}`;
        ctx.textAlign = 'center';
        ctx.fillText('spoton.dylanbrodeur.org', w / 2, h - 30);

        return canvas;
    }

    function showResults() {
        const avg = state.distances.reduce((a, b) => a + b, 0) / state.distances.length;
        const grade = gradeDistance(avg);
        const comment = getComment(grade);

        $('#final-distance').textContent = avg.toFixed(1);
        $('#final-grade').textContent = grade;
        $('#final-comment').textContent = comment;

        const detail = $('#rounds-detail');
        detail.innerHTML = '';
        state.distances.forEach((d) => {
            const dot = document.createElement('div');
            dot.className = 'round-dot ' + (d < 20 ? 'good' : d < 50 ? 'ok' : 'bad');
            detail.appendChild(dot);
        });

        generateProofImage(avg, grade, comment, state.distances);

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
        const link = 'spoton.dylanbrodeur.org';

        const text = encodeURIComponent(
            `Spot On. \u{1F534}\n${emoji}\nAVG: ${dist}px | Grade: ${grade}\n"${comment}"\n\n${link}`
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
