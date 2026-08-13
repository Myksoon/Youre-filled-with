(function () {
    "use strict";

    const SOULS = {
        red: { name: "DETERMINATION", color: "#FF0000", image: "image/Determination.webp" },
        cyan: { name: "PATIENCE", color: "#00FFFF", image: "image/Patience.webp" },
        orange: { name: "BRAVERY", color: "#FF7F00", image: "image/Bravery.webp" },
        blue: { name: "INTEGRITY", color: "#0000FF", image: "image/Integrity.webp" },
        purple: { name: "PERSEVERANCE", color: "#800080", image: "image/Persevarance.webp" },
        green: { name: "KINDNESS", color: "#00FF00", image: "image/Kindness.webp" },
        yellow: { name: "JUSTICE", color: "#FFFF00", image: "image/Justice.webp" }
    };

    /* Exact single custom quote for audio time 0:50s (+5s real-time into finale) */
    const TRAIT_BUILDUP_QUOTES = {
        red: "* Despite the world trying to erase you, your soul remembered how to continue.",
        cyan: "* Despite the noise of battle you let time guide your next step.",
        orange: "* Despite the trembling in your hands, you still opened the door.",
        blue: "* Despite the pressure to change, you stayed True to yourself.",
        purple: "* Despite every ending telling you to stop, you kept walking.",
        green: "* Despite being hurt over and over, you still spoke gently.",
        yellow: "* Despite having every reason to hate, you refused to become cruel."
    };

    /* Initial ambient suspense teasers during audio time 0:45s - 0:50s (+0s to +5s real-time) */
    const AMBIENT_TEASERS = [
        "* Deep inside the darkness, a quiet heartbeat begins to resonate...",
        "* A fragile flame flickers... refusing to be extinguished by the wind.",
        "* Beyond every wall, past every shadow, a light prepares to break through...",
        "* Your soul is searching for its true form in the quiet dark...",
        "* The echoes of past choices gather around you..."
    ];

    /* Initial score tracker */
    const scores = { red: 0, cyan: 0, orange: 0, blue: 0, purple: 0, green: 0, yellow: 0 };
    const selectionHistory = [];

    /* Preload soul images for canvas card generation */
    const preloadedImages = {};
    for (const trait in SOULS) {
        const img = new Image();
        img.src = SOULS[trait].image;
        preloadedImages[trait] = img;
    }

    /* Questions */
    const QUESTIONS = [
        {
            prompt: "* Your team or group chat is spiraling.\n* Deadlines are coming up fast, two people are arguing, and nobody is working.\n* What's your move?",
            options: [
                { text: "Jump in, call everyone out on wasting time, and tell people what to do.", trait: "orange" },
                { text: "Watch the chaos unfold quietly, figure out who can actually do what, and drop a solid plan when things cool off.", trait: "purple" },
                { text: "Put your phone down, give it an hour for everyone to vent, then check back in.", trait: "cyan" },
                { text: "Offer to take on the messiest, hardest part of the project so everyone else calms down.", trait: "green" }
            ]
        },
        {
            prompt: "* Someone in authority calls you out in front of everyone for a mistake you didn't even make.\n* It was actually done by a friend.",
            options: [
                { text: "Speak up right there on the spot and make sure the real story gets out.", trait: "yellow" },
                { text: "Keep quiet in the moment, but talk to them privately later to clear your name honestly.", trait: "blue" },
                { text: "Take a deep breath, accept the heat for now, and analyze why the mix-up happened so you can fix it later.", trait: "purple" },
                { text: "You don't let it mess up your head—you just grind harder and prove yourself through your work.", trait: "red" }
            ]
        },
        {
            prompt: "* You're walking home late at night.\n* You hear quick steps behind you and notice a strange shadow lurking near the corner up ahead.\n* What do you do?",
            options: [
                { text: "Turn around or face forward with your head up—if something happens, you're meeting it head-on.", trait: "orange" },
                { text: "Slow down, duck into a bright spot, and wait quietly to see if they just pass you by.", trait: "cyan" },
                { text: "Call out or make yourself visible in a friendly, non-threatening way just in case they need help.", trait: "green" },
                { text: "Immediately map out two backup routes in your head and cross the street.", trait: "purple" }
            ]
        },
        {
            prompt: "* You buy something cheap, pay with a small bill, and realize the cashier accidentally handed you back way too much cash.",
            options: [
                { text: "Give it back right away without thinking twice—it's just not yours to keep.", trait: "blue" },
                { text: "Point it out nicely so the worker doesn't get their pay docked at the end of the shift.", trait: "green" },
                { text: "Mention it because rules are rules, and registers need to balance properly.", trait: "yellow" },
                { text: "Pause for a second, hold onto it, and wait to see if they notice before saying anything.", trait: "cyan" }
            ]
        },
        {
            prompt: "* You spent weeks prepping for something you really cared about—a rank game, an exam, an audition, or a build—and you completely choked.",
            options: [
                { text: "Shake it off, queue back up, or sign up for the next run immediately.", trait: "orange" },
                { text: "Pull up your notes, rewatch the VODs, or re-read your work to break down every bad choice you made.", trait: "purple" },
                { text: "Close everything, take a walk, and let yourself rest until your brain is totally clear.", trait: "cyan" },
                { text: "You refuse to lose like this. You lock in and practice until you physically can't fail next time.", trait: "red" }
            ]
        },
        {
            prompt: "* Late at night, when everything goes quiet and you look back on who you are...\n* What do you hope is true about you?",
            options: [
                { text: "That you never sold out or cheated your way through life, no matter how easy it would've been.", trait: "blue" },
                { text: "That you made life a little easier and warmer for the people around you.", trait: "green" },
                { text: "That you stood up for what was fair and didn't let people get away with doing bad stuff.", trait: "yellow" },
                { text: "That no matter how many times life knocked you down, you never let it break your spirit.", trait: "red" }
            ]
        }
    ];

    /* Clean lore descriptions concluding with "You are filled with <TRAIT_NAME>." */
    const RESULTS_TEXT = {
        red: "You fell down into the darkness, but giving up was never an option. Even when the world told you to stop, your spirit forced you back onto your feet. Your will to reach the end is stronger than anything standing in your way.\n\nYou are filled with DETERMINATION.",
        blue: "Your path was never easy, but you never looked for shortcuts. You knew that true strength comes from standing by your choices, even when no one is watching. Your choices are guided by an honest heart that refuses to bend.\n\nYou are filled with INTEGRITY.",
        cyan: "The world around you moves in a chaotic rush, yet you remain calm. You understand that waiting for the right moment requires more strength than rushing forward. Your quiet endurance turns every shadow into light.\n\nYou are filled with PATIENCE.",
        orange: "Facing the unknown is terrifying, but you step forward anyway. Even when your hands tremble and fear whispers in your ear, you charge ahead to protect what matters. You carry a flame that no darkness can extinguish.\n\nYou are filled with BRAVERY.",
        purple: "Life knocked you down more times than you can count, but every mistake became a lesson. You refuse to let defeat be your final answer. With every step you take, you write a story of rising back up.\n\nYou are filled with PERSEVERANCE.",
        green: "In a world that so easily turns cold, your heart stays warm. You choose to heal instead of hurt, offering shelter and comfort to those who feel lost. Your gentle spirit brings light to places that forgot how to shine.\n\nYou are filled with KINDNESS.",
        yellow: "You hear the quiet voices of those who were silenced, and you refuse to look away. You stand firm against unfairness and demand the truth, no matter the cost. Your steady gaze holds a promise that balance will return.\n\nYou are filled with JUSTICE."
    };

    /* Audio Engine */
    let isMuted = false;
    let audioContext = null;
    let voiceBuffer = null;
    let buttonBuffer = null;
    let encounterBuffer = null;

    const voiceEl = document.getElementById('audio-voice');
    const buttonEl = document.getElementById('audio-button');
    const encounterEl = document.getElementById('audio-encounter');
    const quizBgm = document.getElementById('audio-bgm-quiz');
    const finaleBgm = document.getElementById('audio-bgm-finale');

    if (quizBgm) {
        quizBgm.loop = true;
        quizBgm.volume = 0.25;
        quizBgm.addEventListener('ended', () => {
            if (!isMuted && currentStep < 6) {
                quizBgm.currentTime = 0;
                quizBgm.play().catch(() => {});
            }
        });
    }

    if (finaleBgm) {
        finaleBgm.volume = 0.35;
    }

    function initWebAudio() {
        if (!audioContext) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                audioContext = new AudioCtx();
            }
        }
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume().catch(() => {});
        }

        if (audioContext && !voiceBuffer) {
            fetch("Sound/voice_beeps.mp3")
                .then(res => res.arrayBuffer())
                .then(buf => audioContext.decodeAudioData(buf))
                .then(decoded => { voiceBuffer = decoded; })
                .catch(() => {});
        }

        if (audioContext && !buttonBuffer) {
            fetch("Sound/button_sfx.mp3")
                .then(res => res.arrayBuffer())
                .then(buf => audioContext.decodeAudioData(buf))
                .then(decoded => { buttonBuffer = decoded; })
                .catch(() => {});
        }

        if (audioContext && !encounterBuffer) {
            fetch("Sound/encounter_sfx.mp3")
                .then(res => res.arrayBuffer())
                .then(buf => audioContext.decodeAudioData(buf))
                .then(decoded => { encounterBuffer = decoded; })
                .catch(() => {});
        }
    }

    function playButtonSfx() {
        if (isMuted) return;
        initWebAudio();

        if (audioContext && buttonBuffer) {
            try {
                if (audioContext.state === 'suspended') audioContext.resume();
                const src = audioContext.createBufferSource();
                const gain = audioContext.createGain();
                gain.gain.value = 0.50;
                src.buffer = buttonBuffer;
                src.connect(gain);
                gain.connect(audioContext.destination);
                src.start(0);
                return;
            } catch (e) {}
        }

        if (buttonEl) {
            try {
                const clone = buttonEl.cloneNode();
                clone.volume = 0.50;
                clone.play().catch(() => {});
            } catch (e) {}
        }
    }

    function playEncounterSfx() {
        if (isMuted) return;
        initWebAudio();

        if (audioContext && encounterBuffer) {
            try {
                if (audioContext.state === 'suspended') audioContext.resume();
                const src = audioContext.createBufferSource();
                const gain = audioContext.createGain();
                gain.gain.value = 0.65;
                src.buffer = encounterBuffer;
                src.connect(gain);
                gain.connect(audioContext.destination);
                src.start(0);
                return;
            } catch (e) {}
        }

        if (encounterEl) {
            try {
                const clone = encounterEl.cloneNode();
                clone.volume = 0.65;
                clone.play().catch(() => {});
            } catch (e) {}
        }
    }

    function playVoiceBeep() {
        if (isMuted) return;
        initWebAudio();

        if (audioContext) {
            try {
                if (audioContext.state === 'suspended') {
                    audioContext.resume().catch(() => {});
                }

                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();

                osc.type = 'square';
                osc.frequency.setValueAtTime(145, audioContext.currentTime);

                gain.gain.setValueAtTime(0.10, audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.035);

                osc.connect(gain);
                gain.connect(audioContext.destination);

                osc.start(audioContext.currentTime);
                osc.stop(audioContext.currentTime + 0.035);
            } catch (e) {}
        }
    }

    let finaleFadeInterval = null;

    function playQuizBgm() {
        if (isMuted) return;
        initWebAudio();
        try {
            if (finaleFadeInterval) {
                clearInterval(finaleFadeInterval);
                finaleFadeInterval = null;
            }
            if (finaleBgm) {
                finaleBgm.pause();
                finaleBgm.currentTime = 0;
            }
            if (quizBgm) {
                quizBgm.loop = true;
                quizBgm.volume = 0.25;
                const p = quizBgm.play();
                if (p !== undefined) p.catch(() => {});
            }
        } catch (e) {}
    }

    function playFinaleBgm(startTime, fadeDurationMs = 2000, targetVolume = 0.35) {
        if (isMuted) return;
        initWebAudio();
        try {
            if (quizBgm) {
                quizBgm.pause();
                quizBgm.currentTime = 0;
            }
            if (finaleBgm) {
                if (finaleFadeInterval) {
                    clearInterval(finaleFadeInterval);
                    finaleFadeInterval = null;
                }

                if (startTime !== undefined && (finaleBgm.currentTime < startTime || finaleBgm.currentTime >= 62.0)) {
                    finaleBgm.currentTime = startTime;
                    finaleBgm.volume = 0;
                }

                const p = finaleBgm.play();
                if (p !== undefined) p.catch(() => {});

                if (finaleBgm.volume < targetVolume) {
                    const stepCount = Math.max(1, Math.floor(fadeDurationMs / 40));
                    const volumeStep = (targetVolume - finaleBgm.volume) / stepCount;

                    finaleFadeInterval = setInterval(() => {
                        if (!finaleBgm || isMuted) {
                            clearInterval(finaleFadeInterval);
                            finaleFadeInterval = null;
                            return;
                        }
                        const newVol = Math.min(targetVolume, finaleBgm.volume + volumeStep);
                        finaleBgm.volume = newVol;
                        if (newVol >= targetVolume) {
                            clearInterval(finaleFadeInterval);
                            finaleFadeInterval = null;
                        }
                    }, 40);
                } else {
                    finaleBgm.volume = targetVolume;
                }
            }
        } catch (e) {}
    }

    function stopAllAudio() {
        if (finaleFadeInterval) {
            clearInterval(finaleFadeInterval);
            finaleFadeInterval = null;
        }
        if (quizBgm) quizBgm.pause();
        if (finaleBgm) finaleBgm.pause();
    }

    function unlockAudioOnFirstGesture() {
        initWebAudio();
        if (!isMuted) {
            if (currentStep >= 6) {
                playFinaleBgm();
            } else {
                playQuizBgm();
            }
        }
    }
    window.addEventListener('click', unlockAudioOnFirstGesture, { once: true });
    window.addEventListener('touchstart', unlockAudioOnFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudioOnFirstGesture, { once: true });
    window.addEventListener('pointerdown', unlockAudioOnFirstGesture, { once: true });

    /* UI Controls & Game State */
    let currentStep = -1; // -1 = Start, 0-5 = Questions, 6 = Result
    let isTyping = false;
    let typeTimeout = null;
    let fullTargetText = "";
    let currentCallback = null;
    let isCinematicSequence = false;

    let quote10sTriggered = false;
    let preRevealTriggered = false;
    let dropTriggered = false;
    let loreTriggered = false;

    let quote10sTimer = null;
    let preRevealTimer = null;
    let dropTimer = null;
    let loreTimer = null;
    let actionButtonsTimer = null;
    let teaserCycleInterval = null;

    const topBarEl = document.getElementById('top-bar');
    const quizViewEl = document.getElementById('quiz-view');
    const cinematicViewEl = document.getElementById('cinematic-view');
    const dialogueBoxEl = document.getElementById('dialogue-box');
    const dialogueEl = document.getElementById('dialogue');
    const optionsEl = document.getElementById('options');
    const soulImgEl = document.getElementById('soul-img');
    const audioToggleBtn = document.getElementById('audio-toggle');
    const flashEl = document.getElementById('screen-flash');

    const orbitRingEl = document.getElementById('orbit-ring');
    const cinematicSoulImg = document.getElementById('cinematic-soul-img');
    const buildupTextEl = document.getElementById('cinematic-buildup-text');
    const cinematicTitleEl = document.getElementById('cinematic-title');
    const cinematicLoreEl = document.getElementById('cinematic-lore');
    const cinematicActionEl = document.getElementById('cinematic-action');

    /* Double Flash Effect following Encounter SFX */
    function triggerDoubleFlash() {
        if (!flashEl) return;
        flashEl.classList.add('active');
        setTimeout(() => {
            flashEl.classList.remove('active');
            setTimeout(() => {
                flashEl.classList.add('active');
                setTimeout(() => {
                    flashEl.classList.remove('active');
                }, 100);
            }, 60);
        }, 80);
    }

    /* Background Canvas Engine */
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    let bgAnimFrame = null;
    let activeBgTrait = null;
    let bgParticles = [];
    let bgTime = 0;

    function resizeCanvas() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function initSoulParticles(trait) {
        bgParticles = [];
        if (!canvas) return;
        const w = canvas.width;
        const h = canvas.height;
        const count = 35;

        for (let i = 0; i < count; i++) {
            bgParticles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                size: Math.floor(Math.random() * 4) + 3,
                speedX: (Math.random() - 0.5) * 1.5,
                speedY: -(Math.random() * 1.2 + 0.5),
                alpha: Math.random() * 0.7 + 0.3,
                angle: Math.random() * Math.PI * 2
            });
        }
    }

    function renderSoulBackground() {
        if (!ctx || !activeBgTrait || !canvas) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        bgTime += 0.03;

        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;

        switch (activeBgTrait) {
            case 'red': // DETERMINATION: Flame embers & pulsing radial red aura
                {
                    const radGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.55);
                    radGrad.addColorStop(0, 'rgba(255, 0, 0, 0.22)');
                    radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = radGrad;
                    ctx.fillRect(0, 0, w, h);

                    ctx.fillStyle = '#FF0000';
                    bgParticles.forEach(p => {
                        p.y += p.speedY;
                        p.x += Math.sin(bgTime + p.y * 0.01) * 0.8;
                        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }

                        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(bgTime * 2 + p.x));
                        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    });
                    ctx.globalAlpha = 1;
                }
                break;

            case 'cyan': // PATIENCE: Soft, peaceful cyan sanctuary glow & drifting ice embers (Zero dizziness!)
                {
                    const radGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.5);
                    radGrad.addColorStop(0, 'rgba(0, 255, 255, 0.15)');
                    radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = radGrad;
                    ctx.fillRect(0, 0, w, h);

                    ctx.fillStyle = '#00FFFF';
                    bgParticles.forEach(p => {
                        p.y -= 0.5;
                        p.x += Math.sin(bgTime * 0.5 + p.y * 0.01) * 0.3;
                        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }

                        ctx.globalAlpha = p.alpha * 0.6;
                        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    });
                    ctx.globalAlpha = 1;
                }
                break;

            case 'orange': // BRAVERY: 8-Bit speed streak lines radiating outwards
                {
                    ctx.strokeStyle = 'rgba(255, 127, 0, 0.25)';
                    ctx.lineWidth = 3;
                    const numLines = 16;
                    for (let i = 0; i < numLines; i++) {
                        const angle = (i * Math.PI * 2 / numLines) + (bgTime * 0.2);
                        const len = (bgTime * 180 + i * 30) % (Math.max(w, h) * 0.6);
                        ctx.beginPath();
                        ctx.moveTo(cx + Math.cos(angle) * (len * 0.3), cy + Math.sin(angle) * (len * 0.3));
                        ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
                        ctx.stroke();
                    }

                    ctx.fillStyle = '#FF7F00';
                    bgParticles.forEach(p => {
                        p.x += Math.cos(p.angle) * 2;
                        p.y += Math.sin(p.angle) * 2;
                        if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
                            p.x = cx; p.y = cy; p.angle = Math.random() * Math.PI * 2;
                        }
                        ctx.globalAlpha = p.alpha;
                        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    });
                    ctx.globalAlpha = 1;
                }
                break;

            case 'blue': // INTEGRITY: Vertical laser columns & ascending blue cubes
                {
                    ctx.fillStyle = 'rgba(0, 0, 255, 0.10)';
                    for (let col = 0; col < w; col += 60) {
                        const pulseH = (Math.sin(bgTime * 2 + col) + 1) * 0.5;
                        if (pulseH > 0.4) {
                            ctx.fillRect(col, 0, 12, h);
                        }
                    }

                    ctx.fillStyle = '#4444FF';
                    bgParticles.forEach(p => {
                        p.y -= 1.8;
                        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
                        ctx.globalAlpha = p.alpha;
                        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size * 1.3, p.size * 1.3);
                    });
                    ctx.globalAlpha = 1;
                }
                break;

            case 'purple': // PERSEVERANCE: Math grid & ascending purple diamond stars
                {
                    ctx.strokeStyle = 'rgba(128, 0, 128, 0.18)';
                    ctx.lineWidth = 1;
                    const gridSize = 40;
                    for (let x = 0; x < w; x += gridSize) {
                        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
                    }
                    for (let y = 0; y < h; y += gridSize) {
                        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
                    }

                    ctx.fillStyle = '#A020F0';
                    bgParticles.forEach(p => {
                        p.y -= 1.2;
                        p.x += Math.sin(bgTime * 1.5 + p.y * 0.02) * 0.6;
                        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
                        ctx.globalAlpha = p.alpha;
                        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    });
                    ctx.globalAlpha = 1;
                }
                break;

            case 'green': // KINDNESS: Calm sanctuary glow & gentle upward floating green sparkles (Zero dizziness)
                {
                    const radGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.5);
                    radGrad.addColorStop(0, 'rgba(0, 255, 120, 0.15)');
                    radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = radGrad;
                    ctx.fillRect(0, 0, w, h);

                    ctx.fillStyle = '#00FF66';
                    bgParticles.forEach(p => {
                        p.y -= 0.6;
                        p.x += Math.sin(bgTime * 0.6 + p.y * 0.01) * 0.35;
                        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }

                        ctx.globalAlpha = p.alpha * 0.55;
                        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    });
                    ctx.globalAlpha = 1;
                }
                break;

            case 'yellow': // JUSTICE: Rotating yellow crosshair beams & starburst sparks
                {
                    ctx.strokeStyle = 'rgba(255, 255, 0, 0.22)';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(0, cy); ctx.lineTo(w, cy);
                    ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
                    ctx.stroke();

                    ctx.save();
                    ctx.translate(cx, cy);
                    ctx.rotate(bgTime * 0.3);
                    ctx.beginPath();
                    ctx.moveTo(-w, 0); ctx.lineTo(w, 0);
                    ctx.moveTo(0, -h); ctx.lineTo(0, h);
                    ctx.stroke();
                    ctx.restore();

                    ctx.fillStyle = '#FFFF00';
                    bgParticles.forEach(p => {
                        p.x += (Math.random() - 0.5) * 2;
                        p.y += (Math.random() - 0.5) * 2;
                        ctx.globalAlpha = p.alpha;
                        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    });
                    ctx.globalAlpha = 1;
                }
                break;
        }

        bgAnimFrame = requestAnimationFrame(renderSoulBackground);
    }

    function startSoulBackgroundEffect(trait) {
        stopSoulBackgroundEffect();
        activeBgTrait = trait;
        resizeCanvas();
        initSoulParticles(trait);
        renderSoulBackground();
    }

    function stopSoulBackgroundEffect() {
        activeBgTrait = null;
        if (bgAnimFrame) cancelAnimationFrame(bgAnimFrame);
        if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    /* Typewriter animation engine */
    function typeText(text, callback, targetElement = dialogueEl, isDialogueBox = true, suppressVoiceBeeps = false, charInterval = 25) {
        isTyping = true;
        fullTargetText = text;
        currentCallback = callback;
        if (isDialogueBox) dialogueBoxEl.classList.add('typing');
        targetElement.innerHTML = '';
        
        let i = 0;
        if (typeTimeout) clearTimeout(typeTimeout);

        function typeNextChar() {
            if (i < text.length) {
                const char = text.charAt(i);
                if (char === '\n') {
                    targetElement.innerHTML += '<br>';
                } else {
                    targetElement.innerHTML += char;
                }

                if (!suppressVoiceBeeps && char !== ' ' && char !== '\n' && char !== '*' && i % 2 === 0) {
                    playVoiceBeep();
                }
                i++;
                typeTimeout = setTimeout(typeNextChar, charInterval);
            } else {
                finishTyping(targetElement, isDialogueBox);
            }
        }

        typeNextChar();
    }

    function finishTyping(targetElement = dialogueEl, isDialogueBox = true) {
        if (typeTimeout) clearTimeout(typeTimeout);
        targetElement.innerHTML = fullTargetText.replace(/\n/g, '<br>');
        isTyping = false;
        if (isDialogueBox) dialogueBoxEl.classList.remove('typing');
        if (currentCallback) {
            const cb = currentCallback;
            currentCallback = null;
            cb();
        }
    }

    function skipTypewriter() {
        if (isCinematicSequence) return;
        if (isTyping) {
            finishTyping();
        }
    }

    function setSoulGraphic(traitKey) {
        const soulInfo = SOULS[traitKey] || SOULS.red;
        soulImgEl.src = soulInfo.image;
        soulImgEl.alt = `${soulInfo.name} Soul`;
        soulImgEl.style.filter = `drop-shadow(0 0 12px ${soulInfo.color})`;
    }

    function showStartScreen() {
        currentStep = -1;
        isCinematicSequence = false;
        quote10sTriggered = false;
        preRevealTriggered = false;
        dropTriggered = false;
        loreTriggered = false;

        stopSoulBackgroundEffect();

        if (quote10sTimer) clearTimeout(quote10sTimer);
        if (preRevealTimer) clearTimeout(preRevealTimer);
        if (dropTimer) clearTimeout(dropTimer);
        if (loreTimer) clearTimeout(loreTimer);
        if (actionButtonsTimer) clearTimeout(actionButtonsTimer);
        if (teaserCycleInterval) clearInterval(teaserCycleInterval);

        if (topBarEl) topBarEl.classList.remove('hidden');
        quizViewEl.classList.remove('hidden');
        cinematicViewEl.classList.add('hidden');
        cinematicViewEl.classList.remove('rumble');

        setSoulGraphic('red');
        optionsEl.innerHTML = "";
        
        typeText("* Long ago, human souls took on seven distinct traits...\n* Before you leave... let us see which one beats inside you.", () => {
            optionsEl.innerHTML = `
                <button id="start-btn" class="option-btn" tabindex="0">* [ BEGIN ]</button>
            `;
            const startBtn = document.getElementById('start-btn');
            startBtn.onmouseenter = () => playButtonSfx();
            startBtn.onpointerenter = () => playButtonSfx();
            startBtn.ontouchstart = () => playButtonSfx();
            startBtn.onclick = () => {
                playButtonSfx();
                playQuizBgm();
                nextQuestion();
            };
        });
    }

    function nextQuestion() {
        currentStep++;
        if (currentStep < QUESTIONS.length) {
            renderQuestion(indexToRender());
        } else {
            renderResult();
        }
    }

    function indexToRender() {
        return currentStep;
    }

    function renderQuestion(index) {
        const q = QUESTIONS[index];
        optionsEl.innerHTML = "";

        setSoulGraphic('red');

        typeText(q.prompt, () => {
            optionsEl.innerHTML = "";
            q.options.forEach((opt) => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';
                btn.tabIndex = 0;
                btn.innerText = `* ${opt.text}`;

                btn.onmouseenter = () => playButtonSfx();
                btn.onpointerenter = () => playButtonSfx();
                btn.ontouchstart = () => playButtonSfx();
                btn.onfocus = () => playButtonSfx();

                btn.onclick = () => {
                    playButtonSfx();
                    handleChoice(opt.trait);
                };

                optionsEl.appendChild(btn);
            });
        });
    }

    function handleChoice(trait) {
        if (isTyping) {
            skipTypewriter();
            return;
        }

        scores[trait] += 2;
        selectionHistory.push(trait);
        nextQuestion();
    }

    /* Tie-breaker & Finale Logic */
    function calculateWinningSoul() {
        let maxScore = -1;
        for (const trait in scores) {
            if (scores[trait] > maxScore) {
                maxScore = scores[trait];
            }
        }

        const tiedTraits = Object.keys(scores).filter(t => scores[t] === maxScore);

        if (tiedTraits.length === 1) return tiedTraits[0];
        if (tiedTraits.includes('red')) return 'red';

        for (let i = selectionHistory.length - 1; i >= 0; i--) {
            const recentTrait = selectionHistory[i];
            if (tiedTraits.includes(recentTrait)) return recentTrait;
        }

        return tiedTraits[0];
    }

    /* Result Card Exporter */
    function drawVectorHeart(cCtx, cx, cy, width, height, color) {
        cCtx.save();
        cCtx.fillStyle = color;
        cCtx.shadowColor = color;
        cCtx.shadowBlur = 25;
        
        cCtx.beginPath();
        const topY = cy - height * 0.35;
        const bottomY = cy + height * 0.45;
        const leftX = cx - width * 0.48;
        const rightX = cx + width * 0.48;

        cCtx.moveTo(cx, bottomY);
        cCtx.bezierCurveTo(cx - width * 0.2, cy + height * 0.2, leftX, cy + height * 0.1, leftX, topY + height * 0.25);
        cCtx.bezierCurveTo(leftX, topY - height * 0.1, cx - width * 0.1, topY - height * 0.1, cx, topY + height * 0.15);
        cCtx.bezierCurveTo(cx + width * 0.1, topY - height * 0.1, rightX, topY - height * 0.1, rightX, topY + height * 0.25);
        cCtx.bezierCurveTo(rightX, cy + height * 0.1, cx + width * 0.2, cy + height * 0.2, cx, bottomY);
        cCtx.closePath();
        cCtx.fill();
        cCtx.restore();
    }

    function downloadResultCard(traitKey) {
        const soulInfo = SOULS[traitKey] || SOULS.red;
        const loreText = RESULTS_TEXT[traitKey] || RESULTS_TEXT.red;

        // Clean Vertical Dimensions (600px width x 800px height)
        const cardCanvas = document.createElement('canvas');
        cardCanvas.width = 600;
        cardCanvas.height = 800;
        const cCtx = cardCanvas.getContext('2d');

        if (!cCtx) return;

        function drawCardWithImage(imgObj) {
            // 1. Black background
            cCtx.fillStyle = "#000000";
            cCtx.fillRect(0, 0, 600, 800);

            // 2. Outer White Border Line
            cCtx.strokeStyle = "#ffffff";
            cCtx.lineWidth = 6;
            cCtx.strokeRect(16, 16, 568, 768);

            // Inner Gap
            cCtx.strokeStyle = "#000000";
            cCtx.lineWidth = 4;
            cCtx.strokeRect(22, 22, 556, 756);

            // Inner White Line
            cCtx.strokeStyle = "#ffffff";
            cCtx.lineWidth = 2;
            cCtx.strokeRect(26, 26, 548, 748);

            // 3. Draw Authentic Pixel WebP Soul Emblem Centered in Top Section
            const imgSize = 130;
            const imgX = (600 - imgSize) / 2; // 235px
            const imgY = 150; // Centered vertically in middle of card

            if (imgObj) {
                cCtx.save();
                cCtx.shadowColor = soulInfo.color;
                cCtx.shadowBlur = 35;
                cCtx.drawImage(imgObj, imgX, imgY, imgSize, imgSize);
                cCtx.restore();
            } else {
                drawVectorHeart(cCtx, 300, 215, 110, 110, soulInfo.color);
            }

            // 4. Trait Title Name (Centered)
            cCtx.fillStyle = soulInfo.color;
            cCtx.font = "bold 40px 'VT323', monospace";
            cCtx.textAlign = "center";
            cCtx.shadowColor = soulInfo.color;
            cCtx.shadowBlur = 20;
            cCtx.fillText(soulInfo.name, 300, 325);
            cCtx.shadowBlur = 0;

            // 5. Centered Trait Color Divider Line
            cCtx.strokeStyle = soulInfo.color;
            cCtx.lineWidth = 2;
            cCtx.beginPath();
            cCtx.moveTo(120, 350);
            cCtx.lineTo(480, 350);
            cCtx.stroke();

            // 6. Centered Lore Description Paragraphs
            cCtx.fillStyle = "#ffffff";
            cCtx.font = "24px 'VT323', monospace";
            cCtx.textAlign = "center";

            const lines = loreText.split('\n');
            let currentY = 400;

            lines.forEach(line => {
                if (line.trim() === "") {
                    currentY += 24;
                    return;
                }

                const words = line.split(' ');
                let lineBuffer = "";

                words.forEach(word => {
                    const testLine = lineBuffer + word + " ";
                    const metrics = cCtx.measureText(testLine);
                    if (metrics.width > 480 && lineBuffer !== "") {
                        if (lineBuffer.includes("You are filled with")) {
                            cCtx.fillStyle = soulInfo.color;
                            cCtx.shadowColor = soulInfo.color;
                            cCtx.shadowBlur = 12;
                        }
                        cCtx.fillText(lineBuffer.trim(), 300, currentY);
                        cCtx.shadowBlur = 0;
                        cCtx.fillStyle = "#ffffff";

                        lineBuffer = word + " ";
                        currentY += 34;
                    } else {
                        lineBuffer = testLine;
                    }
                });

                if (lineBuffer.trim() !== "") {
                    if (lineBuffer.includes("You are filled with")) {
                        cCtx.fillStyle = soulInfo.color;
                        cCtx.shadowColor = soulInfo.color;
                        cCtx.shadowBlur = 12;
                    }
                    cCtx.fillText(lineBuffer.trim(), 300, currentY);
                    cCtx.shadowBlur = 0;
                    cCtx.fillStyle = "#ffffff";
                    currentY += 36;
                }
            });

            // 7. Safe Export & File Download
            function triggerDownload(dataUrl) {
                const a = document.createElement('a');
                a.href = dataUrl;
                a.download = `Undertale_Soul_${soulInfo.name}.png`;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                    if (document.body.contains(a)) document.body.removeChild(a);
                }, 300);
            }

            try {
                if (cardCanvas.toBlob) {
                    cardCanvas.toBlob((blob) => {
                        if (!blob) return;
                        const blobUrl = URL.createObjectURL(blob);
                        triggerDownload(blobUrl);
                    }, 'image/png');
                } else {
                    triggerDownload(cardCanvas.toDataURL("image/png"));
                }
            } catch (e) {
                try {
                    triggerDownload(cardCanvas.toDataURL("image/png"));
                } catch (err) {}
            }
        }

        // Load authentic base64 image data URL (completely untainted for local & mobile browsers!)
        const dataUrl = (typeof SOUL_DATA_URLS !== 'undefined') ? SOUL_DATA_URLS[traitKey] : null;

        if (dataUrl) {
            const img = new Image();
            img.onload = function () {
                drawCardWithImage(img);
            };
            img.onerror = function () {
                drawCardWithImage(null);
            };
            img.src = dataUrl;
        } else {
            drawCardWithImage(null);
        }
    }

    function renderResult() {
        currentStep = 6;
        isCinematicSequence = true;
        quote10sTriggered = false;
        preRevealTriggered = false;
        dropTriggered = false;
        loreTriggered = false;

        stopSoulBackgroundEffect();

        const winningTrait = calculateWinningSoul();
        const soulInfo = SOULS[winningTrait];

        // Hide top bar and quiz view
        if (topBarEl) topBarEl.classList.add('hidden');
        quizViewEl.classList.add('hidden');
        cinematicViewEl.classList.remove('hidden');

        // Setup Orbit Ring & Central PURE WHITE Soul Heart during suspense buildup
        if (orbitRingEl) {
            orbitRingEl.classList.remove('hidden', 'fade-out');
        }

        // Keep central image as neutral Determination.webp with PURE WHITE CSS filter during buildup
        cinematicSoulImg.src = "image/Determination.webp";
        cinematicSoulImg.alt = "White Human Soul";
        cinematicSoulImg.className = "cinematic-soul-img dim-white";
        cinematicSoulImg.style.color = "";

        buildupTextEl.classList.remove('hidden', 'slide-up');
        buildupTextEl.style.color = "#888888";
        buildupTextEl.style.textShadow = "none";
        
        let ambientIdx = 0;
        buildupTextEl.innerText = AMBIENT_TEASERS[0];

        // Ambient teasers change ONCE after 2.5 SECONDS during initial buildup (audio 0:45s - 0:50s)
        if (teaserCycleInterval) clearInterval(teaserCycleInterval);
        teaserCycleInterval = setInterval(() => {
            if (quote10sTriggered || preRevealTriggered || dropTriggered) {
                clearInterval(teaserCycleInterval);
                return;
            }
            ambientIdx = (ambientIdx + 1) % AMBIENT_TEASERS.length;
            buildupTextEl.innerText = AMBIENT_TEASERS[ambientIdx];
        }, 2500);

        cinematicTitleEl.classList.add('hidden');
        cinematicLoreEl.classList.add('hidden');
        cinematicActionEl.classList.add('hidden');
        cinematicActionEl.innerHTML = "";

        // Jump music directly to 45.0s into the audio track so the 1:00.0s drop hits in 15 seconds!
        const AUDIO_START_OFFSET = 45.0;
        const QUOTE_10S_SECONDS = 50.0;  // 10 seconds before track drop (audio 0:50s / +5s real-time): display custom trait quote!
        const PRE_REVEAL_SECONDS = 57.0; // 3 seconds before track drop (audio 0:57s / +12s real-time): display "* YOU ARE FILLED WITH..."!
        const DROP_TIME_SECONDS = 60.0;  // EXACT 1:00.0s AUDIO TRACK DROP BEAT (+15s real-time)
        const LORE_TIME_SECONDS = 62.0;  // EXACT 1:02.0s AUDIO TRACK LORE DESCRIPTIONS REVEAL (+17s real-time)

        playFinaleBgm(AUDIO_START_OFFSET);

        // 1. Display Custom Trait Quote at audio 0:50s (+5s real-time)
        function execute10SecondCustomQuote() {
            if (quote10sTriggered || preRevealTriggered || dropTriggered) return;
            quote10sTriggered = true;

            if (teaserCycleInterval) clearInterval(teaserCycleInterval);

            buildupTextEl.innerText = TRAIT_BUILDUP_QUOTES[winningTrait] || TRAIT_BUILDUP_QUOTES.red;
        }

        // 2. Pre-Reveal Countdown at audio 0:57s (+12s real-time) - Displays "* YOU ARE FILLED WITH..."
        function execute3SecondPreReveal() {
            if (preRevealTriggered || dropTriggered) return;
            preRevealTriggered = true;

            if (teaserCycleInterval) clearInterval(teaserCycleInterval);

            // Orbit ring fades away slowly
            if (orbitRingEl) orbitRingEl.classList.add('fade-out');

            // Swap to winning soul image NOW at pre-reveal time
            cinematicSoulImg.src = soulInfo.image;
            cinematicSoulImg.alt = `${soulInfo.name} Soul`;
            cinematicSoulImg.className = "cinematic-soul-img pre-reveal";
            cinematicSoulImg.style.color = soulInfo.color;

            // Display "* YOU ARE FILLED WITH..." sliding up in glowing trait color
            buildupTextEl.innerText = "* YOU ARE FILLED WITH...";
            buildupTextEl.style.color = soulInfo.color;
            buildupTextEl.style.textShadow = `0 0 18px ${soulInfo.color}`;
            buildupTextEl.classList.add('slide-up');

            // Screen rumble
            cinematicViewEl.classList.add('rumble');
        }

        // 3. Grand Reveal Drop Beat & Encounter SFX (at EXACTLY audio 1:00.0s / +15s real-time)
        function executeDropBeatReveal() {
            if (dropTriggered) return;
            dropTriggered = true;

            if (teaserCycleInterval) clearInterval(teaserCycleInterval);

            playFinaleBgm();

            // Fire Undertale Encounter Full SFX at drop beat sharp
            playEncounterSfx();

            // Double Flash of white light following the encounter sound effect
            triggerDoubleFlash();

            // Launch unique 8-bit Undertale background canvas animation for winning soul trait!
            startSoulBackgroundEffect(winningTrait);

            buildupTextEl.classList.add('hidden');
            if (orbitRingEl) orbitRingEl.classList.add('hidden');
            cinematicViewEl.classList.remove('rumble');

            // Burst Soul Emblem into full 88px glowing size
            cinematicSoulImg.src = soulInfo.image;
            cinematicSoulImg.alt = `${soulInfo.name} Soul`;
            cinematicSoulImg.className = "cinematic-soul-img revealed";
            cinematicSoulImg.style.color = soulInfo.color;
            cinematicSoulImg.style.filter = `drop-shadow(0 0 36px ${soulInfo.color}) brightness(1.25)`;

            // Reveal Title cleanly in glowing trait color at drop beat
            cinematicTitleEl.classList.remove('hidden');
            cinematicTitleEl.innerText = soulInfo.name;
            cinematicTitleEl.style.color = soulInfo.color;
            cinematicTitleEl.style.textShadow = `0 0 20px ${soulInfo.color}`;
        }

        // 4. Lore Descriptions & Restart Button Reveal (at audio 1:02.0s / +17s real-time)
        function executeLoreDescriptionsReveal() {
            if (loreTriggered) return;
            loreTriggered = true;

            if (!dropTriggered) executeDropBeatReveal();

            // Reveal lore text underneath title (concluding with "You are filled with <TRAIT_NAME>.")
            cinematicLoreEl.classList.remove('hidden');
            typeText(
                RESULTS_TEXT[winningTrait],
                () => {
                    if (actionButtonsTimer) clearTimeout(actionButtonsTimer);
                    actionButtonsTimer = setTimeout(() => {
                        cinematicActionEl.classList.remove('hidden');
                        cinematicActionEl.innerHTML = `
                            <div class="cinematic-action-buttons">
                                <button id="save-btn" class="cinematic-action-btn" type="button" tabindex="0">* [ SAVE RESULT ]</button>
                                <button id="restart-btn" class="cinematic-action-btn" type="button" tabindex="0">* [ RESTART ECHO ]</button>
                            </div>
                        `;

                        const bindSaveBtn = document.getElementById('save-btn');
                        if (bindSaveBtn) {
                            const triggerSave = (e) => {
                                if (e) e.stopPropagation();
                                playButtonSfx();
                                downloadResultCard(winningTrait);
                            };
                            bindSaveBtn.onclick = triggerSave;
                            bindSaveBtn.ontouchstart = triggerSave;
                        }

                        const bindRestartBtn = document.getElementById('restart-btn');
                        if (bindRestartBtn) {
                            const triggerRestart = (e) => {
                                if (e) e.stopPropagation();
                                playButtonSfx();
                                restartQuiz();
                            };
                            bindRestartBtn.onclick = triggerRestart;
                            bindRestartBtn.ontouchstart = triggerRestart;
                        }
                    }, 1000); // 1-second delay after description typewriter completes
                },
                cinematicLoreEl,
                false,
                true, /* suppressVoiceBeeps = true */
                45    /* charInterval = 45ms */
            );
        }

        function checkAudioTime() {
            if (finaleBgm) {
                if (!quote10sTriggered && finaleBgm.currentTime >= QUOTE_10S_SECONDS) {
                    execute10SecondCustomQuote();
                }
                if (!preRevealTriggered && finaleBgm.currentTime >= PRE_REVEAL_SECONDS) {
                    execute3SecondPreReveal();
                }
                if (!dropTriggered && finaleBgm.currentTime >= DROP_TIME_SECONDS) {
                    executeDropBeatReveal();
                }
                if (!loreTriggered && finaleBgm.currentTime >= LORE_TIME_SECONDS) {
                    executeLoreDescriptionsReveal();
                }
            }
        }

        if (finaleBgm) {
            finaleBgm.ontimeupdate = checkAudioTime;
        }

        // Precision timer backups (calculated relative to 45.0s audio start offset)
        quote10sTimer = setTimeout(() => {
            execute10SecondCustomQuote();
        }, (QUOTE_10S_SECONDS - AUDIO_START_OFFSET) * 1000);

        preRevealTimer = setTimeout(() => {
            execute3SecondPreReveal();
        }, (PRE_REVEAL_SECONDS - AUDIO_START_OFFSET) * 1000);

        dropTimer = setTimeout(() => {
            executeDropBeatReveal();
        }, (DROP_TIME_SECONDS - AUDIO_START_OFFSET) * 1000);

        loreTimer = setTimeout(() => {
            executeLoreDescriptionsReveal();
        }, (LORE_TIME_SECONDS - AUDIO_START_OFFSET) * 1000);
    }

    function restartQuiz() {
        stopSoulBackgroundEffect();

        if (quote10sTimer) clearTimeout(quote10sTimer);
        if (preRevealTimer) clearTimeout(preRevealTimer);
        if (dropTimer) clearTimeout(dropTimer);
        if (loreTimer) clearTimeout(loreTimer);
        if (actionButtonsTimer) clearTimeout(actionButtonsTimer);
        if (teaserCycleInterval) clearInterval(teaserCycleInterval);

        for (const key in scores) {
            scores[key] = 0;
        }
        selectionHistory.length = 0;
        if (finaleBgm) finaleBgm.ontimeupdate = null;
        playQuizBgm();
        showStartScreen();
    }

    /* Event Listeners */

    dialogueBoxEl.addEventListener('click', () => {
        if (isTyping && !isCinematicSequence) {
            skipTypewriter();
        }
    });

    audioToggleBtn.onmouseenter = () => playButtonSfx();
    audioToggleBtn.onpointerenter = () => playButtonSfx();
    audioToggleBtn.ontouchstart = () => playButtonSfx();
    audioToggleBtn.addEventListener('click', () => {
        playButtonSfx();
        initWebAudio();
        isMuted = !isMuted;
        audioToggleBtn.innerText = isMuted ? "AUDIO: OFF" : "AUDIO: ON";
        if (isMuted) {
            stopAllAudio();
        } else {
            if (currentStep >= 6) {
                playFinaleBgm();
            } else {
                playQuizBgm();
            }
        }
    });

    window.addEventListener('DOMContentLoaded', () => {
        initWebAudio();
        showStartScreen();
    });

})();
