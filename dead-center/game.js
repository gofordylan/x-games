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
