/**
 * SanitySystem - Player mental health management
 * 5 tiers: Stable (75-100), Uneasy (50-74), Disturbed (25-49), Critical (10-24), Broken (0-9)
 */
export class SanitySystem {
    constructor(app) {
        this.app = app;
        this.gameManager = null;
        
        // Sanity tiers
        this.TIER = {
            STABLE: { min: 75, max: 100, name: 'Stable', color: '#4CAF50', effects: [] },
            UNEASY: { min: 50, max: 74, name: 'Uneasy', color: '#FF9800', effects: ['vignette', 'heartbeat'] },
            DISTURBED: { min: 25, max: 49, name: 'Disturbed', color: '#FF5722', effects: ['vignette', 'heartbeat', 'hallucinations', 'audio_distort'] },
            CRITICAL: { min: 10, max: 24, name: 'Critical', color: '#F44336', effects: ['vignette', 'heartbeat', 'hallucinations', 'audio_distort', 'control_interference', 'vision_blur'] },
            BROKEN: { min: 0, max: 9, name: 'Broken', color: '#8B0000', effects: ['vignette', 'heartbeat', 'hallucinations', 'audio_distort', 'control_interference', 'vision_blur', 'memory_loss', 'entity_manifestation'] }
        };
        
        // Config
        this.maxSanity = 100;
        this.currentSanity = this.maxSanity;
        this.currentTier = this.TIER.STABLE;
        
        // Drain rates (per second)
        this.drainRates = {
            base: 0.5,           // Passive drain
            darkness: 2.0,       // In dark areas
            horrorEvent: 5.0,    // During horror events
            entityProximity: 3.0, // Near horror entities
            jumpscare: 15.0,     // Jumpscare hit
            damage: 10.0,        // Physical damage
            trainMovement: 0.2,  // While train moves
            stationWait: 0.1     // Waiting at station
        };
        
        // Recovery
        this.recoveryRate = 1.0; // Per second in light/safe area
        this.recoveryDelay = 5.0; // Seconds after last drain
        this.lastDrainTime = 0;
        
        // Effects state
        this.activeEffects = new Set();
        this.vignetteIntensity = 0;
        this.hallucinationTimer = 0;
        this.audioDistortLevel = 0;
        this.visionBlur = 0;
        this.controlInterference = 0;
        
        // Hallucination pool
        this.hallucinations = [
            'shadow_figure', 'whisper_voice', 'fake_door', 'moving_object',
            'ghost_face', 'blood_writing', 'fake_entity', 'time_skip'
        ];
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        console.log('[SanitySystem] Initialized');
    }
    
    update(dt) {
        if (!this.gameManager || this.gameManager.state !== this.gameManager.GAME_STATE.PLAYING) return;
        
        // Passive drain
        this.drainSanity(this.drainRates.base * dt, 'base');
        
        // Train movement drain
        if (this.gameManager.systems.trainSystem && this.gameManager.systems.trainSystem.getSpeed() > 1) {
            this.drainSanity(this.drainRates.trainMovement * dt, 'train');
        }
        
        // Station wait drain
        if (this.gameManager.systems.trainSystem && this.gameManager.systems.trainSystem.isAtStation()) {
            this.drainSanity(this.drainRates.stationWait * dt, 'station');
        }
        
        // Check darkness
        this.checkDarkness(dt);
        
        // Recovery
        this.updateRecovery(dt);
        
        // Update tier
        this.updateTier();
        
        // Update visual/audio effects
        this.updateEffects(dt);
        
        // Update UI
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.updateSanity(this.currentSanity, this.currentTier);
        }
        
        // Check for game over
        if (this.currentSanity <= 0) {
            this.gameManager.gameOver('sanity_broken');
        }
    }
    
    checkDarkness(dt) {
        // Check if player is in darkness
        const player = this.gameManager.systems.playerController;
        const flashlight = this.gameManager.systems.flashlightSystem;
        
        // Sample light level at player position
        const pos = player.getPosition();
        const lightLevel = this.sampleLightLevel(pos);
        
        if (lightLevel < 0.3 && (!flashlight || !flashlight.isEnabled())) {
            this.drainSanity(this.drainRates.darkness * dt, 'darkness');
        }
    }
    
    sampleLightLevel(position) {
        // Simple light sampling - would be more sophisticated in practice
        const lights = this.app.root.findComponents('light');
        let totalLight = 0;
        
        for (const light of lights) {
            if (!light.enabled) continue;
            const dist = light.entity.getPosition().distance(position);
            if (dist < light.range) {
                const intensity = light.intensity * (1 - dist / light.range);
                totalLight += intensity;
            }
        }
        
        // Ambient
        totalLight += 0.1;
        
        return Math.min(1, totalLight / 10);
    }
    
    updateRecovery(dt) {
        const timeSinceDrain = (Date.now() - this.lastDrainTime) / 1000;
        
        if (timeSinceDrain >= this.recoveryDelay) {
            const lightLevel = this.sampleLightLevel(this.gameManager.systems.playerController.getPosition());
            const flashlight = this.gameManager.systems.flashlightSystem;
            
            // Recover faster in light
            let recoveryMult = lightLevel;
            if (flashlight && flashlight.isEnabled()) {
                recoveryMult = Math.max(recoveryMult, 0.5);
            }
            
            // Station recovery bonus
            if (this.gameManager.systems.trainSystem && this.gameManager.systems.trainSystem.isAtStation()) {
                recoveryMult += 0.5;
            }
            
            this.restoreSanity(this.recoveryRate * recoveryMult * dt);
        }
    }
    
    updateTier() {
        let newTier = this.TIER.STABLE;
        for (const tier of Object.values(this.TIER)) {
            if (this.currentSanity >= tier.min && this.currentSanity <= tier.max) {
                newTier = tier;
                break;
            }
        }
        
        if (newTier !== this.currentTier) {
            const oldTier = this.currentTier;
            this.currentTier = newTier;
            this.onTierChange(oldTier, newTier);
        }
    }
    
    onTierChange(oldTier, newTier) {
        console.log(`[SanitySystem] Tier change: ${oldTier.name} -> ${newTier.name}`);
        
        // Update active effects
        this.activeEffects.clear();
        for (const effect of newTier.effects) {
            this.activeEffects.add(effect);
        }
        
        // Notify systems
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.onSanityTierChange(newTier);
        }
        
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.onSanityTierChange(newTier);
        }
        
        if (this.gameManager.systems.horrorSystem) {
            this.gameManager.systems.horrorSystem.setIntensity(1 - this.getSanityNormalized());
        }
    }
    
    updateEffects(dt) {
        // Vignette
        const tierIndex = Object.values(this.TIER).findIndex(t => t === this.currentTier);
        this.vignetteIntensity = pc.math.lerp(this.vignetteIntensity, tierIndex * 0.2, dt * 2);
        
        // Hallucinations
        if (this.activeEffects.has('hallucinations')) {
            this.hallucinationTimer -= dt;
            if (this.hallucinationTimer <= 0) {
                this.triggerHallucination();
                this.hallucinationTimer = 5 + Math.random() * 15; // 5-20 seconds
            }
        }
        
        // Audio distortion
        if (this.activeEffects.has('audio_distort')) {
            this.audioDistortLevel = pc.math.lerp(this.audioDistortLevel, tierIndex * 0.25, dt);
        } else {
            this.audioDistortLevel = pc.math.lerp(this.audioDistortLevel, 0, dt * 2);
        }
        
        // Vision blur
        if (this.activeEffects.has('vision_blur')) {
            this.visionBlur = pc.math.lerp(this.visionBlur, tierIndex * 0.15, dt);
        } else {
            this.visionBlur = pc.math.lerp(this.visionBlur, 0, dt * 2);
        }
        
        // Control interference
        if (this.activeEffects.has('control_interference')) {
            this.controlInterference = pc.math.lerp(this.controlInterference, tierIndex * 0.1, dt);
        } else {
            this.controlInterference = pc.math.lerp(this.controlInterference, 0, dt * 2);
        }
    }
    
    triggerHallucination() {
        const type = this.hallucinations[Math.floor(Math.random() * this.hallucinations.length)];
        
        switch (type) {
            case 'shadow_figure':
                this.spawnHallucinationEntity('shadow');
                break;
            case 'whisper_voice':
                if (this.gameManager.systems.audioManager) {
                    this.gameManager.systems.audioManager.playWhisper(this.gameManager.systems.playerController.getPosition());
                }
                break;
            case 'fake_door':
                this.createFakeDoor();
                break;
            case 'moving_object':
                this.moveRandomObject();
                break;
            case 'ghost_face':
                this.showGhostFace();
                break;
            case 'blood_writing':
                this.showBloodWriting();
                break;
            case 'fake_entity':
                this.spawnHallucinationEntity('ghost');
                break;
            case 'time_skip':
                this.timeSkip();
                break;
        }
    }
    
    spawnHallucinationEntity(type) {
        const assetKey = type === 'shadow' ? 'cartoon_ghost' : 'ghost_character';
        const entity = this.gameManager.systems.assetLoader.cloneEntity(assetKey);
        
        if (entity) {
            const player = this.gameManager.systems.playerController;
            const forward = player.getForward();
            const pos = player.getPosition().clone().add(forward.scale(8 + Math.random() * 8));
            pos.y = 1;
            entity.setPosition(pos);
            entity.lookAt(player.getPosition());
            entity.enabled = true;
            
            // Tag as hallucination
            entity.tags.add('hallucination');
            
            // Fade out and remove
            setTimeout(() => {
                if (entity && entity.enabled) {
                    this.fadeOutEntity(entity, 1000);
                }
            }, 2000 + Math.random() * 3000);
        }
    }
    
    fadeOutEntity(entity, duration) {
        const startTime = Date.now();
        const models = entity.findComponents('model');
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const t = Math.min(elapsed / duration, 1);
            
            for (const model of models) {
                if (model.material) {
                    if (Array.isArray(model.material)) {
                        model.material.forEach(m => {
                            if (m.opacity !== undefined) m.opacity = 1 - t;
                        });
                    } else if (model.material.opacity !== undefined) {
                        model.material.opacity = 1 - t;
                    }
                }
            }
            
            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                entity.destroy();
            }
        };
        animate();
    }
    
    createFakeDoor() {
        // Create a door that doesn't exist
        const player = this.gameManager.systems.playerController;
        const forward = player.getForward();
        const pos = player.getPosition().clone().add(forward.scale(3));
        
        const door = new pc.Entity('FakeDoor');
        door.addComponent('model', { type: 'box', halfExtents: new pc.Vec3(0.5, 1, 0.05) });
        const mat = new pc.StandardMaterial();
        mat.diffuse = new pc.Color(0.2, 0.1, 0.1);
        mat.update();
        door.model.material = mat;
        door.setPosition(pos);
        door.setRotation(0, player.playerEntity.getRotation().y, 0);
        this.app.root.addChild(door);
        
        setTimeout(() => door.destroy(), 3000);
    }
    
    moveRandomObject() {
        const movables = this.app.root.findByTag('movable');
        if (movables.length > 0) {
            const obj = movables[Math.floor(Math.random() * movables.length)];
            const offset = new pc.Vec3(
                (Math.random() - 0.5) * 2,
                0,
                (Math.random() - 0.5) * 2
            );
            obj.setPosition(obj.getPosition().add(offset));
        }
    }
    
    showGhostFace() {
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.showGhostFace();
        }
    }
    
    showBloodWriting() {
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.showBloodWriting();
        }
    }
    
    timeSkip() {
        // Brief time distortion
        this.app.timeScale = 0.1;
        setTimeout(() => { this.app.timeScale = 1.0; }, 500);
    }
    
    drainSanity(amount, source) {
        this.currentSanity = Math.max(0, this.currentSanity - amount);
        this.lastDrainTime = Date.now();
        
        // Notify horror system
        if (this.gameManager.systems.horrorSystem && source === 'horror_event') {
            this.gameManager.systems.horrorSystem.intensity += amount * 0.01;
        }
    }
    
    restoreSanity(amount) {
        this.currentSanity = Math.min(this.maxSanity, this.currentSanity + amount);
    }
    
    setSanity(value) {
        this.currentSanity = pc.math.clamp(value, 0, this.maxSanity);
    }
    
    getSanity() {
        return this.currentSanity;
    }
    
    getSanityNormalized() {
        return this.currentSanity / this.maxSanity;
    }
    
    getTier() {
        return this.currentTier;
    }
    
    getVignetteIntensity() {
        return this.vignetteIntensity;
    }
    
    getAudioDistortLevel() {
        return this.audioDistortLevel;
    }
    
    getVisionBlur() {
        return this.visionBlur;
    }
    
    getControlInterference() {
        return this.controlInterference;
    }
    
    // Save/Load
    toJSON() {
        return {
            currentSanity: this.currentSanity,
            currentTier: this.currentTier.name
        };
    }
    
    fromJSON(data) {
        this.currentSanity = data.currentSanity || this.maxSanity;
        this.updateTier();
    }
}