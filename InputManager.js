/**
 * InputManager - Unified input handling for keyboard, mouse, touch, and gamepad
 * Actions: movement, interaction, flashlight, look, UI, debug
 */
export class InputManager {
    constructor(app) {
        this.app = app;
        this.gameManager = null;
        
        // Action enum
        this.ACTION = {
            // Movement
            MOVE_FORWARD: 'move_forward',
            MOVE_BACKWARD: 'move_backward',
            MOVE_LEFT: 'move_left',
            MOVE_RIGHT: 'move_right',
            JUMP: 'jump',
            CROUCH: 'crouch',
            SPRINT: 'sprint',
            WALK: 'walk',
            
            // Interaction
            INTERACT: 'interact',
            INTERACT_ALT: 'interact_alt',
            USE_ITEM: 'use_item',
            DROP_ITEM: 'drop_item',
            
            // Flashlight
            FLASHLIGHT_TOGGLE: 'flashlight_toggle',
            FLASHLIGHT_BOOST: 'flashlight_boost',
            
            // Look
            LOOK_HORIZONTAL: 'look_horizontal',
            LOOK_VERTICAL: 'look_vertical',
            
            // UI
            UI_PAUSE: 'ui_pause',
            UI_MENU: 'ui_menu',
            UI_INVENTORY: 'ui_inventory',
            UI_MAP: 'ui_map',
            UI_JOURNAL: 'ui_journal',
            UI_ACCEPT: 'ui_accept',
            UI_CANCEL: 'ui_cancel',
            UI_UP: 'ui_up',
            UI_DOWN: 'ui_down',
            UI_LEFT: 'ui_left',
            UI_RIGHT: 'ui_right',
            
            // Debug
            DEBUG_Noclip: 'debug_noclip',
            DEBUG_GOD: 'debug_god',
            DEBUG_KILL: 'debug_kill',
            DEBUG_TELEPORT: 'debug_teleport',
            DEBUG_SPAWN: 'debug_spawn'
        };
        
        // Key bindings (default)
        this.keyBindings = {
            // Keyboard
            [this.ACTION.MOVE_FORWARD]: [pc.KEY_W, pc.KEY_UP],
            [this.ACTION.MOVE_BACKWARD]: [pc.KEY_S, pc.KEY_DOWN],
            [this.ACTION.MOVE_LEFT]: [pc.KEY_A, pc.KEY_LEFT],
            [this.ACTION.MOVE_RIGHT]: [pc.KEY_D, pc.KEY_RIGHT],
            [this.ACTION.JUMP]: [pc.KEY_SPACE],
            [this.ACTION.CROUCH]: [pc.KEY_C, pc.KEY_CONTROL],
            [this.ACTION.SPRINT]: [pc.KEY_SHIFT],
            [this.ACTION.WALK]: [pc.KEY_ALT],
            [this.ACTION.INTERACT]: [pc.KEY_E],
            [this.ACTION.INTERACT_ALT]: [pc.KEY_Q],
            [this.ACTION.USE_ITEM]: [pc.KEY_F],
            [this.ACTION.DROP_ITEM]: [pc.KEY_G],
            [this.ACTION.FLASHLIGHT_TOGGLE]: [pc.KEY_F],
            [this.ACTION.FLASHLIGHT_BOOST]: [pc.KEY_R],
            [this.ACTION.UI_PAUSE]: [pc.KEY_ESCAPE],
            [this.ACTION.UI_MENU]: [pc.KEY_TAB],
            [this.ACTION.UI_INVENTORY]: [pc.KEY_I],
            [this.ACTION.UI_MAP]: [pc.KEY_M],
            [this.ACTION.UI_JOURNAL]: [pc.KEY_J],
            [this.ACTION.UI_ACCEPT]: [pc.KEY_ENTER, pc.KEY_SPACE],
            [this.ACTION.UI_CANCEL]: [pc.KEY_ESCAPE, pc.KEY_BACKSPACE],
            [this.ACTION.UI_UP]: [pc.KEY_W, pc.KEY_UP],
            [this.ACTION.UI_DOWN]: [pc.KEY_S, pc.KEY_DOWN],
            [this.ACTION.UI_LEFT]: [pc.KEY_A, pc.KEY_LEFT],
            [this.ACTION.UI_RIGHT]: [pc.KEY_D, pc.KEY_RIGHT],
            
            // Debug (only in debug build)
            [this.ACTION.DEBUG_Noclip]: [pc.KEY_F1],
            [this.ACTION.DEBUG_GOD]: [pc.KEY_F2],
            [this.ACTION.DEBUG_KILL]: [pc.KEY_F3],
            [this.ACTION.DEBUG_TELEPORT]: [pc.KEY_F4],
            [this.ACTION.DEBUG_SPAWN]: [pc.KEY_F5]
        };
        
        // Gamepad bindings
        this.gamepadBindings = {
            // Left stick - movement
            [this.ACTION.MOVE_FORWARD]: { type: 'axis', axis: 1, threshold: -0.2 },
            [this.ACTION.MOVE_BACKWARD]: { type: 'axis', axis: 1, threshold: 0.2 },
            [this.ACTION.MOVE_LEFT]: { type: 'axis', axis: 0, threshold: -0.2 },
            [this.ACTION.MOVE_RIGHT]: { type: 'axis', axis: 0, threshold: 0.2 },
            
            // Buttons
            [this.ACTION.JUMP]: { type: 'button', button: 0 }, // A / Cross
            [this.ACTION.CROUCH]: { type: 'button', button: 9 }, // L3 / LStick
            [this.ACTION.SPRINT]: { type: 'button', button: 8 }, // R3 / RStick
            [this.ACTION.INTERACT]: { type: 'button', button: 2 }, // Y / Triangle
            [this.ACTION.INTERACT_ALT]: { type: 'button', button: 3 }, // X / Square
            [this.ACTION.USE_ITEM]: { type: 'button', button: 1 }, // B / Circle
            [this.ACTION.FLASHLIGHT_TOGGLE]: { type: 'button', button: 4 }, // LB / L1
            [this.ACTION.FLASHLIGHT_BOOST]: { type: 'button', button: 5 }, // RB / R1
            [this.ACTION.UI_PAUSE]: { type: 'button', button: 9 }, // Start / Options
            [this.ACTION.UI_MENU]: { type: 'button', button: 8 }, // Select / Touchpad
            [this.ACTION.UI_INVENTORY]: { type: 'button', button: 6 }, // Back / Share
            [this.ACTION.UI_MAP]: { type: 'button', button: 7 }, // Guide / PS
            [this.ACTION.UI_ACCEPT]: { type: 'button', button: 0 }, // A / Cross
            [this.ACTION.UI_CANCEL]: { type: 'button', button: 1 }, // B / Circle
            [this.ACTION.UI_UP]: { type: 'button', button: 12 }, // DPad Up
            [this.ACTION.UI_DOWN]: { type: 'button', button: 13 }, // DPad Down
            [this.ACTION.UI_LEFT]: { type: 'button', button: 14 }, // DPad Left
            [this.ACTION.UI_RIGHT]: { type: 'button', button: 15 } // DPad Right
        };
        
        // Touch controls (mobile)
        this.touchControls = {
            joystick: null, // Left side - movement
            lookPad: null,  // Right side - look
            buttons: {}     // Action buttons
        };
        
        // Input state
        this.actionState = new Map(); // action -> { pressed, value, timestamp }
        this.axisState = new Map();   // axis -> value
        this.previousActionState = new Map();
        
        // Settings
        this.sensitivity = 1.0;
        this.invertY = false;
        this.vibrationEnabled = true;
        this.deadzone = 0.15;
        
        // Touch state
        this.touches = new Map();
        this.activeTouches = 0;
        
        // Gamepad
        this.activeGamepad = null;
        this.gamepadIndex = -1;
        
        // Callbacks
        this.actionCallbacks = new Map(); // action -> [callbacks]
        this.axisCallbacks = new Map();   // axis -> [callbacks]
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.bindKeyboard();
        this.bindMouse();
        this.bindTouch();
        this.bindGamepad();
        console.log('[InputManager] Initialized');
    }
    
    bindKeyboard() {
        // Keydown
        this.app.keyboard.on('keydown', (e) => {
            this.onKeyDown(e.key);
            
            // Prevent default for game keys
            const gameKeys = [
                pc.KEY_W, pc.KEY_A, pc.KEY_S, pc.KEY_D,
                pc.KEY_UP, pc.KEY_DOWN, pc.KEY_LEFT, pc.KEY_RIGHT,
                pc.KEY_SPACE, pc.KEY_SHIFT, pc.KEY_CONTROL, pc.KEY_ALT,
                pc.KEY_E, pc.KEY_Q, pc.KEY_F, pc.KEY_G,
                pc.KEY_R, pc.KEY_TAB, pc.KEY_ESCAPE,
                pc.KEY_I, pc.KEY_M, pc.KEY_J,
                pc.KEY_ENTER, pc.KEY_BACKSPACE
            ];
            
            if (gameKeys.includes(e.key)) {
                e.event.preventDefault();
            }
        }, this);
        
        // Keyup
        this.app.keyboard.on('keyup', (e) => {
            this.onKeyUp(e.key);
        }, this);
    }
    
    bindMouse() {
        // Mouse move for look
        this.app.mouse.on('mousemove', (e) => {
            if (this.app.mouse.isLocked()) {
                this.setAxisValue(this.ACTION.LOOK_HORIZONTAL, e.dx * this.sensitivity * 0.01);
                const dy = e.dy * this.sensitivity * 0.01 * (this.invertY ? -1 : 1);
                this.setAxisValue(this.ACTION.LOOK_VERTICAL, dy);
            }
        }, this);
        
        // Mouse buttons
        this.app.mouse.on('mousedown', (e) => {
            if (e.button === pc.MOUSEBUTTON_LEFT) {
                this.setActionPressed(this.ACTION.INTERACT, true);
                this.setActionPressed(this.ACTION.UI_ACCEPT, true);
            } else if (e.button === pc.MOUSEBUTTON_RIGHT) {
                this.setActionPressed(this.ACTION.FLASHLIGHT_TOGGLE, true);
                this.setActionPressed(this.ACTION.UI_CANCEL, true);
            } else if (e.button === pc.MOUSEBUTTON_MIDDLE) {
                this.setActionPressed(this.ACTION.INTERACT_ALT, true);
            }
        }, this);
        
        this.app.mouse.on('mouseup', (e) => {
            if (e.button === pc.MOUSEBUTTON_LEFT) {
                this.setActionPressed(this.ACTION.INTERACT, false);
                this.setActionPressed(this.ACTION.UI_ACCEPT, false);
            } else if (e.button === pc.MOUSEBUTTON_RIGHT) {
                this.setActionPressed(this.ACTION.FLASHLIGHT_TOGGLE, false);
                this.setActionPressed(this.ACTION.UI_CANCEL, false);
            } else if (e.button === pc.MOUSEBUTTON_MIDDLE) {
                this.setActionPressed(this.ACTION.INTERACT_ALT, false);
            }
        }, this);
        
        // Mouse wheel
        this.app.mouse.on('wheel', (e) => {
            // Could use for weapon zoom, inventory scroll, etc.
        }, this);
        
        // Lock pointer on click
        this.app.mouse.on('mousedown', () => {
            if (!this.app.mouse.isLocked() && this.gameManager?.state === this.gameManager.GAME_STATE.PLAYING) {
                this.app.mouse.enablePointerLock();
            }
        }, this);
    }
    
    bindTouch() {
        // Touch start
        this.app.touch.on('touchstart', (e) => {
            for (const touch of e.touches) {
                this.onTouchStart(touch);
            }
            e.event.preventDefault();
        }, this);
        
        // Touch move
        this.app.touch.on('touchmove', (e) => {
            for (const touch of e.touches) {
                this.onTouchMove(touch);
            }
            e.event.preventDefault();
        }, this);
        
        // Touch end
        this.app.touch.on('touchend', (e) => {
            for (const touch of e.changedTouches) {
                this.onTouchEnd(touch);
            }
            e.event.preventDefault();
        }, this);
        
        // Touch cancel
        this.app.touch.on('touchcancel', (e) => {
            for (const touch of e.changedTouches) {
                this.onTouchEnd(touch);
            }
        }, this);
    }
    
    bindGamepad() {
        if (!this.app.gamepads) return;
        
        this.app.gamepads.on('padconnect', (pad) => {
            console.log('[InputManager] Gamepad connected:', pad.id);
            if (!this.activeGamepad) {
                this.activeGamepad = pad;
                this.gamepadIndex = pad.index;
            }
        });
        
        this.app.gamepads.on('paddisconnect', (pad) => {
            console.log('[InputManager] Gamepad disconnected:', pad.id);
            if (pad === this.activeGamepad) {
                this.activeGamepad = null;
                this.gamepadIndex = -1;
                // Find another gamepad
                const pads = this.app.gamepads.getGamepads();
                for (const p of pads) {
                    if (p.connected) {
                        this.activeGamepad = p;
                        this.gamepadIndex = p.index;
                        break;
                    }
                }
            }
        });
    }
    
    update(dt) {
        if (!this.gameManager) return;
        
        // Update gamepad
        this.updateGamepad();
        
        // Process touch joystick
        this.updateTouchJoystick();
        
        // Store previous state
        this.previousActionState = new Map(this.actionState);
        this.previousAxisState = new Map(this.axisState);
        
        // Fire callbacks for pressed actions
        this.processActionCallbacks();
    }
    
    updateGamepad() {
        if (!this.activeGamepad || !this.activeGamepad.connected) return;
        
        // Axes
        const axes = this.activeGamepad.axes;
        if (axes.length >= 4) {
            // Left stick
            const lx = axes[0];
            const ly = axes[1];
            if (Math.abs(lx) > this.deadzone) {
                this.setAxisValue(this.ACTION.MOVE_LEFT, lx < 0 ? -lx : 0);
                this.setAxisValue(this.ACTION.MOVE_RIGHT, lx > 0 ? lx : 0);
            }
            if (Math.abs(ly) > this.deadzone) {
                this.setAxisValue(this.ACTION.MOVE_FORWARD, ly < 0 ? -ly : 0);
                this.setAxisValue(this.ACTION.MOVE_BACKWARD, ly > 0 ? ly : 0);
            }
            
            // Right stick - look
            const rx = axes[2];
            const ry = axes[3];
            if (Math.abs(rx) > this.deadzone) {
                this.setAxisValue(this.ACTION.LOOK_HORIZONTAL, rx * this.sensitivity * 2);
            }
            if (Math.abs(ry) > this.deadzone) {
                const val = ry * this.sensitivity * 2 * (this.invertY ? -1 : 1);
                this.setAxisValue(this.ACTION.LOOK_VERTICAL, val);
            }
            
            // Triggers
            if (axes.length >= 6) {
                const lt = axes[4];
                const rt = axes[5];
                if (lt > this.deadzone) {
                    this.setActionPressed(this.ACTION.FLASHLIGHT_BOOST, true);
                }
                if (rt > this.deadzone) {
                    this.setActionPressed(this.ACTION.SPRINT, true);
                }
            }
        }
        
        // Buttons
        const buttons = this.activeGamepad.buttons;
        for (const [action, binding] of Object.entries(this.gamepadBindings)) {
            if (binding.type === 'button' && binding.button < buttons.length) {
                const pressed = buttons[binding.button].pressed;
                this.setActionPressed(action, pressed);
            }
        }
        
        // Vibration
        if (this.vibrationEnabled && this.activeGamepad.vibrationActuator) {
            // Could trigger vibration on events
        }
    }
    
    updateTouchJoystick() {
        // Virtual joystick handling would go here
        // For now, using touch screen areas
    }
    
    // Keyboard handlers
    onKeyDown(key) {
        for (const [action, keys] of Object.entries(this.keyBindings)) {
            if (keys.includes(key)) {
                this.setActionPressed(action, true);
            }
        }
    }
    
    onKeyUp(key) {
        for (const [action, keys] of Object.entries(this.keyBindings)) {
            if (keys.includes(key)) {
                this.setActionPressed(action, false);
            }
        }
    }
    
    // Touch handlers
    onTouchStart(touch) {
        this.touches.set(touch.id, {
            id: touch.id,
            x: touch.x,
            y: touch.y,
            startX: touch.x,
            startY: touch.y,
            time: Date.now()
        });
        this.activeTouches++;
        
        // Determine touch zone
        const zone = this.getTouchZone(touch.x, touch.y);
        this.handleTouchZone(zone, true);
    }
    
    onTouchMove(touch) {
        const touchData = this.touches.get(touch.id);
        if (touchData) {
            touchData.x = touch.x;
            touchData.y = touch.y;
        }
    }
    
    onTouchEnd(touch) {
        const touchData = this.touches.get(touch.id);
        if (touchData) {
            const zone = this.getTouchZone(touchData.x, touchData.y);
            this.handleTouchZone(zone, false);
            this.touches.delete(touch.id);
            this.activeTouches--;
        }
    }
    
    getTouchZone(x, y) {
        const width = this.app.graphicsDevice.width;
        const height = this.app.graphicsDevice.height;
        
        // Left side - movement joystick
        if (x < width * 0.3) {
            return 'joystick';
        }
        // Right side - look pad
        if (x > width * 0.7) {
            return 'look';
        }
        // Bottom center - action buttons
        if (y > height * 0.7) {
            return 'actions';
        }
        // Top - UI
        if (y < height * 0.15) {
            return 'ui';
        }
        return 'none';
    }
    
    handleTouchZone(zone, pressed) {
        switch (zone) {
            case 'joystick':
                // Handled by touch move
                break;
            case 'look':
                // Handled by touch move
                break;
            case 'actions':
                this.setActionPressed(this.ACTION.INTERACT, pressed);
                this.setActionPressed(this.ACTION.FLASHLIGHT_TOGGLE, pressed);
                break;
            case 'ui':
                this.setActionPressed(this.ACTION.UI_MENU, pressed);
                break;
        }
    }
    
    // Action state management
    setActionPressed(action, pressed) {
        const state = this.actionState.get(action) || { pressed: false, value: 0, timestamp: 0 };
        const wasPressed = state.pressed;
        
        state.pressed = pressed;
        state.value = pressed ? 1 : 0;
        if (pressed && !wasPressed) {
            state.timestamp = Date.now();
        }
        this.actionState.set(action, state);
    }
    
    setAxisValue(action, value) {
        this.axisState.set(action, value);
    }
    
    isPressed(action) {
        return this.actionState.get(action)?.pressed || false;
    }
    
    wasPressed(action) {
        return this.actionState.get(action)?.pressed && !this.previousActionState.get(action)?.pressed;
    }
    
    wasReleased(action) {
        return !this.actionState.get(action)?.pressed && this.previousActionState.get(action)?.pressed;
    }
    
    getAxis(action) {
        return this.axisState.get(action) || 0;
    }
    
    getActionValue(action) {
        return this.actionState.get(action)?.value || 0;
    }
    
    // Movement helpers
    getMoveVector() {
        const forward = this.getActionValue(this.ACTION.MOVE_FORWARD) - this.getActionValue(this.ACTION.MOVE_BACKWARD);
        const right = this.getActionValue(this.ACTION.MOVE_RIGHT) - this.getActionValue(this.ACTION.MOVE_LEFT);
        return new pc.Vec2(right, forward);
    }
    
    getLookVector() {
        return new pc.Vec2(
            this.getAxis(this.ACTION.LOOK_HORIZONTAL),
            this.getAxis(this.ACTION.LOOK_VERTICAL)
        );
    }
    
    isSprinting() {
        return this.isPressed(this.ACTION.SPRINT);
    }
    
    isCrouching() {
        return this.isPressed(this.ACTION.CROUCH);
    }
    
    isWalking() {
        return this.isPressed(this.ACTION.WALK);
    }
    
    isJumping() {
        return this.wasPressed(this.ACTION.JUMP);
    }
    
    // Interaction
    isInteracting() {
        return this.wasPressed(this.ACTION.INTERACT);
    }
    
    isInteractAlt() {
        return this.wasPressed(this.ACTION.INTERACT_ALT);
    }
    
    // Flashlight
    isFlashlightToggled() {
        return this.wasPressed(this.ACTION.FLASHLIGHT_TOGGLE);
    }
    
    isFlashlightBoost() {
        return this.isPressed(this.ACTION.FLASHLIGHT_BOOST);
    }
    
    // UI
    isPausePressed() {
        return this.wasPressed(this.ACTION.UI_PAUSE);
    }
    
    isMenuPressed() {
        return this.wasPressed(this.ACTION.UI_MENU);
    }
    
    isInventoryPressed() {
        return this.wasPressed(this.ACTION.UI_INVENTORY);
    }
    
    isMapPressed() {
        return this.wasPressed(this.ACTION.UI_MAP);
    }
    
    isJournalPressed() {
        return this.wasPressed(this.ACTION.UI_JOURNAL);
    }
    
    getUIDirection() {
        const up = this.isPressed(this.ACTION.UI_UP);
        const down = this.isPressed(this.ACTION.UI_DOWN);
        const left = this.isPressed(this.ACTION.UI_LEFT);
        const right = this.isPressed(this.ACTION.UI_RIGHT);
        
        if (up) return 'up';
        if (down) return 'down';
        if (left) return 'left';
        if (right) return 'right';
        return null;
    }
    
    isUIAccept() {
        return this.wasPressed(this.ACTION.UI_ACCEPT);
    }
    
    isUICancel() {
        return this.wasPressed(this.ACTION.UI_CANCEL);
    }
    
    // Debug
    isDebugNoClip() {
        return this.wasPressed(this.ACTION.DEBUG_Noclip);
    }
    
    isDebugGod() {
        return this.wasPressed(this.ACTION.DEBUG_GOD);
    }
    
    isDebugKill() {
        return this.wasPressed(this.ACTION.DEBUG_KILL);
    }
    
    isDebugTeleport() {
        return this.wasPressed(this.ACTION.DEBUG_TELEPORT);
    }
    
    isDebugSpawn() {
        return this.wasPressed(this.ACTION.DEBUG_SPAWN);
    }
    
    // Callbacks
    onAction(action, callback) {
        if (!this.actionCallbacks.has(action)) {
            this.actionCallbacks.set(action, []);
        }
        this.actionCallbacks.get(action).push(callback);
    }
    
    offAction(action, callback) {
        if (this.actionCallbacks.has(action)) {
            const callbacks = this.actionCallbacks.get(action);
            const index = callbacks.indexOf(callback);
            if (index >= 0) callbacks.splice(index, 1);
        }
    }
    
    onAxis(axis, callback) {
        if (!this.axisCallbacks.has(axis)) {
            this.axisCallbacks.set(axis, []);
        }
        this.axisCallbacks.get(axis).push(callback);
    }
    
    processActionCallbacks() {
        for (const [action, state] of this.actionState.entries()) {
            const prevState = this.previousActionState.get(action);
            
            // Pressed
            if (state.pressed && (!prevState || !prevState.pressed)) {
                const callbacks = this.actionCallbacks.get(action) || [];
                for (const cb of callbacks) {
                    try { cb(true, state.value); } catch (e) { console.error(e); }
                }
            }
            
            // Released
            if (!state.pressed && prevState && prevState.pressed) {
                const callbacks = this.actionCallbacks.get(action) || [];
                for (const cb of callbacks) {
                    try { cb(false, 0); } catch (e) { console.error(e); }
                }
            }
            
            // Held
            if (state.pressed && prevState && prevState.pressed) {
                const callbacks = this.actionCallbacks.get(action + '_held') || [];
                for (const cb of callbacks) {
                    try { cb(true, state.value); } catch (e) { console.error(e); }
                }
            }
        }
        
        // Axis callbacks
        for (const [axis, value] of this.axisState.entries()) {
            const prevValue = this.previousAxisState.get(axis) || 0;
            if (Math.abs(value - prevValue) > 0.001) {
                const callbacks = this.axisCallbacks.get(axis) || [];
                for (const cb of callbacks) {
                    try { cb(value, prevValue); } catch (e) { console.error(e); }
                }
            }
        }
    }
    
    // Vibration
    vibrate(duration, strongMagnitude = 1.0, weakMagnitude = 1.0) {
        if (!this.vibrationEnabled || !this.activeGamepad) return;
        if (this.activeGamepad.vibrationActuator) {
            this.activeGamepad.vibrationActuator.playEffect('dual-rumble', {
                duration,
                strongMagnitude,
                weakMagnitude
            });
        } else if (this.activeGamepad.vibrate) {
            this.activeGamepad.vibrate(strongMagnitude, duration);
        }
    }
    
    // Settings
    setSensitivity(value) {
        this.sensitivity = pc.math.clamp(value, 0.1, 5.0);
    }
    
    setInvertY(value) {
        this.invertY = value;
    }
    
    setVibration(value) {
        this.vibrationEnabled = value;
    }
    
    setDeadzone(value) {
        this.deadzone = pc.math.clamp(value, 0, 0.5);
    }
    
    // Key rebinding
    rebindKey(action, keys) {
        if (this.keyBindings[action] !== undefined) {
            this.keyBindings[action] = Array.isArray(keys) ? keys : [keys];
        }
    }
    
    getKeyBinding(action) {
        return this.keyBindings[action] || [];
    }
    
    // Lock/unlock mouse
    lockMouse() {
        this.app.mouse.enablePointerLock();
    }
    
    unlockMouse() {
        this.app.mouse.disablePointerLock();
    }
    
    isMouseLocked() {
        return this.app.mouse.isLocked();
    }
    
    // Save/Load
    toJSON() {
        return {
            sensitivity: this.sensitivity,
            invertY: this.invertY,
            vibrationEnabled: this.vibrationEnabled,
            deadzone: this.deadzone,
            keyBindings: this.keyBindings
        };
    }
    
    fromJSON(data) {
        if (data.sensitivity !== undefined) this.sensitivity = data.sensitivity;
        if (data.invertY !== undefined) this.invertY = data.invertY;
        if (data.vibrationEnabled !== undefined) this.vibrationEnabled = data.vibrationEnabled;
        if (data.deadzone !== undefined) this.deadzone = data.deadzone;
        if (data.keyBindings) this.keyBindings = { ...this.keyBindings, ...data.keyBindings };
    }
}