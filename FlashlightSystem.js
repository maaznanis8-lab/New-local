/**
 * FlashlightSystem - Player flashlight with battery management
 * Spotlight + point light + lens flare + volumetric beam
 * Battery: 100 max, drain 5/s, recharge 2/s
 */
export class FlashlightSystem {
    constructor(app) {
        this.app = app;
        this.gameManager = null;
        
        // Config
        this.maxBattery = 100;
        this.battery = this.maxBattery;
        this.drainRate = 5;    // per second when on
        this.rechargeRate = 2; // per second when off
        this.isEnabled = false;
        this.canToggle = true;
        
        // Light components
        this.spotLight = null;
        this.pointLight = null;
        this.lensFlare = null;
        this.volumetricBeam = null;
        this.flashlightEntity = null;
        
        // Light settings
        this.spotLightConfig = {
            innerConeAngle: 30,
            outerConeAngle: 45,
            range: 50,
            intensity: 3.0,
            color: new pc.Color(1, 0.95, 0.85),
            castShadows: true,
            shadowResolution: 1024,
            shadowBias: 0.005,
            normalOffsetBias: 0.01
        };
        
        this.pointLightConfig = {
            range: 10,
            intensity: 1.5,
            color: new pc.Color(1, 0.95, 0.85),
            castShadows: false
        };
        
        // Beam effect
        this.beamConfig = {
            length: 50,
            widthStart: 0.1,
            widthEnd: 3,
            segments: 20,
            opacity: 0.15,
            color: new pc.Color(1, 0.9, 0.7),
            scrollSpeed: 0.5
        };
        
        // Flicker when low battery
        this.flickerThreshold = 20;
        this.flickerTimer = 0;
        this.flickerInterval = 0.1;
        this.isFlickering = false;
        
        // Input
        this.toggleKey = pc.KEY_F;
        this.toggleButton = 0; // Right mouse or gamepad button
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.createFlashlight();
        this.bindInput();
        console.log('[FlashlightSystem] Initialized');
    }
    
    createFlashlight() {
        // Create flashlight entity as child of camera
        this.flashlightEntity = new pc.Entity('Flashlight');
        
        // Spotlight - main beam
        this.spotLight = this.flashlightEntity.addComponent('light', {
            type: 'spot',
            ...this.spotLightConfig
        });
        this.spotLight.enabled = false;
        
        // Point light - close range fill
        this.pointLight = this.flashlightEntity.addComponent('light', {
            type: 'point',
            ...this.pointLightConfig
        });
        this.pointLight.enabled = false;
        
        // Lens flare entity
        this.lensFlare = new pc.Entity('LensFlare');
        this.lensFlare.addComponent('model', {
            type: 'cone',
            baseRadius: 0.5,
            peakRadius: 0,
            height: 2,
            capSegments: 16
        });
        const flareMat = new pc.StandardMaterial();
        flareMat.diffuse = new pc.Color(1, 0.9, 0.6);
        flareMat.emissive = new pc.Color(1, 0.9, 0.6);
        flareMat.emissiveIntensity = 5;
        flareMat.opacity = 0.3;
        flareMat.blendType = pc.BLEND_ADDITIVE;
        flareMat.depthWrite = false;
        flareMat.cull = pc.CULLFACE_NONE;
        flareMat.update();
        this.lensFlare.model.material = flareMat;
        this.lensFlare.setLocalPosition(0, 0, -1);
        this.lensFlare.setLocalEulerAngles(180, 0, 0);
        this.lensFlare.enabled = false;
        this.flashlightEntity.addChild(this.lensFlare);
        
        // Volumetric beam (cone mesh with scrolling texture)
        this.createVolumetricBeam();
        
        // Flashlight body model (visual)
        this.createFlashlightModel();
        
        // Add to camera
        const camera = this.app.root.findByName('Camera');
        if (camera) {
            camera.addChild(this.flashlightEntity);
            this.flashlightEntity.setLocalPosition(0.2, -0.1, 0.3);
        }
    }
    
    createFlashlightModel() {
        const body = new pc.Entity('FlashlightBody');
        
        // Main tube
        const tube = new pc.Entity('Tube');
        tube.addComponent('model', {
            type: 'cylinder',
            radius: 0.04,
            height: 0.25,
            capSegments: 12
        });
        const tubeMat = new pc.StandardMaterial();
        tubeMat.diffuse = new pc.Color(0.15, 0.15, 0.15);
        tubeMat.metalness = 0.8;
        tubeMat.roughness = 0.3;
        tubeMat.update();
        tube.model.material = tubeMat;
        tube.setLocalEulerAngles(90, 0, 0);
        tube.setLocalPosition(0, 0, -0.1);
        body.addChild(tube);
        
        // Head (wider)
        const head = new pc.Entity('Head');
        head.addComponent('model', {
            type: 'cylinder',
            radius: 0.055,
            height: 0.06,
            capSegments: 12
        });
        head.model.material = tubeMat;
        head.setLocalEulerAngles(90, 0, 0);
        head.setLocalPosition(0, 0, 0.02);
        body.addChild(head);
        
        // Lens
        const lens = new pc.Entity('Lens');
        lens.addComponent('model', {
            type: 'cylinder',
            radius: 0.045,
            height: 0.01,
            capSegments: 12
        });
        const lensMat = new pc.StandardMaterial();
        lensMat.diffuse = new pc.Color(0.1, 0.1, 0.2);
        lensMat.metalness = 0.1;
        lensMat.roughness = 0.05;
        lensMat.opacity = 0.9;
        lensMat.update();
        lens.model.material = lensMat;
        lens.setLocalEulerAngles(90, 0, 0);
        lens.setLocalPosition(0, 0, 0.05);
        body.addChild(lens);
        
        // Switch
        const switchEnt = new pc.Entity('Switch');
        switchEnt.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(0.015, 0.02, 0.01)
        });
        const switchMat = new pc.StandardMaterial();
        switchMat.diffuse = new pc.Color(0.3, 0.3, 0.3);
        switchMat.update();
        switchEnt.model.material = switchMat;
        switchEnt.setLocalPosition(0.03, -0.02, -0.05);
        body.addChild(switchEnt);
        
        body.setLocalPosition(0, 0, 0);
        this.flashlightEntity.addChild(body);
    }
    
    createVolumetricBeam() {
        this.volumetricBeam = new pc.Entity('VolumetricBeam');
        
        // Create cone mesh for beam
        const mesh = this.createConeMesh(
            this.beamConfig.widthStart,
            this.beamConfig.widthEnd,
            this.beamConfig.length,
            this.beamConfig.segments
        );
        
        this.volumetricBeam.addComponent('render', {
            meshInstances: [{
                mesh: mesh,
                material: this.createBeamMaterial()
            }]
        });
        
        // Position beam to extend forward from light
        this.volumetricBeam.setLocalPosition(0, 0, -this.beamConfig.length / 2);
        this.volumetricBeam.setLocalEulerAngles(180, 0, 0);
        this.volumetricBeam.enabled = false;
        this.flashlightEntity.addChild(this.volumetricBeam);
    }
    
    createConeMesh(radiusStart, radiusEnd, length, segments) {
        const mesh = new pc.Mesh(this.app.graphicsDevice);
        
        const positions = [];
        const normals = [];
        const uvs = [];
        const indices = [];
        
        // Generate vertices
        for (let i = 0; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            const cos = Math.cos(theta);
            const sin = Math.sin(theta);
            
            // Start circle
            positions.push(cos * radiusStart, sin * radiusStart, 0);
            normals.push(cos, sin, 0);
            uvs.push(i / segments, 0);
            
            // End circle
            positions.push(cos * radiusEnd, sin * radiusEnd, -length);
            normals.push(cos, sin, 0);
            uvs.push(i / segments, 1);
        }
        
        // Generate indices
        for (let i = 0; i < segments; i++) {
            const a = i * 2;
            const b = (i + 1) * 2;
            const c = a + 1;
            const d = b + 1;
            
            // Two triangles per quad
            indices.push(a, b, c);
            indices.push(b, d, c);
        }
        
        mesh.setPositions(positions);
        mesh.setNormals(normals);
        mesh.setUvs(0, uvs);
        mesh.setIndices(indices);
        mesh.update();
        
        return mesh;
    }
    
    createBeamMaterial() {
        const material = new pc.StandardMaterial();
        material.diffuse = this.beamConfig.color;
        material.emissive = this.beamConfig.color;
        material.emissiveIntensity = 1;
        material.opacity = this.beamConfig.opacity;
        material.blendType = pc.BLEND_ADDITIVE;
        material.depthWrite = false;
        material.cull = pc.CULLFACE_NONE;
        material.useLighting = false;
        
        // Custom shader for scrolling effect would go here
        // For now use standard additive material
        material.update();
        
        return material;
    }
    
    bindInput() {
        // Keyboard
        this.app.keyboard.on('keydown', (e) => {
            if (e.key === this.toggleKey && this.canToggle) {
                this.toggle();
            }
        }, this);
        
        // Mouse (right click)
        this.app.mouse.on('mousedown', (e) => {
            if (e.button === pc.MOUSEBUTTON_RIGHT && this.canToggle) {
                this.toggle();
                e.event.preventDefault();
            }
        }, this);
        
        // Gamepad
        if (this.app.gamepads) {
            this.app.gamepads.on('padconnect', (pad) => {
                pad.on('buttondown', (button) => {
                    if (button === 4 && this.canToggle) { // L1 / LB
                        this.toggle();
                    }
                });
            });
        }
    }
    
    toggle() {
        if (this.battery <= 0) {
            this.playEmptySound();
            return;
        }
        
        this.setEnabled(!this.isEnabled);
    }
    
    setEnabled(enabled) {
        if (enabled && this.battery <= 0) return;
        
        this.isEnabled = enabled;
        this.spotLight.enabled = enabled;
        this.pointLight.enabled = enabled;
        this.lensFlare.enabled = enabled;
        this.volumetricBeam.enabled = enabled;
        
        if (enabled) {
            this.playToggleSound(true);
        } else {
            this.playToggleSound(false);
        }
        
        // Notify UI
        if (this.gameManager && this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.setFlashlightState(enabled, this.battery);
        }
    }
    
    update(dt) {
        if (!this.gameManager || this.gameManager.state !== this.gameManager.GAME_STATE.PLAYING) return;
        
        // Battery drain/recharge
        if (this.isEnabled) {
            this.battery = Math.max(0, this.battery - this.drainRate * dt);
            
            // Flicker when low
            if (this.battery <= this.flickerThreshold && this.battery > 0) {
                this.updateFlicker(dt);
            } else {
                this.stopFlicker();
            }
            
            // Auto-off when empty
            if (this.battery <= 0) {
                this.setEnabled(false);
                this.playEmptySound();
            }
        } else {
            this.battery = Math.min(this.maxBattery, this.battery + this.rechargeRate * dt);
            this.stopFlicker();
        }
        
        // Update beam scroll effect
        if (this.isEnabled && this.volumetricBeam && this.volumetricBeam.render) {
            const mat = this.volumetricBeam.render.meshInstances[0].material;
            if (mat && mat.emissiveMap) {
                mat.emissiveMapOffset = mat.emissiveMapOffset || new pc.Vec2(0, 0);
                mat.emissiveMapOffset.y += this.beamConfig.scrollSpeed * dt;
                mat.update();
            }
        }
        
        // Update UI
        if (this.gameManager && this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.updateFlashlightBattery(this.battery, this.maxBattery);
        }
    }
    
    updateFlicker(dt) {
        this.flickerTimer += dt;
        
        if (this.flickerTimer >= this.flickerInterval) {
            this.flickerTimer = 0;
            this.flickerInterval = 0.05 + Math.random() * 0.2; // Random interval
            
            const flicker = Math.random() < 0.7;
            this.spotLight.enabled = flicker;
            this.pointLight.enabled = flicker;
            this.lensFlare.enabled = flicker;
            this.volumetricBeam.enabled = flicker;
            
            // Reduce intensity when flickering
            if (flicker) {
                const intensity = 0.5 + Math.random() * 0.5;
                this.spotLight.intensity = this.spotLightConfig.intensity * intensity;
                this.pointLight.intensity = this.pointLightConfig.intensity * intensity;
            }
        }
    }
    
    stopFlicker() {
        if (this.isEnabled) {
            this.spotLight.enabled = true;
            this.pointLight.enabled = true;
            this.lensFlare.enabled = true;
            this.volumetricBeam.enabled = true;
            this.spotLight.intensity = this.spotLightConfig.intensity;
            this.pointLight.intensity = this.pointLightConfig.intensity;
        }
        this.flickerTimer = 0;
    }
    
    getBattery() {
        return this.battery;
    }
    
    getMaxBattery() {
        return this.maxBattery;
    }
    
    getBatteryNormalized() {
        return this.battery / this.maxBattery;
    }
    
    isOn() {
        return this.isEnabled;
    }
    
    setBattery(value) {
        this.battery = pc.math.clamp(value, 0, this.maxBattery);
    }
    
    addBattery(amount) {
        this.battery = Math.min(this.maxBattery, this.battery + amount);
    }
    
    // Battery pickups
    onBatteryPickup(amount) {
        this.addBattery(amount);
        if (this.gameManager && this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playSound('battery_pickup');
        }
    }
    
    playToggleSound(on) {
        if (this.gameManager && this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playSound(on ? 'flashlight_on' : 'flashlight_off');
        }
    }
    
    playEmptySound() {
        if (this.gameManager && this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playSound('flashlight_empty');
        }
    }
    
    // For horror system - force flicker
    forceFlicker(duration) {
        const originalEnabled = this.isEnabled;
        this.setEnabled(false);
        
        setTimeout(() => {
            if (originalEnabled) {
                this.setEnabled(true);
            }
        }, duration);
    }
    
    // For horror system - drain battery
    drainBattery(amount) {
        this.battery = Math.max(0, this.battery - amount);
    }
    
    // Save/Load
    toJSON() {
        return {
            battery: this.battery,
            isEnabled: this.isEnabled
        };
    }
    
    fromJSON(data) {
        this.battery = data.battery !== undefined ? data.battery : this.maxBattery;
        this.setEnabled(data.isEnabled || false);
    }
    
    destroy() {
        if (this.flashlightEntity) {
            this.flashlightEntity.destroy();
        }
    }
}