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
