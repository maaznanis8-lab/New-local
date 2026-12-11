/**
 * PlayerController - First-person player movement and interaction
 * Walk/run/crouch, stamina, jump, flashlight toggle, interaction
 */
export class PlayerController {
    constructor(app, assetLoader) {
        this.app = app;
        this.assetLoader = assetLoader;
        this.gameManager = null;
        
        // Movement config
        this.config = {
            walkSpeed: 4.5,
            runSpeed: 7.5,
            crouchSpeed: 2.0,
            jumpForce: 8.0,
            gravity: -20.0,
            staminaMax: 100,
            staminaDrain: 15, // per second while running
            staminaRegen: 10, // per second while walking
            staminaRegenDelay: 2.0,
            crouchHeight: 1.0,
            standHeight: 1.7,
            cameraHeightOffset: 0.1,
            interactionRange: 2.5,
            stepHeight: 0.3,
            slopeLimit: 45
        };
        
        // State
        this.velocity = new pc.Vec3(0, 0, 0);
        this.isGrounded = false;
        this.isCrouching = false;
        this.isRunning = false;
        this.stamina = this.config.staminaMax;
        this.staminaTimer = 0;
        this.canJump = true;
        
        // Camera
        this.camera = null;
        this.cameraPitch = 0;
        this.cameraYaw = 0;
        
        // Input state
        this.input = {
            forward: false, backward: false, left: false, right: false,
            jump: false, crouch: false, sprint: false, walk: false,
            interact: false, useItem: false, dropItem: false,
            toggleFlashlight: false,
            lookX: 0, lookY: 0
        };
        
        // Player entity
        this.playerEntity = null;
        this.collision = null;
        this.rigidbody = null;
        
        // Interaction
        this.currentInteractable = null;
        this.heldItem = null;
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.createPlayer();
        this.setupInput();
        console.log('[PlayerController] Initialized');
    }
    
    createPlayer() {
        this.playerEntity = new pc.Entity('Player');
        this.app.root.addChild(this.playerEntity);
        
        // Collision capsule
        this.collision = this.playerEntity.addComponent('collision', {
            type: 'capsule',
            radius: 0.4,
            height: this.config.standHeight,
            axis: 1
        });
        
        // Rigidbody for physics
        this.rigidbody = this.playerEntity.addComponent('rigidbody', {
            type: 'dynamic',
            mass: 80,
            linearDamping: 0.1,
            angularDamping: 1,
            angularFactor: new pc.Vec3(0, 0, 0),
            friction: 0.5,
            restitution: 0
        });
        
        // Camera entity
        this.camera = new pc.Entity('Camera');
        this.camera.addComponent('camera', {
            clearColor: new pc.Color(0.05, 0.02, 0.02),
            farClip: 500,
            nearClip: 0.1,
            fov: 75
        });
        this.camera.addComponent('audiolistener');
        this.playerEntity.addChild(this.camera);
        this.updateCameraPosition();
        
        // Start position - inside first train car
        this.playerEntity.setPosition(0, 2, -5);
    }
    
    updateCameraPosition() {
        const height = this.isCrouching ? this.config.crouchHeight : this.config.standHeight;
        this.camera.setLocalPosition(0, height + this.config.cameraHeightOffset, 0);
    }
    
    setupInput() {
        const { keyboard, mouse, gamepads } = this.app;
        
        // Keyboard
        keyboard.on('keydown', (e) => this.onKeyDown(e));
        keyboard.on('keyup', (e) => this.onKeyUp(e));
        
        // Mouse look
        if (mouse) {
            mouse.on('mousemove', (e) => this.onMouseMove(e));
            mouse.on('mousedown', (e) => this.onMouseDown(e));
            mouse.on('mouseup', (e) => this.onMouseUp(e));
            // Lock pointer on click
            canvas.addEventListener('click', () => {
                if (mouse.isLocked() === false) {
                    mouse.enablePointerLock();
                }
            });
        }
        
        // Touch for mobile
        if (this.app.touch) {
            this.setupTouchControls();
        }
        
        // Gamepad
        if (gamepads) {
            gamepads.on('connect', (gp) => this.onGamepadConnect(gp));
            gamepads.on('disconnect', (gp) => this.onGamepadDisconnect(gp));
        }
    }
    
    onKeyDown(e) {
        switch (e.key) {
            case 'w': case 'W': case 'ArrowUp': this.input.forward = true; break;
            case 's': case 'S': case 'ArrowDown': this.input.backward = true; break;
            case 'a': case 'A': case 'ArrowLeft': this.input.left = true; break;
            case 'd': case 'D': case 'ArrowRight': this.input.right = true; break;
            case ' ': this.input.jump = true; break;
            case 'ShiftLeft': case 'ShiftRight': this.input.sprint = true; break;
            case 'ControlLeft': case 'ControlRight': this.input.crouch = true; break;
            case 'e': case 'E': this.input.interact = true; break;
            case 'f': case 'F': this.input.toggleFlashlight = true; break;
            case 'q': case 'Q': this.input.dropItem = true; break;
            case 'r': case 'R': this.input.useItem = true; break;
            case 'Escape': this.input.pause = true; break;
        }
    }
    
    onKeyUp(e) {
        switch (e.key) {
            case 'w': case 'W': case 'ArrowUp': this.input.forward = false; break;
            case 's': case 'S': case 'ArrowDown': this.input.backward = false; break;
            case 'a': case 'A': case 'ArrowLeft': this.input.left = false; break;
            case 'd': case 'D': case 'ArrowRight': this.input.right = false; break;
            case ' ': this.input.jump = false; break;
            case 'ShiftLeft': case 'ShiftRight': this.input.sprint = false; break;
            case 'ControlLeft': case 'ControlRight': this.input.crouch = false; break;
            case 'e': case 'E': this.input.interact = false; break;
            case 'f': case 'F': this.input.toggleFlashlight = false; break;
            case 'q': case 'Q': this.input.dropItem = false; break;
            case 'r': case 'R': this.input.useItem = false; break;
            case 'Escape': this.input.pause = false; break;
        }
    }
    
    onMouseMove(e) {
        if (!this.app.mouse.isLocked()) return;
        
        const sensitivity = 0.002;
        this.cameraYaw -= e.dx * sensitivity;
        this.cameraPitch -= e.dy * sensitivity;
        this.cameraPitch = Math.max(-Math.PI/2 + 0.01, Math.min(Math.PI/2 - 0.01, this.cameraPitch));
        
        this.playerEntity.setLocalRotation(0, this.cameraYaw * pc.math.RAD_TO_DEG, 0);
        this.camera.setLocalRotation(this.cameraPitch * pc.math.RAD_TO_DEG, 0, 0);
    }
    
    onMouseDown(e) {
        if (e.button === 0) this.input.interact = true;
    }
    
    onMouseUp(e) {
        if (e.button === 0) this.input.interact = false;
    }
    
    setupTouchControls() {
        // Virtual joystick and buttons would be created by UIManager
        // This just sets up the touch event handling
        const touch = this.app.touch;
        touch.on('touchstart', (e) => this.onTouchStart(e));
        touch.on('touchend', (e) => this.onTouchEnd(e));
        touch.on('touchmove', (e) => this.onTouchMove(e));
    }
    
    onTouchStart(e) {
        // Handle virtual joystick / buttons
        for (const touch of e.changedTouches) {
            // Check if touch is on UI elements
            if (this.isTouchOnUI(touch)) continue;
            
            // Right side = look
            if (touch.x > this.app.graphicsDevice.width / 2) {
                this.touchLook = { x: touch.x, y: touch.y };
            } else {
                // Left side = movement joystick
                this.touchMove = { x: touch.x, y: touch.y, startX: touch.x, startY: touch.y };
            }
        }
    }
    
    onTouchEnd(e) {
        for (const touch of e.changedTouches) {
            if (this.touchLook && touch.id === this.touchLook.id) this.touchLook = null;
            if (this.touchMove && touch.id === this.touchMove.id) this.touchMove = null;
        }
    }
    
    onTouchMove(e) {
        for (const touch of e.changedTouches) {
            if (this.touchLook && touch.id === this.touchLook.id) {
                const sensitivity = 0.003;
                this.cameraYaw -= (touch.x - this.touchLook.x) * sensitivity;
                this.cameraPitch -= (touch.y - this.touchLook.y) * sensitivity;
                this.cameraPitch = Math.max(-Math.PI/2 + 0.01, Math.min(Math.PI/2 - 0.01, this.cameraPitch));
                this.touchLook = { x: touch.x, y: touch.y };
                
                this.playerEntity.setLocalRotation(0, this.cameraYaw * pc.math.RAD_TO_DEG, 0);
                this.camera.setLocalRotation(this.cameraPitch * pc.math.RAD_TO_DEG, 0, 0);
            }
            if (this.touchMove && touch.id === this.touchMove.id) {
                const dx = touch.x - this.touchMove.startX;
                const dy = touch.y - this.touchMove.startY;
                const maxDist = 60;
                const dist = Math.min(Math.sqrt(dx*dx + dy*dy), maxDist);
                const angle = Math.atan2(-dy, dx);
                
                this.input.forward = Math.cos(angle) > 0.3;
                this.input.backward = Math.cos(angle) < -0.3;
                this.input.right = Math.sin(angle) > 0.3;
                this.input.left = Math.sin(angle) < -0.3;
            }
        }
    }
    
    isTouchOnUI(touch) {
        // Check if touch is on UI elements
        return false; // UIManager handles this
    }
    
    onGamepadConnect(gp) {
        this.gamepad = gp;
        console.log('[PlayerController] Gamepad connected:', gp.id);
    }
    
    onGamepadDisconnect(gp) {
        if (this.gamepad === gp) this.gamepad = null;
    }
    
    processGamepad() {
        if (!this.gamepad) return;
        
        const gp = this.gamepad;
        const deadzone = 0.15;
        
        // Left stick - movement
        const lx = gp.getAxes(pc.PAD_L_STICK_X);
        const ly = gp.getAxes(pc.PAD_L_STICK_Y);
        this.input.left = lx < -deadzone;
        this.input.right = lx > deadzone;
        this.input.forward = ly < -deadzone;
        this.input.backward = ly > deadzone;
        
        // Right stick - look
        const rx = gp.getAxes(pc.PAD_R_STICK_X);
        const ry = gp.getAxes(pc.PAD_R_STICK_Y);
        if (Math.abs(rx) > deadzone || Math.abs(ry) > deadzone) {
            const sensitivity = 0.05;
            this.cameraYaw -= rx * sensitivity;
            this.cameraPitch -= ry * sensitivity;
            this.cameraPitch = Math.max(-Math.PI/2 + 0.01, Math.min(Math.PI/2 - 0.01, this.cameraPitch));
            
            this.playerEntity.setLocalRotation(0, this.cameraYaw * pc.math.RAD_TO_DEG, 0);
            this.camera.setLocalRotation(this.cameraPitch * pc.math.RAD_TO_DEG, 0, 0);
        }
        
        // Buttons
        this.input.jump = gp.isPressed(pc.PAD_FACE_1); // A / Cross
        this.input.crouch = gp.isPressed(pc.PAD_FACE_2); // B / Circle
        this.input.sprint = gp.isPressed(pc.PAD_L_TRIGGER_1); // LB / L1
        this.input.interact = gp.isPressed(pc.PAD_FACE_3); // X / Square
        this.input.toggleFlashlight = gp.isPressed(pc.PAD_FACE_4); // Y / Triangle
    }
    
    update(dt) {
        if (!this.gameManager || this.gameManager.state !== this.gameManager.GAME_STATE.PLAYING) return;
        
        this.processGamepad();
        this.updateMovement(dt);
        this.updateStamina(dt);
        this.updateCrouch(dt);
        this.checkGrounded();
        this.updateInteraction();
        
        // Handle one-shot inputs
        if (this.input.jump && this.canJump) this.jump();
        if (this.input.interact) this.interact();
        if (this.input.toggleFlashlight) this.toggleFlashlight();
        if (this.input.useItem) this.useItem();
        if (this.input.dropItem) this.dropItem();
        
        // Apply velocity
        if (this.rigidbody) {
            this.rigidbody.linearVelocity = this.velocity;
        }
    }
    
    updateMovement(dt) {
        const forward = this.input.forward ? 1 : 0;
        const backward = this.input.backward ? 1 : 0;
        const left = this.input.left ? 1 : 0;
        const right = this.input.right ? 1 : 0;
        
        const inputX = right - left;
        const inputZ = backward - forward;
        
        if (inputX === 0 && inputZ === 0) {
            // No input - apply damping
            this.velocity.x *= 0.9;
            this.velocity.z *= 0.9;
            this.isRunning = false;
            return;
        }
        
        // Determine speed
        let speed = this.config.walkSpeed;
        this.isRunning = false;
        
        if (this.input.sprint && this.stamina > 10 && !this.isCrouching) {
            speed = this.config.runSpeed;
            this.isRunning = true;
        } else if (this.isCrouching) {
            speed = this.config.crouchSpeed;
        }
        
        // Calculate movement direction relative to camera yaw
        const yaw = this.cameraYaw;
        const moveDir = new pc.Vec3(
            Math.sin(yaw) * inputX + Math.cos(yaw) * inputZ,
            0,
            Math.cos(yaw) * inputX - Math.sin(yaw) * inputZ
        ).normalize();
        
        // Apply acceleration
        const accel = 20;
        this.velocity.x = pc.math.lerp(this.velocity.x, moveDir.x * speed, accel * dt);
        this.velocity.z = pc.math.lerp(this.velocity.z, moveDir.z * speed, accel * dt);
        
        // Apply gravity
        this.velocity.y += this.config.gravity * dt;
    }
    
    updateStamina(dt) {
        if (this.isRunning) {
            this.stamina = Math.max(0, this.stamina - this.config.staminaDrain * dt);
            this.staminaTimer = 0;
        } else {
            this.staminaTimer += dt;
            if (this.staminaTimer >= this.config.staminaRegenDelay) {
                this.stamina = Math.min(this.config.staminaMax, this.stamina + this.config.staminaRegen * dt);
            }
        }
        
        // Notify UI
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.updateStamina(this.stamina / this.config.staminaMax);
        }
    }
    
    updateCrouch(dt) {
        const targetCrouch = this.input.crouch;
        
        if (targetCrouch !== this.isCrouching) {
            this.isCrouching = targetCrouch;
            
            // Update collision capsule
            const height = this.isCrouching ? this.config.crouchHeight : this.config.standHeight;
            this.collision.height = height;
            this.collision.center = new pc.Vec3(0, height / 2, 0);
            
            // Smooth camera transition
            this.updateCameraPosition();
        }
    }
    
    checkGrounded() {
        // Raycast down from player center
        const from = this.playerEntity.getPosition().clone();
        from.y += 0.1;
        const to = from.clone();
        to.y -= 1.2;
        
        const result = this.app.systems.rigidbody?.raycastFirst(from, to);
        this.isGrounded = !!result;
        this.canJump = this.isGrounded;
    }
    
    jump() {
        if (!this.canJump) return;
        
        this.velocity.y = this.config.jumpForce;
        this.isGrounded = false;
        this.canJump = false;
        
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playSFX('jump', this.playerEntity.getPosition());
        }
    }
    
    updateInteraction() {
        // Raycast forward for interactables
        const from = this.camera.getPosition();
        const to = from.clone().add(this.camera.forward.clone().scale(this.config.interactionRange));
        
        const result = this.app.systems.rigidbody?.raycastFirst(from, to);
        
        if (result && result.entity.script?.interactable) {
            this.currentInteractable = result.entity;
            if (this.gameManager.systems.uiManager) {
                this.gameManager.systems.uiManager.showInteractionPrompt(this.currentInteractable);
            }
        } else {
            this.currentInteractable = null;
            if (this.gameManager.systems.uiManager) {
                this.gameManager.systems.uiManager.hideInteractionPrompt();
            }
        }
    }
    
    interact() {
        if (this.currentInteractable && this.currentInteractable.script?.interactable) {
            this.currentInteractable.script.interactable.interact(this);
        }
    }
    
    toggleFlashlight() {
        if (this.gameManager.systems.flashlightSystem) {
            this.gameManager.systems.flashlightSystem.toggle();
        }
    }
    
    useItem() {
        if (this.heldItem && this.heldItem.script?.usable) {
            this.heldItem.script.usable.use(this);
        }
    }
    
    dropItem() {
        if (this.heldItem) {
            // Drop in front of player
            const pos = this.camera.getPosition().clone().add(this.camera.forward.clone().scale(1.5));
            this.heldItem.setPosition(pos);
            this.heldItem = null;
        }
    }
    
    takeDamage(amount) {
        // Handled by sanity system
        if (this.gameManager.systems.sanitySystem) {
            this.gameManager.systems.sanitySystem.drainSanity(amount * 2, 'damage');
        }
    }
    
    heal(amount) {
        if (this.gameManager.systems.sanitySystem) {
            this.gameManager.systems.sanitySystem.restoreSanity(amount);
        }
    }
    
    getPosition() {
        return this.playerEntity.getPosition();
    }
    
    getForward() {
        return this.camera.forward;
    }
}