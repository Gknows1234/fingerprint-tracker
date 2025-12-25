/**
 * Main Application - Comprehensive Browser Fingerprint Tracker
 */

import FingerprintCollector from './collector.js';
import BehaviorTracker from './behavior/tracker.js';
import AIProfiler from './ai/profiler.js';

class FingerprintApp {
    constructor() {
        this.fingerprints = null;
        this.behaviorStats = null;
    }

    async init() {
        console.log('🔍 Initializing Comprehensive Fingerprint Tracker...');

        this.showLoading();

        try {
            // Collect all fingerprints
            this.fingerprints = await FingerprintCollector.collectAll();
            console.log('📊 Fingerprints collected:', this.fingerprints);

            // Start behavior tracking
            BehaviorTracker.start((stats) => {
                this.behaviorStats = stats;
                this.updateBehaviorSection(stats);
            });

            // Update dashboard
            this.updateDashboard();

            console.log('✅ Fingerprint Tracker initialized');

        } catch (error) {
            console.error('❌ Error:', error);
            this.showError(error);
        }
    }

    showLoading() {
        document.querySelectorAll('.value').forEach(el => {
            el.textContent = '...';
        });
    }

    updateDashboard() {
        const fp = this.fingerprints;

        // IDs Section
        this.set('fp-hash', fp.ids.browserFingerprint);
        this.set('xb-hash', fp.ids.crossBrowserId);
        this.set('confidence', fp.ids.confidence);

        // Location
        this.set('ip-address', fp.location.ip);
        this.set('city', fp.location.city);
        this.set('region', fp.location.region);
        this.set('country', fp.location.country);
        this.set('coordinates', fp.location.coordinates);
        this.set('timezone-loc', fp.location.timezone);
        this.set('isp', fp.location.isp);
        this.set('organization', fp.location.organization);

        // Advertiser Data
        this.set('human-score', fp.advertiser.humanScore);
        this.set('fraud-risk', fp.advertiser.fraudRisk);
        this.set('device-tier', fp.advertiser.deviceTier);
        this.set('device-value', fp.advertiser.deviceValue);
        this.set('device-age', fp.advertiser.deviceAge);
        this.set('ad-country', fp.advertiser.country);

        // User Profile
        this.updateUserProfile(fp.userProfile);

        // Interests
        this.updateInterests(fp.interests);

        // Bot Detection
        this.updateBotDetection(fp.botDetection);

        // Fraud Risk
        this.updateFraudRisk(fp.fraudRisk);

        // Cross-Browser Data
        this.set('cb-screen', fp.crossBrowser.screen);
        this.set('cb-color', fp.crossBrowser.colorDepth);
        this.set('cb-pixel', fp.crossBrowser.pixelRatio);
        this.set('cb-cpu', fp.crossBrowser.cpuCores);
        this.set('cb-ram', fp.crossBrowser.ram);
        this.set('cb-tz', fp.crossBrowser.timezone);
        this.set('cb-lang', fp.crossBrowser.language);
        this.set('cb-platform', fp.crossBrowser.platform);
        this.set('cb-touch', fp.crossBrowser.touchPoints);
        this.set('cb-fonts', fp.crossBrowser.fonts);

        // Local Network
        this.updateLocalNetwork(fp.localNetwork);

        // Browser Info
        this.set('user-agent', fp.browser.userAgent);
        this.set('languages', fp.browser.languages);
        this.set('referrer', fp.browser.referrer);
        this.set('platform', fp.browser.platform);
        this.set('language', fp.browser.language);
        this.set('dnt', fp.browser.doNotTrack);
        this.set('gpc', fp.browser.globalPrivacyControl);
        this.set('cookies', fp.browser.cookiesEnabled);
        this.set('localstorage', fp.browser.localStorage);
        this.set('sessionstorage', fp.browser.sessionStorage);
        this.set('indexeddb', fp.browser.indexedDB);
        this.set('pdf-viewer', fp.browser.pdfViewer);

        // Client Hints
        this.set('ch-arch', fp.clientHints.architecture);
        this.set('ch-bitness', fp.clientHints.bitness);
        this.set('ch-mobile', fp.clientHints.mobile);
        this.set('ch-model', fp.clientHints.model);
        this.set('ch-platform', fp.clientHints.platformVersion);
        this.set('ch-versions', fp.clientHints.browserVersions);

        // Display
        this.set('disp-screen', fp.display.screen);
        this.set('disp-window', fp.display.window);
        this.set('disp-color', fp.display.colorDepth);
        this.set('disp-pixel', fp.display.pixelRatio);
        this.set('disp-orient', fp.display.orientation);
        this.set('disp-touch', fp.display.touchPoints);

        // Hardware
        this.set('hw-cpu', fp.hardware.cpuCores);
        this.set('hw-ram', fp.hardware.ram);
        this.set('hw-gpu-vendor', fp.hardware.gpuVendor);
        this.set('hw-gpu', fp.hardware.gpu);
        this.set('hw-webgl', fp.hardware.webglVersion);
        this.set('hw-webgl-ext', fp.hardware.webglExtensions);

        // Network
        this.set('net-conn', fp.network.connection);
        this.set('net-downlink', fp.network.downlink);
        this.set('net-rtt', fp.network.rtt);
        this.set('net-saver', fp.network.dataSaver);
        this.set('net-battery', fp.network.battery);
        this.set('net-charging', fp.network.charging);
        this.set('net-webrtc', fp.network.webrtcSupported);

        // Media Devices
        this.set('media-mic', fp.mediaDevices.microphones);
        this.set('media-cam', fp.mediaDevices.cameras);
        this.set('media-spk', fp.mediaDevices.speakers);

        // Storage
        this.set('storage-used', fp.storage.used);
        this.set('storage-quota', fp.storage.quota);
        this.set('storage-percent', fp.storage.usagePercent);

        // Permissions
        this.updatePermissions(fp.permissions);

        // API Support
        this.set('api-bluetooth', fp.apiSupport.bluetooth);
        this.set('api-usb', fp.apiSupport.usb);
        this.set('api-midi', fp.apiSupport.midi);
        this.set('api-gamepads', fp.apiSupport.gamepads);
        this.set('api-webgpu', fp.apiSupport.webgpu);
        this.set('api-sharedbuffer', fp.apiSupport.sharedArrayBuffer);

        // Fingerprints
        this.set('fp-canvas', fp.fingerprints.canvasHash);
        this.set('fp-audio', fp.fingerprints.audioHash);
        this.set('fp-webgl', fp.fingerprints.webglHash);
        this.set('fp-fonts', fp.fingerprints.fontsDetected);
        this.set('fp-voices', fp.fingerprints.speechVoices);
        this.set('fp-voices-hash', fp.fingerprints.voicesHash.substring(0, 8));
        this.set('fp-tz', fp.fingerprints.timezone);
        this.set('fp-tz-offset', fp.fingerprints.tzOffset);

        // Tracking Detection
        this.set('track-adblock', fp.trackingDetection.adBlocker);
        this.set('track-dnt', fp.trackingDetection.doNotTrack);
        this.set('track-gpc', fp.trackingDetection.globalPrivacyControl);

        // Browser Analysis
        this.set('ba-browser', fp.browserAnalysis.browser);
        this.set('ba-family', fp.browserAnalysis.hardwareFamily);
        this.set('ba-incognito', fp.browserAnalysis.incognitoMode);
        this.set('ba-automated', fp.browserAnalysis.automated);
        this.set('ba-headless', fp.browserAnalysis.headless);
        this.set('ba-vm', fp.browserAnalysis.virtualMachine);
        this.set('ba-history', fp.browserAnalysis.historyLength);

        // System Preferences
        this.set('pref-scheme', fp.systemPrefs.colorScheme);
        this.set('pref-motion', fp.systemPrefs.reducedMotion);
        this.set('pref-transparency', fp.systemPrefs.reducedTransparency);
        this.set('pref-contrast', fp.systemPrefs.contrast);
        this.set('pref-forced', fp.systemPrefs.forcedColors);
        this.set('pref-gamut', fp.systemPrefs.colorGamut);
        this.set('pref-hdr', fp.systemPrefs.hdrSupport);
        this.set('pref-inverted', fp.systemPrefs.invertedColors);

        // Media Codecs
        this.set('codec-video', fp.mediaCodecs.videoCodecs);
        this.set('codec-audio', fp.mediaCodecs.audioCodecs);
        this.set('codec-widevine', fp.mediaCodecs.widevineDRM);
        this.set('codec-fairplay', fp.mediaCodecs.fairPlayDRM);
        this.set('codec-playready', fp.mediaCodecs.playReadyDRM);

        // Sensors
        this.set('sensor-accel', fp.sensors.accelerometer);
        this.set('sensor-gyro', fp.sensors.gyroscope);
        this.set('sensor-mag', fp.sensors.magnetometer);
        this.set('sensor-light', fp.sensors['ambient-light']);
        this.set('sensor-prox', fp.sensors.proximity);
        this.set('sensor-linear', fp.sensors['linear-acceleration']);
        this.set('sensor-gravity', fp.sensors.gravity);
        this.set('sensor-orient', fp.sensors.orientation);

        // JS Memory
        this.set('mem-limit', fp.jsMemory.heapLimit);
        this.set('mem-total', fp.jsMemory.totalHeap);
        this.set('mem-used', fp.jsMemory.usedHeap);

        // Web APIs
        this.set('wapi-sw', fp.webApis.serviceWorker);
        this.set('wapi-ww', fp.webApis.webWorker);
        this.set('wapi-wasm', fp.webApis.webAssembly);
        this.set('wapi-ws', fp.webApis.webSocket);
        this.set('wapi-rtc', fp.webApis.webRTC);
        this.set('wapi-notif', fp.webApis.notifications);
        this.set('wapi-push', fp.webApis.pushAPI);
        this.set('wapi-pay', fp.webApis.paymentRequest);
        this.set('wapi-cred', fp.webApis.credentialsAPI);
        this.set('wapi-clip', fp.webApis.clipboardAPI);

        // Advanced Fingerprints
        this.set('adv-math', fp.advancedFingerprints.mathHash);
        this.set('adv-timing', fp.advancedFingerprints.timingHash);
        this.set('adv-error', fp.advancedFingerprints.errorHash);
        this.set('adv-nav', fp.advancedFingerprints.navigatorProps);
        this.set('adv-win', fp.advancedFingerprints.windowProps);
        this.set('adv-downlink', fp.advancedFingerprints.maxDownlink);

        // Social Logins
        this.set('login-google', fp.socialLogins.google);
        this.set('login-facebook', fp.socialLogins.facebook);
        this.set('login-twitter', fp.socialLogins.twitter);
        this.set('login-github', fp.socialLogins.github);
        this.set('login-reddit', fp.socialLogins.reddit);

        // Crypto Wallets
        this.set('wallet-metamask', fp.cryptoWallets.metamask);
        this.set('wallet-phantom', fp.cryptoWallets.phantom);
        this.set('wallet-coinbase', fp.cryptoWallets.coinbase);
        this.set('wallet-trust', fp.cryptoWallets.trustWallet);

        // VPN Detection
        this.set('vpn-likely', fp.vpnDetection.likelyUsingVPN);
        this.set('vpn-tz', fp.vpnDetection.timezoneMismatch);
        this.set('vpn-webrtc', fp.vpnDetection.webrtcLeak);
    }

    updateBehaviorSection(stats) {
        // Mouse Behavior
        this.set('beh-mouse-speed', stats.mouse.speed);
        this.set('beh-mouse-accel', stats.mouse.acceleration);
        this.set('beh-mouse-moves', stats.mouse.movements);
        this.set('beh-mouse-dist', stats.mouse.distance);
        this.set('beh-mouse-idle', stats.mouse.idleTime);
        this.set('beh-mouse-clicks', stats.mouse.clicks);
        this.set('beh-mouse-interval', stats.mouse.clickInterval);

        // Scroll Behavior
        this.set('beh-scroll-speed', stats.scroll.speed);
        this.set('beh-scroll-depth', stats.scroll.maxDepth);
        this.set('beh-scroll-changes', stats.scroll.directionChanges);
        this.set('beh-scroll-events', stats.scroll.events);

        // Typing Behavior
        this.set('beh-type-keys', stats.typing.keysPressed);
        this.set('beh-type-hold', stats.typing.holdTime);
        this.set('beh-type-interval', stats.typing.keyInterval);
        this.set('beh-type-speed', stats.typing.typingSpeed);

        // Attention Tracking
        this.set('att-tabs', stats.attention.tabSwitches);
        this.set('att-focus', stats.attention.focusTime);
        this.set('att-away', stats.attention.awayTime);
        this.set('att-session', stats.attention.sessionDuration);
        this.set('att-first', typeof stats.attention.firstInteraction === 'number' ?
            stats.attention.firstInteraction + 'ms' : stats.attention.firstInteraction);

        // Realtime Status
        this.set('rt-devtools', stats.realtime.devToolsOpen);
        this.set('rt-status', stats.realtime.status);
        this.set('rt-idle', stats.realtime.idleTime);
        this.set('rt-afk', stats.realtime.timesWentAFK);
        this.set('rt-mouse', stats.realtime.mouseInWindow);

        // Emotions
        this.set('emo-rage', stats.emotions.rageClicks);
        this.set('emo-exit', stats.emotions.exitIntents);
        this.set('emo-engage', stats.emotions.engagement);
        this.set('emo-hand', stats.emotions.handedness);

        // Copy/Paste
        this.set('cp-select', stats.copyPaste.textSelections);
        this.set('cp-last', stats.copyPaste.lastSelected);
        this.set('cp-copies', stats.copyPaste.copies);
        this.set('cp-pastes', stats.copyPaste.pastes);
        this.set('cp-right', stats.copyPaste.rightClicks);
        this.set('cp-screen', stats.copyPaste.screenshotAttempts);
    }

    updateUserProfile(profile) {
        const container = document.getElementById('user-profile');
        if (!container) return;

        let html = '';
        for (const [key, data] of Object.entries(profile)) {
            const name = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            const status = data.match ? 'Yes' : 'No';
            const cls = data.match ? 'yes' : 'no';
            html += `<div class="profile-item">
                <span class="profile-name">${name}</span>
                <span class="profile-status ${cls}">${status} (${data.confidence}%)</span>
            </div>`;
        }
        container.innerHTML = html;
    }

    updateInterests(interests) {
        const container = document.getElementById('interests');
        if (!container) return;

        if (interests.length === 0) {
            container.innerHTML = '<div class="interest-item">No interests detected</div>';
            return;
        }

        container.innerHTML = interests.map(i =>
            `<div class="interest-item"><span class="interest-name">${i.name}</span><span class="interest-likelihood">${i.likelihood}</span></div>`
        ).join('');
    }

    updateBotDetection(data) {
        const container = document.getElementById('bot-flags');
        if (!container) return;

        if (data.flags.length === 0) {
            container.innerHTML = '<div class="flag-item ok">No bot flags detected ✓</div>';
            return;
        }

        container.innerHTML = data.flags.map(f =>
            `<div class="flag-item warning"><span class="flag-name">${f.name}</span><span class="flag-status">Detected</span></div>`
        ).join('');
    }

    updateFraudRisk(data) {
        const container = document.getElementById('fraud-factors');
        if (!container) return;

        if (data.factors.length === 0) {
            container.innerHTML = '<div class="factor-item ok">No risk factors ✓</div>';
            return;
        }

        container.innerHTML = data.factors.map(f =>
            `<div class="factor-item ${f.flagged ? 'warning' : 'ok'}"><span class="factor-name">${f.name}</span><span class="factor-status">${f.flagged ? 'Flagged' : 'OK'}</span></div>`
        ).join('');
    }

    updateLocalNetwork(data) {
        const container = document.getElementById('local-ips');
        if (!container) return;

        if (data.local.length === 0) {
            container.innerHTML = '<div class="data-row"><span>No local IPs detected</span></div>';
            return;
        }

        container.innerHTML = data.local.slice(0, 4).map((ip, i) =>
            `<div class="data-row"><span class="label">Local IP ${i + 1}</span><span class="value">${ip}</span></div>`
        ).join('');
    }

    updatePermissions(perms) {
        for (const [name, state] of Object.entries(perms)) {
            this.set(`perm-${name}`, state);
        }
    }

    set(id, value) {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = value ?? 'N/A';
        }
    }

    showError(error) {
        console.error('Error:', error);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FingerprintApp();
    window.app.init();
});

export default FingerprintApp;
