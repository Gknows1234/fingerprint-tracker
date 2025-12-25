/**
 * Canvas Fingerprinting Module
 * Generates a unique fingerprint based on how the browser renders canvas elements
 */

const CanvasFingerprint = {
    async generate() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 280;
        canvas.height = 60;

        // Draw background gradient
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(0.5, '#4ecdc4');
        gradient.addColorStop(1, '#45b7d1');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw text with various fonts and styles
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#1a1a2e';
        ctx.font = '14px Arial';
        ctx.fillText('Canvas Fingerprint 🎨', 10, 20);
        
        ctx.font = 'bold 12px Georgia';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillText('BrowserID:2024', 10, 40);

        // Draw geometric shapes
        ctx.beginPath();
        ctx.arc(200, 30, 20, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(230, 10);
        ctx.lineTo(270, 30);
        ctx.lineTo(230, 50);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fill();

        // Add shadow effects
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#16213e';
        ctx.font = 'italic 10px Verdana';
        ctx.fillText('Shadow Test', 100, 55);

        // Get canvas data
        const dataUrl = canvas.toDataURL('image/png');
        const hash = await this.hashString(dataUrl);

        return {
            hash: hash,
            dataUrl: dataUrl,
            width: canvas.width,
            height: canvas.height
        };
    },

    async hashString(str) {
        const encoder = new TextEncoder();
        const data = encoder.encode(str);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
};

export default CanvasFingerprint;
