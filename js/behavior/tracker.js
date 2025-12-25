/**
 * Enhanced Behavior Tracker
 * Tracks mouse, scroll, typing, attention, emotions, and copy/paste
 */

const BehaviorTracker = {
    data: {
        mouse: {
            movements: [],
            clicks: [],
            speed: 0,
            acceleration: 0,
            totalMovements: 0,
            totalDistance: 0,
            idleTime: 0,
            lastPosition: null,
            lastTime: null,
            clickInterval: 0,
            lastClickTime: null
        },
        scroll: {
            speed: 0,
            maxDepth: 0,
            directionChanges: 0,
            events: 0,
            lastDirection: null,
            lastScrollY: 0
        },
        typing: {
            keysPressed: 0,
            holdTimes: [],
            keyIntervals: [],
            typingSpeed: 0,
            lastKeyDown: null,
            lastKeyUp: null
        },
        attention: {
            tabSwitches: 0,
            focusTime: 0,
            awayTime: 0,
            sessionStart: Date.now(),
            firstInteraction: null,
            lastFocusTime: Date.now(),
            isActive: true
        },
        emotions: {
            rageClicks: 0,
            exitIntents: 0,
            engagement: 50,
            handedness: { left: 0, right: 0 }
        },
        copyPaste: {
            textSelections: 0,
            lastSelected: '',
            copies: 0,
            pastes: 0,
            rightClicks: 0,
            screenshotAttempts: 0
        },
        realtime: {
            devToolsOpen: false,
            status: 'Active',
            idleTime: 0,
            timesWentAFK: 0,
            mouseInWindow: true
        }
    },

    isTracking: false,
    updateCallbacks: [],

    start(callback) {
        if (this.isTracking) return;
        this.isTracking = true;

        if (callback) this.updateCallbacks.push(callback);

        // Mouse tracking
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('click', this.handleClick.bind(this));
        document.addEventListener('mouseenter', () => this.data.realtime.mouseInWindow = true);
        document.addEventListener('mouseleave', this.handleMouseLeave.bind(this));

        // Scroll tracking
        window.addEventListener('scroll', this.handleScroll.bind(this));

        // Typing tracking
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));

        // Attention tracking
        document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
        window.addEventListener('focus', this.handleFocus.bind(this));
        window.addEventListener('blur', this.handleBlur.bind(this));

        // Copy/paste tracking
        document.addEventListener('selectstart', () => this.data.copyPaste.textSelections++);
        document.addEventListener('copy', () => this.data.copyPaste.copies++);
        document.addEventListener('paste', () => this.data.copyPaste.pastes++);
        document.addEventListener('contextmenu', () => this.data.copyPaste.rightClicks++);

        // Screenshot detection (PrintScreen key)
        document.addEventListener('keyup', (e) => {
            if (e.key === 'PrintScreen') {
                this.data.copyPaste.screenshotAttempts++;
            }
        });

        // Selection tracking
        document.addEventListener('selectionchange', () => {
            const selection = window.getSelection()?.toString();
            if (selection && selection.length > 0) {
                this.data.copyPaste.lastSelected = selection.substring(0, 50);
            }
        });

        // DevTools detection
        this.detectDevTools();

        // Idle detection
        this.startIdleDetection();

        // Update loop
        this.startUpdateLoop();
    },

    handleMouseMove(e) {
        const now = Date.now();
        this.data.realtime.idleTime = 0;
        this.data.realtime.status = 'Active';

        if (!this.data.attention.firstInteraction) {
            this.data.attention.firstInteraction = now;
        }

        if (this.data.mouse.lastPosition) {
            const dx = e.clientX - this.data.mouse.lastPosition.x;
            const dy = e.clientY - this.data.mouse.lastPosition.y;
            const dt = now - this.data.mouse.lastTime;
            const distance = Math.sqrt(dx * dx + dy * dy);

            this.data.mouse.totalDistance += distance;
            this.data.mouse.totalMovements++;

            if (dt > 0) {
                const speed = distance / dt * 1000; // px/s
                const prevSpeed = this.data.mouse.speed;
                this.data.mouse.speed = speed;
                this.data.mouse.acceleration = Math.abs(speed - prevSpeed) / dt * 1000;
            }

            // Handedness detection (based on cursor position tendency)
            if (e.clientX < window.innerWidth / 2) {
                this.data.emotions.handedness.left++;
            } else {
                this.data.emotions.handedness.right++;
            }
        }

        this.data.mouse.lastPosition = { x: e.clientX, y: e.clientY };
        this.data.mouse.lastTime = now;
    },

    handleClick(e) {
        const now = Date.now();
        this.data.mouse.clicks.push({ x: e.clientX, y: e.clientY, time: now });

        // Click interval
        if (this.data.mouse.lastClickTime) {
            this.data.mouse.clickInterval = now - this.data.mouse.lastClickTime;

            // Rage click detection (3+ clicks within 500ms)
            const recentClicks = this.data.mouse.clicks.filter(c => now - c.time < 500);
            if (recentClicks.length >= 3) {
                this.data.emotions.rageClicks++;
            }
        }
        this.data.mouse.lastClickTime = now;

        // Keep only last 100 clicks
        if (this.data.mouse.clicks.length > 100) {
            this.data.mouse.clicks.shift();
        }
    },

    handleMouseLeave(e) {
        this.data.realtime.mouseInWindow = false;

        // Exit intent detection (mouse leaving from top)
        if (e.clientY < 50) {
            this.data.emotions.exitIntents++;
        }
    },

    handleScroll() {
        const currentScrollY = window.scrollY;
        const direction = currentScrollY > this.data.scroll.lastScrollY ? 'down' : 'up';

        // Direction change detection
        if (this.data.scroll.lastDirection && direction !== this.data.scroll.lastDirection) {
            this.data.scroll.directionChanges++;
        }

        // Max scroll depth
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercentage = maxScroll > 0 ? (currentScrollY / maxScroll) * 100 : 0;
        this.data.scroll.maxDepth = Math.max(this.data.scroll.maxDepth, scrollPercentage);

        // Scroll speed calculation
        const now = Date.now();
        const distance = Math.abs(currentScrollY - this.data.scroll.lastScrollY);
        // Speed is calculated in the update loop

        this.data.scroll.events++;
        this.data.scroll.lastDirection = direction;
        this.data.scroll.lastScrollY = currentScrollY;
    },

    handleKeyDown(e) {
        const now = Date.now();
        this.data.realtime.idleTime = 0;

        if (!this.data.attention.firstInteraction) {
            this.data.attention.firstInteraction = now;
        }

        this.data.typing.lastKeyDown = now;

        // Key interval
        if (this.data.typing.lastKeyUp) {
            const interval = now - this.data.typing.lastKeyUp;
            this.data.typing.keyIntervals.push(interval);
            if (this.data.typing.keyIntervals.length > 100) {
                this.data.typing.keyIntervals.shift();
            }
        }
    },

    handleKeyUp(e) {
        const now = Date.now();
        this.data.typing.keysPressed++;

        // Hold time
        if (this.data.typing.lastKeyDown) {
            const holdTime = now - this.data.typing.lastKeyDown;
            this.data.typing.holdTimes.push(holdTime);
            if (this.data.typing.holdTimes.length > 100) {
                this.data.typing.holdTimes.shift();
            }
        }

        this.data.typing.lastKeyUp = now;

        // Calculate typing speed (characters per minute)
        if (this.data.typing.keyIntervals.length > 0) {
            const avgInterval = this.data.typing.keyIntervals.reduce((a, b) => a + b, 0) /
                this.data.typing.keyIntervals.length;
            this.data.typing.typingSpeed = avgInterval > 0 ? Math.round(60000 / avgInterval) : 0;
        }
    },

    handleVisibilityChange() {
        if (document.hidden) {
            this.data.attention.tabSwitches++;
            this.handleBlur();
        } else {
            this.handleFocus();
        }
    },

    handleFocus() {
        const now = Date.now();
        if (!this.data.attention.isActive) {
            this.data.attention.awayTime += now - this.data.attention.lastFocusTime;
        }
        this.data.attention.isActive = true;
        this.data.attention.lastFocusTime = now;
    },

    handleBlur() {
        const now = Date.now();
        if (this.data.attention.isActive) {
            this.data.attention.focusTime += now - this.data.attention.lastFocusTime;
        }
        this.data.attention.isActive = false;
        this.data.attention.lastFocusTime = now;
        this.data.realtime.timesWentAFK++;
    },

    detectDevTools() {
        const threshold = 160;
        const check = () => {
            const widthThreshold = window.outerWidth - window.innerWidth > threshold;
            const heightThreshold = window.outerHeight - window.innerHeight > threshold;
            this.data.realtime.devToolsOpen = widthThreshold || heightThreshold;
        };

        setInterval(check, 1000);
        window.addEventListener('resize', check);
    },

    startIdleDetection() {
        setInterval(() => {
            this.data.realtime.idleTime++;
            this.data.mouse.idleTime = this.data.realtime.idleTime;

            if (this.data.realtime.idleTime > 30) {
                this.data.realtime.status = 'Idle';
            }
        }, 1000);
    },

    startUpdateLoop() {
        setInterval(() => {
            this.calculateEngagement();
            this.notifyCallbacks();
        }, 500);
    },

    calculateEngagement() {
        // Simple engagement score based on activity
        const mouseScore = Math.min(this.data.mouse.totalMovements / 10, 30);
        const scrollScore = Math.min(this.data.scroll.events / 5, 20);
        const typingScore = Math.min(this.data.typing.keysPressed / 5, 20);
        const focusScore = this.data.attention.isActive ? 20 : 0;
        const exitPenalty = this.data.emotions.exitIntents * 5;

        this.data.emotions.engagement = Math.max(0, Math.min(100,
            mouseScore + scrollScore + typingScore + focusScore - exitPenalty + 10
        ));
    },

    notifyCallbacks() {
        const stats = this.getStats();
        this.updateCallbacks.forEach(cb => cb(stats));
    },

    getStats() {
        const now = Date.now();
        const sessionDuration = now - this.data.attention.sessionStart;

        // Calculate focus and away times including current state
        let focusTime = this.data.attention.focusTime;
        let awayTime = this.data.attention.awayTime;

        if (this.data.attention.isActive) {
            focusTime += now - this.data.attention.lastFocusTime;
        } else {
            awayTime += now - this.data.attention.lastFocusTime;
        }

        // Determine handedness
        const totalHand = this.data.emotions.handedness.left + this.data.emotions.handedness.right;
        const rightPercent = totalHand > 0 ?
            Math.round(this.data.emotions.handedness.right / totalHand * 100) : 50;
        const handedness = rightPercent > 50 ?
            `right (${rightPercent}% conf)` :
            `left (${100 - rightPercent}% conf)`;

        return {
            mouse: {
                speed: this.data.mouse.speed.toFixed(2) + ' px/s',
                acceleration: this.data.mouse.acceleration.toFixed(2),
                movements: this.data.mouse.totalMovements,
                distance: Math.round(this.data.mouse.totalDistance) + ' px',
                idleTime: this.data.realtime.idleTime + 's',
                clicks: this.data.mouse.clicks.length,
                clickInterval: this.data.mouse.clickInterval + 'ms'
            },
            scroll: {
                speed: '0 px/s', // Would need more tracking
                maxDepth: Math.round(this.data.scroll.maxDepth) + '%',
                directionChanges: this.data.scroll.directionChanges,
                events: this.data.scroll.events
            },
            typing: {
                keysPressed: this.data.typing.keysPressed,
                holdTime: this.data.typing.holdTimes.length > 0 ?
                    Math.round(this.data.typing.holdTimes.reduce((a, b) => a + b, 0) /
                        this.data.typing.holdTimes.length) + 'ms' : 'N/A',
                keyInterval: this.data.typing.keyIntervals.length > 0 ?
                    Math.round(this.data.typing.keyIntervals.reduce((a, b) => a + b, 0) /
                        this.data.typing.keyIntervals.length) + 'ms' : 'N/A',
                typingSpeed: this.data.typing.typingSpeed + ' CPM'
            },
            attention: {
                tabSwitches: this.data.attention.tabSwitches,
                focusTime: this.formatTime(focusTime),
                awayTime: this.formatTime(awayTime),
                sessionDuration: this.formatTime(sessionDuration),
                firstInteraction: this.data.attention.firstInteraction || 'None'
            },
            emotions: {
                rageClicks: this.data.emotions.rageClicks,
                exitIntents: this.data.emotions.exitIntents,
                engagement: Math.round(this.data.emotions.engagement) + '%',
                handedness
            },
            copyPaste: {
                textSelections: this.data.copyPaste.textSelections,
                lastSelected: this.data.copyPaste.lastSelected || 'None',
                copies: this.data.copyPaste.copies,
                pastes: this.data.copyPaste.pastes,
                rightClicks: this.data.copyPaste.rightClicks,
                screenshotAttempts: this.data.copyPaste.screenshotAttempts
            },
            realtime: {
                devToolsOpen: this.data.realtime.devToolsOpen ? 'Yes' : 'No',
                status: this.data.realtime.status,
                idleTime: this.data.realtime.idleTime + 's',
                timesWentAFK: this.data.realtime.timesWentAFK,
                mouseInWindow: this.data.realtime.mouseInWindow ? 'Yes' : 'No'
            }
        };
    },

    formatTime(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (hours > 0) {
            return `${hours}h ${minutes % 60}m`;
        } else if (minutes > 0) {
            return `${minutes}m ${seconds % 60}s`;
        } else {
            return `${seconds}s`;
        }
    },

    stop() {
        this.isTracking = false;
        // Remove event listeners would go here
    }
};

export default BehaviorTracker;
