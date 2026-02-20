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
