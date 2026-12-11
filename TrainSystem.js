/**
 * TrainSystem - Mumbai local train simulation
 * Handles 12-car EMU, physics, ATP, doors, and station stops
 */
export class TrainSystem {
    constructor(app, assetLoader) {
        this.app = app;
        this.assetLoader = assetLoader;
        this.gameManager = null;
        
        // Train configuration
        this.config = {
            cars: 12,
            carLength: 22.6,
            carWidth: 3.2,
            carHeight: 3.9,
            maxSpeed: 30.56, // 110 km/h in m/s
            acceleration: 1.0,
            deceleration: 1.2,
            emergencyDecel: 2.5,
            doorOpenTime: 3.0,
            doorCloseTime: 2.0
        };
        
        // State
        this.currentSpeed = 0;
        this.targetSpeed = 0;
        this.position = 0; // Distance along track in meters
        this.atStation = false;
        this.doorsOpen = false;
        this.doorTimer = 0;
        this.stationStopTimer = 0;
        this.currentStationIndex = 0;
        
        // ATP (Automatic Train Protection)
        this.atp = {
            enabled: true,
            maxAllowedSpeed: 30.56,
            warningSpeed: 27.5,
            emergencyBrake: false
        };
        
        // Train entity
        this.trainEntity = null;
        this.carEntities = [];
        
        // Callbacks
        this.onStationArrive = null;
        this.onStationDepart = null;
        this.onDoorsOpen = null;
        this.onDoorsClose = null;
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.createTrain();
        console.log('[TrainSystem] Initialized');
    }
    
    createTrain() {
        this.trainEntity = new pc.Entity('Train');
        this.app.root.addChild(this.trainEntity);
        
        // Use the Indian passenger train as base model
        const trainAsset = this.assetLoader.getEntity('indian_main');
        if (trainAsset) {
            // Clone and scale for each car
            for (let i = 0; i < this.config.cars; i++) {
                const car = trainAsset.clone();
                car.name = `Car_${i + 1}`;
                car.setLocalPosition(0, 0, -i * this.config.carLength);
                car.setLocalScale(
                    this.config.carWidth / 3.2,
                    this.config.carHeight / 3.9,
                    this.config.carLength / 22.6
                );
                this.trainEntity.addChild(car);
                this.carEntities.push(car);
            }
        } else {
            // Fallback: create procedural train cars
            this.createProceduralTrain();
        }
        
        // Position at first station
        this.trainEntity.setPosition(0, 1.5, 0);
    }
    
    createProceduralTrain() {
        const carMaterial = new pc.StandardMaterial();
        carMaterial.diffuse = new pc.Color(0.4, 0.4, 0.45);
        carMaterial.metalness = 0.3;
        carMaterial.roughness = 0.7;
        carMaterial.update();
        
        for (let i = 0; i < this.config.cars; i++) {
            const car = new pc.Entity(`Car_${i + 1}`);
            car.addComponent('model', {
                type: 'box',
                halfExtents: new pc.Vec3(
                    this.config.carWidth / 2,
                    this.config.carHeight / 2,
                    this.config.carLength / 2
                )
            });
            car.model.material = carMaterial;
            car.setLocalPosition(0, this.config.carHeight / 2, -i * this.config.carLength);
            this.trainEntity.addChild(car);
            this.carEntities.push(car);
            
            // Add windows
            this.addWindows(car, i);
        }
        
        // Headlight on first car
        this.addHeadlight(this.carEntities[0]);
        // Taillights on last car
        this.addTaillights(this.carEntities[this.config.cars - 1]);
    }
    
    addWindows(car, carIndex) {
        const windowMat = new pc.StandardMaterial();
        windowMat.diffuse = new pc.Color(0.1, 0.15, 0.2);
        windowMat.opacity = 0.3;
        windowMat.blendType = pc.BLEND_NORMAL;
        windowMat.update();
        
        const windowCount = Math.floor(this.config.carLength / 2);
        for (let w = 0; w < windowCount; w++) {
            const window = new pc.Entity(`Window_${w}`);
            window.addComponent('model', {
                type: 'box',
                halfExtents: new pc.Vec3(0.6, 0.5, 0.02)
            });
            window.model.material = windowMat;
            window.setLocalPosition(0, 0.2, -this.config.carLength / 2 + 1 + w * 2);
            window.setLocalRotation(0, 90, 0);
            car.addChild(window);
        }
    }
    
    addHeadlight(car) {
        const light = new pc.Entity('Headlight');
        light.addComponent('light', {
            type: 'spot',
            color: new pc.Color(1, 0.95, 0.8),
            intensity: 5,
            innerConeAngle: 30,
            outerConeAngle: 45,
            range: 100,
            castShadows: true
        });
        light.setLocalPosition(0, 1.5, this.config.carLength / 2 + 0.5);
        light.setLocalRotation(-10, 0, 0);
        car.addChild(light);
        this.headlight = light.light;
    }
    
    addTaillights(car) {
        const left = new pc.Entity('Taillight_L');
        left.addComponent('light', {
            type: 'point',
            color: new pc.Color(1, 0.1, 0.1),
            intensity: 2,
            range: 20
        });
        left.setLocalPosition(-1.2, 1, -this.config.carLength / 2 - 0.2);
        car.addChild(left);
        
        const right = new pc.Entity('Taillight_R');
        right.addComponent('light', {
            type: 'point',
            color: new pc.Color(1, 0.1, 0.1),
            intensity: 2,
            range: 20
        });
        right.setLocalPosition(1.2, 1, -this.config.carLength / 2 - 0.2);
        car.addChild(right);
    }
    
    update(dt) {
        if (!this.gameManager || this.gameManager.state !== this.gameManager.GAME_STATE.PLAYING) return;
        
        this.updatePhysics(dt);
        this.updateATP();
        this.updateDoors(dt);
        this.updateStationLogic(dt);
        this.updateVisuals();
    }
    
    updatePhysics(dt) {
        // Acceleration/deceleration
        const accel = this.targetSpeed > this.currentSpeed ? this.config.acceleration : this.config.deceleration;
        const diff = this.targetSpeed - this.currentSpeed;
        const maxChange = accel * dt;
        
        if (Math.abs(diff) < maxChange) {
            this.currentSpeed = this.targetSpeed;
        } else {
            this.currentSpeed += Math.sign(diff) * maxChange;
        }
        
        // Emergency brake
        if (this.atp.emergencyBrake) {
            this.currentSpeed = Math.max(0, this.currentSpeed - this.config.emergencyDecel * dt);
            if (this.currentSpeed <= 0.1) {
                this.atp.emergencyBrake = false;
            }
        }
        
        // Update position
        this.position += this.currentSpeed * dt;
        this.trainEntity.setPosition(0, 1.5, -this.position);
    }
    
    updateATP() {
        if (!this.atp.enabled) return;
        
        // Check speed limits
        if (this.currentSpeed > this.atp.maxAllowedSpeed) {
            this.atp.emergencyBrake = true;
            this.targetSpeed = 0;
        } else if (this.currentSpeed > this.atp.warningSpeed) {
            // Warning - reduce target speed
            this.targetSpeed = Math.min(this.targetSpeed, this.atp.warningSpeed);
        }
        
        // Station approach speed limit
        const station = this.gameManager.getCurrentStation();
        const nextStation = this.gameManager.getNextStation();
        if (nextStation) {
            const distToStation = (nextStation.distance * 1000) - this.position;
            if (distToStation < 500 && distToStation > 0) {
                const allowedSpeed = Math.max(5, (distToStation / 500) * 20);
                this.atp.maxAllowedSpeed = allowedSpeed;
            } else {
                this.atp.maxAllowedSpeed = this.config.maxSpeed;
            }
        }
    }
    
    updateDoors(dt) {
        if (this.doorsOpen) {
            this.doorTimer -= dt;
            if (this.doorTimer <= 0) {
                this.closeDoors();
            }
        }
    }
    
    updateStationLogic(dt) {
        if (this.atStation) {
            this.stationStopTimer -= dt;
            if (this.stationStopTimer <= 0) {
                this.departStation();
            }
        } else {
            // Check for station arrival
            const nextStation = this.gameManager.getNextStation();
            if (nextStation) {
                const distToStation = (nextStation.distance * 1000) - this.position;
                if (distToStation <= 10 && this.currentSpeed < 1) {
                    this.arriveAtStation(nextStation);
                }
            }
        }
    }
    
    arriveAtStation(station) {
        this.atStation = true;
        this.currentStationIndex = this.gameManager.stationIndex;
        this.stationStopTimer = this.config.doorOpenTime;
        this.openDoors();
        
        if (this.onStationArrive) this.onStationArrive(station);
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playSFX('station_arrive', this.trainEntity.getPosition());
        }
        
        console.log(`[TrainSystem] Arrived at ${station.name}`);
    }
    
    departStation() {
        this.closeDoors();
        this.atStation = false;
        this.targetSpeed = this.config.maxSpeed * 0.3; // Start slow
        
        if (this.onStationDepart) this.onStationDepart();
        this.gameManager.advanceStation();
        
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playSFX('station_depart', this.trainEntity.getPosition());
        }
        
        console.log('[TrainSystem] Departed station');
    }
    
    openDoors() {
        this.doorsOpen = true;
        this.doorTimer = this.config.doorOpenTime;
        if (this.onDoorsOpen) this.onDoorsOpen();
        console.log('[TrainSystem] Doors opened');
    }
    
    closeDoors() {
        this.doorsOpen = false;
        this.doorTimer = this.config.doorCloseTime;
        if (this.onDoorsClose) this.onDoorsClose();
        console.log('[TrainSystem] Doors closed');
    }
    
    updateVisuals() {
        // Animate wheels if we have them
        const wheelSpeed = this.currentSpeed / 0.5; // Approximate
        // Could rotate bogies here
        
        // Headlight intensity based on speed
        if (this.headlight) {
            this.headlight.intensity = 2 + (this.currentSpeed / this.config.maxSpeed) * 3;
        }
    }
    
    // Public API
    setTargetSpeed(speed) {
        this.targetSpeed = Math.max(0, Math.min(speed, this.config.maxSpeed));
    }
    
    emergencyStop() {
        this.atp.emergencyBrake = true;
        this.targetSpeed = 0;
    }
    
    getSpeed() {
        return this.currentSpeed;
    }
    
    getSpeedKmh() {
        return this.currentSpeed * 3.6;
    }
    
    getPosition() {
        return this.position;
    }
    
    isAtStation() {
        return this.atStation;
    }
    
    areDoorsOpen() {
        return this.doorsOpen;
    }
}