/**
 * Hardware Detection Module
 * Detects device hardware characteristics for fingerprinting
 */

const HardwareDetector = {
    async detect() {
        const data = {
            // CPU Information
            cpuCores: navigator.hardwareConcurrency || 'unknown',

            // Memory Information
            deviceMemory: navigator.deviceMemory || 'unknown',

            // Screen Information
            screen: {
                width: screen.width,
                height: screen.height,
                availWidth: screen.availWidth,
                availHeight: screen.availHeight,
                colorDepth: screen.colorDepth,
                pixelDepth: screen.pixelDepth,
                pixelRatio: window.devicePixelRatio || 1,
                orientation: screen.orientation?.type || 'unknown'
            },

            // Window Information
            window: {
                innerWidth: window.innerWidth,
                innerHeight: window.innerHeight,
                outerWidth: window.outerWidth,
                outerHeight: window.outerHeight
            },

            // Touch Capabilities
            touch: {
                maxTouchPoints: navigator.maxTouchPoints || 0,
                touchSupport: 'ontouchstart' in window,
                pointerSupport: 'onpointerdown' in window
            },

            // Connection Information
            connection: this.getConnectionInfo(),

            // Battery Information (if available)
            battery: await this.getBatteryInfo(),

            // Platform Information
            platform: {
                platform: navigator.platform,
                userAgent: navigator.userAgent,
                vendor: navigator.vendor,
                language: navigator.language,
                languages: navigator.languages?.join(', ') || navigator.language,
                cookieEnabled: navigator.cookieEnabled,
                doNotTrack: navigator.doNotTrack,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                timezoneOffset: new Date().getTimezoneOffset()
            },

            // Media Devices
            mediaDevices: await this.getMediaDevices(),

            // GPU Information (from WebGL)
            gpu: this.getGPUInfo()
        };

        data.hash = await this.generateHash(data);
        return data;
    },

    getConnectionInfo() {
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (!conn) return { supported: false };

        return {
            supported: true,
            effectiveType: conn.effectiveType || 'unknown',
            downlink: conn.downlink || 'unknown',
            rtt: conn.rtt || 'unknown',
            saveData: conn.saveData || false
        };
    },

    async getBatteryInfo() {
        try {
            if (!navigator.getBattery) return { supported: false };
            const battery = await navigator.getBattery();
            return {
                supported: true,
                charging: battery.charging,
                level: Math.round(battery.level * 100),
                chargingTime: battery.chargingTime,
                dischargingTime: battery.dischargingTime
            };
        } catch {
            return { supported: false };
        }
    },

    async getMediaDevices() {
        try {
            if (!navigator.mediaDevices?.enumerateDevices) {
                return { supported: false };
            }
            const devices = await navigator.mediaDevices.enumerateDevices();
            return {
                supported: true,
                audioInputs: devices.filter(d => d.kind === 'audioinput').length,
                audioOutputs: devices.filter(d => d.kind === 'audiooutput').length,
                videoInputs: devices.filter(d => d.kind === 'videoinput').length,
                total: devices.length
            };
        } catch {
            return { supported: false };
        }
    },

    getGPUInfo() {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

        if (!gl) return { supported: false };

        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        return {
            supported: true,
            vendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
            renderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
        };
    },

    async generateHash(data) {
        const str = JSON.stringify({
            cpuCores: data.cpuCores,
            deviceMemory: data.deviceMemory,
            screenWidth: data.screen.width,
            screenHeight: data.screen.height,
            colorDepth: data.screen.colorDepth,
            pixelRatio: data.screen.pixelRatio,
            timezone: data.platform.timezone,
            language: data.platform.language,
            gpu: data.gpu.renderer
        });

        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(str);
        const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16);
    }
};

export default HardwareDetector;
