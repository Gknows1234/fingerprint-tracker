/**
 * Privacy Detection Module
 * Detects VPN, ad blockers, incognito mode, and automation tools
 */

const PrivacyDetector = {
    async detect() {
        const results = {
            vpn: await this.detectVPN(),
            adBlocker: await this.detectAdBlocker(),
            incognito: await this.detectIncognito(),
            automation: this.detectAutomation(),
            privacyBrowser: this.detectPrivacyBrowser(),
            doNotTrack: this.detectDoNotTrack(),
            webRTC: await this.getWebRTCInfo()
        };

        results.privacyScore = this.calculatePrivacyScore(results);
        return results;
    },

    async detectVPN() {
        try {
            // Method 1: WebRTC Local IP Detection
            const webrtcIPs = await this.getWebRTCIPs();

            // Method 2: Timezone mismatch (would need server-side IP geolocation)
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

            // Method 3: Check for common VPN indicators
            const indicators = {
                hasLocalIP: webrtcIPs.local.length > 0,
                hasPublicIP: webrtcIPs.public.length > 0,
                multipleIPs: webrtcIPs.all.length > 1,
                timezone: timezone
            };

            // Heuristic: If WebRTC is blocked, might be using VPN or privacy extension
            const possibleVPN = !indicators.hasPublicIP && !indicators.hasLocalIP;

            return {
                detected: possibleVPN,
                confidence: possibleVPN ? 'medium' : 'low',
                indicators: indicators,
                note: 'VPN detection is heuristic-based and may have false positives'
            };
        } catch (error) {
            return { detected: false, error: error.message };
        }
    },

    async getWebRTCIPs() {
        return new Promise((resolve) => {
            const ips = { local: [], public: [], all: [] };

            try {
                const pc = new RTCPeerConnection({
                    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
                });

                pc.createDataChannel('');

                pc.onicecandidate = (e) => {
                    if (!e.candidate) {
                        pc.close();
                        resolve(ips);
                        return;
                    }

                    const candidate = e.candidate.candidate;
                    const ipMatch = candidate.match(/(\d{1,3}\.){3}\d{1,3}/);

                    if (ipMatch) {
                        const ip = ipMatch[0];
                        if (!ips.all.includes(ip)) {
                            ips.all.push(ip);

                            // Check if local or public IP
                            if (ip.startsWith('10.') ||
                                ip.startsWith('192.168.') ||
                                ip.match(/^172\.(1[6-9]|2[0-9]|3[01])\./)) {
                                ips.local.push(ip);
                            } else {
                                ips.public.push(ip);
                            }
                        }
                    }
                };

                pc.createOffer()
                    .then(offer => pc.setLocalDescription(offer))
                    .catch(() => resolve(ips));

                // Timeout after 3 seconds
                setTimeout(() => {
                    pc.close();
                    resolve(ips);
                }, 3000);

            } catch (error) {
                resolve(ips);
            }
        });
    },

    async detectAdBlocker() {
        // Method 1: Create a bait element
        const bait = document.createElement('div');
        bait.className = 'ad ads adsbox ad-banner ad-placement advertising';
        bait.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;';
        bait.innerHTML = '&nbsp;';
        document.body.appendChild(bait);

        await new Promise(resolve => setTimeout(resolve, 100));

        const baitBlocked = bait.offsetHeight === 0 ||
            bait.offsetWidth === 0 ||
            bait.clientHeight === 0 ||
            getComputedStyle(bait).display === 'none';

        document.body.removeChild(bait);

        // Method 2: Try to load a fake ad script
        let scriptBlocked = false;
        try {
            const script = document.createElement('script');
            script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
            script.onerror = () => { scriptBlocked = true; };
            // Don't actually append; just check if the domain is blocked
        } catch {
            scriptBlocked = true;
        }

        return {
            detected: baitBlocked,
            method: 'bait-element',
            confidence: baitBlocked ? 'high' : 'none'
        };
    },

    async detectIncognito() {
        // Method 1: Storage quota test
        if (navigator.storage && navigator.storage.estimate) {
            try {
                const { quota } = await navigator.storage.estimate();
                // In incognito, quota is typically much lower (< 120MB)
                const isLowQuota = quota < 120000000;

                if (isLowQuota) {
                    return {
                        detected: true,
                        method: 'storage-quota',
                        confidence: 'high'
                    };
                }
            } catch (e) {
                // Error might indicate incognito
            }
        }

        // Method 2: IndexedDB test for Firefox
        try {
            const db = indexedDB.open('test');
            db.onerror = () => {
                return {
                    detected: true,
                    method: 'indexeddb',
                    confidence: 'medium'
                };
            };
        } catch {
            return {
                detected: true,
                method: 'indexeddb-error',
                confidence: 'medium'
            };
        }

        // Method 3: FileSystem API (Chrome)
        if (window.webkitRequestFileSystem) {
            return new Promise(resolve => {
                window.webkitRequestFileSystem(
                    window.TEMPORARY,
                    1,
                    () => resolve({ detected: false, method: 'filesystem', confidence: 'none' }),
                    () => resolve({ detected: true, method: 'filesystem', confidence: 'high' })
                );
            });
        }

        return {
            detected: false,
            method: 'none-matched',
            confidence: 'none'
        };
    },

    detectAutomation() {
        const indicators = {
            webdriver: navigator.webdriver === true,
            phantom: !!window._phantom || !!window.callPhantom,
            nightmare: !!window.__nightmare,
            selenium: !!window.document.__selenium_unwrapped ||
                !!window.document.__webdriver_evaluate ||
                !!window.document.__driver_evaluate,
            chromeDriver: !!window.cdc_adoQpoasnfa76pfcZLmcfl_Array ||
                !!window.cdc_adoQpoasnfa76pfcZLmcfl_Promise,
            puppeteer: navigator.userAgent.includes('HeadlessChrome'),
            playwright: !!window.playwright,
            domAutomation: !!window.domAutomation || !!window.domAutomationController,
            outerHeight: window.outerHeight === 0,
            outerWidth: window.outerWidth === 0
        };

        const detected = Object.values(indicators).some(v => v === true);
        const detectedMethods = Object.entries(indicators)
            .filter(([_, v]) => v === true)
            .map(([k, _]) => k);

        return {
            detected: detected,
            methods: detectedMethods,
            confidence: detected ? 'high' : 'none',
            indicators: indicators
        };
    },

    detectPrivacyBrowser() {
        const ua = navigator.userAgent.toLowerCase();
        const browsers = {
            tor: ua.includes('tor') || navigator.maxTouchPoints === 0 && !('ontouchstart' in window),
            brave: !!navigator.brave?.isBrave,
            firefox: ua.includes('firefox'),
            librewolf: ua.includes('librewolf'),
            duckduckgo: ua.includes('duckduckgo'),
            vivaldi: ua.includes('vivaldi'),
            opera: ua.includes('opera') || ua.includes('opr/')
        };

        // Try to detect Brave specifically
        if (window.navigator.brave) {
            browsers.brave = true;
        }

        const detected = browsers.tor || browsers.brave || browsers.librewolf || browsers.duckduckgo;

        return {
            detected: detected,
            browser: Object.entries(browsers).find(([_, v]) => v)?.[0] || 'standard',
            indicators: browsers
        };
    },

    detectDoNotTrack() {
        return {
            enabled: navigator.doNotTrack === '1' ||
                navigator.doNotTrack === 'yes' ||
                window.doNotTrack === '1',
            value: navigator.doNotTrack || window.doNotTrack || 'unset'
        };
    },

    async getWebRTCInfo() {
        const ips = await this.getWebRTCIPs();
        return {
            supported: !!window.RTCPeerConnection,
            blocked: ips.all.length === 0,
            localIPs: ips.local,
            publicIPs: ips.public
        };
    },

    calculatePrivacyScore(results) {
        let score = 0;
        let maxScore = 0;

        // VPN: +20 points
        maxScore += 20;
        if (results.vpn.detected) score += 20;

        // Ad Blocker: +15 points
        maxScore += 15;
        if (results.adBlocker.detected) score += 15;

        // Incognito: +20 points
        maxScore += 20;
        if (results.incognito.detected) score += 20;

        // Privacy Browser: +15 points
        maxScore += 15;
        if (results.privacyBrowser.detected) score += 15;

        // Do Not Track: +10 points
        maxScore += 10;
        if (results.doNotTrack.enabled) score += 10;

        // WebRTC Blocked: +20 points
        maxScore += 20;
        if (results.webRTC.blocked) score += 20;

        return {
            score: score,
            maxScore: maxScore,
            percentage: Math.round((score / maxScore) * 100),
            level: score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low'
        };
    }
};

export default PrivacyDetector;
