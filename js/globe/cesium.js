/**
 * CesiumJS Globe Module
 * Interactive 3D globe showing visitor locations
 */

const GlobeViewer = {
    viewer: null,
    visitors: [],
    entities: [],
    isInitialized: false,

    async init(containerId, cesiumToken = null) {
        // Wait for Cesium to load
        if (typeof Cesium === 'undefined') {
            console.warn('CesiumJS not loaded. Globe visualization disabled.');
            this.showFallback(containerId);
            return false;
        }

        try {
            // Set Cesium Ion access token if provided
            if (cesiumToken) {
                Cesium.Ion.defaultAccessToken = cesiumToken;
            }

            // Create the Cesium viewer
            this.viewer = new Cesium.Viewer(containerId, {
                animation: false,
                baseLayerPicker: false,
                fullscreenButton: false,
                vrButton: false,
                geocoder: false,
                homeButton: false,
                infoBox: true,
                sceneModePicker: false,
                selectionIndicator: true,
                timeline: false,
                navigationHelpButton: false,
                creditContainer: document.createElement('div'), // Hide credits
                imageryProvider: new Cesium.TileMapServiceImageryProvider({
                    url: Cesium.buildModuleUrl('Assets/Textures/NaturalEarthII')
                }),
                terrainProvider: undefined
            });

            // Set initial camera position
            this.viewer.camera.setView({
                destination: Cesium.Cartesian3.fromDegrees(0, 20, 25000000),
                orientation: {
                    heading: 0,
                    pitch: -Cesium.Math.PI_OVER_TWO,
                    roll: 0
                }
            });

            // Enable atmosphere and lighting effects
            this.viewer.scene.globe.enableLighting = true;
            this.viewer.scene.skyAtmosphere.show = true;

            // Add glow effect
            this.viewer.scene.postProcessStages.bloom.enabled = true;
            this.viewer.scene.postProcessStages.bloom.uniforms.brightness = 0.1;

            this.isInitialized = true;

            // Start rotation animation
            this.startRotation();

            // Load simulated visitors
            this.loadSimulatedVisitors();

            return true;
        } catch (error) {
            console.error('Failed to initialize Cesium globe:', error);
            this.showFallback(containerId);
            return false;
        }
    },

    showFallback(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="globe-fallback">
                    <div class="globe-icon">🌍</div>
                    <h3>3D Globe</h3>
                    <p>Interactive globe requires CesiumJS</p>
                    <div class="visitor-count">
                        <span class="count">0</span> visitors online
                    </div>
                </div>
            `;
        }
    },

    startRotation() {
        if (!this.viewer) return;

        const clock = this.viewer.clock;
        clock.shouldAnimate = true;

        // Slow rotation
        this.viewer.scene.postRender.addEventListener(() => {
            if (this.viewer && !this.viewer.isDestroyed()) {
                this.viewer.scene.camera.rotate(Cesium.Cartesian3.UNIT_Z, 0.0001);
            }
        });
    },

    addVisitor(visitor) {
        if (!this.viewer || !this.isInitialized) {
            this.visitors.push(visitor);
            this.updateFallbackCount();
            return;
        }

        try {
            const entity = this.viewer.entities.add({
                position: Cesium.Cartesian3.fromDegrees(visitor.longitude, visitor.latitude, visitor.altitude || 0),
                point: {
                    pixelSize: 12,
                    color: Cesium.Color.fromCssColorString(visitor.color || '#00ff88'),
                    outlineColor: Cesium.Color.WHITE,
                    outlineWidth: 2,
                    heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                    scaleByDistance: new Cesium.NearFarScalar(1000, 1.5, 10000000, 0.5)
                },
                label: {
                    text: visitor.label || 'Visitor',
                    font: '12px monospace',
                    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                    outlineWidth: 2,
                    outlineColor: Cesium.Color.BLACK,
                    fillColor: Cesium.Color.CYAN,
                    verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                    pixelOffset: new Cesium.Cartesian2(0, -15),
                    scaleByDistance: new Cesium.NearFarScalar(1000, 1, 10000000, 0.3)
                },
                description: `
                    <div style="font-family: monospace; color: #00ff88;">
                        <h3>${visitor.label || 'Unknown Visitor'}</h3>
                        <p>Location: ${visitor.city || 'Unknown'}, ${visitor.country || 'Unknown'}</p>
                        <p>Fingerprint: ${visitor.fingerprintHash || 'N/A'}</p>
                        <p>Time: ${new Date().toLocaleTimeString()}</p>
                    </div>
                `
            });

            this.entities.push(entity);
            this.visitors.push(visitor);

            // Add pulse effect
            this.addPulseEffect(visitor.longitude, visitor.latitude, visitor.color);

        } catch (error) {
            console.error('Failed to add visitor marker:', error);
        }
    },

    addPulseEffect(longitude, latitude, color) {
        if (!this.viewer) return;

        const position = Cesium.Cartesian3.fromDegrees(longitude, latitude);

        // Create expanding ring effect
        this.viewer.entities.add({
            position: position,
            ellipse: {
                semiMinorAxis: 50000,
                semiMajorAxis: 50000,
                height: 0,
                material: new Cesium.ColorMaterialProperty(
                    Cesium.Color.fromCssColorString(color || '#00ff88').withAlpha(0.3)
                ),
                outline: true,
                outlineColor: Cesium.Color.fromCssColorString(color || '#00ff88')
            }
        });
    },

    flyTo(longitude, latitude, height = 5000000) {
        if (!this.viewer) return;

        this.viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(longitude, latitude, height),
            duration: 2,
            orientation: {
                heading: 0,
                pitch: -Cesium.Math.PI_OVER_TWO * 0.8,
                roll: 0
            }
        });
    },

    loadSimulatedVisitors() {
        // Simulate real-time visitors from around the world
        const simulatedVisitors = [
            { latitude: 40.7128, longitude: -74.0060, city: 'New York', country: 'USA', color: '#ff6b6b' },
            { latitude: 51.5074, longitude: -0.1278, city: 'London', country: 'UK', color: '#4ecdc4' },
            { latitude: 35.6762, longitude: 139.6503, city: 'Tokyo', country: 'Japan', color: '#45b7d1' },
            { latitude: 48.8566, longitude: 2.3522, city: 'Paris', country: 'France', color: '#96ceb4' },
            { latitude: -33.8688, longitude: 151.2093, city: 'Sydney', country: 'Australia', color: '#ffeaa7' },
            { latitude: 55.7558, longitude: 37.6173, city: 'Moscow', country: 'Russia', color: '#dfe6e9' },
            { latitude: 19.4326, longitude: -99.1332, city: 'Mexico City', country: 'Mexico', color: '#fd79a8' },
            { latitude: 1.3521, longitude: 103.8198, city: 'Singapore', country: 'Singapore', color: '#00b894' },
            { latitude: 52.5200, longitude: 13.4050, city: 'Berlin', country: 'Germany', color: '#6c5ce7' },
            { latitude: -23.5505, longitude: -46.6333, city: 'São Paulo', country: 'Brazil', color: '#e17055' }
        ];

        // Add visitors with delay for animation effect
        simulatedVisitors.forEach((visitor, index) => {
            setTimeout(() => {
                visitor.label = `${visitor.city}`;
                visitor.fingerprintHash = Math.random().toString(36).substring(2, 10);
                this.addVisitor(visitor);
            }, index * 500);
        });

        // Add random visitors periodically
        this.startRandomVisitorSimulation();
    },

    startRandomVisitorSimulation() {
        setInterval(() => {
            const randomVisitor = {
                latitude: (Math.random() - 0.5) * 180,
                longitude: (Math.random() - 0.5) * 360,
                city: 'Unknown',
                country: 'Unknown',
                color: `hsl(${Math.random() * 360}, 70%, 60%)`,
                label: 'New Visitor',
                fingerprintHash: Math.random().toString(36).substring(2, 10)
            };
            this.addVisitor(randomVisitor);
        }, 5000);
    },

    updateFallbackCount() {
        const countElement = document.querySelector('.globe-fallback .count');
        if (countElement) {
            countElement.textContent = this.visitors.length;
        }
    },

    getVisitorCount() {
        return this.visitors.length;
    },

    destroy() {
        if (this.viewer && !this.viewer.isDestroyed()) {
            this.viewer.destroy();
        }
        this.viewer = null;
        this.visitors = [];
        this.entities = [];
        this.isInitialized = false;
    }
};

export default GlobeViewer;
