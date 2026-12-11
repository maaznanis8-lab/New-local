/**
 * GameManager - Core game state and coordination
 * Manages difficulty, game states, score, and system coordination
 */
export class GameManager {
    constructor(app) {
        this.app = app;
        this.systems = {};
        this.initialized = false;
        
        // Game State Enum
        this.GAME_STATE = {
            MENU: 'menu',
            LOADING: 'loading',
            PLAYING: 'playing',
            PAUSED: 'paused',
            GAME_OVER: 'game_over',
            VICTORY: 'victory'
        };
        
        // Difficulty Enum
        this.DIFFICULTY = {
            EASY: 'easy',
            NORMAL: 'normal',
            HARD: 'hard',
            NIGHTMARE: 'nightmare'
        };
        
        // Current state
        this.state = this.GAME_STATE.MENU;
        this.difficulty = this.DIFFICULTY.NORMAL;
        this.score = 0;
        this.playTime = 0;
        this.stationIndex = 0;
        
        // Mumbai local stations (Western Line)
        this.stations = [
            { name: 'Churchgate', code: 'C', distance: 0, platformLength: 270 },
            { name: 'Marine Lines', code: 'MEL', distance: 2.1, platformLength: 270 },
            { name: 'Charni Road', code: 'CYR', distance: 3.8, platformLength: 270 },
            { name: 'Grant Road', code: 'GTR', distance: 5.2, platformLength: 270 },
            { name: 'Mumbai Central', code: 'BCT', distance: 7.1, platformLength: 400 },
            { name: 'Mahalaxmi', code: 'MX', distance: 9.3, platformLength: 270 },
            { name: 'Lower Parel', code: 'LP', distance: 11.0, platformLength: 270 },
            { name: 'Elphinstone Road', code: 'ELP', distance: 12.5, platformLength: 270 },
            { name: 'Dadar', code: 'DR', distance: 14.2, platformLength: 400 },
            { name: 'Bandra', code: 'BA', distance: 18.5, platformLength: 300 },
            { name: 'Andheri', code: 'ADH', distance: 25.1, platformLength: 350 },
            { name: 'Borivali', code: 'BOR', distance: 34.7, platformLength: 400 }
        ];
        
        // Difficulty multipliers
        this.difficultySettings = {
            [this.DIFFICULTY.EASY]: { horrorFrequency: 0.5, sanityDrain: 0.7, entityDamage: 0.5, batteryDrain: 0.7 },
            [this.DIFFICULTY.NORMAL]: { horrorFrequency: 1.0, sanityDrain: 1.0, entityDamage: 1.0, batteryDrain: 1.0 },
            [this.DIFFICULTY.HARD]: { horrorFrequency: 1.5, sanityDrain: 1.3, entityDamage: 1.5, batteryDrain: 1.3 },
            [this.DIFFICULTY.NIGHTMARE]: { horrorFrequency: 2.0, sanityDrain: 1.6, entityDamage: 2.0, batteryDrain: 1.6 }
        };
    }
    
    init(systems) {
        this.systems = systems;
        this.initialized = true;
        
        // Load saved settings
        if (this.systems.saveSystem) {
            const settings = this.systems.saveSystem.loadSettings();
            if (settings) {
                this.difficulty = settings.difficulty || this.DIFFICULTY.NORMAL;
            }
        }
        
        console.log('[GameManager] Initialized with difficulty:', this.difficulty);
    }
    
    start() {
        this.changeState(this.GAME_STATE.PLAYING);
        this.playTime = 0;
        this.score = 0;
        this.stationIndex = 0;
        
        if (this.systems.uiManager) {
            this.systems.uiManager.showScreen('in_game_hud');
        }
        
        console.log('[GameManager] Game started');
    }
    
    changeState(newState) {
        const oldState = this.state;
        this.state = newState;
        console.log(`[GameManager] State: ${oldState} -> ${newState}`);
        
        // Notify systems
        for (const system of Object.values(this.systems)) {
            if (system.onGameStateChange) {
                system.onGameStateChange(newState, oldState);
            }
        }
        
        // UI updates
        if (this.systems.uiManager) {
            switch (newState) {
                case this.GAME_STATE.PAUSED:
                    this.systems.uiManager.showScreen('pause');
                    break;
                case this.GAME_STATE.GAME_OVER:
                    this.systems.uiManager.showScreen('death');
                    break;
                case this.GAME_STATE.VICTORY:
                    this.systems.uiManager.showScreen('victory');
                    break;
                case this.GAME_STATE.MENU:
                    this.systems.uiManager.showScreen('main_menu');
                    break;
            }
        }
    }
    
    pause() {
        if (this.state === this.GAME_STATE.PLAYING) {
            this.changeState(this.GAME_STATE.PAUSED);
        }
    }
    
    resume() {
        if (this.state === this.GAME_STATE.PAUSED) {
            this.changeState(this.GAME_STATE.PLAYING);
        }
    }
    
    gameOver(reason) {
        this.changeState(this.GAME_STATE.GAME_OVER);
        if (this.systems.uiManager) {
            this.systems.uiManager.showDeathScreen(reason);
        }
    }
    
    victory() {
        this.changeState(this.GAME_STATE.VICTORY);
    }
    
    addScore(points) {
        const mult = this.getDifficultySetting('scoreMultiplier') || 1;
        this.score += Math.floor(points * mult);
        if (this.systems.uiManager) {
            this.systems.uiManager.updateScore(this.score);
        }
    }
    
    getDifficultySetting(key) {
        return this.difficultySettings[this.difficulty]?.[key];
    }
    
    setDifficulty(difficulty) {
        if (this.difficultySettings[difficulty]) {
            this.difficulty = difficulty;
            if (this.systems.saveSystem) {
                this.systems.saveSystem.saveSettings({ difficulty });
            }
        }
    }
    
    getCurrentStation() {
        return this.stations[this.stationIndex];
    }
    
    getNextStation() {
        return this.stations[this.stationIndex + 1];
    }
    
    advanceStation() {
        this.stationIndex = Math.min(this.stationIndex + 1, this.stations.length - 1);
        return this.getCurrentStation();
    }
    
    update(dt) {
        if (this.state !== this.GAME_STATE.PLAYING) return;
        
        this.playTime += dt;
        
        // Update all systems
        for (const system of Object.values(this.systems)) {
            if (system.update && system !== this) {
                system.update(dt);
            }
        }
    }
    
    // Serialization for saves
    toJSON() {
        return {
            state: this.state,
            difficulty: this.difficulty,
            score: this.score,
            playTime: this.playTime,
            stationIndex: this.stationIndex
        };
    }
    
    fromJSON(data) {
        this.state = data.state || this.GAME_STATE.MENU;
        this.difficulty = data.difficulty || this.DIFFICULTY.NORMAL;
        this.score = data.score || 0;
        this.playTime = data.playTime || 0;
        this.stationIndex = data.stationIndex || 0;
    }
}