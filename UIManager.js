// Aakhri Local - UI Manager
// Handles all UI screens, HUD, menus, and overlays

export const UI_SCREEN = {
    MAIN_MENU: 'main_menu',
    NEW_GAME: 'new_game',
    LOAD_GAME: 'load_game',
    SETTINGS: 'settings',
    PAUSE: 'pause',
    IN_GAME_HUD: 'in_game_hud',
    INVENTORY: 'inventory',
    MAP: 'map',
    JOURNAL: 'journal',
    DEATH: 'death',
    VICTORY: 'victory',
    CREDITS: 'credits'
};

export class UIManager {
    constructor(app, gameManager) {
        this.app = app;
        this.gameManager = gameManager;

        this.currentScreen = UI_SCREEN.MAIN_MENU;
        this.previousScreen = null;
        this.screenStack = [];

        // UI Elements
        this.elements = {};
        this.hudElements = {};

        // Animation
        this.animations = {};

        // Mobile detection
        this.isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent);
    }

    async init() {
        this.createMainMenu();
        this.createHUD();
        this.createPauseMenu();
        this.createDeathScreen();
        this.createVictoryScreen();
        this.createInventoryScreen();
        this.createMapScreen();
        this.createJournalScreen();
        this.createSettingsScreen();
        this.createNewGameScreen();
        this.createLoadGameScreen();
        this.createCreditsScreen();

        // Show main menu initially
        this.showScreen(UI_SCREEN.MAIN_MENU);

        // Setup resize handler
        window.addEventListener('resize', () => this.onResize());
    }

    createElement(tag, className, parent, innerHTML) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (innerHTML) el.innerHTML = innerHTML;
        if (parent) parent.appendChild(el);
        return el;
    }

    // ===== MAIN MENU =====
    createMainMenu() {
        const container = this.createElement('div', 'ui-screen main-menu', document.body);
        this.elements.mainMenu = container;

        container.innerHTML = `
            <div class="menu-background">
                <div class="menu-particles"></div>
                <div class="menu-fog"></div>
            </div>
            <div class="menu-content">
                <div class="logo">
                    <h1>आखरी लोकल</h1>
                    <span class="subtitle">AAKHRI LOCAL</span>
                </div>
                <div class="menu-buttons">
                    <button id="btn-new-game" class="menu-btn primary">New Game</button>
                    <button id="btn-load-game" class="menu-btn">Load Game</button>
                    <button id="btn-settings" class="menu-btn">Settings</button>
                    <button id="btn-credits" class="menu-btn">Credits</button>
                    <button id="btn-quit" class="menu-btn danger">Quit</button>
                </div>
                <div class="menu-footer">
                    <span class="version">v1.0.0</span>
                    <span class="warning">Mumbai Local Horror Experience</span>
                </div>
            </div>
        `;

        // Event listeners
        container.querySelector('#btn-new-game').onclick = () => this.showScreen(UI_SCREEN.NEW_GAME);
        container.querySelector('#btn-load-game').onclick = () => this.showScreen(UI_SCREEN.LOAD_GAME);
        container.querySelector('#btn-settings').onclick = () => this.showScreen(UI_SCREEN.SETTINGS);
        container.querySelector('#btn-credits').onclick = () => this.showScreen(UI_SCREEN.CREDITS);
        container.querySelector('#btn-quit').onclick = () => this.quitGame();

        this.addScreenStyles('main-menu', `
            .main-menu { position: fixed; inset: 0; z-index: 100; display: flex; flex-direction: column; }
            .menu-background { position: absolute; inset: 0; background: linear-gradient(180deg, #0a0505 0%, #1a0a0a 50%, #050510 100%); overflow: hidden; }
            .menu-particles { position: absolute; inset: 0; background-image: radial-gradient(1px 1px at 20% 30%, #331111, transparent), radial-gradient(1px 1px at 80% 70%, #113311, transparent), radial-gradient(1px 1px at 40% 80%, #111133, transparent); background-size: 200px 200px; animation: float 20s linear infinite; opacity: 0.5; }
            .menu-fog { position: absolute; inset: 0; background: linear-gradient(90deg, transparent 0%, rgba(20,0,0,0.3) 50%, transparent 100%); animation: fogMove 10s ease-in-out infinite; }
            @keyframes float { 0% { transform: translate(0,0); } 100% { transform: translate(-200px,-200px); } }
            @keyframes fogMove { 0%,100% { opacity: 0.3; } 50% { opacity: 0.6; } }
            .menu-content { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px; }
            .logo { text-align: center; margin-bottom: 40px; }
            .logo h1 { font-family: 'Noto Serif', serif; font-size: clamp(2rem, 8vw, 4rem); color: #cc2222; text-shadow: 0 0 20px #cc2222, 0 0 40px #880000; margin: 0; letter-spacing: 0.1em; animation: pulse 3s ease-in-out infinite; }
            .logo .subtitle { font-family: 'Courier New', monospace; font-size: clamp(0.7rem, 2vw, 1rem); color: #884444; letter-spacing: 0.3em; margin-top: 10px; }
            @keyframes pulse { 0%,100% { text-shadow: 0 0 20px #cc2222, 0 0 40px #880000; } 50% { text-shadow: 0 0 30px #ff4444, 0 0 60px #cc0000; } }
            .menu-buttons { display: flex; flex-direction: column; gap: 15px; width: 100%; max-width: 300px; }
            .menu-btn { padding: 15px 30px; font-family: 'Courier New', monospace; font-size: 1rem; letter-spacing: 0.1em; border: 2px solid #441111; background: linear-gradient(180deg, #2a0a0a 0%, #1a0505 100%); color: #dd8888; cursor: pointer; transition: all 0.2s; position: relative; overflow: hidden; }
            .menu-btn::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, #cc2222 0%, #880000 100%); opacity: 0; transition: opacity 0.2s; }
            .menu-btn:hover { color: #fff; border-color: #cc2222; }
            .menu-btn:hover::before { opacity: 0.3; }
            .menu-btn:active { transform: scale(0.98); }
            .menu-btn.primary { border-color: #cc2222; color: #ffaaaa; }
            .menu-btn.primary::before { opacity: 0.2; }
            .menu-btn.danger { border-color: #440000; color: #aa4444; margin-top: 20px; }
            .menu-footer { position: absolute; bottom: 20px; left: 0; right: 0; display: flex; justify-content: space-between; padding: 0 20px; font-family: 'Courier New', monospace; font-size: 0.7rem; color: #663333; }
        `);
    }

    // ===== HUD =====
    createHUD() {
        const container = this.createElement('div', 'ui-screen hud', document.body);
        this.elements.hud = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="hud-top">
                <div class="station-info">
                    <span class="line-indicator" id="hud-line">Western Line</span>
                    <span class="station-name" id="hud-station">Churchgate</span>
                    <span class="next-station" id="hud-next">Next: Marine Lines</span>
                </div>
                <div class="score-time">
                    <span class="score" id="hud-score">Score: 0</span>
                    <span class="time" id="hud-time">00:00</span>
                </div>
            </div>

            <div class="hud-bottom">
                <div class="health-sanity">
                    <div class="stat-bar health">
                        <div class="stat-icon">❤</div>
                        <div class="stat-fill-container">
                            <div class="stat-fill" id="hud-health-fill"></div>
                            <div class="stat-fill-damage" id="hud-health-damage"></div>
                        </div>
                        <span class="stat-value" id="hud-health">100</span>
                    </div>
                    <div class="stat-bar sanity">
                        <div class="stat-icon">🧠</div>
                        <div class="stat-fill-container">
                            <div class="stat-fill" id="hud-sanity-fill"></div>
                            <div class="stat-fill-damage" id="hud-sanity-damage"></div>
                        </div>
                        <span class="stat-value" id="hud-sanity">100</span>
                    </div>
                </div>

                <div class="flashlight-hud">
                    <div class="flashlight-icon" id="hud-flashlight-icon">🔦</div>
                    <div class="battery-container">
                        <div class="battery-fill" id="hud-battery-fill"></div>
                    </div>
                    <span class="battery-text" id="hud-battery">100%</span>
                </div>
            </div>

            <div class="hud-center">
                <div class="crosshair" id="hud-crosshair">+</div>
                <div class="interaction-prompt" id="hud-interaction" style="display: none;"></div>
                <div class="objective" id="hud-objective" style="display: none;"></div>
            </div>

            <div class="hud-right">
                <div class="inventory-quick" id="hud-quick-inventory"></div>
                <div class="train-speed" id="hud-train-speed">
                    <span class="speed-label">SPEED</span>
                    <span class="speed-value" id="hud-speed-value">0</span>
                    <span class="speed-unit">km/h</span>
                    <div class="speed-bar"><div class="speed-fill" id="hud-speed-fill"></div></div>
                </div>
            </div>
        `;

        this.hudElements = {
            line: container.querySelector('#hud-line'),
            station: container.querySelector('#hud-station'),
            nextStation: container.querySelector('#hud-next'),
            score: container.querySelector('#hud-score'),
            time: container.querySelector('#hud-time'),
            healthFill: container.querySelector('#hud-health-fill'),
            healthDamage: container.querySelector('#hud-health-damage'),
            healthValue: container.querySelector('#hud-health'),
            sanityFill: container.querySelector('#hud-sanity-fill'),
            sanityDamage: container.querySelector('#hud-sanity-damage'),
            sanityValue: container.querySelector('#hud-sanity'),
            flashlightIcon: container.querySelector('#hud-flashlight-icon'),
            batteryFill: container.querySelector('#hud-battery-fill'),
            batteryText: container.querySelector('#hud-battery'),
            crosshair: container.querySelector('#hud-crosshair'),
            interaction: container.querySelector('#hud-interaction'),
            objective: container.querySelector('#hud-objective'),
            quickInventory: container.querySelector('#hud-quick-inventory'),
            speedValue: container.querySelector('#hud-speed-value'),
            speedFill: container.querySelector('#hud-speed-fill')
        };

        this.addScreenStyles('hud', `
            .hud { position: fixed; inset: 0; z-index: 50; pointer-events: none; font-family: 'Courier New', monospace; }
            .hud-top { position: absolute; top: 15px; left: 15px; right: 15px; display: flex; justify-content: space-between; }
            .station-info { text-align: left; }
            .line-indicator { display: inline-block; padding: 4px 10px; background: rgba(200,30,30,0.8); color: #fff; font-size: 0.7rem; letter-spacing: 0.1em; border-radius: 3px; margin-bottom: 4px; }
            .station-name { display: block; font-size: 1.2rem; color: #ffdddd; text-shadow: 0 0 10px #cc2222; }
            .next-station { display: block; font-size: 0.7rem; color: #aa8888; margin-top: 2px; }
            .score-time { text-align: right; }
            .score { display: block; font-size: 1.5rem; color: #ffdddd; text-shadow: 0 0 10px #ccaa22; }
            .time { display: block; font-size: 1rem; color: #aa8888; }
            .hud-bottom { position: absolute; bottom: 15px; left: 15px; right: 15px; display: flex; justify-content: space-between; align-items: flex-end; }
            .health-sanity { display: flex; gap: 15px; }
            .stat-bar { display: flex; align-items: center; gap: 10px; min-width: 200px; }
            .stat-icon { font-size: 1.2rem; }
            .stat-fill-container { flex: 1; height: 20px; background: rgba(0,0,0,0.7); border: 2px solid #441111; border-radius: 10px; overflow: hidden; position: relative; }
            .stat-fill { height: 100%; border-radius: 8px; transition: width 0.3s, background 0.3s; }
            .stat-bar.health .stat-fill { background: linear-gradient(90deg, #cc2222 0%, #ff4444 100%); }
            .stat-bar.sanity .stat-fill { background: linear-gradient(90deg, #2288cc 0%, #44aaff 100%); }
            .stat-fill-damage { position: absolute; top: 0; height: 100%; background: repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px); pointer-events: none; opacity: 0; transition: opacity 0.3s; }
            .stat-value { width: 45px; text-align: right; font-size: 1rem; color: #ffdddd; }
            .flashlight-hud { display: flex; align-items: center; gap: 10px; background: rgba(0,0,0,0.7); padding: 10px 15px; border: 2px solid #441111; border-radius: 10px; }
            .flashlight-icon { font-size: 1.5rem; transition: all 0.3s; }
            .flashlight-icon.on { color: #ffff88; text-shadow: 0 0 10px #ffff44; }
            .flashlight-icon.off { color: #664444; }
            .battery-container { width: 80px; height: 16px; background: rgba(0,0,0,0.7); border: 2px solid #441111; border-radius: 8px; overflow: hidden; position: relative; }
            .battery-container::after { content: ''; position: absolute; right: -4px; top: 50%; transform: translateY(-50%); width: 4px; height: 8px; background: #441111; border-radius: 0 2px 2px 0; }
            .battery-fill { height: 100%; background: linear-gradient(90deg, #22cc44 0%, #44ff66 50%, #ffcc22 75%, #cc2222 100%); transition: width 0.3s; }
            .battery-text { width: 50px; text-align: left; font-size: 0.8rem; color: #dddd88; }
            .hud-center { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; }
            .crosshair { font-size: 1.5rem; color: rgba(255,200,200,0.5); text-shadow: 0 0 5px #cc2222; pointer-events: none; }
            .interaction-prompt { margin-top: 30px; padding: 10px 20px; background: rgba(0,0,0,0.8); border: 2px solid #cc2222; border-radius: 5px; color: #ffaaaa; font-size: 0.9rem; animation: blink 1.5s ease-in-out infinite; }
            @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
            .objective { margin-top: 60px; padding: 15px 25px; background: rgba(20,0,0,0.9); border: 2px solid #441111; border-radius: 5px; color: #ddaaaa; font-size: 0.85rem; max-width: 400px; }
            .hud-right { position: absolute; bottom: 15px; right: 15px; display: flex; flex-direction: column; gap: 15px; align-items: flex-end; }
            .inventory-quick { display: flex; gap: 5px; }
            .inv-slot { width: 50px; height: 50px; background: rgba(0,0,0,0.7); border: 2px solid #441111; border-radius: 5px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
            .inv-slot.active { border-color: #cc2222; box-shadow: 0 0 10px #cc2222; }
            .train-speed { background: rgba(0,0,0,0.7); border: 2px solid #441111; border-radius: 10px; padding: 15px; min-width: 150px; text-align: center; }
            .speed-label { display: block; font-size: 0.7rem; color: #886666; letter-spacing: 0.2em; margin-bottom: 5px; }
            .speed-value { font-size: 2rem; color: #ffdddd; font-weight: bold; }
            .speed-unit { font-size: 0.7rem; color: #886666; }
            .speed-bar { height: 6px; background: rgba(0,0,0,0.5); border-radius: 3px; margin-top: 8px; overflow: hidden; }
            .speed-fill { height: 100%; background: linear-gradient(90deg, #22cc44 0%, #ffcc22 70%, #cc2222 100%); width: 0%; transition: width 0.2s; }
        `);
    }

    // ===== PAUSE MENU =====
    createPauseMenu() {
        const container = this.createElement('div', 'ui-screen pause-menu', document.body);
        this.elements.pauseMenu = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="pause-overlay"></div>
            <div class="pause-panel">
                <h2>PAUSED</h2>
                <div class="pause-buttons">
                    <button id="pause-resume" class="pause-btn">Resume</button>
                    <button id="pause-save" class="pause-btn">Save Game</button>
                    <button id="pause-load" class="pause-btn">Load Game</button>
                    <button id="pause-settings" class="pause-btn">Settings</button>
                    <button id="pause-main-menu" class="pause-btn danger">Main Menu</button>
                </div>
            </div>
        `;

        container.querySelector('#pause-resume').onclick = () => this.resumeGame();
        container.querySelector('#pause-save').onclick = () => this.showScreen(UI_SCREEN.LOAD_GAME); // Reuse load screen for save
        container.querySelector('#pause-load').onclick = () => this.showScreen(UI_SCREEN.LOAD_GAME);
        container.querySelector('#pause-settings').onclick = () => this.showScreen(UI_SCREEN.SETTINGS);
        container.querySelector('#pause-main-menu').onclick = () => this.confirmMainMenu();

        this.addScreenStyles('pause-menu', `
            .pause-menu { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; }
            .pause-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(5px); }
            .pause-panel { position: relative; background: linear-gradient(180deg, #1a0505 0%, #0a0202 100%); border: 2px solid #441111; border-radius: 10px; padding: 40px; min-width: 300px; text-align: center; box-shadow: 0 0 30px rgba(200,30,30,0.3); }
            .pause-panel h2 { font-family: 'Courier New', monospace; color: #cc2222; letter-spacing: 0.2em; margin: 0 0 30px; font-size: 1.5rem; }
            .pause-buttons { display: flex; flex-direction: column; gap: 15px; }
            .pause-btn { padding: 12px 24px; font-family: 'Courier New', monospace; font-size: 1rem; letter-spacing: 0.1em; border: 2px solid #441111; background: linear-gradient(180deg, #2a0a0a 0%, #1a0505 100%); color: #dd8888; cursor: pointer; transition: all 0.2s; }
            .pause-btn:hover { color: #fff; border-color: #cc2222; background: linear-gradient(180deg, #3a0a0a 0%, #2a0505 100%); }
            .pause-btn.danger { border-color: #440000; color: #aa4444; margin-top: 10px; }
        `);
    }

    // ===== DEATH SCREEN =====
    createDeathScreen() {
        const container = this.createElement('div', 'ui-screen death-screen', document.body);
        this.elements.deathScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="death-overlay"></div>
            <div class="death-panel">
                <div class="death-icon">☠</div>
                <h2>आप मर गए</h2>
                <h3>YOU DIED</h3>
                <div class="death-stats">
                    <div class="death-stat"><span class="stat-label">Station Reached</span><span class="stat-value" id="death-station">Churchgate</span></div>
                    <div class="death-stat"><span class="stat-label">Time Survived</span><span class="stat-value" id="death-time">00:00</span></div>
                    <div class="death-stat"><span class="stat-label">Final Score</span><span class="stat-value" id="death-score">0</span></div>
                    <div class="death-stat"><span class="stat-label">Cause of Death</span><span class="stat-value" id="death-cause">Unknown</span></div>
                </div>
                <div class="death-buttons">
                    <button id="death-retry" class="death-btn primary">Retry Station</button>
                    <button id="death-load" class="death-btn">Load Game</button>
                    <button id="death-main-menu" class="death-btn danger">Main Menu</button>
                </div>
            </div>
        `;

        container.querySelector('#death-retry').onclick = () => this.retryStation();
        container.querySelector('#death-load').onclick = () => this.showScreen(UI_SCREEN.LOAD_GAME);
        container.querySelector('#death-main-menu').onclick = () => this.returnToMainMenu();

        this.addScreenStyles('death-screen', `
            .death-screen { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; }
            .death-overlay { position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(100,0,0,0.5) 0%, rgba(0,0,0,0.95) 70%); animation: deathFade 1s ease-out; }
            @keyframes deathFade { from { opacity: 0; } to { opacity: 1; } }
            .death-panel { position: relative; text-align: center; animation: deathSlide 0.8s ease-out; }
            @keyframes deathSlide { from { opacity: 0; transform: translateY(50px) scale(0.9); } to { opacity: 1; transform: translateY(0) scale(1); } }
            .death-icon { font-size: 4rem; margin-bottom: 10px; animation: deathPulse 1.5s ease-in-out infinite; }
            @keyframes deathPulse { 0%,100% { transform: scale(1); color: #cc2222; } 50% { transform: scale(1.1); color: #ff4444; } }
            .death-panel h2 { font-family: 'Noto Serif', serif; font-size: 2.5rem; color: #cc2222; text-shadow: 0 0 20px #cc2222; margin: 0 0 5px; }
            .death-panel h3 { font-family: 'Courier New', monospace; font-size: 1.5rem; color: #ff6666; letter-spacing: 0.2em; margin: 0 0 30px; }
            .death-stats { background: rgba(0,0,0,0.7); border: 2px solid #441111; border-radius: 10px; padding: 20px; margin-bottom: 30px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
            .death-stat { display: flex; flex-direction: column; align-items: center; }
            .stat-label { font-family: 'Courier New', monospace; font-size: 0.7rem; color: #886666; letter-spacing: 0.1em; margin-bottom: 5px; }
            .stat-value { font-size: 1.2rem; color: #ffdddd; }
            .death-buttons { display: flex; flex-direction: column; gap: 15px; }
            .death-btn { padding: 15px 30px; font-family: 'Courier New', monospace; font-size: 1rem; letter-spacing: 0.1em; border: 2px solid #441111; background: linear-gradient(180deg, #2a0a0a 0%, #1a0505 100%); color: #dd8888; cursor: pointer; transition: all 0.2s; }
            .death-btn:hover { color: #fff; border-color: #cc2222; }
            .death-btn.primary { border-color: #cc2222; color: #ffaaaa; }
            .death-btn.danger { border-color: #440000; color: #aa4444; }
        `);
    }

    // ===== VICTORY SCREEN =====
    createVictoryScreen() {
        const container = this.createElement('div', 'ui-screen victory-screen', document.body);
        this.elements.victoryScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="victory-overlay"></div>
            <div class="victory-panel">
                <div class="victory-icon">★</div>
                <h2>सुरक्षित आगमन</h2>
                <h3>SAFE ARRIVAL</h3>
                <p class="victory-message">You have survived the last local...</p>
                <div class="victory-stats">
                    <div class="victory-stat"><span class="stat-label">Final Score</span><span class="stat-value" id="victory-score">0</span></div>
                    <div class="victory-stat"><span class="stat-label">Total Time</span><span class="stat-value" id="victory-time">00:00</span></div>
                    <div class="victory-stat"><span class="stat-label">Sanity Remaining</span><span class="stat-value" id="victory-sanity">100%</span></div>
                    <div class="victory-stat"><span class="stat-label">Difficulty</span><span class="stat-value" id="victory-difficulty">Normal</span></div>
                </div>
                <div class="victory-buttons">
                    <button id="victory-continue" class="victory-btn primary">New Game+</button>
                    <button id="victory-main-menu" class="victory-btn">Main Menu</button>
                </div>
            </div>
        `;

        container.querySelector('#victory-continue').onclick = () => this.newGamePlus();
        container.querySelector('#victory-main-menu').onclick = () => this.returnToMainMenu();

        this.addScreenStyles('victory-screen', `
            .victory-screen { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; }
            .victory-overlay { position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(0,50,0,0.3) 0%, rgba(0,0,0,0.9) 70%); animation: victoryFade 2s ease-out; }
            @keyframes victoryFade { from { opacity: 0; } to { opacity: 1; } }
            .victory-panel { position: relative; text-align: center; background: linear-gradient(180deg, #0a1a0a 0%, #050a05 100%); border: 2px solid #114411; border-radius: 10px; padding: 50px; min-width: 350px; animation: victorySlide 1s ease-out; box-shadow: 0 0 40px rgba(30,200,30,0.2); }
            @keyframes victorySlide { from { opacity: 0; transform: translateY(50px) scale(0.9); } to { opacity: 1; transform: translateY(0) scale(1); } }
            .victory-icon { font-size: 4rem; color: #44cc44; text-shadow: 0 0 20px #44cc44; margin-bottom: 10px; animation: victorySpin 10s linear infinite; }
            @keyframes victorySpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            .victory-panel h2 { font-family: 'Noto Serif', serif; font-size: 2.5rem; color: #44cc44; text-shadow: 0 0 20px #44cc44; margin: 0 0 5px; }
            .victory-panel h3 { font-family: 'Courier New', monospace; font-size: 1.5rem; color: #88ff88; letter-spacing: 0.2em; margin: 0 0 10px; }
            .victory-message { color: #aaddaa; font-size: 1rem; margin-bottom: 30px; font-style: italic; }
            .victory-stats { background: rgba(0,0,0,0.5); border: 2px solid #114411; border-radius: 10px; padding: 20px; margin-bottom: 30px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
            .victory-stat { display: flex; flex-direction: column; align-items: center; }
            .victory-buttons { display: flex; flex-direction: column; gap: 15px; }
            .victory-btn { padding: 15px 30px; font-family: 'Courier New', monospace; font-size: 1rem; letter-spacing: 0.1em; border: 2px solid #114411; background: linear-gradient(180deg, #0a2a0a 0%, #051a05 100%); color: #88ff88; cursor: pointer; transition: all 0.2s; }
            .victory-btn:hover { color: #fff; border-color: #44cc44; background: linear-gradient(180deg, #0a3a0a 0%, #052a05 100%); }
            .victory-btn.primary { border-color: #44cc44; color: #aaffaa; }
        `);
    }

    // ===== INVENTORY SCREEN =====
    createInventoryScreen() {
        const container = this.createElement('div', 'ui-screen inventory-screen', document.body);
        this.elements.inventoryScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="inventory-overlay"></div>
            <div class="inventory-panel">
                <div class="inventory-header">
                    <h2>INVENTORY</h2>
                    <button id="inv-close" class="inventory-close">×</button>
                </div>
                <div class="inventory-tabs">
                    <button class="inv-tab active" data-tab="items">Items</button>
                    <button class="inv-tab" data-tab="notes">Notes</button>
                    <button class="inv-tab" data-tab="photos">Photos</button>
                </div>
                <div class="inventory-content">
                    <div class="inv-tab-panel active" id="inv-items">
                        <div class="inventory-grid" id="inv-grid"></div>
                        <div class="item-detail" id="inv-detail" style="display: none;"></div>
                    </div>
                    <div class="inv-tab-panel" id="inv-notes">
                        <div class="notes-list" id="notes-list"></div>
                    </div>
                    <div class="inv-tab-panel" id="inv-photos">
                        <div class="photos-grid" id="photos-grid"></div>
                    </div>
                </div>
            </div>
        `;

        container.querySelector('#inv-close').onclick = () => this.hideScreen(UI_SCREEN.INVENTORY);
        container.querySelectorAll('.inv-tab').forEach(btn => {
            btn.onclick = () => this.switchInventoryTab(btn.dataset.tab);
        });

        this.addScreenStyles('inventory-screen', `
            .inventory-screen { position: fixed; inset: 0; z-index: 150; display: flex; align-items: center; justify-content: center; }
            .inventory-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(3px); }
            .inventory-panel { position: relative; width: 90%; max-width: 800px; height: 85%; max-height: 700px; background: linear-gradient(180deg, #1a0505 0%, #0a0202 100%); border: 2px solid #441111; border-radius: 10px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 0 40px rgba(200,30,30,0.2); }
            .inventory-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #331111; }
            .inventory-header h2 { font-family: 'Courier New', monospace; color: #cc2222; letter-spacing: 0.2em; margin: 0; }
            .inventory-close { width: 40px; height: 40px; border: none; background: rgba(200,30,30,0.2); color: #cc2222; font-size: 1.5rem; border-radius: 50%; cursor: pointer; transition: all 0.2s; }
            .inventory-close:hover { background: rgba(200,30,30,0.5); }
            .inventory-tabs { display: flex; border-bottom: 1px solid #331111; }
            .inv-tab { flex: 1; padding: 15px; border: none; background: transparent; font-family: 'Courier New', monospace; color: #886666; cursor: pointer; transition: all 0.2s; border-bottom: 3px solid transparent; }
            .inv-tab:hover { color: #dd8888; }
            .inv-tab.active { color: #cc2222; border-bottom-color: #cc2222; }
            .inventory-content { flex: 1; overflow-y: auto; padding: 20px; }
            .inv-tab-panel { display: none; }
            .inv-tab-panel.active { display: block; animation: fadeIn 0.2s; }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            .inventory-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap: 10px; }
            .inv-slot { aspect-ratio: 1; background: rgba(0,0,0,0.5); border: 2px solid #331111; border-radius: 5px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; position: relative; }
            .inv-slot:hover { border-color: #cc2222; }
            .inv-slot.selected { border-color: #cc2222; box-shadow: 0 0 10px #cc2222; }
            .inv-slot.empty { opacity: 0.3; }
            .inv-slot-icon { font-size: 2rem; margin-bottom: 5px; }
            .inv-slot-name { font-size: 0.7rem; text-align: center; color: #ddaaaa; }
            .inv-slot-quantity { position: absolute; bottom: 2px; right: 4px; font-size: 0.6rem; color: #ffcc44; background: rgba(0,0,0,0.7); padding: 1px 4px; border-radius: 3px; }
            .item-detail { margin-top: 20px; padding: 20px; background: rgba(0,0,0,0.5); border: 2px solid #331111; border-radius: 5px; }
            .notes-list { display: flex; flex-direction: column; gap: 10px; }
            .note-entry { padding: 15px; background: rgba(0,0,0,0.5); border: 1px solid #331111; border-radius: 5px; border-left: 3px solid #cc2222; }
            .note-date { font-family: 'Courier New', monospace; font-size: 0.7rem; color: #886666; margin-bottom: 5px; }
            .note-text { color: #ddaaaa; line-height: 1.5; }
            .photos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px; }
            .photo-slot { aspect-ratio: 4/3; background: rgba(0,0,0,0.5); border: 2px solid #331111; border-radius: 5px; overflow: hidden; position: relative; }
            .photo-slot img { width: 100%; height: 100%; object-fit: cover; }
        `);
    }

    // ===== MAP SCREEN =====
    createMapScreen() {
        const container = this.createElement('div', 'ui-screen map-screen', document.body);
        this.elements.mapScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="map-overlay"></div>
            <div class="map-panel">
                <div class="map-header">
                    <h2>LINE MAP</h2>
                    <select id="map-line-select">
                        <option value="western">Western Line</option>
                        <option value="central">Central Line</option>
                        <option value="harbour">Harbour Line</option>
                    </select>
                    <button id="map-close" class="map-close">×</button>
                </div>
                <div class="map-content">
                    <div class="map-stations" id="map-stations"></div>
                    <div class="map-legend">
                        <div class="legend-item"><span class="legend-dot current"></span>Current Station</div>
                        <div class="legend-item"><span class="legend-dot visited"></span>Visited</div>
                        <div class="legend-item"><span class="legend-dot upcoming"></span>Upcoming</div>
                        <div class="legend-item"><span class="legend-dot danger"></span>Danger Zone</div>
                    </div>
                </div>
            </div>
        `;

        container.querySelector('#map-close').onclick = () => this.hideScreen(UI_SCREEN.MAP);
        container.querySelector('#map-line-select').onchange = (e) => this.updateMapLine(e.target.value);

        this.addScreenStyles('map-screen', `
            .map-screen { position: fixed; inset: 0; z-index: 150; display: flex; align-items: center; justify-content: center; }
            .map-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(3px); }
            .map-panel { position: relative; width: 90%; max-width: 600px; height: 85%; max-height: 700px; background: linear-gradient(180deg, #1a0505 0%, #0a0202 100%); border: 2px solid #441111; border-radius: 10px; display: flex; flex-direction: column; overflow: hidden; }
            .map-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #331111; }
            .map-header h2 { font-family: 'Courier New', monospace; color: #cc2222; letter-spacing: 0.2em; margin: 0; }
            .map-header select { padding: 8px 12px; background: rgba(0,0,0,0.5); border: 1px solid #441111; color: #dd8888; font-family: 'Courier New', monospace; border-radius: 3px; }
            .map-close { width: 40px; height: 40px; border: none; background: rgba(200,30,30,0.2); color: #cc2222; font-size: 1.5rem; border-radius: 50%; cursor: pointer; }
            .map-content { flex: 1; overflow-y: auto; padding: 20px; }
            .map-stations { display: flex; flex-direction: column; gap: 8px; }
            .map-station { display: flex; align-items: center; gap: 15px; padding: 12px 15px; background: rgba(0,0,0,0.3); border: 1px solid #331111; border-radius: 5px; transition: all 0.2s; }
            .map-station:hover { border-color: #552222; background: rgba(200,30,30,0.1); }
            .map-station.current { border-color: #cc2222; background: rgba(200,30,30,0.2); }
            .map-station.danger { border-color: #aa0000; background: rgba(200,0,0,0.1); animation: dangerPulse 1s ease-in-out infinite; }
            @keyframes dangerPulse { 0%,100% { box-shadow: 0 0 5px rgba(200,0,0,0.3); } 50% { box-shadow: 0 0 15px rgba(200,0,0,0.6); } }
            .station-marker { width: 16px; height: 16px; border-radius: 50%; border: 2px solid #441111; flex-shrink: 0; }
            .station-marker.current { background: #cc2222; border-color: #ff4444; box-shadow: 0 0 10px #cc2222; }
            .station-marker.visited { background: #448844; border-color: #66aa66; }
            .station-marker.upcoming { background: transparent; border-color: #664444; }
            .station-marker.danger { background: #aa0000; border-color: #ff2222; }
            .station-name { flex: 1; font-family: 'Courier New', monospace; color: #ddaaaa; }
            .station-distance { font-size: 0.8rem; color: #886666; font-family: 'Courier New', monospace; }
            .map-legend { display: flex; gap: 20px; padding-top: 20px; border-top: 1px solid #331111; justify-content: center; flex-wrap: wrap; }
            .legend-item { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: #aa8888; font-family: 'Courier New', monospace; }
            .legend-dot { width: 12px; height: 12px; border-radius: 50%; border: 2px solid; }
            .legend-dot.current { background: #cc2222; border-color: #ff4444; }
            .legend-dot.visited { background: #448844; border-color: #66aa66; }
            .legend-dot.upcoming { background: transparent; border-color: #664444; }
            .legend-dot.danger { background: #aa0000; border-color: #ff2222; }
        `);
    }

    // ===== JOURNAL SCREEN =====
    createJournalScreen() {
        const container = this.createElement('div', 'ui-screen journal-screen', document.body);
        this.elements.journalScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="journal-overlay"></div>
            <div class="journal-panel">
                <div class="journal-header">
                    <h2>JOURNAL</h2>
                    <button id="journal-close" class="journal-close">×</button>
                </div>
                <div class="journal-book">
                    <div class="journal-pages">
                        <div class="journal-page left" id="journal-page-left"></div>
                        <div class="journal-page right" id="journal-page-right"></div>
                    </div>
                    <div class="journal-nav">
                        <button id="journal-prev">← Previous</button>
                        <span id="journal-page-num">1 / 1</span>
                        <button id="journal-next">Next →</button>
                    </div>
                </div>
            </div>
        `;

        container.querySelector('#journal-close').onclick = () => this.hideScreen(UI_SCREEN.JOURNAL);
        container.querySelector('#journal-prev').onclick = () => this.journalPrevPage();
        container.querySelector('#journal-next').onclick = () => this.journalNextPage();

        this.addScreenStyles('journal-screen', `
            .journal-screen { position: fixed; inset: 0; z-index: 150; display: flex; align-items: center; justify-content: center; }
            .journal-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(3px); }
            .journal-panel { position: relative; width: 90%; max-width: 800px; height: 85%; max-height: 700px; background: linear-gradient(180deg, #1a1505 0%, #0a0802 100%); border: 2px solid #443311; border-radius: 10px; display: flex; flex-direction: column; overflow: hidden; }
            .journal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #332211; }
            .journal-header h2 { font-family: 'Noto Serif', serif; color: #ccaa22; letter-spacing: 0.1em; margin: 0; }
            .journal-close { width: 40px; height: 40px; border: none; background: rgba(200,170,30,0.2); color: #ccaa22; font-size: 1.5rem; border-radius: 50%; cursor: pointer; }
            .journal-book { flex: 1; display: flex; flex-direction: column; padding: 20px; }
            .journal-pages { flex: 1; display: flex; gap: 2px; background: linear-gradient(90deg, #151005 50%, #100d05 50%); border-radius: 5px; overflow-y: auto; position: relative; }
            .journal-pages::before { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 4px; background: repeating-linear-gradient(180deg, transparent, transparent 10px, #332211 10px, #332211 20px); z-index: 10; }
            .journal-page { flex: 1; padding: 30px; overflow-y: auto; background: linear-gradient(180deg, #1a1505 0%, #151005 100%); }
            .journal-page.left { border-right: 1px solid #332211; }
            .journal-page.right { border-left: 1px solid #332211; }
            .journal-entry { margin-bottom: 25px; padding-bottom: 20px; border-bottom: 1px dashed #332211; }
            .journal-entry:last-child { border-bottom: none; }
            .entry-date { font-family: 'Courier New', monospace; font-size: 0.7rem; color: #887744; margin-bottom: 8px; }
            .entry-title { font-family: 'Noto Serif', serif; font-size: 1.1rem; color: #ddcc44; margin: 0 0 10px; }
            .entry-text { color: #ccbb88; line-height: 1.6; font-size: 0.9rem; }
            .journal-nav { display: flex; justify-content: space-between; align-items: center; padding-top: 20px; border-top: 1px solid #332211; }
            .journal-nav button { padding: 10px 20px; background: rgba(0,0,0,0.3); border: 1px solid #443311; color: #ccaa22; font-family: 'Courier New', monospace; cursor: pointer; border-radius: 3px; transition: all 0.2s; }
            .journal-nav button:hover:not(:disabled) { border-color: #ccaa22; background: rgba(200,170,30,0.2); }
            .journal-nav button:disabled { opacity: 0.3; cursor: not-allowed; }
            .journal-nav span { font-family: 'Courier New', monospace; color: #887744; }
        `);
    }

    // ===== SETTINGS SCREEN =====
    createSettingsScreen() {
        const container = this.createElement('div', 'ui-screen settings-screen', document.body);
        this.elements.settingsScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="settings-overlay"></div>
            <div class="settings-panel">
                <div class="settings-header">
                    <h2>SETTINGS</h2>
                    <button id="settings-close" class="settings-close">×</button>
                </div>
                <div class="settings-tabs">
                    <button class="settings-tab active" data-tab="graphics">Graphics</button>
                    <button class="settings-tab" data-tab="audio">Audio</button>
                    <button class="settings-tab" data-tab="controls">Controls</button>
                    <button class="settings-tab" data-tab="gameplay">Gameplay</button>
                </div>
                <div class="settings-content">
                    <div class="settings-tab-panel active" id="settings-graphics">
                        <div class="setting-group">
                            <label>Quality Preset</label>
                            <select id="set-quality">
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="ultra">Ultra</option>
                            </select>
                        </div>
                        <div class="setting-group">
                            <label>Shadows</label>
                            <input type="checkbox" id="set-shadows" checked>
                        </div>
                        <div class="setting-group">
                            <label>VSync</label>
                            <input type="checkbox" id="set-vsync" checked>
                        </div>
                        <div class="setting-group">
                            <label>Fog</label>
                            <input type="checkbox" id="set-fog" checked>
                        </div>
                        <div class="setting-group">
                            <label>Motion Blur</label>
                            <input type="checkbox" id="set-motion-blur">
                        </div>
                        <div class="setting-group">
                            <label>Chromatic Aberration</label>
                            <input type="checkbox" id="set-chromatic">
                        </div>
                    </div>
                    <div class="settings-tab-panel" id="settings-audio">
                        <div class="setting-group">
                            <label>Master Volume</label>
                            <input type="range" id="vol-master" min="0" max="100" value="100"><span id="vol-master-val">100%</span>
                        </div>
                        <div class="setting-group">
                            <label>Music Volume</label>
                            <input type="range" id="vol-music" min="0" max="100" value="70"><span id="vol-music-val">70%</span>
                        </div>
                        <div class="setting-group">
                            <label>Ambient Volume</label>
                            <input type="range" id="vol-ambient" min="0" max="100" value="50"><span id="vol-ambient-val">50%</span>
                        </div>
                        <div class="setting-group">
                            <label>SFX Volume</label>
                            <input type="range" id="vol-sfx" min="0" max="100" value="80"><span id="vol-sfx-val">80%</span>
                        </div>
                        <div class="setting-group">
                            <label>Voice Volume</label>
                            <input type="range" id="vol-voice" min="0" max="100" value="90"><span id="vol-voice-val">90%</span>
                        </div>
                        <div class="setting-group">
                            <label>Horror Volume</label>
                            <input type="range" id="vol-horror" min="0" max="100" value="100"><span id="vol-horror-val">100%</span>
                        </div>
                        <div class="setting-group">
                            <label>UI Volume</label>
                            <input type="range" id="vol-ui" min="0" max="100" value="70"><span id="vol-ui-val">70%</span>
                        </div>
                    </div>
                    <div class="settings-tab-panel" id="settings-controls">
                        <div class="setting-group">
                            <label>Mouse Sensitivity</label>
                            <input type="range" id="set-sensitivity" min="10" max="300" value="100"><span id="set-sensitivity-val">1.00</span>
                        </div>
                        <div class="setting-group">
                            <label>Invert Y-Axis</label>
                            <input type="checkbox" id="set-invert-y">
                        </div>
                        <div class="setting-group">
                            <label>Gamepad Sensitivity</label>
                            <input type="range" id="set-gp-sensitivity" min="10" max="300" value="100"><span id="set-gp-sensitivity-val">1.00</span>
                        </div>
                        <div class="setting-group">
                            <label>Vibration</label>
                            <input type="checkbox" id="set-vibration" checked>
                        </div>
                        <div class="setting-group">
                            <label>Gamepad Deadzone</label>
                            <input type="range" id="set-deadzone" min="5" max="50" value="15"><span id="set-deadzone-val">0.15</span>
                        </div>
                    </div>
                    <div class="settings-tab-panel" id="settings-gameplay">
                        <div class="setting-group">
                            <label>Difficulty</label>
                            <select id="set-difficulty">
                                <option value="easy">Easy</option>
                                <option value="normal">Normal</option>
                                <option value="hard">Hard</option>
                                <option value="nightmare">Nightmare</option>
                            </select>
                        </div>
                        <div class="setting-group">
                            <label>Auto-save</label>
                            <input type="checkbox" id="set-autosave" checked>
                        </div>
                        <div class="setting-group">
                            <label>Auto-save Interval (seconds)</label>
                            <input type="range" id="set-autosave-interval" min="30" max="300" value="60"><span id="set-autosave-interval-val">60s</span>
                        </div>
                        <div class="setting-group">
                            <label>Show Objective Markers</label>
                            <input type="checkbox" id="set-objectives" checked>
                        </div>
                        <div class="setting-group">
                            <label>Screen Shake</label>
                            <input type="checkbox" id="set-screenshake" checked>
                        </div>
                    </div>
                </div>
                <div class="settings-actions">
                    <button id="settings-defaults" class="settings-btn">Restore Defaults</button>
                    <button id="settings-apply" class="settings-btn primary">Apply</button>
                </div>
            </div>
        `;

        container.querySelector('#settings-close').onclick = () => this.hideScreen(UI_SCREEN.SETTINGS);
        container.querySelectorAll('.settings-tab').forEach(btn => {
            btn.onclick = () => this.switchSettingsTab(btn.dataset.tab);
        });
        container.querySelector('#settings-apply').onclick = () => this.applySettings();
        container.querySelector('#settings-defaults').onclick = () => this.resetSettings();

        // Volume sliders
        ['master', 'music', 'ambient', 'sfx', 'voice', 'horror', 'ui'].forEach(cat => {
            const slider = container.querySelector(`#vol-${cat}`);
            const val = container.querySelector(`#vol-${cat}-val`);
            if (slider && val) {
                slider.oninput = () => { val.textContent = slider.value + '%'; };
            }
        });

        // Sensitivity sliders
        const sens = container.querySelector('#set-sensitivity');
        const sensVal = container.querySelector('#set-sensitivity-val');
        if (sens && sensVal) sens.oninput = () => sensVal.textContent = (sens.value / 100).toFixed(2);

        const gpSens = container.querySelector('#set-gp-sensitivity');
        const gpSensVal = container.querySelector('#set-gp-sensitivity-val');
        if (gpSens && gpSensVal) gpSens.oninput = () => gpSensVal.textContent = (gpSens.value / 100).toFixed(2);

        const deadzone = container.querySelector('#set-deadzone');
        const deadzoneVal = container.querySelector('#set-deadzone-val');
        if (deadzone && deadzoneVal) deadzone.oninput = () => deadzoneVal.textContent = (deadzone.value / 100).toFixed(2);

        const autosaveInterval = container.querySelector('#set-autosave-interval');
        const autosaveIntervalVal = container.querySelector('#set-autosave-interval-val');
        if (autosaveInterval && autosaveIntervalVal) autosaveInterval.oninput = () => autosaveIntervalVal.textContent = autosaveInterval.value + 's';

        this.addScreenStyles('settings-screen', `
            .settings-screen { position: fixed; inset: 0; z-index: 150; display: flex; align-items: center; justify-content: center; }
            .settings-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(3px); }
            .settings-panel { position: relative; width: 90%; max-width: 600px; height: 85%; max-height: 700px; background: linear-gradient(180deg, #1a0505 0%, #0a0202 100%); border: 2px solid #441111; border-radius: 10px; display: flex; flex-direction: column; overflow: hidden; }
            .settings-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #331111; }
            .settings-header h2 { font-family: 'Courier New', monospace; color: #cc2222; letter-spacing: 0.2em; margin: 0; }
            .settings-close { width: 40px; height: 40px; border: none; background: rgba(200,30,30,0.2); color: #cc2222; font-size: 1.5rem; border-radius: 50%; cursor: pointer; }
            .settings-tabs { display: flex; border-bottom: 1px solid #331111; }
            .settings-tab { flex: 1; padding: 15px; border: none; background: transparent; font-family: 'Courier New', monospace; color: #886666; cursor: pointer; border-bottom: 3px solid transparent; }
            .settings-tab:hover { color: #dd8888; }
            .settings-tab.active { color: #cc2222; border-bottom-color: #cc2222; }
            .settings-content { flex: 1; overflow-y: auto; padding: 20px; }
            .settings-tab-panel { display: none; }
            .settings-tab-panel.active { display: block; animation: fadeIn 0.2s; }
            .setting-group { margin-bottom: 20px; }
            .setting-group label { display: block; font-family: 'Courier New', monospace; color: #ddaaaa; margin-bottom: 8px; font-size: 0.9rem; }
            .setting-group select, .setting-group input[type="range"] { width: 100%; }
            .setting-group input[type="range"] { accent-color: #cc2222; }
            .setting-group input[type="checkbox"] { width: 20px; height: 20px; accent-color: #cc2222; }
            .setting-group span { color: #886666; font-family: 'Courier New', monospace; margin-left: 10px; }
            .settings-actions { display: flex; justify-content: flex-end; gap: 15px; padding: 20px; border-top: 1px solid #331111; }
            .settings-btn { padding: 10px 24px; font-family: 'Courier New', monospace; border: 2px solid #441111; background: linear-gradient(180deg, #2a0a0a 0%, #1a0505 100%); color: #dd8888; cursor: pointer; transition: all 0.2s; }
            .settings-btn:hover { border-color: #cc2222; color: #fff; }
            .settings-btn.primary { border-color: #cc2222; color: #ffaaaa; }
        `);
    }

    // ===== NEW GAME SCREEN =====
    createNewGameScreen() {
        const container = this.createElement('div', 'ui-screen new-game-screen', document.body);
        this.elements.newGameScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="new-game-overlay"></div>
            <div class="new-game-panel">
                <div class="new-game-header">
                    <h2>NEW GAME</h2>
                    <button id="new-game-back" class="new-game-back">← Back</button>
                </div>
                <div class="new-game-content">
                    <div class="setting-group">
                        <label>Select Line</label>
                        <select id="ng-line">
                            <option value="western">Western Line (Churchgate → Virar)</option>
                            <option value="central">Central Line (CSMT → Kalyan)</option>
                            <option value="harbour">Harbour Line (CSMT → Panvel)</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label>Difficulty</label>
                        <select id="ng-difficulty">
                            <option value="easy">Easy - More resources, weaker entities</option>
                            <option value="normal">Normal - Balanced experience</option>
                            <option value="hard">Hard - Fewer resources, stronger entities</option>
                            <option value="nightmare">Nightmare - Minimal resources, relentless horror</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label>Starting Station</label>
                        <select id="ng-start-station">
                            <option value="0">First Station (Terminus)</option>
                            <option value="3">Mid-line Station</option>
                        </select>
                    </div>
                    <div class="difficulty-description" id="ng-diff-desc">
                        Normal - Balanced experience. Standard resource spawns, normal entity aggression.
                    </div>
                    <button id="new-game-start" class="new-game-btn primary">Begin Journey</button>
                </div>
            </div>
        `;

        container.querySelector('#new-game-back').onclick = () => this.showScreen(UI_SCREEN.MAIN_MENU);
        container.querySelector('#new-game-start').onclick = () => this.startNewGame();
        container.querySelector('#ng-difficulty').onchange = (e) => this.updateDifficultyDescription(e.target.value);

        this.addScreenStyles('new-game-screen', `
            .new-game-screen { position: fixed; inset: 0; z-index: 150; display: flex; align-items: center; justify-content: center; }
            .new-game-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(3px); }
            .new-game-panel { position: relative; width: 90%; max-width: 500px; background: linear-gradient(180deg, #1a0505 0%, #0a0202 100%); border: 2px solid #441111; border-radius: 10px; overflow: hidden; box-shadow: 0 0 30px rgba(200,30,30,0.2); }
            .new-game-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #331111; }
            .new-game-header h2 { font-family: 'Courier New', monospace; color: #cc2222; letter-spacing: 0.2em; margin: 0; }
            .new-game-back { background: none; border: none; color: #886666; font-family: 'Courier New', monospace; cursor: pointer; padding: 5px; }
            .new-game-back:hover { color: #cc2222; }
            .new-game-content { padding: 20px; }
            .difficulty-description { padding: 15px; background: rgba(0,0,0,0.3); border: 1px solid #331111; border-radius: 5px; margin: 20px 0; font-size: 0.85rem; color: #aa8888; line-height: 1.5; min-height: 60px; }
            .new-game-btn { width: 100%; padding: 15px; font-family: 'Courier New', monospace; font-size: 1.1rem; letter-spacing: 0.1em; border: 2px solid #441111; background: linear-gradient(180deg, #2a0a0a 0%, #1a0505 100%); color: #dd8888; cursor: pointer; transition: all 0.2s; margin-top: 10px; }
            .new-game-btn:hover { color: #fff; border-color: #cc2222; }
            .new-game-btn.primary { border-color: #cc2222; color: #ffaaaa; }
        `);
    }

    // ===== LOAD GAME SCREEN =====
    createLoadGameScreen() {
        const container = this.createElement('div', 'ui-screen load-game-screen', document.body);
        this.elements.loadGameScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="load-game-overlay"></div>
            <div class="load-game-panel">
                <div class="load-game-header">
                    <h2>LOAD GAME</h2>
                    <button id="load-game-back" class="load-game-back">← Back</button>
                </div>
                <div class="load-game-content">
                    <div class="save-slots" id="save-slots"></div>
                    <button id="load-autosave" class="load-game-btn" style="margin-top: 20px;">Load Autosave</button>
                </div>
            </div>
        `;

        container.querySelector('#load-game-back').onclick = () => {
            if (this.gameManager.gameState === 'playing') {
                this.showScreen(UI_SCREEN.PAUSE);
            } else {
                this.showScreen(UI_SCREEN.MAIN_MENU);
            }
        };
        container.querySelector('#load-autosave').onclick = () => this.loadAutosave();

        this.addScreenStyles('load-game-screen', `
            .load-game-screen { position: fixed; inset: 0; z-index: 150; display: flex; align-items: center; justify-content: center; }
            .load-game-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(3px); }
            .load-game-panel { position: relative; width: 90%; max-width: 700px; height: 85%; max-height: 700px; background: linear-gradient(180deg, #1a0505 0%, #0a0202 100%); border: 2px solid #441111; border-radius: 10px; display: flex; flex-direction: column; overflow: hidden; }
            .load-game-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #331111; }
            .load-game-header h2 { font-family: 'Courier New', monospace; color: #cc2222; letter-spacing: 0.2em; margin: 0; }
            .load-game-back { background: none; border: none; color: #886666; font-family: 'Courier New', monospace; cursor: pointer; padding: 5px; }
            .load-game-back:hover { color: #cc2222; }
            .load-game-content { flex: 1; overflow-y: auto; padding: 20px; }
            .save-slots { display: flex; flex-direction: column; gap: 10px; }
            .save-slot { display: flex; align-items: center; gap: 15px; padding: 15px; background: rgba(0,0,0,0.3); border: 2px solid #331111; border-radius: 5px; cursor: pointer; transition: all 0.2s; }
            .save-slot:hover { border-color: #cc2222; background: rgba(200,30,30,0.1); }
            .save-slot.empty { opacity: 0.5; }
            .save-slot-info { flex: 1; }
            .save-slot-station { font-family: 'Courier New', monospace; color: #cc2222; font-size: 1rem; margin-bottom: 5px; }
            .save-slot-meta { display: flex; gap: 20px; font-size: 0.75rem; color: #886666; font-family: 'Courier New', monospace; }
            .save-slot-actions { display: flex; gap: 10px; }
            .save-slot-btn { padding: 8px 16px; font-family: 'Courier New', monospace; font-size: 0.8rem; border: 1px solid #441111; background: rgba(0,0,0,0.3); color: #dd8888; cursor: pointer; border-radius: 3px; }
            .save-slot-btn:hover { border-color: #cc2222; color: #fff; }
            .save-slot-btn.delete { border-color: #440000; color: #aa4444; }
            .save-slot-btn.delete:hover { border-color: #aa0000; color: #ff6666; }
            .load-game-btn { width: 100%; padding: 12px; font-family: 'Courier New', monospace; border: 2px solid #441111; background: linear-gradient(180deg, #2a0a0a 0%, #1a0505 100%); color: #dd8888; cursor: pointer; transition: all 0.2s; }
            .load-game-btn:hover { border-color: #cc2222; color: #fff; }
        `);
    }

    // ===== CREDITS SCREEN =====
    createCreditsScreen() {
        const container = this.createElement('div', 'ui-screen credits-screen', document.body);
        this.elements.creditsScreen = container;
        container.style.display = 'none';

        container.innerHTML = `
            <div class="credits-overlay"></div>
            <div class="credits-panel">
                <div class="credits-header">
                    <h2>CREDITS</h2>
                    <button id="credits-close" class="credits-close">×</button>
                </div>
                <div class="credits-content">
                    <div class="credits-section">
                        <h3>DEVELOPMENT</h3>
                        <p>Game Design & Programming</p>
                        <p class="credit-name">AI Assistant</p>
                    </div>
                    <div class="credits-section">
                        <h3>3D ASSETS</h3>
                        <p>Models from Mint.gg Free 3D Models</p>
                        <p class="credit-name">mint.gg community</p>
                    </div>
                    <div class="credits-section">
                        <h3>ENGINE</h3>
                        <p>PlayCanvas WebGL Game Engine</p>
                        <p class="credit-name">playcanvas.com</p>
                    </div>
                    <div class="credits-section">
                        <h3>MOBILE WRAPPER</h3>
                        <p>Capacitor by Ionic Team</p>
                        <p class="credit-name">capacitorjs.com</p>
                    </div>
                    <div class="credits-section">
                        <h3>INSPIRATION</h3>
                        <p>Mumbai Local Train Network</p>
                        <p class="credit-name">Western, Central & Harbour Lines</p>
                    </div>
                    <div class="credits-section">
                        <h3>SPECIAL THANKS</h3>
                        <p>To all Mumbai commuters who ride</p>
                        <p class="credit-name">the last local at midnight...</p>
                    </div>
                </div>
            </div>
        `;

        container.querySelector('#credits-close').onclick = () => this.showScreen(UI_SCREEN.MAIN_MENU);

        this.addScreenStyles('credits-screen', `
            .credits-screen { position: fixed; inset: 0; z-index: 150; display: flex; align-items: center; justify-content: center; }
            .credits-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.9); }
            .credits-panel { position: relative; width: 90%; max-width: 500px; max-height: 80%; overflow-y: auto; background: linear-gradient(180deg, #1a0505 0%, #0a0202 100%); border: 2px solid #441111; border-radius: 10px; padding: 30px; }
            .credits-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #331111; }
            .credits-header h2 { font-family: 'Courier New', monospace; color: #cc2222; letter-spacing: 0.2em; margin: 0; }
            .credits-close { width: 40px; height: 40px; border: none; background: rgba(200,30,30,0.2); color: #cc2222; font-size: 1.5rem; border-radius: 50%; cursor: pointer; }
            .credits-content { display: flex; flex-direction: column; gap: 30px; }
            .credits-section { text-align: center; }
            .credits-section h3 { font-family: 'Courier New', monospace; color: #886666; letter-spacing: 0.15em; font-size: 0.7rem; margin: 0 0 10px; text-transform: uppercase; }
            .credits-section p { color: #ddaaaa; margin: 5px 0; }
            .credits-section .credit-name { font-family: 'Noto Serif', serif; color: #cc2222; font-size: 1.1rem; font-weight: bold; }
        `);
    }

    // ===== SCREEN MANAGEMENT =====
    showScreen(screenName, data = {}) {
        // Hide current screen
        if (this.currentScreen && this.currentScreen !== screenName) {
            this.hideScreen(this.currentScreen, false);
        }

        // Push to stack
        if (this.currentScreen) {
            this.screenStack.push(this.currentScreen);
        }

        // Show new screen
        const element = this.elements[screenName.replace('_', '') + 'Screen'] || this.elements[screenName] || this.elements.hud;
        if (element) {
            element.style.display = 'flex';
            this.currentScreen = screenName;
            this.onScreenShow(screenName, data);
        }
    }

    hideScreen(screenName, popStack = true) {
        const element = this.elements[screenName.replace('_', '') + 'Screen'] || this.elements[screenName] || this.elements.hud;
        if (element) {
            element.style.display = 'none';
        }

        if (popStack && this.screenStack.length > 0) {
            this.currentScreen = this.screenStack.pop();
        } else {
            this.currentScreen = null;
        }
    }

    onScreenShow(screenName, data) {
        switch (screenName) {
            case UI_SCREEN.LOAD_GAME:
                this.refreshSaveSlots();
                break;
            case UI_SCREEN.MAP:
                this.updateMapLine('western');
                break;
            case UI_SCREEN.INVENTORY:
                this.refreshInventory();
                break;
            case UI_SCREEN.JOURNAL:
                this.refreshJournal();
                break;
            case UI_SCREEN.SETTINGS:
                this.loadSettingsToUI();
                break;
            case UI_SCREEN.NEW_GAME:
                this.updateDifficultyDescription('normal');
                break;
        }
    }

    // ===== HUD UPDATES =====
    updateHUD(data) {
        if (!this.hudElements.line) return;

        // Station info
        if (data.line) this.hudElements.line.textContent = data.line;
        if (data.station) this.hudElements.station.textContent = data.station;
        if (data.nextStation) this.hudElements.nextStation.textContent = 'Next: ' + data.nextStation;

        // Score & time
        if (data.score !== undefined) this.hudElements.score.textContent = 'Score: ' + data.score;
        if (data.time !== undefined) this.hudElements.time.textContent = this.formatTime(data.time);

        // Health
        if (data.health !== undefined && data.maxHealth !== undefined) {
            const pct = (data.health / data.maxHealth) * 100;
            this.hudElements.healthFill.style.width = pct + '%';
            this.hudElements.healthValue.textContent = Math.ceil(data.health);
            // Damage flash
            if (data.health < data.lastHealth) {
                this.hudElements.healthDamage.style.opacity = '1';
                setTimeout(() => this.hudElements.healthDamage.style.opacity = '0', 300);
            }
        }

        // Sanity
        if (data.sanity !== undefined && data.maxSanity !== undefined) {
            const pct = (data.sanity / data.maxSanity) * 100;
            this.hudElements.sanityFill.style.width = pct + '%';
            this.hudElements.sanityValue.textContent = Math.ceil(data.sanity);
            // Color change based on sanity
            if (pct > 75) this.hudElements.sanityFill.style.background = 'linear-gradient(90deg, #2288cc 0%, #44aaff 100%)';
            else if (pct > 50) this.hudElements.sanityFill.style.background = 'linear-gradient(90deg, #ccaa22 0%, #ffcc44 100%)';
            else if (pct > 25) this.hudElements.sanityFill.style.background = 'linear-gradient(90deg, #cc6622 0%, #ff8844 100%)';
            else this.hudElements.sanityFill.style.background = 'linear-gradient(90deg, #cc2222 0%, #ff4444 100%)';
        }

        // Flashlight
        if (data.flashlightOn !== undefined) {
            this.hudElements.flashlightIcon.classList.toggle('on', data.flashlightOn);
            this.hudElements.flashlightIcon.classList.toggle('off', !data.flashlightOn);
        }
        if (data.battery !== undefined) {
            this.hudElements.batteryFill.style.width = data.battery + '%';
            this.hudElements.batteryText.textContent = Math.ceil(data.battery) + '%';
        }

        // Train speed
        if (data.speed !== undefined) {
            this.hudElements.speedValue.textContent = Math.round(data.speed);
            const maxSpeed = data.maxSpeed || 110;
            this.hudElements.speedFill.style.width = (data.speed / maxSpeed * 100) + '%';
        }

        // Interaction prompt
        if (data.interaction) {
            this.hudElements.interaction.textContent = data.interaction;
            this.hudElements.interaction.style.display = 'block';
        } else {
            this.hudElements.interaction.style.display = 'none';
        }

        // Objective
        if (data.objective) {
            this.hudElements.objective.textContent = data.objective;
            this.hudElements.objective.style.display = 'block';
        } else {
            this.hudElements.objective.style.display = 'none';
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // ===== SAVE SLOTS =====
    refreshSaveSlots() {
        const container = document.querySelector('#save-slots');
        if (!container) return;

        const saveSystem = this.gameManager.saveSystem;
        if (!saveSystem) return;

        container.innerHTML = '';
        const saves = saveSystem.getAllSaveInfo();

        saves.forEach((save, index) => {
            const slot = document.createElement('div');
            slot.className = 'save-slot' + (save ? '' : ' empty');

            if (save) {
                const stationData = this.getStationName(save.line, save.station);
                slot.innerHTML = `
                    <div class="save-slot-info">
                        <div class="save-slot-station">${stationData}</div>
                        <div class="save-slot-meta">
                            <span>${this.formatTime(save.playTime)}</span>
                            <span>Score: ${save.score}</span>
                            <span>Sanity: ${save.sanity}%</span>
                            <span>${new Date(save.timestamp).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="save-slot-actions">
                        <button class="save-slot-btn" data-slot="${index}">Load</button>
                        <button class="save-slot-btn delete" data-slot="${index}">Delete</button>
                    </div>
                `;
                slot.querySelector('.save-slot-btn:not(.delete)').onclick = () => this.loadGameSlot(index);
                slot.querySelector('.save-slot-btn.delete').onclick = (e) => { e.stopPropagation(); this.deleteSaveSlot(index); };
            } else {
                slot.innerHTML = `
                    <div class="save-slot-info">
                        <div class="save-slot-station">Empty Slot</div>
                        <div class="save-slot-meta"><span>No save data</span></div>
                    </div>
                    <div class="save-slot-actions">
                        <button class="save-slot-btn" data-slot="${index}">Save Here</button>
                    </div>
                `;
                slot.querySelector('.save-slot-btn').onclick = () => this.saveGameSlot(index);
            }

            container.appendChild(slot);
        });
    }

    getStationName(line, stationIndex) {
        const stations = this.gameManager.stationSystem ? this.gameManager.stationSystem.STATIONS : null;
        if (stations && stations[line] && stations[line][stationIndex]) {
            return stations[line][stationIndex].name;
        }
        return 'Unknown';
    }

    saveGameSlot(index) {
        const result = this.gameManager.saveSystem.saveGame(index, true);
        if (result.success) {
            this.playUISound('confirm');
            this.refreshSaveSlots();
        }
    }

    loadGameSlot(index) {
        const result = this.gameManager.saveSystem.loadGame(index);
        if (result.success) {
            this.playUISound('confirm');
            this.hideScreen(UI_SCREEN.LOAD_GAME);
            this.gameManager.loadGameState(result.data);
        }
    }

    deleteSaveSlot(index) {
        if (confirm('Delete this save?')) {
            this.gameManager.saveSystem.deleteSave(index);
            this.refreshSaveSlots();
        }
    }

    loadAutosave() {
        const result = this.gameManager.saveSystem.loadAutosave();
        if (result.success) {
            this.playUISound('confirm');
            this.hideScreen(UI_SCREEN.LOAD_GAME);
            this.gameManager.loadGameState(result.data);
        }
    }

    // ===== MAP =====
    updateMapLine(line) {
        const container = document.querySelector('#map-stations');
        if (!container) return;

        const stationSystem = this.gameManager.stationSystem;
        if (!stationSystem) return;

        const stations = stationSystem.STATIONS[line] || [];
        const currentIndex = stationSystem.currentStationIndex;
        const currentLine = stationSystem.currentLine;

        container.innerHTML = '';

        stations.forEach((station, index) => {
            const el = document.createElement('div');
            el.className = 'map-station';

            let markerClass = 'upcoming';
            if (line === currentLine) {
                if (index < currentIndex) markerClass = 'visited';
                else if (index === currentIndex) markerClass = 'current';
                else if (index === stations.length - 1) markerClass = 'danger';
            }

            el.innerHTML = `
                <div class="station-marker ${markerClass}"></div>
                <span class="station-name">${station.name}</span>
                <span class="station-distance">${station.distance.toFixed(1)} km</span>
            `;

            container.appendChild(el);
        });
    }

    // ===== INVENTORY =====
    switchInventoryTab(tab) {
        document.querySelectorAll('.inv-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        document.querySelectorAll('.inv-tab-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === 'inv-' + tab);
        });
    }

    refreshInventory() {
        const grid = document.querySelector('#inv-grid');
        if (!grid) return;

        const inventory = this.gameManager.playerController ? this.gameManager.playerController.inventory : [];
        grid.innerHTML = '';

        // Assuming 12 slots
        for (let i = 0; i < 12; i++) {
            const item = inventory[i];
            const slot = document.createElement('div');
            slot.className = 'inv-slot' + (item ? '' : ' empty');
            slot.dataset.index = i;

            if (item) {
                slot.innerHTML = `
                    <span class="inv-slot-icon">${item.icon || '?'}</span>
                    <span class="inv-slot-name">${item.name}</span>
                    ${item.quantity > 1 ? '<span class="inv-slot-quantity">x' + item.quantity + '</span>' : ''}
                `;
                slot.onclick = () => this.selectInventoryItem(i);
            } else {
                slot.innerHTML = '<span class="inv-slot-icon"></span><span class="inv-slot-name">Empty</span>';
            }

            grid.appendChild(slot);
        }
    }

    selectInventoryItem(index) {
        document.querySelectorAll('.inv-slot').forEach(s => s.classList.remove('selected'));
        document.querySelector(`.inv-slot[data-index="${index}"]`)?.classList.add('selected');

        const item = this.gameManager.playerController.inventory[index];
        if (item) {
            const detail = document.querySelector('#inv-detail');
            detail.style.display = 'block';
            detail.innerHTML = `
                <h3>${item.name}</h3>
                <p>${item.description || 'No description'}</p>
                <div class="item-actions">
                    <button onclick="this.uiManager.useInventoryItem(${index})">Use</button>
                    <button onclick="this.uiManager.dropInventoryItem(${index})">Drop</button>
                </div>
            `;
        }
    }

    // ===== JOURNAL =====
    refreshJournal() {
        // Populate journal pages from game data
        const leftPage = document.querySelector('#journal-page-left');
        const rightPage = document.querySelector('#journal-page-right');
        if (!leftPage || !rightPage) return;

        const entries = this.gameManager.journalEntries || [];
        // Simple pagination - show 2 entries per spread
        this.journalPage = this.journalPage || 0;
        const perSpread = 2;
        const start = this.journalPage * perSpread;

        leftPage.innerHTML = '';
        rightPage.innerHTML = '';

        if (entries[start]) {
            leftPage.innerHTML = this.formatJournalEntry(entries[start]);
        }
        if (entries[start + 1]) {
            rightPage.innerHTML = this.formatJournalEntry(entries[start + 1]);
        }

        document.querySelector('#journal-page-num').textContent = `${this.journalPage + 1} / ${Math.ceil(entries.length / perSpread)}`;
    }

    formatJournalEntry(entry) {
        return `
            <div class="journal-entry">
                <div class="entry-date">${entry.date}</div>
                <div class="entry-title">${entry.title}</div>
                <div class="entry-text">${entry.text}</div>
            </div>
        `;
    }

    journalPrevPage() {
        if (this.journalPage > 0) {
            this.journalPage--;
            this.refreshJournal();
        }
    }

    journalNextPage() {
        const entries = this.gameManager.journalEntries || [];
        const perSpread = 2;
        if ((this.journalPage + 1) * perSpread < entries.length) {
            this.journalPage++;
            this.refreshJournal();
        }
    }

    // ===== SETTINGS =====
    switchSettingsTab(tab) {
        document.querySelectorAll('.settings-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        document.querySelectorAll('.settings-tab-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === 'settings-' + tab);
        });
    }

    loadSettingsToUI() {
        const gm = this.gameManager;
        if (!gm) return;

        // Graphics
        document.querySelector('#set-quality').value = gm.graphicsQuality || 'medium';
        document.querySelector('#set-shadows').checked = gm.shadowsEnabled !== false;
        document.querySelector('#set-vsync').checked = gm.vsyncEnabled !== false;
        document.querySelector('#set-fog').checked = gm.fogEnabled !== false;
        document.querySelector('#set-motion-blur').checked = gm.motionBlurEnabled || false;
        document.querySelector('#set-chromatic').checked = gm.chromaticAberrationEnabled || false;

        // Audio
        const volumes = gm.audioManager ? gm.audioManager.getVolumes() : {};
        Object.entries(volumes).forEach(([cat, vol]) => {
            const slider = document.querySelector(`#vol-${cat}`);
            const val = document.querySelector(`#vol-${cat}-val`);
            if (slider && val) {
                slider.value = Math.round(vol * 100);
                val.textContent = Math.round(vol * 100) + '%';
            }
        });

        // Controls
        document.querySelector('#set-sensitivity').value = Math.round((gm.inputManager ? gm.inputManager.sensitivity : 1) * 100);
        document.querySelector('#set-sensitivity-val').textContent = (gm.inputManager ? gm.inputManager.sensitivity : 1).toFixed(2);
        document.querySelector('#set-invert-y').checked = gm.inputManager ? gm.inputManager.invertY : false;
        document.querySelector('#set-gp-sensitivity').value = Math.round((gm.inputManager ? gm.inputManager.gamepadSensitivity : 1) * 100);
        document.querySelector('#set-gp-sensitivity-val').textContent = (gm.inputManager ? gm.inputManager.gamepadSensitivity : 1).toFixed(2);
        document.querySelector('#set-vibration').checked = gm.inputManager ? gm.inputManager.vibrationEnabled : true;
        document.querySelector('#set-deadzone').value = Math.round((gm.inputManager ? gm.inputManager.gamepad.deadzone : 0.15) * 100);
        document.querySelector('#set-deadzone-val').textContent = (gm.inputManager ? gm.inputManager.gamepad.deadzone : 0.15).toFixed(2);

        // Gameplay
        document.querySelector('#set-difficulty').value = gm.difficulty || 'normal';
        document.querySelector('#set-autosave').checked = gm.saveSystem ? gm.saveSystem.autoSaveEnabled : true;
        document.querySelector('#set-autosave-interval').value = Math.round((gm.saveSystem ? gm.saveSystem.autoSaveInterval : 60000) / 1000);
        document.querySelector('#set-autosave-interval-val').textContent = Math.round((gm.saveSystem ? gm.saveSystem.autoSaveInterval : 60000) / 1000) + 's';
        document.querySelector('#set-objectives').checked = gm.showObjectives !== false;
        document.querySelector('#set-screenshake').checked = gm.screenShakeEnabled !== false;
    }

    applySettings() {
        const gm = this.gameManager;
        if (!gm) return;

        // Graphics
        gm.graphicsQuality = document.querySelector('#set-quality').value;
        gm.shadowsEnabled = document.querySelector('#set-shadows').checked;
        gm.vsyncEnabled = document.querySelector('#set-vsync').checked;
        gm.fogEnabled = document.querySelector('#set-fog').checked;
        gm.motionBlurEnabled = document.querySelector('#set-motion-blur').checked;
        gm.chromaticAberrationEnabled = document.querySelector('#set-chromatic').checked;
        gm.applyGraphicsSettings();

        // Audio
        if (gm.audioManager) {
            ['master', 'music', 'ambient', 'sfx', 'voice', 'horror', 'ui'].forEach(cat => {
                const slider = document.querySelector(`#vol-${cat}`);
                if (slider) {
                    gm.audioManager.setCategoryVolume(cat, slider.value / 100);
                }
            });
        }

        // Controls
        if (gm.inputManager) {
            gm.inputManager.setSensitivity(parseFloat(document.querySelector('#set-sensitivity-val').textContent));
            gm.inputManager.setInvertY(document.querySelector('#set-invert-y').checked);
            gm.inputManager.setGamepadSensitivity(parseFloat(document.querySelector('#set-gp-sensitivity-val').textContent));
            gm.inputManager.setVibration(document.querySelector('#set-vibration').checked);
            gm.inputManager.gamepad.deadzone = parseFloat(document.querySelector('#set-deadzone-val').textContent);
        }

        // Gameplay
        gm.setDifficulty(document.querySelector('#set-difficulty').value);
        if (gm.saveSystem) {
            gm.saveSystem.autoSaveEnabled = document.querySelector('#set-autosave').checked;
            gm.saveSystem.autoSaveInterval = parseInt(document.querySelector('#set-autosave-interval').value) * 1000;
        }
        gm.showObjectives = document.querySelector('#set-objectives').checked;
        gm.screenShakeEnabled = document.querySelector('#set-screenshake').checked;

        // Save settings
        gm.saveSystem?.saveSettings({});

        this.playUISound('confirm');
    }

    resetSettings() {
        if (confirm('Reset all settings to defaults?')) {
            localStorage.removeItem('aakhri_settings');
            localStorage.removeItem('aakhri_input_settings');
            this.loadSettingsToUI();
            this.playUISound('confirm');
        }
    }

    // ===== DIFFICULTY DESCRIPTION =====
    updateDifficultyDescription(difficulty) {
        const desc = document.querySelector('#ng-diff-desc');
        if (!desc) return;

        const descriptions = {
            easy: 'Easy - More resources, weaker entities, slower sanity drain. Recommended for first-time players.',
            normal: 'Normal - Balanced experience. Standard resource spawns, normal entity aggression. The intended way to play.',
            hard: 'Hard - Fewer resources, stronger entities, faster sanity drain. For experienced players.',
            nightmare: 'Nightmare - Minimal resources, relentless horror, permadeath mode. Only for the brave.'
        };

        desc.textContent = descriptions[difficulty] || descriptions.normal;
    }

    // ===== GAME ACTIONS =====
    startNewGame() {
        const line = document.querySelector('#ng-line').value;
        const difficulty = document.querySelector('#ng-difficulty').value;
        const startStation = parseInt(document.querySelector('#ng-start-station').value);

        this.gameManager.newGame(line, difficulty, startStation);
        this.hideScreen(UI_SCREEN.NEW_GAME);
        this.showScreen(UI_SCREEN.IN_GAME_HUD);
    }

    retryStation() {
        this.gameManager.retryCurrentStation();
        this.hideScreen(UI_SCREEN.DEATH);
        this.showScreen(UI_SCREEN.IN_GAME_HUD);
    }

    returnToMainMenu() {
        this.gameManager.returnToMainMenu();
        this.hideAllScreens();
        this.showScreen(UI_SCREEN.MAIN_MENU);
    }

    newGamePlus() {
        this.gameManager.newGamePlus();
        this.hideScreen(UI_SCREEN.VICTORY);
        this.showScreen(UI_SCREEN.NEW_GAME);
    }

    resumeGame() {
        this.hideScreen(UI_SCREEN.PAUSE);
        this.showScreen(UI_SCREEN.IN_GAME_HUD);
        this.gameManager.resumeGame();
    }

    confirmMainMenu() {
        if (confirm('Return to main menu? Unsaved progress will be lost.')) {
            this.returnToMainMenu();
        }
    }

    quitGame() {
        if (confirm('Quit the game?')) {
            window.close();
        }
    }

    showDeathScreen(data) {
        document.querySelector('#death-station').textContent = data.station || 'Unknown';
        document.querySelector('#death-time').textContent = this.formatTime(data.time || 0);
        document.querySelector('#death-score').textContent = data.score || 0;
        document.querySelector('#death-cause').textContent = data.cause || 'Unknown';
        this.hideScreen(UI_SCREEN.IN_GAME_HUD);
        this.showScreen(UI_SCREEN.DEATH);
    }

    showVictoryScreen(data) {
        document.querySelector('#victory-score').textContent = data.score || 0;
        document.querySelector('#victory-time').textContent = this.formatTime(data.time || 0);
        document.querySelector('#victory-sanity').textContent = Math.round(data.sanity || 0) + '%';
        document.querySelector('#victory-difficulty').textContent = data.difficulty || 'Normal';
        this.hideScreen(UI_SCREEN.IN_GAME_HUD);
        this.showScreen(UI_SCREEN.VICTORY);
    }

    hideAllScreens() {
        Object.values(this.elements).forEach(el => {
            if (el && el.style) el.style.display = 'none';
        });
    }

    // ===== UTILITIES =====
    addScreenStyles(name, css) {
        let style = document.querySelector('#ui-styles-' + name);
        if (!style) {
            style = document.createElement('style');
            style.id = 'ui-styles-' + name;
            document.head.appendChild(style);
        }
        style.textContent = css;
    }

    playUISound(name) {
        if (this.gameManager.audioManager) {
            this.gameManager.audioManager.playUISFX(name);
        }
    }

    onResize() {
        // Recalculate touch zones
        if (this.touchZones) {
            const canvas = this.app.canvas;
            const rect = canvas.getBoundingClientRect();
            this.touchZones.joystick = { x: 0, y: rect.height / 2, width: rect.width * 0.4, height: rect.height };
            this.touchZones.lookPad = { x: rect.width * 0.6, y: 0, width: rect.width * 0.4, height: rect.height };
            this.touchZones.buttons = {
                jump: { x: rect.width * 0.85, y: rect.height * 0.7, radius: 50 },
                interact: { x: rect.width * 0.85, y: rect.height * 0.85, radius: 50 },
                flashlight: { x: rect.width * 0.15, y: rect.height * 0.1, radius: 40 },
                crouch: { x: rect.width * 0.15, y: rect.height * 0.25, radius: 40 }
            };
        }
    }

    update(dt) {
        // Update any animated UI elements
    }
}