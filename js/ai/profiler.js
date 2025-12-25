/**
 * AI Profiler Module with Google Gemini Integration
 * Infers personal details from fingerprint data using Gemini AI
 */

const AIProfiler = {
    // Set your Gemini API key here or pass it to generateProfile()
    API_KEY: null,
    API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',

    /**
     * Set the Gemini API key
     */
    setApiKey(key) {
        this.API_KEY = key;
    },

    /**
     * Generate user profile using Gemini AI or fallback to mock
     */
    async generateProfile(fingerprintData, apiKey = null) {
        const key = apiKey || this.API_KEY;

        if (key) {
            try {
                return await this.generateWithGemini(fingerprintData, key);
            } catch (error) {
                console.warn('Gemini API failed, falling back to mock:', error.message);
                return await this.generateMockProfile(fingerprintData);
            }
        } else {
            console.log('No Gemini API key provided, using mock profiler');
            return await this.generateMockProfile(fingerprintData);
        }
    },

    /**
     * Generate profile using Google Gemini API
     */
    async generateWithGemini(fingerprintData, apiKey) {
        const prompt = this.buildPrompt(fingerprintData);

        const response = await fetch(`${this.API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                    responseMimeType: "application/json"
                }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Gemini API request failed');
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!text) {
            throw new Error('No response from Gemini');
        }

        // Parse the JSON response from Gemini
        const profile = JSON.parse(text);
        profile.source = 'gemini';
        profile.timestamp = new Date().toISOString();

        return profile;
    },

    /**
     * Build the prompt for Gemini to analyze fingerprint data
     */
    buildPrompt(data) {
        const hardware = data.hardware || {};
        const webgl = data.webgl || {};
        const fonts = data.fonts || {};
        const privacy = data.privacy || {};
        const behavior = data.behavior || {};

        return `You are an AI analyst specialized in browser fingerprinting and user profiling. 
Analyze the following browser fingerprint data and infer characteristics about the user.

## Browser Fingerprint Data:

### Hardware
- CPU Cores: ${hardware.cpuCores || 'unknown'}
- Device Memory: ${hardware.deviceMemory || 'unknown'} GB
- Screen Resolution: ${hardware.screen?.width}x${hardware.screen?.height}
- Pixel Ratio: ${hardware.screen?.pixelRatio}
- Timezone: ${hardware.platform?.timezone}
- Language: ${hardware.platform?.language}
- Platform: ${hardware.platform?.platform}

### GPU (WebGL)
- Vendor: ${webgl.unmaskedVendor || webgl.vendor || 'unknown'}
- Renderer: ${webgl.unmaskedRenderer || webgl.renderer || 'unknown'}

### Fonts Detected
- Count: ${fonts.count}/${fonts.total} fonts
- Sample fonts: ${(fonts.detected || []).slice(0, 10).join(', ')}

### Privacy Tools
- VPN Detected: ${privacy.vpn?.detected || false}
- Ad Blocker: ${privacy.adBlocker?.detected || false}
- Incognito Mode: ${privacy.incognito?.detected || false}
- Privacy Score: ${privacy.privacyScore?.percentage || 0}%

### Behavior (if available)
- Mouse Movements: ${behavior.mouse?.totalMovements || 0}
- Avg Mouse Velocity: ${behavior.mouse?.avgVelocity || 0}
- Typing Speed: ${behavior.typing?.avgTypingSpeed || 0} WPM

## Your Task:
Based on this fingerprint data, provide a JSON analysis with the following structure:

{
    "confidence": <number 0-100>,
    "demographics": {
        "deviceType": "<desktop|laptop|mobile|tablet>",
        "economicBracket": "<budget|middle|high|premium>",
        "ageGroup": "<under18|18-24|25-34|35-44|45-54|55+>",
        "region": "<Americas|Europe|Asia|Africa|Oceania|Unknown>",
        "timezone": "<timezone string>",
        "primaryLanguage": "<language code>"
    },
    "techProfile": {
        "score": <number 0-100>,
        "category": "<casual|intermediate|enthusiast|expert>",
        "profession": "<general|gamer|developer|designer|creative|professional|student>",
        "gpuType": "<integrated|mid-range|high-end|workstation>",
        "isPrivacyConscious": <boolean>,
        "browserType": "<browser name>"
    },
    "interests": ["<interest1>", "<interest2>", ...],
    "riskAssessment": {
        "score": <number 0-100>,
        "level": "<low|medium|high>",
        "flags": ["<flag1>", ...],
        "isHuman": <boolean>
    },
    "behaviorProfile": {
        "activityLevel": "<low|medium|high>",
        "interactionStyle": "<fast|deliberate|casual>",
        "typingSpeed": "<slow|average|fast>",
        "engagementScore": <number 0-100>
    },
    "summary": "<A 2-3 sentence summary of the inferred user profile>"
}

Respond ONLY with valid JSON, no additional text.`;
    },

    /**
     * Fallback mock profile generator (when no API key)
     */
    async generateMockProfile(fingerprintData) {
        // Simulate AI processing delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const profile = {
            timestamp: new Date().toISOString(),
            source: 'mock',
            confidence: 0,
            demographics: this.inferDemographics(fingerprintData),
            techProfile: this.inferTechProfile(fingerprintData),
            interests: this.inferInterests(fingerprintData),
            riskAssessment: this.assessRisk(fingerprintData),
            behaviorProfile: this.analyzeBehavior(fingerprintData),
            summary: ''
        };

        profile.confidence = this.calculateConfidence(profile);
        profile.summary = this.generateSummary(profile);

        return profile;
    },

    inferDemographics(data) {
        const hardware = data.hardware || {};
        const screen = hardware.screen || {};

        let deviceType = 'desktop';
        if (screen.width < 768) {
            deviceType = 'mobile';
        } else if (screen.width < 1024) {
            deviceType = 'tablet';
        }

        let economicBracket = 'middle';
        const cpuCores = hardware.cpuCores || 4;
        const ram = hardware.deviceMemory || 4;
        const pixelRatio = screen.pixelRatio || 1;

        if (cpuCores >= 8 && ram >= 16 && pixelRatio >= 2) {
            economicBracket = 'high';
        } else if (cpuCores <= 2 || ram <= 2) {
            economicBracket = 'budget';
        }

        const ua = navigator.userAgent.toLowerCase();
        let ageGroup = '25-34';
        if (ua.includes('edge')) {
            ageGroup = '35-44';
        } else if (ua.includes('chrome')) {
            ageGroup = '18-24';
        } else if (ua.includes('safari') && !ua.includes('chrome')) {
            ageGroup = '25-34';
        } else if (ua.includes('firefox')) {
            ageGroup = '25-34';
        }

        const timezone = hardware.platform?.timezone || 'Unknown';
        const language = hardware.platform?.language || 'en';

        let region = 'Unknown';
        if (timezone.includes('America')) region = 'Americas';
        else if (timezone.includes('Europe')) region = 'Europe';
        else if (timezone.includes('Asia')) region = 'Asia';
        else if (timezone.includes('Africa')) region = 'Africa';
        else if (timezone.includes('Australia') || timezone.includes('Pacific')) region = 'Oceania';

        return {
            deviceType,
            economicBracket,
            ageGroup,
            region,
            timezone,
            primaryLanguage: language.split('-')[0].toUpperCase()
        };
    },

    inferTechProfile(data) {
        const hardware = data.hardware || {};
        const webgl = data.webgl || {};
        const fonts = data.fonts || {};
        const privacy = data.privacy || {};

        let techScore = 50;

        if ((hardware.cpuCores || 4) >= 8) techScore += 10;
        if ((hardware.deviceMemory || 4) >= 16) techScore += 10;
        if (privacy.adBlocker?.detected) techScore += 15;
        if (privacy.vpn?.detected) techScore += 15;
        if (privacy.incognito?.detected) techScore += 10;
        if ((fonts.count || 0) >= 50) techScore += 10;

        const gpu = webgl.unmaskedRenderer || '';
        let profession = 'general';
        let gpuType = 'integrated';

        if (gpu.toLowerCase().includes('nvidia') || gpu.toLowerCase().includes('geforce')) {
            gpuType = 'high-end';
            if (gpu.includes('RTX') || gpu.includes('GTX')) {
                profession = 'gamer';
            }
        } else if (gpu.toLowerCase().includes('quadro') || gpu.toLowerCase().includes('firepro')) {
            gpuType = 'workstation';
            profession = 'professional';
        } else if (gpu.toLowerCase().includes('apple') || gpu.toLowerCase().includes('m1') || gpu.toLowerCase().includes('m2')) {
            gpuType = 'high-end';
            profession = 'creative';
        } else if (gpu.toLowerCase().includes('radeon')) {
            gpuType = 'mid-range';
        }

        let category = 'casual';
        if (techScore >= 80) category = 'expert';
        else if (techScore >= 60) category = 'enthusiast';
        else if (techScore >= 40) category = 'intermediate';

        return {
            score: Math.min(100, techScore),
            category,
            profession,
            gpuType,
            isPrivacyConscious: privacy.privacyScore?.level === 'high',
            browserType: this.getBrowserType()
        };
    },

    inferInterests(data) {
        const interests = [];
        const hardware = data.hardware || {};
        const fonts = data.fonts || {};
        const webgl = data.webgl || {};
        const privacy = data.privacy || {};

        const gpu = (webgl.unmaskedRenderer || '').toLowerCase();
        if (gpu.includes('nvidia') || gpu.includes('geforce') || gpu.includes('radeon')) {
            interests.push('Gaming', 'Technology');
        }
        if (gpu.includes('quadro') || gpu.includes('firepro')) {
            interests.push('3D Design', 'Video Production');
        }
        if (gpu.includes('apple')) {
            interests.push('Design', 'Creative Work');
        }

        const fontList = fonts.detected || [];
        const fontNames = fontList.join(' ').toLowerCase();

        if (fontNames.includes('consolas') || fontNames.includes('monaco') || fontNames.includes('fira code')) {
            interests.push('Programming', 'Development');
        }
        if (fontNames.includes('adobe') || fontNames.includes('helvetica neue')) {
            interests.push('Graphic Design', 'Typography');
        }

        if (privacy.privacyScore?.level === 'high') {
            interests.push('Privacy', 'Security', 'Cybersecurity');
        }

        if ((hardware.cpuCores || 4) >= 12) {
            interests.push('High Performance Computing');
        }

        if (interests.length === 0) {
            interests.push('General Web User', 'Online Content');
        }

        return [...new Set(interests)].slice(0, 6);
    },

    assessRisk(data) {
        const privacy = data.privacy || {};
        const automation = privacy.automation || {};

        let riskScore = 0;
        const flags = [];

        if (automation.detected) {
            riskScore += 40;
            flags.push('Automation detected');
        }

        if (privacy.vpn?.detected) {
            riskScore += 15;
            flags.push('VPN usage');
        }

        if (privacy.incognito?.detected) {
            riskScore += 10;
            flags.push('Incognito mode');
        }

        if (navigator.webdriver) {
            riskScore += 30;
            flags.push('WebDriver detected');
        }

        let level = 'low';
        if (riskScore >= 50) level = 'high';
        else if (riskScore >= 25) level = 'medium';

        return {
            score: riskScore,
            level,
            flags,
            isHuman: !automation.detected && !navigator.webdriver
        };
    },

    analyzeBehavior(data) {
        const behavior = data.behavior || {};
        const mouse = behavior.mouse || {};
        const typing = behavior.typing || {};

        return {
            activityLevel: mouse.totalMovements > 100 ? 'high' : mouse.totalMovements > 20 ? 'medium' : 'low',
            interactionStyle: mouse.avgVelocity > 2 ? 'fast' : 'deliberate',
            typingSpeed: typing.avgTypingSpeed > 60 ? 'fast' : typing.avgTypingSpeed > 30 ? 'average' : 'slow',
            engagementScore: Math.min(100, (mouse.totalMovements || 0) / 5 + (typing.totalKeyPresses || 0) * 2)
        };
    },

    calculateConfidence(profile) {
        let confidence = 50;

        if (profile.demographics.deviceType !== 'unknown') confidence += 10;
        if (profile.demographics.region !== 'Unknown') confidence += 10;
        if (profile.techProfile.gpuType !== 'integrated') confidence += 10;
        if (profile.interests.length > 2) confidence += 10;
        if (profile.behaviorProfile.activityLevel === 'high') confidence += 10;

        return Math.min(95, confidence);
    },

    generateSummary(profile) {
        const { demographics, techProfile, interests, riskAssessment } = profile;

        let summary = `Likely a ${demographics.ageGroup} year old from ${demographics.region} `;
        summary += `using a ${demographics.deviceType}. `;
        summary += `Tech level: ${techProfile.category}. `;

        if (techProfile.profession !== 'general') {
            summary += `Possibly a ${techProfile.profession}. `;
        }

        if (interests.length > 0) {
            summary += `Interests: ${interests.slice(0, 3).join(', ')}. `;
        }

        if (riskAssessment.level !== 'low') {
            summary += `⚠️ ${riskAssessment.level.toUpperCase()} risk.`;
        }

        return summary;
    },

    getBrowserType() {
        const ua = navigator.userAgent;
        if (ua.includes('Firefox')) return 'Firefox';
        if (ua.includes('Edg')) return 'Edge';
        if (ua.includes('Chrome')) return 'Chrome';
        if (ua.includes('Safari')) return 'Safari';
        if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
        return 'Unknown';
    }
};

export default AIProfiler;
