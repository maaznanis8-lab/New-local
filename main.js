/**
 * main.js - Aakhri Local Entry Point
 * Initializes PlayCanvas application and bootstraps all game systems
 */
import { AssetLoader } from './AssetLoader.js';
import { GameManager } from './GameManager.js';
import { TrainSystem } from './TrainSystem.js';
import { PlayerController } from './PlayerController.js';
import { HorrorSystem } from './HorrorSystem.js';
import { SanitySystem } from './SanitySystem.js';
import { StationSystem } from './StationSystem.js';
import { FlashlightSystem } from './FlashlightSystem.js';
import { AudioManager } from './AudioManager.js';
import { SaveSystem } from './SaveSystem.js';
import { InputManager } from './InputManager.js';
import { UIManager } from './UIManager.js';

// Global references for debugging
window.AakhriLocal = {};

// Loading screen elements
const loadingScreen = document.getElementById('loading-screen');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const loadingAssets = document.getElementById('loading-assets');

function updateLoading(percent, text, asset = '') {
    if (loadingBar) loadingBar.style.width = percent + '%';
    if (loadingText) loadingText.textContent = text;
    if (loadingAssets && asset) loadingAssets.textContent = 'Loading: ' + asset;
}

// PlayCanvas Application
const canvas = document.getElementById('app-canvas');
const app = new pc.Application(canvas, {
    graphicsDeviceOptions: {
        alpha: false,
        antialias: true,
        preferWebGl2: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false
    },
    assetPrefix: '',
    scriptPrefix: '',
    resourcePrefix: ''
});

app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
window.addEventListener('resize', () => app.resizeCanvas());

// Store app globally for debugging
window.AakhriLocal.app = app;

// Initialize asset loader
const assetLoader = new AssetLoader(app, updateLoading);
window.AakhriLocal.assetLoader = assetLoader;

async function init() {
    try {
        updateLoading(5, 'Loading asset manifest...');
        
        // Load manifest first
        await assetLoader.loadManifest('assets/asset-manifest.json');
        
        updateLoading(10, 'Preloading critical assets...');
        
        // Preload critical models
        await assetLoader.preloadCritical([
            'emu_main', 'indian_main', 'brick', 'low_poly',
            'coal_car', 'tank_car', 'station_platform',
            'ghost_character', 'ghost_woman', 'monster_creature',
            'haunted_house', 'victorian_mansion'
        ]);
        
        updateLoading(40, 'Initializing game systems...');
        
        // Initialize core systems
        const gameManager = new GameManager(app);
        const trainSystem = new TrainSystem(app, assetLoader);
        const playerController = new PlayerController(app, assetLoader);
        const horrorSystem = new HorrorSystem(app, assetLoader);
        const sanitySystem = new SanitySystem(app);
        const stationSystem = new StationSystem(app, assetLoader);
        const flashlightSystem = new FlashlightSystem(app);
        const audioManager = new AudioManager(app);
        const saveSystem = new SaveSystem(app);
        const inputManager = new InputManager(app);
        const uiManager = new UIManager(app);
        
        // Store globally
        window.AakhriLocal.gameManager = gameManager;
        window.AakhriLocal.trainSystem = trainSystem;
        window.AakhriLocal.playerController = playerController;
        window.AakhriLocal.horrorSystem = horrorSystem;
        window.AakhriLocal.sanitySystem = sanitySystem;
        window.AakhriLocal.stationSystem = stationSystem;
        window.AakhriLocal.flashlightSystem = flashlightSystem;
        window.AakhriLocal.audioManager = audioManager;
        window.AakhriLocal.saveSystem = saveSystem;
        window.AakhriLocal.inputManager = inputManager;
        window.AakhriLocal.uiManager = uiManager;
        
        // Wire systems together
        gameManager.init({
            trainSystem, playerController, horrorSystem, sanitySystem,
            stationSystem, flashlightSystem, audioManager, saveSystem,
            inputManager, uiManager, assetLoader
        });
        
        trainSystem.init(gameManager);
        playerController.init(gameManager);
        horrorSystem.init(gameManager);
        sanitySystem.init(gameManager);
        stationSystem.init(gameManager);
        flashlightSystem.init(gameManager);
        audioManager.init(gameManager);
        saveSystem.init(gameManager);
        inputManager.init(gameManager);
        uiManager.init(gameManager);
        
        updateLoading(80, 'Loading remaining assets...');
        
        // Load remaining assets in background
        assetLoader.loadAllRemaining().then(() => {
            updateLoading(100, 'Ready!');
            setTimeout(() => {
                if (loadingScreen) loadingScreen.classList.add('hidden');
                gameManager.start();
            }, 500);
        });
        
        // Start render loop
        app.start();
        
    } catch (err) {
        console.error('Failed to initialize:', err);
        if (loadingText) {
            loadingText.textContent = 'Error: ' + err.message;
            loadingText.style.color = '#c0392b';
        }
    }
}

// Handle page visibility for mobile
document.addEventListener('visibilitychange', () => {
    if (document.hidden && app) {
        app.pause();
    } else if (app) {
        app.resume();
    }
});

// Prevent pull-to-refresh on mobile
document.body.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

init();