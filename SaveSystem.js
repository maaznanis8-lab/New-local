/**
 * SaveSystem - Game save/load with multiple slots
 * Auto-save every 60 seconds, 5 save slots
 */
export class SaveSystem {
    constructor(app) {
        this.app = app;
        this.gameManager = null;
        
        // Config
        this.SAVE_SLOTS = 5;
        this.AUTOSAVE_INTERVAL = 60000; // 60 seconds
        this.AUTOSAVE_KEY = 'aakhri_autosave';
        this.SETTINGS_KEY = 'aakhri_settings';
        this.STATS_KEY = 'aakhri_stats';
        
        // State
        this.saveSlots = new Array(this.SAVE_SLOTS).fill(null);
        this.currentSlot = -1;
        this.autosaveTimer = 0;
        this.lastAutosave = 0;
        this.isLoading = false;
        
        // Save version
        this.SAVE_VERSION = 1;
        this.GAME_VERSION = '1.0.0';
        
        // Statistics
        this.stats = {
            totalPlayTime: 0,
            totalDeaths: 0,
            totalJumpscares: 0,
            stationsVisited: new Set(),
            entitiesEncountered: new Set(),
            itemsCollected: new Set(),
            notesFound: new Set(),
            maxSanityLost: 0,
            fastestCompletion: null,
            difficultyCompletions: {}
        };
        
        // Settings
        this.settings = {
            masterVolume: 1.0,
            musicVolume: 0.7,
            ambientVolume: 0.5,
            sfxVolume: 0.8,
            voiceVolume: 0.9,
            uiVolume: 0.7,
            horrorVolume: 1.0,
            sensitivity: 1.0,
            invertY: false,
            vibration: true,
            subtitles: true,
            language: 'en',
            graphicsQuality: 'medium',
            shadows: true,
            vsync: true,
            fov: 75,
            motionBlur: false,
            headBob: true,
            autoSave: true,
            difficulty: 'normal'
        };
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.loadSettings();
        this.loadStats();
        this.loadAllSlots();
        this.applySettings();
        console.log('[SaveSystem] Initialized');
    }
    
    update(dt) {
        if (!this.gameManager || this.gameManager.state !== this.gameManager.GAME_STATE.PLAYING) return;
        if (this.isLoading) return;
        
        // Update play time
        this.stats.totalPlayTime += dt;
        
        // Auto-save
        if (this.settings.autoSave && this.currentSlot >= 0) {
            this.autosaveTimer += dt * 1000;
            if (this.autosaveTimer >= this.AUTOSAVE_INTERVAL) {
                this.autoSave();
                this.autosaveTimer = 0;
            }
        }
    }
    
    // Settings
    loadSettings() {
        try {
            const data = localStorage.getItem(this.SETTINGS_KEY);
            if (data) {
                const parsed = JSON.parse(data);
                this.settings = { ...this.settings, ...parsed };
            }
        } catch (e) {
            console.warn('[SaveSystem] Failed to load settings:', e);
        }
    }
    
    saveSettings() {
        try {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(this.settings));
        } catch (e) {
            console.warn('[SaveSystem] Failed to save settings:', e);
        }
    }
    
    getSetting(key) {
        return this.settings[key];
    }
    
    setSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        this.applySettings();
    }
    
    applySettings() {
        // Apply to audio
        if (this.gameManager && this.gameManager.systems.audioManager) {
            const audio = this.gameManager.systems.audioManager;
            audio.setMasterVolume(this.settings.masterVolume);
            audio.setCategoryVolume('music', this.settings.musicVolume);
            audio.setCategoryVolume('ambient', this.settings.ambientVolume);
            audio.setCategoryVolume('sfx', this.settings.sfxVolume);
            audio.setCategoryVolume('voice', this.settings.voiceVolume);
            audio.setCategoryVolume('ui', this.settings.uiVolume);
            audio.setCategoryVolume('horror', this.settings.horrorVolume);
        }
        
        // Apply to graphics
        if (this.app) {
            this.app.graphicsDevice.maxAnisotropy = this.settings.graphicsQuality === 'high' ? 16 : 
                                                  this.settings.graphicsQuality === 'medium' ? 8 : 4;
            
            // Shadows
            const scene = this.app.scene;
            scene.shadowsEnabled = this.settings.shadows;
            
            // VSync
            this.app.graphicsDevice.swapInterval = this.settings.vsync ? 1 : 0;
        }
        
        // Apply to input
        if (this.gameManager && this.gameManager.systems.inputManager) {
            const input = this.gameManager.systems.inputManager;
            input.setSensitivity(this.settings.sensitivity);
            input.setInvertY(this.settings.invertY);
            input.setVibration(this.settings.vibration);
        }
    }
    
    // Statistics
    loadStats() {
        try {
            const data = localStorage.getItem(this.STATS_KEY);
            if (data) {
                const parsed = JSON.parse(data);
                this.stats = { ...this.stats, ...parsed };
                // Restore Sets
                this.stats.stationsVisited = new Set(parsed.stationsVisited || []);
                this.stats.entitiesEncountered = new Set(parsed.entitiesEncountered || []);
                this.stats.itemsCollected = new Set(parsed.itemsCollected || []);
                this.stats.notesFound = new Set(parsed.notesFound || []);
            }
        } catch (e) {
            console.warn('[SaveSystem] Failed to load stats:', e);
        }
    }
    
    saveStats() {
        try {
            const data = {
                ...this.stats,
                stationsVisited: Array.from(this.stats.stationsVisited),
                entitiesEncountered: Array.from(this.stats.entitiesEncountered),
                itemsCollected: Array.from(this.stats.itemsCollected),
                notesFound: Array.from(this.stats.notesFound)
            };
            localStorage.setItem(this.STATS_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn('[SaveSystem] Failed to save stats:', e);
        }
    }
    
    incrementStat(key, value = 1) {
        if (this.stats[key] !== undefined) {
            this.stats[key] += value;
        }
    }
    
    addStationVisited(stationCode) {
        this.stats.stationsVisited.add(stationCode);
    }
    
    addEntityEncountered(entityType) {
        this.stats.entitiesEncountered.add(entityType);
    }
    
    addItemCollected(itemId) {
        this.stats.itemsCollected.add(itemId);
    }
    
    addNoteFound(noteId) {
        this.stats.notesFound.add(noteId);
    }
    
    recordDeath() {
        this.stats.totalDeaths++;
    }
    
    recordJumpscare() {
        this.stats.totalJumpscares++;
    }
    
    recordCompletion(difficulty, time) {
        if (!this.stats.difficultyCompletions[difficulty] || 
            time < this.stats.difficultyCompletions[difficulty]) {
            this.stats.difficultyCompletions[difficulty] = time;
        }
        if (!this.stats.fastestCompletion || time < this.stats.fastestCompletion) {
            this.stats.fastestCompletion = time;
        }
    }
    
    updateMaxSanityLost(lost) {
        if (lost > this.stats.maxSanityLost) {
            this.stats.maxSanityLost = lost;
        }
    }
    
    getStats() {
        return {
            ...this.stats,
            stationsVisited: this.stats.stationsVisited.size,
            entitiesEncountered: this.stats.entitiesEncountered.size,
            itemsCollected: this.stats.itemsCollected.size,
            notesFound: this.stats.notesFound.size
        };
    }
    
    // Save Slots
    loadAllSlots() {
        for (let i = 0; i < this.SAVE_SLOTS; i++) {
            this.loadSlot(i);
        }
        // Load autosave
        this.loadAutosave();
    }
    
    loadSlot(slot) {
        try {
            const key = `aakhri_save_${slot}`;
            const data = localStorage.getItem(key);
            if (data) {
                const parsed = JSON.parse(data);
                if (this.validateSave(parsed)) {
                    this.saveSlots[slot] = parsed;
                }
            }
        } catch (e) {
            console.warn(`[SaveSystem] Failed to load slot ${slot}:`, e);
        }
    }
    
    loadAutosave() {
        try {
            const data = localStorage.getItem(this.AUTOSAVE_KEY);
            if (data) {
                const parsed = JSON.parse(data);
                if (this.validateSave(parsed)) {
                    this.saveSlots[this.SAVE_SLOTS] = parsed; // Autosave in extra slot
                }
            }
        } catch (e) {
            console.warn('[SaveSystem] Failed to load autosave:', e);
        }
    }
    
    validateSave(data) {
        if (!data || typeof data !== 'object') return false;
        if (data.version !== this.SAVE_VERSION) {
            console.warn('[SaveSystem] Save version mismatch');
            return false;
        }
        if (!data.timestamp || !data.gameState) return false;
        return true;
    }
    
    getSlotInfo(slot) {
        const save = this.saveSlots[slot];
        if (!save) return null;
        
        return {
            slot: slot,
            timestamp: save.timestamp,
            playTime: save.gameState.playTime,
            currentStation: save.gameState.currentStation,
            sanity: save.gameState.sanity,
            difficulty: save.gameState.difficulty,
            stationName: save.gameState.stationName,
            screenshot: save.screenshot || null
        };
    }
    
    getAllSlotInfos() {
        const infos = [];
        for (let i = 0; i < this.SAVE_SLOTS; i++) {
            infos.push(this.getSlotInfo(i));
        }
        // Autosave
        const auto = this.getSlotInfo(this.SAVE_SLOTS);
        if (auto) {
            auto.slot = 'auto';
            auto.isAutosave = true;
            infos.push(auto);
        }
        return infos;
    }
    
    saveGame(slot, isAutosave = false) {
        if (!this.gameManager) return false;
        
        const state = this.captureGameState();
        const saveData = {
            version: this.SAVE_VERSION,
            gameVersion: this.GAME_VERSION,
            timestamp: Date.now(),
            slot: isAutosave ? 'auto' : slot,
            gameState: state,
            screenshot: this.captureScreenshot()
        };
        
        const key = isAutosave ? this.AUTOSAVE_KEY : `aakhri_save_${slot}`;
        
        try {
            localStorage.setItem(key, JSON.stringify(saveData));
            if (!isAutosave) {
                this.saveSlots[slot] = saveData;
                this.currentSlot = slot;
            } else {
                this.saveSlots[this.SAVE_SLOTS] = saveData;
            }
            this.saveStats();
            console.log(`[SaveSystem] Game saved to ${isAutosave ? 'autosave' : 'slot ' + slot}`);
            return true;
        } catch (e) {
            console.error('[SaveSystem] Failed to save game:', e);
            return false;
        }
    }
    
    autoSave() {
        if (this.currentSlot >= 0) {
            this.saveGame(this.currentSlot, true);
        }
    }
    
    captureGameState() {
        const gm = this.gameManager;
        const state = {
            // Core
            difficulty: gm.difficulty,
            playTime: gm.playTime,
            score: gm.score,
            currentStation: gm.systems.stationSystem?.currentStationIndex || 0,
            stationName: gm.systems.stationSystem?.getCurrentStation()?.name || 'Unknown',
            line: gm.systems.stationSystem?.currentLine || 'western',
            stationProgress: gm.systems.stationSystem?.stationProgress || 0,
            
            // Player
            playerPosition: gm.systems.playerController?.getPosition() || new pc.Vec3(0, 1, 0),
            playerRotation: gm.systems.playerController?.getRotation() || new pc.Vec3(0, 0, 0),
            playerHealth: gm.systems.playerController?.getHealth() || 100,
            playerStamina: gm.systems.playerController?.getStamina() || 100,
            
            // Sanity
            sanity: gm.systems.sanitySystem?.getSanity() || 100,
            sanityTier: gm.systems.sanitySystem?.getTier()?.name || 'STABLE',
            
            // Flashlight
            flashlightBattery: gm.systems.flashlightSystem?.getBattery() || 100,
            flashlightEnabled: gm.systems.flashlightSystem?.isOn() || false,
            
            // Train
            trainSpeed: gm.systems.trainSystem?.getSpeed() || 0,
            trainPosition: gm.systems.trainSystem?.getTrackPosition() || 0,
            trainDoorsOpen: gm.systems.trainSystem?.areDoorsOpen() || false,
            currentCar: gm.systems.trainSystem?.currentCar || 0,
            
            // Horror
            horrorIntensity: gm.systems.horrorSystem?.intensity || 0,
            activeEvents: gm.systems.horrorSystem?.getActiveEvents() || [],
            entities: this.captureEntities(gm.systems.horrorSystem),
            
            // Inventory/Progress
            inventory: gm.inventory || [],
            collectedNotes: Array.from(gm.collectedNotes || []),
            unlockedItems: Array.from(gm.unlockedItems || []),
            completedObjectives: Array.from(gm.completedObjectives || []),
            currentObjective: gm.currentObjective || '',
            
            // Systems
            audioSettings: gm.systems.audioManager?.toJSON() || {},
            inputSettings: gm.systems.inputManager?.toJSON() || {},
            
            // RNG state for reproducibility
            rngState: this.captureRNGState()
        };
        
        return state;
    }
    
    captureEntities(horrorSystem) {
        if (!horrorSystem) return [];
        const entities = [];
        // Would capture active horror entities
        return entities;
    }
    
    captureRNGState() {
        // Capture Math.random state if using seeded RNG
        return null;
    }
    
    captureScreenshot() {
        // In PlayCanvas, could render to texture and encode
        // For now return null
        return null;
    }
    
    loadGame(slot) {
        let saveData;
        
        if (slot === 'auto') {
            saveData = this.saveSlots[this.SAVE_SLOTS];
        } else {
            saveData = this.saveSlots[slot];
        }
        
        if (!saveData) {
            console.warn(`[SaveSystem] No save data in slot ${slot}`);
            return false;
        }
        
        this.isLoading = true;
        
        try {
            this.applyGameState(saveData.gameState);
            this.currentSlot = slot === 'auto' ? -1 : slot;
            this.autosaveTimer = 0;
            this.isLoading = false;
            console.log(`[SaveSystem] Game loaded from ${slot}`);
            return true;
        } catch (e) {
            console.error('[SaveSystem] Failed to load game:', e);
            this.isLoading = false;
            return false;
        }
    }
    
    applyGameState(state) {
        const gm = this.gameManager;
        
        // Core
        gm.difficulty = state.difficulty || 'normal';
        gm.playTime = state.playTime || 0;
        gm.score = state.score || 0;
        
        // Station
        if (gm.systems.stationSystem) {
            gm.systems.stationSystem.currentStationIndex = state.currentStation || 0;
            gm.systems.stationSystem.stationProgress = state.stationProgress || 0;
            gm.systems.stationSystem.setLine(state.line || 'western');
        }
        
        // Player
        if (gm.systems.playerController) {
            if (state.playerPosition) {
                gm.systems.playerController.setPosition(state.playerPosition);
            }
            if (state.playerRotation) {
                gm.systems.playerController.setRotation(state.playerRotation);
            }
            gm.systems.playerController.setHealth(state.playerHealth || 100);
            gm.systems.playerController.setStamina(state.playerStamina || 100);
        }
        
        // Sanity
        if (gm.systems.sanitySystem) {
            gm.systems.sanitySystem.setSanity(state.sanity || 100);
        }
        
        // Flashlight
        if (gm.systems.flashlightSystem) {
            gm.systems.flashlightSystem.setBattery(state.flashlightBattery || 100);
            gm.systems.flashlightSystem.setEnabled(state.flashlightEnabled || false);
        }
        
        // Train
        if (gm.systems.trainSystem) {
            gm.systems.trainSystem.setSpeed(state.trainSpeed || 0);
            gm.systems.trainSystem.setTrackPosition(state.trainPosition || 0);
            if (state.trainDoorsOpen) {
                gm.systems.trainSystem.openDoors();
            } else {
                gm.systems.trainSystem.closeDoors();
            }
            gm.systems.trainSystem.currentCar = state.currentCar || 0;
        }
        
        // Horror
        if (gm.systems.horrorSystem) {
            gm.systems.horrorSystem.intensity = state.horrorIntensity || 0;
            // Restore active events and entities
        }
        
        // Inventory/Progress
        gm.inventory = state.inventory || [];
        gm.collectedNotes = new Set(state.collectedNotes || []);
        gm.unlockedItems = new Set(state.unlockedItems || []);
        gm.completedObjectives = new Set(state.completedObjectives || []);
        gm.currentObjective = state.currentObjective || '';
        
        // Systems
        if (gm.systems.audioManager && state.audioSettings) {
            gm.systems.audioManager.fromJSON(state.audioSettings);
        }
        if (gm.systems.inputManager && state.inputSettings) {
            gm.systems.inputManager.fromJSON(state.inputSettings);
        }
        
        // Notify UI
        if (gm.systems.uiManager) {
            gm.systems.uiManager.refreshHUD();
        }
    }
    
    deleteSlot(slot) {
        const key = `aakhri_save_${slot}`;
        localStorage.removeItem(key);
        this.saveSlots[slot] = null;
    }
    
    clearAllSaves() {
        for (let i = 0; i < this.SAVE_SLOTS; i++) {
            this.deleteSlot(i);
        }
        localStorage.removeItem(this.AUTOSAVE_KEY);
        this.saveSlots.fill(null);
    }
    
    // Export/Import
    exportSave(slot) {
        let saveData;
        if (slot === 'auto') {
            saveData = this.saveSlots[this.SAVE_SLOTS];
        } else {
            saveData = this.saveSlots[slot];
        }
        if (!saveData) return null;
        
        return JSON.stringify(saveData, null, 2);
    }
    
    importSave(jsonString, slot) {
        try {
            const saveData = JSON.parse(jsonString);
            if (!this.validateSave(saveData)) return false;
            
            const key = `aakhri_save_${slot}`;
            localStorage.setItem(key, jsonString);
            this.saveSlots[slot] = saveData;
            return true;
        } catch (e) {
            console.error('[SaveSystem] Failed to import save:', e);
            return false;
        }
    }
    
    // Cloud save placeholder
    async syncToCloud() {
        // Would implement cloud save (Google Play Games, etc.)
        console.log('[SaveSystem] Cloud sync not implemented');
    }
    
    async loadFromCloud() {
        // Would implement cloud load
        console.log('[SaveSystem] Cloud load not implemented');
    }
    
    // Save/Load for system
    toJSON() {
        return {
            currentSlot: this.currentSlot,
            settings: this.settings,
            stats: {
                ...this.stats,
                stationsVisited: Array.from(this.stats.stationsVisited),
                entitiesEncountered: Array.from(this.stats.entitiesEncountered),
                itemsCollected: Array.from(this.stats.itemsCollected),
                notesFound: Array.from(this.stats.notesFound)
            }
        };
    }
    
    fromJSON(data) {
        if (data.currentSlot !== undefined) this.currentSlot = data.currentSlot;
        if (data.settings) this.settings = { ...this.settings, ...data.settings };
        if (data.stats) {
            this.stats = { ...this.stats, ...data.stats };
            this.stats.stationsVisited = new Set(data.stats.stationsVisited || []);
            this.stats.entitiesEncountered = new Set(data.stats.entitiesEncountered || []);
            this.stats.itemsCollected = new Set(data.stats.itemsCollected || []);
            this.stats.notesFound = new Set(data.stats.notesFound || []);
        }
        this.applySettings();
        this.saveSettings();
        this.saveStats();
    }
}