/**
 * HorrorSystem - Manages horror events, entities, and atmosphere
 * 12 event types, 5 entity types, dynamic spawning
 */
export class HorrorSystem {
    constructor(app, assetLoader) {
        this.app = app;
        this.assetLoader = assetLoader;
        this.gameManager = null;
        
        // Horror Event Types
        this.HORROR_EVENT_TYPE = {
            FLICKER_LIGHTS: 'flicker_lights',
            AUDIO_DISTORTION: 'audio_distortion',
            SHADOW_MOVEMENT: 'shadow_movement',
            JUMPSCARE: 'jumpscare',
            REALITY_SHIFT: 'reality_shift',
            WHISPER: 'whisper',
            GHOST_APPEARANCE: 'ghost_appearance',
            ENTITY_SPAWN: 'entity_spawn',
            ENVIRONMENT_CHANGE: 'environment_change',
            TIME_DILATION: 'time_dilation',
            MEMORY_FRAGMENT: 'memory_fragment',
            POSSESSION: 'possession'
        };
        
        // Entity Types
        this.ENTITY_TYPE = {
            GHOST: 'ghost',
            SHADOW: 'shadow',
            MONSTER: 'monster',
            POSSESSED: 'possessed',
            MIMIC: 'mimic'
        };
        
        // State
        this.activeEvents = [];
        this.activeEntities = [];
        this.eventCooldown = 0;
        this.baseEventChance = 0.02; // per second
        this.lastEventTime = 0;
        
        // Spawn zones
        this.spawnZones = [];
        this.playerPosition = new pc.Vec3();
        
        // Intensity (0-1)
        this.intensity = 0;
        this.targetIntensity = 0;
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.setupSpawnZones();
        console.log('[HorrorSystem] Initialized');
    }
    
    setupSpawnZones() {
        // Define spawn areas around the train and stations
        this.spawnZones = [
            { type: 'train_car', minDist: 10, maxDist: 30, weight: 0.4 },
            { type: 'station_platform', minDist: 15, maxDist: 40, weight: 0.3 },
            { type: 'tunnel', minDist: 20, maxDist: 50, weight: 0.2 },
            { type: 'abandoned_area', minDist: 30, maxDist: 80, weight: 0.1 }
        ];
    }
    
    update(dt) {
        if (!this.gameManager || this.gameManager.state !== this.gameManager.GAME_STATE.PLAYING) return;
        
        this.playerPosition.copy(this.gameManager.systems.playerController.getPosition());
        
        // Update intensity based on sanity
        if (this.gameManager.systems.sanitySystem) {
            const sanity = this.gameManager.systems.sanitySystem.getSanityNormalized();
            this.targetIntensity = 1 - sanity;
        }
        
        this.intensity = pc.math.lerp(this.intensity, this.targetIntensity, dt * 0.5);
        
        // Update event cooldown
        this.eventCooldown -= dt;
        
        // Check for random events
        this.checkRandomEvents(dt);
        
        // Update active events
        this.updateActiveEvents(dt);
        
        // Update entities
        this.updateEntities(dt);
        
        // Cleanup dead entities
        this.cleanupEntities();
    }
    
    checkRandomEvents(dt) {
        if (this.eventCooldown > 0) return;
        
        const difficultyMult = this.gameManager.getDifficultySetting('horrorFrequency') || 1;
        const chance = this.baseEventChance * difficultyMult * (1 + this.intensity) * dt;
        
        if (Math.random() < chance) {
            this.triggerRandomEvent();
            this.eventCooldown = 5 + Math.random() * 10; // 5-15 sec cooldown
        }
    }
    
    triggerRandomEvent() {
        const events = Object.values(this.HORROR_EVENT_TYPE);
        const eventType = events[Math.floor(Math.random() * events.length)];
        
        const event = {
            type: eventType,
            startTime: Date.now(),
            duration: this.getEventDuration(eventType),
            intensity: this.intensity
        };
        
        this.executeEvent(event);
        this.activeEvents.push(event);
        
        console.log('[HorrorSystem] Triggered event:', eventType);
    }
    
    getEventDuration(type) {
        const durations = {
            [this.HORROR_EVENT_TYPE.FLICKER_LIGHTS]: 3 + Math.random() * 5,
            [this.HORROR_EVENT_TYPE.AUDIO_DISTORTION]: 2 + Math.random() * 4,
            [this.HORROR_EVENT_TYPE.SHADOW_MOVEMENT]: 1 + Math.random() * 2,
            [this.HORROR_EVENT_TYPE.JUMPSCARE]: 0.5,
            [this.HORROR_EVENT_TYPE.REALITY_SHIFT]: 5 + Math.random() * 10,
            [this.HORROR_EVENT_TYPE.WHISPER]: 1 + Math.random() * 3,
            [this.HORROR_EVENT_TYPE.GHOST_APPEARANCE]: 3 + Math.random() * 5,
            [this.HORROR_EVENT_TYPE.ENTITY_SPAWN]: 0,
            [this.HORROR_EVENT_TYPE.ENVIRONMENT_CHANGE]: 10 + Math.random() * 20,
            [this.HORROR_EVENT_TYPE.TIME_DILATION]: 3 + Math.random() * 5,
            [this.HORROR_EVENT_TYPE.MEMORY_FRAGMENT]: 2 + Math.random() * 4,
            [this.HORROR_EVENT_TYPE.POSSESSION]: 5 + Math.random() * 10
        };
        return durations[type] || 3;
    }
    
    executeEvent(event) {
        switch (event.type) {
            case this.HORROR_EVENT_TYPE.FLICKER_LIGHTS:
                this.flickerLights(event);
                break;
            case this.HORROR_EVENT_TYPE.AUDIO_DISTORTION:
                this.distortAudio(event);
                break;
            case this.HORROR_EVENT_TYPE.SHADOW_MOVEMENT:
                this.moveShadows(event);
                break;
            case this.HORROR_EVENT_TYPE.JUMPSCARE:
                this.triggerJumpscare(event);
                break;
            case this.HORROR_EVENT_TYPE.REALITY_SHIFT:
                this.shiftReality(event);
                break;
            case this.HORROR_EVENT_TYPE.WHISPER:
                this.playWhisper(event);
                break;
            case this.HORROR_EVENT_TYPE.GHOST_APPEARANCE:
                this.spawnGhost(event);
                break;
            case this.HORROR_EVENT_TYPE.ENTITY_SPAWN:
                this.spawnEntity(event);
                break;
            case this.HORROR_EVENT_TYPE.ENVIRONMENT_CHANGE:
                this.changeEnvironment(event);
                break;
            case this.HORROR_EVENT_TYPE.TIME_DILATION:
                this.dilateTime(event);
                break;
            case this.HORROR_EVENT_TYPE.MEMORY_FRAGMENT:
                this.showMemoryFragment(event);
                break;
            case this.HORROR_EVENT_TYPE.POSSESSION:
                this.attemptPossession(event);
                break;
        }
    }
    
    flickerLights(event) {
        // Flicker all lights in train
        const lights = this.app.root.findComponents('light');
        for (const light of lights) {
            if (light.type !== 'directional') {
                const originalIntensity = light.intensity;
                let flickerCount = 0;
                const maxFlickers = 5 + Math.floor(this.intensity * 10);
                
                const flicker = () => {
                    if (flickerCount >= maxFlickers) {
                        light.intensity = originalIntensity;
                        return;
                    }
                    light.intensity = Math.random() < 0.5 ? 0 : originalIntensity * (0.5 + Math.random() * 0.5);
                    flickerCount++;
                    setTimeout(flicker, 50 + Math.random() * 150);
                };
                flicker();
            }
        }
        
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playSFX('lights_flicker', this.playerPosition);
        }
    }
    
    distortAudio(event) {
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.distortAudio(event.duration);
        }
    }
    
    moveShadows(event) {
        // Create moving shadow effect
        const shadowEntity = new pc.Entity('MovingShadow');
        shadowEntity.addComponent('model', {
            type: 'plane',
            halfExtents: new pc.Vec3(2, 2, 0.1)
        });
        const mat = new pc.StandardMaterial();
        mat.diffuse = new pc.Color(0, 0, 0);
        mat.opacity = 0.3;
        mat.blendType = pc.BLEND_NORMAL;
        mat.update();
        shadowEntity.model.material = mat;
        
        const angle = Math.random() * Math.PI * 2;
        const dist = 10 + Math.random() * 15;
        shadowEntity.setPosition(
            this.playerPosition.x + Math.cos(angle) * dist,
            0.1,
            this.playerPosition.z + Math.sin(angle) * dist
        );
        shadowEntity.setLocalRotation(90, 0, 0);
        this.app.root.addChild(shadowEntity);
        
        // Animate towards player
        const startTime = Date.now();
        const duration = event.duration * 1000;
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const t = Math.min(elapsed / duration, 1);
            
            const targetPos = this.gameManager.systems.playerController.getPosition();
            shadowEntity.setPosition(
                pc.math.lerp(shadowEntity.getPosition().x, targetPos.x, t),
                0.1,
                pc.math.lerp(shadowEntity.getPosition().z, targetPos.z, t)
            );
            
            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                shadowEntity.destroy();
            }
        };
        animate();
    }
    
    triggerJumpscare(event) {
        // Spawn a scary entity right in front of player
        const forward = this.gameManager.systems.playerController.getForward();
        const pos = this.playerPosition.clone().add(forward.scale(2)).add(new pc.Vec3(0, 1, 0));
        
        const entity = this.assetLoader.cloneEntity('monster_creature') || 
                       this.assetLoader.cloneEntity('ghost_character');
        
        if (entity) {
            entity.setPosition(pos);
            entity.lookAt(this.playerPosition);
            entity.enabled = true;
            
            // Add jumpscare script
            entity.addComponent('script');
            entity.script.create('jumpscare', {
                attributes: {
                    duration: 1.5,
                    sound: 'jumpscare'
                }
            });
            
            // Auto-remove
            setTimeout(() => {
                if (entity && entity.destroy) entity.destroy();
            }, 2000);
        }
        
        // Screen shake
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.screenShake(1.5, 1.0);
        }
        
        // Sanity hit
        if (this.gameManager.systems.sanitySystem) {
            this.gameManager.systems.sanitySystem.drainSanity(15, 'jumpscare');
        }
    }
    
    shiftReality(event) {
        // Subtle environment changes
        const changes = [
            () => this.changeSkybox(),
            () => this.moveObjects(),
            () => this.alterTextures(),
            () => this.changeLighting()
        ];
        
        const numChanges = 1 + Math.floor(this.intensity * 3);
        for (let i = 0; i < numChanges; i++) {
            const change = changes[Math.floor(Math.random() * changes.length)];
            setTimeout(change, Math.random() * event.duration * 1000);
        }
    }
    
    changeSkybox() {
        // Would change skybox texture
    }
    
    moveObjects() {
        // Move small objects slightly
        const entities = this.app.root.findByTag('movable');
        for (const ent of entities.slice(0, 5)) {
            const offset = new pc.Vec3(
                (Math.random() - 0.5) * 0.5,
                0,
                (Math.random() - 0.5) * 0.5
            );
            ent.setPosition(ent.getPosition().add(offset));
        }
    }
    
    alterTextures() {
        // Would swap textures
    }
    
    changeLighting() {
        const lights = this.app.root.findComponents('light');
        for (const light of lights) {
            if (light.type === 'point' || light.type === 'spot') {
                light.color = new pc.Color(
                    Math.random() * 0.5,
                    Math.random() * 0.2,
                    Math.random() * 0.1
                );
            }
        }
    }
    
    playWhisper(event) {
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playWhisper(this.playerPosition);
        }
    }
    
    spawnGhost(event) {
        this.spawnEntityOfType(this.ENTITY_TYPE.GHOST, event);
    }
    
    spawnEntity(event) {
        const types = Object.values(this.ENTITY_TYPE);
        const type = types[Math.floor(Math.random() * types.length)];
        this.spawnEntityOfType(type, event);
    }
    
    spawnEntityOfType(type, event) {
        const assetMap = {
            [this.ENTITY_TYPE.GHOST]: ['ghost_character', 'ghost_woman', 'anime_ghost_girl', 'low_poly_ghost'],
            [this.ENTITY_TYPE.SHADOW]: ['cartoon_ghost', 'low_poly_ghost'],
            [this.ENTITY_TYPE.MONSTER]: ['monster_creature', 'scary_monster_creature'],
            [this.ENTITY_TYPE.POSSESSED]: ['ghost_character', 'ghost_woman'],
            [this.ENTITY_TYPE.MIMIC]: ['creepy_porcelain_doll', 'low_poly_abandoned_car']
        };
        
        const assets = assetMap[type] || assetMap[this.ENTITY_TYPE.GHOST];
        const assetKey = assets[Math.floor(Math.random() * assets.length)];
        const entity = this.assetLoader.cloneEntity(assetKey);
        
        if (!entity) return;
        
        // Position away from player
        const angle = Math.random() * Math.PI * 2;
        const dist = 15 + Math.random() * 25;
        entity.setPosition(
            this.playerPosition.x + Math.cos(angle) * dist,
            1,
            this.playerPosition.z + Math.sin(angle) * dist
        );
        entity.enabled = true;
        
        // Add AI behavior
        entity.addComponent('script');
        entity.script.create('horrorEntityAI', {
            attributes: {
                type: type,
                player: this.gameManager.systems.playerController.playerEntity,
                sanitySystem: this.gameManager.systems.sanitySystem,
                speed: 2 + this.intensity * 3,
                detectionRange: 10 + this.intensity * 15,
                attackDamage: 5 + this.intensity * 10
            }
        });
        
        this.activeEntities.push({
            entity,
            type,
            spawnTime: Date.now(),
            state: 'idle'
        });
    }
    
    changeEnvironment(event) {
        // Spawn horror environment props
        const envAssets = ['haunted_house', 'victorian_mansion', 'abandoned_house', 'abandoned_hotel'];
        const assetKey = envAssets[Math.floor(Math.random() * envAssets.length)];
        const entity = this.assetLoader.cloneEntity(assetKey);
        
        if (entity) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 50 + Math.random() * 50;
            entity.setPosition(
                this.playerPosition.x + Math.cos(angle) * dist,
                0,
                this.playerPosition.z + Math.sin(angle) * dist
            );
            entity.setLocalScale(5, 5, 5);
            entity.enabled = true;
        }
    }
    
    dilateTime(event) {
        // Slow down time perception
        this.app.timeScale = 0.3;
        setTimeout(() => {
            this.app.timeScale = 1.0;
        }, event.duration * 1000);
    }
    
    showMemoryFragment(event) {
        // Show a brief memory/vision
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.showMemoryFragment();
        }
    }
    
    attemptPossession(event) {
        // Try to possess player or nearby entity
        if (this.gameManager.systems.sanitySystem) {
            const sanity = this.gameManager.systems.sanitySystem.getSanityNormalized();
            if (sanity < 0.3 && Math.random() < 0.3) {
                // Possession succeeds
                this.gameManager.systems.playerController.takeDamage(10);
                if (this.gameManager.systems.uiManager) {
                    this.gameManager.systems.uiManager.showPossessionEffect();
                }
            }
        }
    }
    
    updateActiveEvents(dt) {
        for (let i = this.activeEvents.length - 1; i >= 0; i--) {
            const event = this.activeEvents[i];
            const elapsed = (Date.now() - event.startTime) / 1000;
            if (elapsed >= event.duration) {
                this.activeEvents.splice(i, 1);
            }
        }
    }
    
    updateEntities(dt) {
        for (const entData of this.activeEntities) {
            const entity = entData.entity;
            if (!entity || !entity.enabled) continue;
            
            const dist = entity.getPosition().distance(this.playerPosition);
            
            // Despawn if too far
            if (dist > 100) {
                entity.enabled = false;
                entity.destroy();
                continue;
            }
            
            // Sanity drain when near
            if (dist < 15 && this.gameManager.systems.sanitySystem) {
                const drain = (15 - dist) / 15 * 3 * dt;
                this.gameManager.systems.sanitySystem.drainSanity(drain, 'entity_proximity');
            }
        }
    }
    
    cleanupEntities() {
        this.activeEntities = this.activeEntities.filter(ed => {
            if (!ed.entity || !ed.entity.enabled) {
                if (ed.entity && ed.entity.destroy) ed.entity.destroy();
                return false;
            }
            return true;
        });
    }
    
    // Force trigger specific event
    triggerEvent(type, options = {}) {
        const event = {
            type,
            startTime: Date.now(),
            duration: this.getEventDuration(type),
            intensity: this.intensity,
            ...options
        };
        this.executeEvent(event);
        this.activeEvents.push(event);
    }
    
    getIntensity() {
        return this.intensity;
    }
    
    setIntensity(value) {
        this.targetIntensity = pc.math.clamp(value, 0, 1);
    }
}