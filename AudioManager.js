/**
 * AudioManager - Comprehensive audio system for horror game
 * Categories: master, music, ambient, sfx, voice, ui, horror
 */
export class AudioManager {
    constructor(app) {
        this.app = app;
        this.gameManager = null;
        
        // Audio categories with default volumes
        this.AUDIO_CATEGORY = {
            MASTER: 'master',
            MUSIC: 'music',
            AMBIENT: 'ambient',
            SFX: 'sfx',
            VOICE: 'voice',
            UI: 'ui',
            HORROR: 'horror'
        };
        
        this.categoryVolumes = {
            master: 1.0,
            music: 0.7,
            ambient: 0.5,
            sfx: 0.8,
            voice: 0.9,
            ui: 0.7,
            horror: 1.0
        };
        
        // Audio pools
        this.sounds = new Map();
        this.playingSounds = new Map();
        this.audioEntities = new Map();
        this.ambientLayers = new Map();
        this.musicTracks = new Map();
        
        // 3D audio settings
        this.listener = null;
        this.maxDistance = 100;
        this.rolloffFactor = 1;
        
        // Horror audio state
        this.horrorIntensity = 0;
        this.distortionLevel = 0;
        this.whisperQueue = [];
        this.lastWhisperTime = 0;
        this.whisperInterval = 10; // seconds
        
        // Dynamic music
        this.currentMusic = null;
        this.targetMusic = null;
        this.crossfadeDuration = 3;
        this.crossfadeTimer = 0;
        this.musicLayers = [];
        
        // Sound definitions
        this.soundDefs = {
            // UI
            'ui_click': { category: 'ui', volume: 0.5, pitch: 1, loop: false },
            'ui_hover': { category: 'ui', volume: 0.3, pitch: 1, loop: false },
            'ui_select': { category: 'ui', volume: 0.5, pitch: 1, loop: false },
            'ui_back': { category: 'ui', volume: 0.5, pitch: 0.8, loop: false },
            'ui_error': { category: 'ui', volume: 0.6, pitch: 1, loop: false },
            'ui_notification': { category: 'ui', volume: 0.7, pitch: 1, loop: false },
            
            // Flashlight
            'flashlight_on': { category: 'sfx', volume: 0.6, pitch: 1, loop: false, spatial: false },
            'flashlight_off': { category: 'sfx', volume: 0.5, pitch: 1, loop: false, spatial: false },
            'flashlight_empty': { category: 'sfx', volume: 0.8, pitch: 1, loop: false, spatial: false },
            'battery_pickup': { category: 'sfx', volume: 0.7, pitch: 1, loop: false, spatial: false },
            
            // Player
            'footstep_walk': { category: 'sfx', volume: 0.5, pitch: 1, loop: false, spatial: true, variations: 4 },
            'footstep_run': { category: 'sfx', volume: 0.7, pitch: 1.2, loop: false, spatial: true, variations: 4 },
            'footstep_crouch': { category: 'sfx', volume: 0.3, pitch: 0.8, loop: false, spatial: true, variations: 4 },
            'jump': { category: 'sfx', volume: 0.5, pitch: 1, loop: false, spatial: true },
            'land': { category: 'sfx', volume: 0.6, pitch: 1, loop: false, spatial: true },
            'breathing_heavy': { category: 'sfx', volume: 0.4, pitch: 1, loop: true, spatial: false },
            'breathing_panic': { category: 'sfx', volume: 0.6, pitch: 1.2, loop: true, spatial: false },
            'heartbeat': { category: 'sfx', volume: 0.5, pitch: 1, loop: true, spatial: false },
            'heartbeat_fast': { category: 'sfx', volume: 0.7, pitch: 1.5, loop: true, spatial: false },
            'player_hurt': { category: 'sfx', volume: 0.8, pitch: 1, loop: false, spatial: false },
            'player_death': { category: 'sfx', volume: 1.0, pitch: 1, loop: false, spatial: false },
            
            // Train
            'train_engine_idle': { category: 'ambient', volume: 0.6, pitch: 1, loop: true, spatial: true },
            'train_engine_accel': { category: 'ambient', volume: 0.8, pitch: 1, loop: true, spatial: true },
            'train_engine_decel': { category: 'ambient', volume: 0.7, pitch: 0.8, loop: true, spatial: true },
            'train_wheels': { category: 'ambient', volume: 0.5, pitch: 1, loop: true, spatial: true },
            'train_horn': { category: 'sfx', volume: 1.0, pitch: 1, loop: false, spatial: true },
            'train_brake': { category: 'sfx', volume: 0.8, pitch: 1, loop: false, spatial: true },
            'train_door_open': { category: 'sfx', volume: 0.7, pitch: 1, loop: false, spatial: true },
            'train_door_close': { category: 'sfx', volume: 0.7, pitch: 1, loop: false, spatial: true },
            'train_announcement': { category: 'voice', volume: 0.8, pitch: 1, loop: false, spatial: true },
            'track_clickety': { category: 'ambient', volume: 0.4, pitch: 1, loop: true, spatial: true },
            
            // Station
            'station_arrival': { category: 'sfx', volume: 0.7, pitch: 1, loop: false, spatial: true },
            'station_departure': { category: 'sfx', volume: 0.7, pitch: 1, loop: false, spatial: true },
            'station_ambient': { category: 'ambient', volume: 0.4, pitch: 1, loop: true, spatial: true },
            'station_crowd': { category: 'ambient', volume: 0.3, pitch: 1, loop: true, spatial: true },
            'station_echo': { category: 'ambient', volume: 0.2, pitch: 1, loop: true, spatial: true },
            
            // Horror
            'horror_ambient_low': { category: 'horror', volume: 0.3, pitch: 1, loop: true, spatial: false },
            'horror_ambient_med': { category: 'horror', volume: 0.5, pitch: 1, loop: true, spatial: false },
            'horror_ambient_high': { category: 'horror', volume: 0.7, pitch: 1, loop: true, spatial: false },
            'horror_stinger': { category: 'horror', volume: 1.0, pitch: 1, loop: false, spatial: false },
            'horror_whisper': { category: 'horror', volume: 0.6, pitch: 1, loop: false, spatial: true, variations: 8 },
            'horror_scream': { category: 'horror', volume: 1.0, pitch: 1, loop: false, spatial: true },
            'horror_growl': { category: 'horror', volume: 0.8, pitch: 1, loop: false, spatial: true },
            'horror_scratch': { category: 'horror', volume: 0.5, pitch: 1, loop: false, spatial: true },
            'horror_footsteps': { category: 'horror', volume: 0.6, pitch: 0.8, loop: false, spatial: true, variations: 4 },
            'horror_breathing': { category: 'horror', volume: 0.5, pitch: 1, loop: true, spatial: true },
            'horror_static': { category: 'horror', volume: 0.4, pitch: 1, loop: true, spatial: false },
            'horror_distort': { category: 'horror', volume: 0.5, pitch: 1, loop: true, spatial: false },
            'horror_heartbeat': { category: 'horror', volume: 0.7, pitch: 1, loop: true, spatial: false },
            'horror_music_box': { category: 'horror', volume: 0.4, pitch: 1, loop: true, spatial: true },
            'horror_lullaby': { category: 'horror', volume: 0.3, pitch: 0.8, loop: true, spatial: true },
            'jumpscare': { category: 'horror', volume: 1.0, pitch: 1, loop: false, spatial: false },
            'reality_shift': { category: 'horror', volume: 0.8, pitch: 1, loop: false, spatial: false },
            'memory_fragment': { category: 'horror', volume: 0.6, pitch: 1, loop: false, spatial: true },
            
            // Entity
            'ghost_appear': { category: 'horror', volume: 0.8, pitch: 1, loop: false, spatial: true },
            'ghost_vanish': { category: 'horror', volume: 0.6, pitch: 1, loop: false, spatial: true },
            'ghost_attack': { category: 'horror', volume: 1.0, pitch: 1, loop: false, spatial: true },
            'shadow_move': { category: 'horror', volume: 0.5, pitch: 1, loop: false, spatial: true },
            'monster_roar': { category: 'horror', volume: 1.0, pitch: 0.8, loop: false, spatial: true },
            'monster_chase': { category: 'horror', volume: 0.8, pitch: 1, loop: true, spatial: true },
            
            // Environment
            'wind': { category: 'ambient', volume: 0.3, pitch: 1, loop: true, spatial: false },
            'rain': { category: 'ambient', volume: 0.4, pitch: 1, loop: true, spatial: false },
            'thunder': { category: 'ambient', volume: 0.8, pitch: 1, loop: false, spatial: false },
            'electric_buzz': { category: 'ambient', volume: 0.2, pitch: 1, loop: true, spatial: true },
            'water_drip': { category: 'ambient', volume: 0.3, pitch: 1, loop: true, spatial: true },
            'metal_creak': { category: 'ambient', volume: 0.4, pitch: 1, loop: false, spatial: true },
            'glass_break': { category: 'sfx', volume: 0.8, pitch: 1, loop: false, spatial: true },
            'door_creak': { category: 'sfx', volume: 0.5, pitch: 1, loop: false, spatial: true },
            'door_slam': { category: 'sfx', volume: 0.8, pitch: 1, loop: false, spatial: true },
            
            // Interaction
            'pickup_item': { category: 'sfx', volume: 0.6, pitch: 1, loop: false, spatial: false },
            'drop_item': { category: 'sfx', volume: 0.5, pitch: 1, loop: false, spatial: false },
            'open_container': { category: 'sfx', volume: 0.5, pitch: 1, loop: false, spatial: true },
            'close_container': { category: 'sfx', volume: 0.5, pitch: 1, loop: false, spatial: true },
            'use_key': { category: 'sfx', volume: 0.6, pitch: 1, loop: false, spatial: true },
            'lock_pick': { category: 'sfx', volume: 0.4, pitch: 1, loop: true, spatial: true },
            'read_note': { category: 'sfx', volume: 0.4, pitch: 1, loop: false, spatial: false },
            
            // Music
            'music_menu': { category: 'music', volume: 0.7, pitch: 1, loop: true, spatial: false },
            'music_gameplay': { category: 'music', volume: 0.5, pitch: 1, loop: true, spatial: false },
            'music_tension': { category: 'music', volume: 0.6, pitch: 1, loop: true, spatial: false },
            'music_chase': { category: 'music', volume: 0.8, pitch: 1.1, loop: true, spatial: false },
            'music_victory': { category: 'music', volume: 0.7, pitch: 1, loop: false, spatial: false },
            'music_gameover': { category: 'music', volume: 0.6, pitch: 0.8, loop: false, spatial: false }
        };
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.listener = this.app.systems.sound.listener;
        this.loadSounds();
        console.log('[AudioManager] Initialized');
    }
    
    async loadSounds() {
        // In PlayCanvas, sounds are loaded as assets
        // For now, we'll create placeholder audio entities
        // Actual audio files would be loaded via asset system
        
        // Create audio entity pool for spatial sounds
        for (let i = 0; i < 32; i++) {
            const entity = new pc.Entity(`AudioPool_${i}`);
            entity.addComponent('sound', {
                autoPlay: false,
                volume: 1,
                pitch: 1,
                loop: false,
                positional: true,
                minDistance: 1,
                maxDistance: this.maxDistance,
                rollOffFactor: this.rolloffFactor
            });
            entity.enabled = false;
            this.app.root.addChild(entity);
            this.audioEntities.set(`pool_${i}`, entity);
        }
        
        // Create global audio entity for non-spatial sounds
        const globalEntity = new pc.Entity('GlobalAudio');
        globalEntity.addComponent('sound', {
            autoPlay: false,
            volume: 1,
            pitch: 1,
            loop: false,
            positional: false
        });
        this.app.root.addChild(globalEntity);
        this.audioEntities.set('global', globalEntity);
        
        // Create music entity
        const musicEntity = new pc.Entity('MusicAudio');
        musicEntity.addComponent('sound', {
            autoPlay: false,
            volume: this.categoryVolumes.music,
            pitch: 1,
            loop: true,
            positional: false
        });
        this.app.root.addChild(musicEntity);
        this.audioEntities.set('music', musicEntity);
        
        // Create ambient entity
        const ambientEntity = new pc.Entity('AmbientAudio');
        ambientEntity.addComponent('sound', {
            autoPlay: false,
            volume: this.categoryVolumes.ambient,
            pitch: 1,
            loop: true,
            positional: false
        });
        this.app.root.addChild(ambientEntity);
        this.audioEntities.set('ambient', ambientEntity);
        
        // Create horror ambient entity
        const horrorEntity = new pc.Entity('HorrorAudio');
        horrorEntity.addComponent('sound', {
            autoPlay: false,
            volume: this.categoryVolumes.horror,
            pitch: 1,
            loop: true,
            positional: false
        });
        this.app.root.addChild(horrorEntity);
        this.audioEntities.set('horror', horrorEntity);
    }
    
    playSound(name, options = {}) {
        const def = this.soundDefs[name];
        if (!def) {
            console.warn(`[AudioManager] Sound not found: ${name}`);
            return null;
        }
        
        const {
            position = null,
            entity = null,
            volume = 1,
            pitch = 1,
            loop = def.loop,
            delay = 0,
            onEnd = null,
            variation = null
        } = options;
        
        // Handle variations
        let soundName = name;
        if (def.variations && (variation !== undefined || variation === null)) {
            const varIndex = variation !== null ? variation : Math.floor(Math.random() * def.variations);
            soundName = `${name}_${varIndex + 1}`;
            if (!this.soundDefs[soundName]) {
                soundName = name;
            }
        }
        
        const finalVolume = (def.volume || 1) * volume * this.getCategoryVolume(def.category);
        const finalPitch = (def.pitch || 1) * pitch;
        
        // Get audio entity
        let audioEntity;
        if (def.spatial !== false && (position || entity)) {
            audioEntity = this.getPooledAudioEntity();
            if (audioEntity) {
                audioEntity.sound.positional = true;
                if (entity) {
                    entity.addChild(audioEntity);
                    audioEntity.setLocalPosition(0, 0, 0);
                } else if (position) {
                    audioEntity.setPosition(position);
                }
            }
        } else {
            audioEntity = this.audioEntities.get('global');
            audioEntity.sound.positional = false;
        }
        
        if (!audioEntity || !audioEntity.sound) return null;
        
        // Play sound
        audioEntity.enabled = true;
        audioEntity.sound.volume = finalVolume;
        audioEntity.sound.pitch = finalPitch;
        audioEntity.sound.loop = loop;
        
        // In real implementation, load and play actual audio asset
        // audioEntity.sound.play(soundName);
        
        // For now, simulate with a timeout
        const soundId = `${name}_${Date.now()}_${Math.random()}`;
        
        if (!loop) {
            const duration = options.duration || 2; // Default 2 seconds
            setTimeout(() => {
                this.stopSound(soundId);
                if (onEnd) onEnd();
                this.returnPooledEntity(audioEntity);
            }, (duration / finalPitch) * 1000);
        }
        
        this.playingSounds.set(soundId, {
            entity: audioEntity,
            name: soundName,
            def: def,
            loop: loop,
            startTime: Date.now()
        });
        
        return soundId;
    }
    
    stopSound(soundId) {
        const sound = this.playingSounds.get(soundId);
        if (sound) {
            if (sound.entity && sound.entity.sound) {
                sound.entity.sound.stop();
            }
            if (sound.entity && !sound.def.spatial) {
                sound.entity.enabled = false;
            }
            this.playingSounds.delete(soundId);
            
            // Return to pool if spatial
            if (sound.def && sound.def.spatial !== false) {
                this.returnPooledEntity(sound.entity);
            }
        }
    }
    
    stopAllSounds(category = null) {
        for (const [id, sound] of this.playingSounds.entries()) {
            if (!category || sound.def.category === category) {
                this.stopSound(id);
            }
        }
    }
    
    getPooledAudioEntity() {
        for (const [key, entity] of this.audioEntities.entries()) {
            if (key.startsWith('pool_') && !entity.enabled) {
                return entity;
            }
        }
        return null;
    }
    
    returnPooledEntity(entity) {
        if (entity && entity.name.startsWith('AudioPool_')) {
            entity.enabled = false;
            entity.sound.stop();
            this.app.root.addChild(entity);
        }
    }
    
    // Music management
    playMusic(name, crossfade = true) {
        const def = this.soundDefs[name];
        if (!def || def.category !== 'music') {
            console.warn(`[AudioManager] Music not found: ${name}`);
            return;
        }
        
        const musicEntity = this.audioEntities.get('music');
        if (!musicEntity) return;
        
        if (crossfade && this.currentMusic && this.currentMusic !== name) {
            this.targetMusic = name;
            this.crossfadeTimer = this.crossfadeDuration;
        } else {
            this.currentMusic = name;
            musicEntity.sound.volume = this.categoryVolumes.music * (def.volume || 1);
            musicEntity.sound.pitch = def.pitch || 1;
            musicEntity.sound.loop = def.loop;
            // musicEntity.sound.play(name);
        }
    }
    
    stopMusic(crossfade = true) {
        if (crossfade) {
            this.targetMusic = null;
            this.crossfadeTimer = this.crossfadeDuration;
        } else {
            const musicEntity = this.audioEntities.get('music');
            if (musicEntity) {
                musicEntity.sound.stop();
            }
            this.currentMusic = null;
        }
    }
    
    // Ambient layers
    setAmbientLayer(name, enabled, volume = 1, fadeTime = 2) {
        const def = this.soundDefs[name];
        if (!def || def.category !== 'ambient') {
            console.warn(`[AudioManager] Ambient layer not found: ${name}`);
            return;
        }
        
        const layer = this.ambientLayers.get(name) || {
            name,
            enabled: false,
            targetVolume: 0,
            currentVolume: 0,
            fadeTime,
            entity: this.getPooledAudioEntity()
        };
        
        layer.enabled = enabled;
        layer.targetVolume = enabled ? (def.volume || 1) * volume * this.getCategoryVolume('ambient') : 0;
        
        if (enabled && layer.entity) {
            layer.entity.enabled = true;
            layer.entity.sound.volume = 0;
            layer.entity.sound.loop = true;
            // layer.entity.sound.play(name);
        }
        
        this.ambientLayers.set(name, layer);
    }
    
    // Horror intensity
    setHorrorIntensity(intensity) {
        this.horrorIntensity = pc.math.clamp(intensity, 0, 1);
        
        // Update horror ambient layers
        if (this.horrorIntensity > 0.7) {
            this.setAmbientLayer('horror_ambient_high', true, this.horrorIntensity);
            this.setAmbientLayer('horror_ambient_med', false);
            this.setAmbientLayer('horror_ambient_low', false);
        } else if (this.horrorIntensity > 0.4) {
            this.setAmbientLayer('horror_ambient_high', false);
            this.setAmbientLayer('horror_ambient_med', true, this.horrorIntensity);
            this.setAmbientLayer('horror_ambient_low', false);
        } else if (this.horrorIntensity > 0.1) {
            this.setAmbientLayer('horror_ambient_high', false);
            this.setAmbientLayer('horror_ambient_med', false);
            this.setAmbientLayer('horror_ambient_low', true, this.horrorIntensity);
        } else {
            this.setAmbientLayer('horror_ambient_high', false);
            this.setAmbientLayer('horror_ambient_med', false);
            this.setAmbientLayer('horror_ambient_low', false);
        }
    }
    
    onSanityTierChange(tier) {
        // Adjust audio based on sanity tier
        const tierIndex = ['STABLE', 'UNEASY', 'DISTURBED', 'CRITICAL', 'BROKEN'].indexOf(tier.name);
        const intensity = tierIndex / 4;
        this.setHorrorIntensity(intensity);
        
        // Heartbeat based on sanity
        if (tierIndex >= 2) { // Disturbed+
            this.playSound('horror_heartbeat', { loop: true, volume: 0.3 + tierIndex * 0.15 });
        } else {
            this.stopSound('horror_heartbeat');
        }
        
        // Breathing
        if (tierIndex >= 3) { // Critical+
            this.playSound('breathing_panic', { loop: true });
        } else if (tierIndex >= 1) { // Uneasy+
            this.playSound('breathing_heavy', { loop: true });
        }
    }
    
    setDistortionLevel(level) {
        this.distortionLevel = pc.math.clamp(level, 0, 1);
        // Apply filter/distortion to all audio
        // Would use Web Audio API filters in real implementation
    }
    
    // Whispers
    queueWhisper(position = null) {
        const now = Date.now();
        if (now - this.lastWhisperTime < this.whisperInterval * 1000) return;
        
        this.lastWhisperTime = now;
        
        if (position) {
            this.playSound('horror_whisper', { position, volume: 0.5 });
        } else {
            // Random position around player
            const player = this.gameManager?.systems?.playerController;
            if (player) {
                const pos = player.getPosition();
                const angle = Math.random() * Math.PI * 2;
                const dist = 5 + Math.random() * 10;
                pos.x += Math.cos(angle) * dist;
                pos.z += Math.sin(angle) * dist;
                this.playSound('horror_whisper', { position: pos, volume: 0.4 });
            }
        }
    }
    
    playWhisper(position) {
        this.playSound('horror_whisper', { position, volume: 0.6 });
    }
    
    // Station announcements
    playStationArrival(stationName) {
        this.playSound('train_announcement', { 
            volume: 0.8,
            // In real impl, would play specific station announcement
        });
        this.playSound('station_arrival', { volume: 0.7 });
    }
    
    playStationDeparture() {
        this.playSound('station_departure', { volume: 0.7 });
    }
    
    // Train sounds
    updateTrainSounds(speed, maxSpeed, isAtStation) {
        const engineEntity = this.audioEntities.get('train_engine') || this.getPooledAudioEntity();
        
        if (engineEntity) {
            const normalizedSpeed = speed / maxSpeed;
            
            if (isAtStation) {
                engineEntity.sound.volume = this.getCategoryVolume('ambient') * 0.3;
                engineEntity.sound.pitch = 0.8;
            } else if (normalizedSpeed < 0.3) {
                engineEntity.sound.volume = this.getCategoryVolume('ambient') * 0.5;
                engineEntity.sound.pitch = 0.8 + normalizedSpeed * 0.5;
            } else {
                engineEntity.sound.volume = this.getCategoryVolume('ambient') * 0.8;
                engineEntity.sound.pitch = 1.0 + normalizedSpeed * 0.3;
            }
        }
        
        // Wheel sounds
        const wheelEntity = this.audioEntities.get('train_wheels') || this.getPooledAudioEntity();
        if (wheelEntity && speed > 1) {
            wheelEntity.sound.volume = this.getCategoryVolume('ambient') * 0.3 * Math.min(speed / 10, 1);
            wheelEntity.sound.pitch = 0.8 + speed / maxSpeed * 0.5;
        }
    }
    
    playTrainHorn() {
        this.playSound('train_horn', { volume: 1.0 });
    }
    
    playTrainBrake() {
        this.playSound('train_brake', { volume: 0.8 });
    }
    
    playDoorOpen() {
        this.playSound('train_door_open', { volume: 0.7 });
    }
    
    playDoorClose() {
        this.playSound('train_door_close', { volume: 0.7 });
    }
    
    // Player footsteps
    playFootstep(type, position) {
        const sounds = {
            walk: 'footstep_walk',
            run: 'footstep_run',
            crouch: 'footstep_crouch'
        };
        this.playSound(sounds[type] || 'footstep_walk', { 
            position, 
            volume: 0.5,
            spatial: true
        });
    }
    
    // Jump scare
    playJumpscare() {
        this.playSound('jumpscare', { volume: 1.0 });
        // Stop all other sounds briefly
        this.stopAllSounds('ambient');
        this.stopAllSounds('music');
        setTimeout(() => {
            this.playMusic('music_chase');
        }, 1000);
    }
    
    // Reality shift
    playRealityShift() {
        this.playSound('reality_shift', { volume: 0.8 });
        this.setDistortionLevel(1.0);
        setTimeout(() => this.setDistortionLevel(0), 3000);
    }
    
    // Volume control
    setCategoryVolume(category, volume) {
        this.categoryVolumes[category] = pc.math.clamp(volume, 0, 1);
        this.updateAllVolumes();
    }
    
    getCategoryVolume(category) {
        return this.categoryVolumes[category] * this.categoryVolumes.master;
    }
    
    setMasterVolume(volume) {
        this.categoryVolumes.master = pc.math.clamp(volume, 0, 1);
        this.updateAllVolumes();
    }
    
    updateAllVolumes() {
        // Update music
        const musicEntity = this.audioEntities.get('music');
        if (musicEntity && this.currentMusic) {
            const def = this.soundDefs[this.currentMusic];
            musicEntity.sound.volume = this.getCategoryVolume('music') * (def?.volume || 1);
        }
        
        // Update ambient
        const ambientEntity = this.audioEntities.get('ambient');
        if (ambientEntity) {
            ambientEntity.sound.volume = this.getCategoryVolume('ambient');
        }
        
        // Update horror
        const horrorEntity = this.audioEntities.get('horror');
        if (horrorEntity) {
            horrorEntity.sound.volume = this.getCategoryVolume('horror');
        }
        
        // Update playing sounds
        for (const sound of this.playingSounds.values()) {
            if (sound.entity && sound.entity.sound) {
                sound.entity.sound.volume = this.getCategoryVolume(sound.def.category) * sound.def.volume;
            }
        }
    }
    
    // Mute/unmute
    muteCategory(category) {
        this.setCategoryVolume(category, 0);
    }
    
    unmuteCategory(category) {
        const defaults = {
            master: 1.0,
            music: 0.7,
            ambient: 0.5,
            sfx: 0.8,
            voice: 0.9,
            ui: 0.7,
            horror: 1.0
        };
        this.setCategoryVolume(category, defaults[category] || 1.0);
    }
    
    // Update loop
    update(dt) {
        // Crossfade music
        if (this.crossfadeTimer > 0) {
            this.crossfadeTimer -= dt;
            const t = 1 - this.crossfadeTimer / this.crossfadeDuration;
            
            const musicEntity = this.audioEntities.get('music');
            if (musicEntity) {
                if (this.targetMusic) {
                    const targetDef = this.soundDefs[this.targetMusic];
                    const targetVol = this.getCategoryVolume('music') * (targetDef?.volume || 1);
                    musicEntity.sound.volume = pc.math.lerp(0, targetVol, t);
                    
                    if (this.crossfadeTimer <= 0) {
                        this.currentMusic = this.targetMusic;
                        this.targetMusic = null;
                    }
                } else {
                    musicEntity.sound.volume = pc.math.lerp(this.getCategoryVolume('music'), 0, t);
                    if (this.crossfadeTimer <= 0) {
                        musicEntity.sound.stop();
                        this.currentMusic = null;
                    }
                }
            }
        }
        
        // Update ambient layer volumes
        for (const layer of this.ambientLayers.values()) {
            if (layer.entity && layer.entity.sound) {
                if (layer.enabled) {
                    layer.currentVolume = pc.math.lerp(layer.currentVolume, layer.targetVolume, dt * (1 / layer.fadeTime));
                } else {
                    layer.currentVolume = pc.math.lerp(layer.currentVolume, 0, dt * 2);
                }
                layer.entity.sound.volume = layer.currentVolume;
                
                if (!layer.enabled && layer.currentVolume < 0.01) {
                    layer.entity.enabled = false;
                    this.returnPooledEntity(layer.entity);
                    this.ambientLayers.delete(layer.name);
                }
            }
        }
        
        // Random whispers
        if (this.horrorIntensity > 0.3 && Math.random() < dt * 0.1) {
            this.queueWhisper();
        }
    }
    
    // Save/Load
    toJSON() {
        return {
            categoryVolumes: this.categoryVolumes,
            currentMusic: this.currentMusic,
            horrorIntensity: this.horrorIntensity
        };
    }
    
    fromJSON(data) {
        if (data.categoryVolumes) {
            this.categoryVolumes = { ...this.categoryVolumes, ...data.categoryVolumes };
            this.updateAllVolumes();
        }
        if (data.currentMusic) {
            this.playMusic(data.currentMusic, false);
        }
        if (data.horrorIntensity !== undefined) {
            this.setHorrorIntensity(data.horrorIntensity);
        }
    }
    
    destroy() {
        this.stopAllSounds();
        for (const entity of this.audioEntities.values()) {
            entity.destroy();
        }
        this.audioEntities.clear();
        this.playingSounds.clear();
        this.ambientLayers.clear();
    }
}