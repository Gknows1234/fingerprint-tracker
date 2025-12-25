/**
 * Audio Fingerprinting Module
 * Generates fingerprint based on AudioContext processing characteristics
 */

const AudioFingerprint = {
    async generate() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) {
                return { supported: false, hash: 'audio-not-supported' };
            }

            const audioContext = new AudioContext();
            const oscillator = audioContext.createOscillator();
            const analyser = audioContext.createAnalyser();
            const gainNode = audioContext.createGain();
            const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);
            const compressor = audioContext.createDynamicsCompressor();

            // Configure oscillator
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(10000, audioContext.currentTime);

            // Configure compressor
            compressor.threshold.setValueAtTime(-50, audioContext.currentTime);
            compressor.knee.setValueAtTime(40, audioContext.currentTime);
            compressor.ratio.setValueAtTime(12, audioContext.currentTime);
            compressor.attack.setValueAtTime(0, audioContext.currentTime);
            compressor.release.setValueAtTime(0.25, audioContext.currentTime);

            // Configure gain (silent)
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);

            // Connect nodes
            oscillator.connect(compressor);
            compressor.connect(analyser);
            analyser.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // Start oscillator
            oscillator.start(0);

            // Wait for processing
            await new Promise(resolve => setTimeout(resolve, 100));

            // Get frequency data
            const frequencyData = new Float32Array(analyser.frequencyBinCount);
            analyser.getFloatFrequencyData(frequencyData);

            // Calculate fingerprint from frequency data
            let sum = 0;
            for (let i = 0; i < frequencyData.length; i++) {
                sum += Math.abs(frequencyData[i]);
            }

            // Get additional audio properties
            const audioData = {
                supported: true,
                sampleRate: audioContext.sampleRate,
                channelCount: audioContext.destination.maxChannelCount,
                state: audioContext.state,
                baseLatency: audioContext.baseLatency || 'N/A',
                outputLatency: audioContext.outputLatency || 'N/A',
                frequencySum: sum,
                frequencyBinCount: analyser.frequencyBinCount
            };

            // Cleanup
            oscillator.stop();
            await audioContext.close();

            // Generate hash
            audioData.hash = await this.hashAudioData(audioData);

            return audioData;
        } catch (error) {
            return {
                supported: false,
                hash: 'audio-error',
                error: error.message
            };
        }
    },

    async hashAudioData(data) {
        const str = JSON.stringify({
            sampleRate: data.sampleRate,
            channelCount: data.channelCount,
            frequencySum: Math.round(data.frequencySum * 1000),
            frequencyBinCount: data.frequencyBinCount
        });

        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(str);
        const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
    }
};

export default AudioFingerprint;
