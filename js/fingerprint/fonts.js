/**
 * Font Fingerprinting Module
 * Detects installed system fonts by measuring text rendering differences
 */

const FontFingerprint = {
    // Common fonts to test
    testFonts: [
        'Arial', 'Arial Black', 'Arial Narrow', 'Calibri', 'Cambria', 'Cambria Math',
        'Comic Sans MS', 'Consolas', 'Courier', 'Courier New', 'Georgia',
        'Helvetica', 'Impact', 'Lucida Console', 'Lucida Sans Unicode',
        'Microsoft Sans Serif', 'Palatino Linotype', 'Segoe UI', 'Tahoma',
        'Times', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'Wingdings',
        'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Source Sans Pro',
        'Ubuntu', 'Noto Sans', 'Fira Sans', 'Inter', 'Poppins',
        'Monaco', 'Menlo', 'Consolas', 'DejaVu Sans Mono', 'Fira Code',
        'Garamond', 'Book Antiqua', 'Century Gothic', 'Franklin Gothic Medium',
        'Gill Sans', 'Rockwell', 'Copperplate Gothic', 'Papyrus', 'Brush Script MT',
        'Century Schoolbook', 'Bookman Old Style', 'Andalus', 'Angsana New',
        'Arabic Typesetting', 'Batang', 'Browallia New', 'Cordia New',
        'DFKai-SB', 'David', 'DilleniaUPC', 'Estrangelo Edessa', 'FrankRuehl',
        'Gautami', 'Gisha', 'Gulim', 'Kartika', 'Latha', 'Leelawadee',
        'Lucida Bright', 'Lucida Fax', 'MS Gothic', 'MS Mincho', 'MS PGothic',
        'MS Reference Sans Serif', 'MS Reference Specialty', 'MS UI Gothic',
        'Malgun Gothic', 'Mangal', 'Marlett', 'Meiryo', 'Microsoft Himalaya',
        'Microsoft JhengHei', 'Microsoft YaHei', 'MingLiU', 'Miriam', 'Miriam Fixed',
        'Mongolian Baiti', 'MoolBoran', 'NSimSun', 'Narkisim', 'Nyala',
        'PMingLiU', 'Plantagenet Cherokee', 'Raavi', 'Rod', 'Sakkal Majalla',
        'Segoe Print', 'Segoe Script', 'Shruti', 'SimHei', 'SimSun',
        'Simplified Arabic', 'Sylfaen', 'Symbol', 'Traditional Arabic', 'Tunga',
        'Vrinda', 'Webdings', 'Wingdings 2', 'Wingdings 3'
    ],

    baseFonts: ['monospace', 'sans-serif', 'serif'],

    generate() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 500;
        canvas.height = 50;

        const testString = 'mmmmmmmmmmlli';
        const fontSize = '72px';

        // Get base font measurements
        const baseMeasurements = {};
        this.baseFonts.forEach(font => {
            ctx.font = `${fontSize} ${font}`;
            baseMeasurements[font] = ctx.measureText(testString).width;
        });

        // Test each font
        const detectedFonts = [];
        const fontDetails = [];

        this.testFonts.forEach(font => {
            let detected = false;

            for (const baseFont of this.baseFonts) {
                ctx.font = `${fontSize} "${font}", ${baseFont}`;
                const width = ctx.measureText(testString).width;

                if (width !== baseMeasurements[baseFont]) {
                    detected = true;
                    break;
                }
            }

            if (detected) {
                detectedFonts.push(font);
                fontDetails.push({
                    name: font,
                    detected: true
                });
            }
        });

        const result = {
            detected: detectedFonts,
            count: detectedFonts.length,
            total: this.testFonts.length,
            percentage: Math.round((detectedFonts.length / this.testFonts.length) * 100),
            hash: this.generateHash(detectedFonts)
        };

        return result;
    },

    generateHash(fonts) {
        const str = fonts.sort().join(',');
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).padStart(8, '0');
    }
};

export default FontFingerprint;
