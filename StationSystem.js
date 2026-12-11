/**
 * StationSystem - Mumbai Local Railway Station Management
 * Lines: Western, Central, Harbour
 * 12 stations with accurate distances and platform lengths
 */
export class StationSystem {
    constructor(app) {
        this.app = app;
        this.gameManager = null;
        
        // Railway lines
        this.LINE = {
            WESTERN: 'western',
            CENTRAL: 'central',
            HARBOUR: 'harbour'
        };
        
        // Station definitions with accurate Mumbai local data
        this.STATIONS = {
            western: [
                { name: 'Churchgate', code: 'C', distance: 0, platformLength: 270, side: 'left', landmark: 'Churchgate Station' },
                { name: 'Marine Lines', code: 'MEL', distance: 2.1, platformLength: 270, side: 'left', landmark: 'Marine Lines' },
                { name: 'Charni Road', code: 'CYR', distance: 3.5, platformLength: 270, side: 'left', landmark: 'Girgaon Chowpatty' },
                { name: 'Grant Road', code: 'GTR', distance: 4.8, platformLength: 270, side: 'left', landmark: 'Grant Road' },
                { name: 'Mumbai Central', code: 'BCT', distance: 6.2, platformLength: 400, side: 'both', landmark: 'Mumbai Central' },
                { name: 'Mahalaxmi', code: 'MX', distance: 8.0, platformLength: 270, side: 'left', landmark: 'Mahalaxmi Temple' },
                { name: 'Lower Parel', code: 'LP', distance: 9.5, platformLength: 270, side: 'left', landmark: 'Lower Parel' },
                { name: 'Elphinstone Road', code: 'ELP', distance: 10.8, platformLength: 270, side: 'left', landmark: 'Parel' },
                { name: 'Dadar', code: 'DR', distance: 12.5, platformLength: 400, side: 'both', landmark: 'Dadar Station' },
                { name: 'Matunga Road', code: 'MTR', distance: 14.2, platformLength: 270, side: 'left', landmark: 'Matunga' },
                { name: 'Mahim', code: 'MM', distance: 15.8, platformLength: 270, side: 'left', landmark: 'Mahim Junction' },
                { name: 'Bandra', code: 'B', distance: 17.5, platformLength: 400, side: 'both', landmark: 'Bandra Station' }
            ],
            central: [
                { name: 'Chhatrapati Shivaji Maharaj Terminus', code: 'CSMT', distance: 0, platformLength: 500, side: 'both', landmark: 'CSMT' },
                { name: 'Masjid', code: 'MSD', distance: 1.2, platformLength: 270, side: 'left', landmark: 'Masjid' },
                { name: 'Sandhurst Road', code: 'SNRD', distance: 2.5, platformLength: 270, side: 'left', landmark: 'Dongri' },
                { name: 'Byculla', code: 'BY', distance: 4.0, platformLength: 270, side: 'left', landmark: 'Byculla Zoo' },
                { name: 'Chinchpokli', code: 'CHG', distance: 5.2, platformLength: 270, side: 'left', landmark: 'Chinchpokli' },
                { name: 'Currey Road', code: 'CRD', distance: 6.5, platformLength: 270, side: 'left', landmark: 'Currey Road' },
                { name: 'Parel', code: 'PR', distance: 7.8, platformLength: 270, side: 'left', landmark: 'Parel' },
                { name: 'Dadar', code: 'DR', distance: 9.5, platformLength: 400, side: 'both', landmark: 'Dadar Station' },
                { name: 'Matunga', code: 'MTN', distance: 11.0, platformLength: 270, side: 'left', landmark: 'Matunga' },
                { name: 'Sion', code: 'SIN', distance: 12.8, platformLength: 270, side: 'left', landmark: 'Sion' },
                { name: 'Kurla', code: 'CLA', distance: 15.5, platformLength: 400, side: 'both', landmark: 'Kurla' },
                { name: 'Ghatkopar', code: 'G', distance: 18.2, platformLength: 270, side: 'left', landmark: 'Ghatkopar' }
            ],
            harbour: [
                { name: 'Chhatrapati Shivaji Maharaj Terminus', code: 'CSMT', distance: 0, platformLength: 500, side: 'both', landmark: 'CSMT' },
                { name: 'Dockyard Road', code: 'DKRD', distance: 2.0, platformLength: 270, side: 'left', landmark: 'Dockyard' },
                { name: 'Reay Road', code: 'RR', distance: 3.5, platformLength: 270, side: 'left', landmark: 'Reay Road' },
                { name: 'Cotton Green', code: 'CTGN', distance: 5.0, platformLength: 270, side: 'left', landmark: 'Cotton Green' },
                { name: 'Sewri', code: 'SVE', distance: 6.5, platformLength: 270, side: 'left', landmark: 'Sewri Fort' },
                { name: 'Wadala Road', code: 'VDLR', distance: 8.5, platformLength: 270, side: 'left', landmark: 'Wadala' },
                { name: 'Kurla', code: 'CLA', distance: 11.0, platformLength: 400, side: 'both', landmark: 'Kurla' },
                { name: 'Chunabhatti', code: 'CHB', distance: 12.5, platformLength: 270, side: 'left', landmark: 'Chunabhatti' },
                { name: 'GTB Nagar', code: 'GTBN', distance: 14.0, platformLength: 270, side: 'left', landmark: 'GTB Nagar' },
                { name: 'Guru Tegh Bahadur Nagar', code: 'GTBN', distance: 14.0, platformLength: 270, side: 'left', landmark: 'GTB Nagar' },
                { name: 'Chembur', code: 'CMBR', distance: 16.5, platformLength: 270, side: 'left', landmark: 'Chembur' },
                { name: 'Mankhurd', code: 'MNKD', distance: 19.5, platformLength: 270, side: 'left', landmark: 'Mankhurd' }
            ]
        };
        
        // Current state
        this.currentLine = this.LINE.WESTERN;
        this.currentStationIndex = 0;
        this.nextStationIndex = 1;
        this.stationProgress = 0; // 0-1 between stations
        this.isAtStation = false;
        this.stationDwellTime = 0;
        this.dwellDuration = 30; // seconds
        
        // Station entities
        this.stationEntities = new Map();
        this.platformEntities = new Map();
        this.trackEntities = [];
        
        // Horror modifiers per station
        this.stationHorrorModifiers = {
            'Churchgate': 0.1,
            'Marine Lines': 0.2,
            'Charni Road': 0.3,
            'Grant Road': 0.4,
            'Mumbai Central': 0.3,
            'Mahalaxmi': 0.5,
            'Lower Parel': 0.6,
            'Elphinstone Road': 0.7,
            'Dadar': 0.4,
            'Matunga Road': 0.8,
            'Mahim': 0.9,
            'Bandra': 0.6,
            'CSMT': 0.2,
            'Masjid': 0.5,
            'Sandhurst Road': 0.6,
            'Byculla': 0.7,
            'Chinchpokli': 0.8,
            'Currey Road': 0.6,
            'Parel': 0.7,
            'Matunga': 0.5,
            'Sion': 0.6,
            'Kurla': 0.4,
            'Ghatkopar': 0.7,
            'Dockyard Road': 0.6,
            'Reay Road': 0.7,
            'Cotton Green': 0.8,
            'Sewri': 0.9,
            'Wadala Road': 0.6,
            'Chunabhatti': 0.7,
            'GTB Nagar': 0.6,
            'Chembur': 0.7,
            'Mankhurd': 0.8
        };
    }
    
    init(gameManager) {
        this.gameManager = gameManager;
        this.buildStations();
        console.log('[StationSystem] Initialized with', this.getStationCount(), 'stations');
    }
    
    buildStations() {
        const lineStations = this.STATIONS[this.currentLine];
        
        for (let i = 0; i < lineStations.length; i++) {
            const stationData = lineStations[i];
            const stationEntity = this.createStationEntity(stationData, i);
            this.stationEntities.set(stationData.code, stationEntity);
        }
        
        // Create track segments between stations
        this.createTrackSegments();
    }
    
    createStationEntity(stationData, index) {
        const entity = new pc.Entity(`Station_${stationData.code}`);
        
        // Station root position along track
        const trackOffset = stationData.distance * 1000; // Convert km to meters
        entity.setPosition(trackOffset, 0, 0);
        
        // Platform
        const platformLength = stationData.platformLength;
        const platformWidth = stationData.side === 'both' ? 12 : 6;
        
        const platform = new pc.Entity('Platform');
        platform.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(platformWidth / 2, 0.5, platformLength / 2)
        });
        const platformMat = new pc.StandardMaterial();
        platformMat.diffuse = new pc.Color(0.4, 0.4, 0.4);
        platformMat.update();
        platform.model.material = platformMat;
        platform.setLocalPosition(0, 0.5, 0);
        entity.addChild(platform);
        
        // Platform surface texture (yellow tactile strip)
        const tactileStrip = new pc.Entity('TactileStrip');
        tactileStrip.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(platformWidth / 2 - 0.5, 0.05, 0.3)
        });
        const tactileMat = new pc.StandardMaterial();
        tactileMat.diffuse = new pc.Color(1, 0.8, 0);
        tactileMat.emissive = new pc.Color(1, 0.8, 0);
        tactileMat.emissiveIntensity = 2;
        tactileMat.update();
        tactileStrip.model.material = tactileMat;
        tactileStrip.setLocalPosition(0, 1.1, platformLength / 2 - 0.3);
        entity.addChild(tactileStrip);
        
        // Station name sign
        const sign = new pc.Entity('StationSign');
        sign.setLocalPosition(0, 4, -platformLength / 2 + 5);
        
        // Platform shelter (roof)
        const shelter = new pc.Entity('Shelter');
        shelter.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(platformWidth / 2 + 1, 0.2, platformLength / 3)
        });
        const shelterMat = new pc.StandardMaterial();
        shelterMat.diffuse = new pc.Color(0.2, 0.2, 0.3);
        shelterMat.update();
        shelter.model.material = shelterMat;
        shelter.setLocalPosition(0, 4, 0);
        entity.addChild(shelter);
        
        // Pillars
        const pillarCount = Math.ceil(platformLength / 10);
        for (let i = 0; i < pillarCount; i++) {
            const pillar = new pc.Entity(`Pillar_${i}`);
            pillar.addComponent('model', {
                type: 'cylinder',
                radius: 0.3,
                height: 4,
                capSegments: 8
            });
            const pillarMat = new pc.StandardMaterial();
            pillarMat.diffuse = new pc.Color(0.3, 0.3, 0.3);
            pillarMat.update();
            pillar.model.material = pillarMat;
            const z = -platformLength / 2 + (i + 0.5) * (platformLength / pillarCount);
            const x = platformWidth / 2 + 0.5;
            pillar.setLocalPosition(x, 2, z);
            entity.addChild(pillar);
        }
        
        // Station name board
        const nameBoard = new pc.Entity('NameBoard');
        nameBoard.setLocalPosition(0, 5, 0);
        entity.addChild(nameBoard);
        
        // Benches
        for (let i = 0; i < Math.floor(platformLength / 15); i++) {
            const bench = this.createBench();
            const z = -platformLength / 2 + 10 + i * 15;
            bench.setLocalPosition(platformWidth / 2 - 1.5, 0.5, z);
            entity.addChild(bench);
        }
        
        // Ticket counter / station master room (major stations only)
        if (platformLength >= 400) {
            const building = this.createStationBuilding();
            building.setLocalPosition(platformWidth / 2 + 8, 3, 0);
            entity.addChild(building);
        }
        
        // Overhead equipment (OHE) poles
        this.createOHEPoles(entity, platformLength);
        
        // Store reference
        this.platformEntities.set(stationData.code, platform);
        
        // Add to scene
        this.app.root.addChild(entity);
        
        return entity;
    }
    
    createBench() {
        const bench = new pc.Entity('Bench');
        
        // Seat
        const seat = new pc.Entity('Seat');
        seat.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(1.5, 0.1, 0.4)
        });
        const seatMat = new pc.StandardMaterial();
        seatMat.diffuse = new pc.Color(0.3, 0.3, 0.3);
        seatMat.update();
        seat.model.material = seatMat;
        seat.setLocalPosition(0, 0.45, 0);
        bench.addChild(seat);
        
        // Back
        const back = new pc.Entity('Back');
        back.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(1.5, 0.4, 0.05)
        });
        back.model.material = seatMat;
        back.setLocalPosition(0, 0.85, -0.45);
        bench.addChild(back);
        
        // Legs
        for (let i = 0; i < 4; i++) {
            const leg = new pc.Entity(`Leg_${i}`);
            leg.addComponent('model', {
                type: 'cylinder',
                radius: 0.05,
                height: 0.4
            });
            const legMat = new pc.StandardMaterial();
            legMat.diffuse = new pc.Color(0.2, 0.2, 0.2);
            legMat.update();
            leg.model.material = legMat;
            const x = (i % 2 === 0 ? -1 : 1) * 1.3;
            const z = (i < 2 ? -1 : 1) * 0.35;
            leg.setLocalPosition(x, 0.2, z);
            bench.addChild(leg);
        }
        
        return bench;
    }
    
    createStationBuilding() {
        const building = new pc.Entity('StationBuilding');
        
        // Main structure
        const main = new pc.Entity('Main');
        main.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(10, 6, 15)
        });
        const mainMat = new pc.StandardMaterial();
        mainMat.diffuse = new pc.Color(0.6, 0.5, 0.4);
        mainMat.update();
        main.model.material = mainMat;
        building.addChild(main);
        
        // Roof
        const roof = new pc.Entity('Roof');
        roof.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(11, 0.5, 16)
        });
        const roofMat = new pc.StandardMaterial();
        roofMat.diffuse = new pc.Color(0.8, 0.3, 0.2);
        roofMat.update();
        roof.model.material = roofMat;
        roof.setLocalPosition(0, 6.5, 0);
        building.addChild(roof);
        
        // Windows
        for (let x = -8; x <= 8; x += 4) {
            for (let z = -12; z <= 12; z += 6) {
                const window = new pc.Entity('Window');
                window.addComponent('model', {
                    type: 'box',
                    halfExtents: new pc.Vec3(1.2, 1.5, 0.05)
                });
                const windowMat = new pc.StandardMaterial();
                windowMat.diffuse = new pc.Color(0.2, 0.3, 0.5);
                windowMat.opacity = 0.7;
                windowMat.update();
                window.model.material = windowMat;
                window.setLocalPosition(x, 0, z + 15.05);
                building.addChild(window);
            }
        }
        
        // Entrance
        const entrance = new pc.Entity('Entrance');
        entrance.addComponent('model', {
            type: 'box',
            halfExtents: new pc.Vec3(2, 3, 0.1)
        });
        entrance.model.material = windowMat;
        entrance.setLocalPosition(0, -3, 15.1);
        building.addChild(entrance);
        
        return building;
    }
    
    createOHEPoles(entity, platformLength) {
        const poleCount = Math.ceil(platformLength / 25) + 1;
        for (let i = 0; i < poleCount; i++) {
            const pole = new pc.Entity(`OHE_Pole_${i}`);
            pole.addComponent('model', {
                type: 'cylinder',
                radius: 0.15,
                height: 12,
                capSegments: 8
            });
            const poleMat = new pc.StandardMaterial();
            poleMat.diffuse = new pc.Color(0.4, 0.4, 0.4);
            poleMat.update();
            pole.model.material = poleMat;
            const z = -platformLength / 2 + i * (platformLength / (poleCount - 1));
            pole.setLocalPosition(-4, 6, z);
            entity.addChild(pole);
            
            // Cross arm
            const arm = new pc.Entity('CrossArm');
            arm.addComponent('model', {
                type: 'box',
                halfExtents: new pc.Vec3(4, 0.1, 0.15)
            });
            arm.model.material = poleMat;
            arm.setLocalPosition(0, 5.8, 0);
            pole.addChild(arm);
            
            // Contact wire (thin line)
            const wire = new pc.Entity('ContactWire');
            wire.addComponent('model', {
                type: 'cylinder',
                radius: 0.02,
                height: 8,
                capSegments: 4
            });
            const wireMat = new pc.StandardMaterial();
            wireMat.diffuse = new pc.Color(0.8, 0.8, 0.7);
            wireMat.update();
            wire.model.material = wireMat;
            wire.setLocalPosition(4, -0.5, 0);
            wire.setLocalEulerAngles(0, 0, 90);
            arm.addChild(wire);
        }
    }
    
    createTrackSegments() {
        const lineStations = this.STATIONS[this.currentLine];
        
        for (let i = 0; i < lineStations.length - 1; i++) {
            const start = lineStations[i];
            const end = lineStations[i + 1];
            const distance = (end.distance - start.distance) * 1000; // meters
            
            const segment = new pc.Entity(`TrackSegment_${start.code}_${end.code}`);
            segment.setPosition(start.distance * 1000, 0, 0);
            
            // Rails
            for (let railSide = -1; railSide <= 1; railSide += 2) {
                const rail = new pc.Entity(`Rail_${railSide > 0 ? 'Right' : 'Left'}`);
                rail.addComponent('model', {
                    type: 'box',
                    halfExtents: new pc.Vec3(0.075, 0.15, distance / 2)
                });
                const railMat = new pc.StandardMaterial();
                railMat.diffuse = new pc.Color(0.1, 0.1, 0.1);
                railMat.metalness = 0.8;
                railMat.roughness = 0.3;
                railMat.update();
                rail.model.material = railMat;
                rail.setLocalPosition(railSide * 0.7, 0.15, 0);
                segment.addChild(rail);
            }
            
            // Sleepers
            const sleeperCount = Math.floor(distance / 0.65);
            for (let j = 0; j < sleeperCount; j++) {
                const sleeper = new pc.Entity(`Sleeper_${j}`);
                sleeper.addComponent('model', {
                    type: 'box',
                    halfExtents: new pc.Vec3(1.3, 0.125, 0.125)
                });
                const sleeperMat = new pc.StandardMaterial();
                sleeperMat.diffuse = new pc.Color(0.3, 0.2, 0.1);
                sleeperMat.update();
                sleeper.model.material = sleeperMat;
                const z = -distance / 2 + j * 0.65;
                sleeper.setLocalPosition(0, 0, z);
                segment.addChild(sleeper);
            }
            
            // Ballast
            const ballast = new pc.Entity('Ballast');
            ballast.addComponent('model', {
                type: 'box',
                halfExtents: new pc.Vec3(3, 0.25, distance / 2)
            });
            const ballastMat = new pc.StandardMaterial();
            ballastMat.diffuse = new pc.Color(0.4, 0.35, 0.3);
            ballastMat.update();
            ballast.model.material = ballastMat;
            ballast.setLocalPosition(0, -0.25, 0);
            segment.addChild(ballast);
            
            this.trackEntities.push(segment);
            this.app.root.addChild(segment);
        }
    }
    
    update(dt) {
        if (!this.gameManager || this.gameManager.state !== this.gameManager.GAME_STATE.PLAYING) return;
        
        const trainSystem = this.gameManager.systems.trainSystem;
        if (!trainSystem) return;
        
        // Update station progress based on train position
        this.updateStationProgress(trainSystem);
        
        // Handle station dwell
        if (this.isAtStation) {
            this.stationDwellTime += dt;
            if (this.stationDwellTime >= this.dwellDuration) {
                this.departStation();
            }
        }
        
        // Update horror modifier based on current station
        this.updateHorrorModifier();
    }
    
    updateStationProgress(trainSystem) {
        const trainPos = trainSystem.getTrackPosition();
        const lineStations = this.STATIONS[this.currentLine];
        
        // Find current segment
        for (let i = 0; i < lineStations.length - 1; i++) {
            const start = lineStations[i];
            const end = lineStations[i + 1];
            const startPos = start.distance * 1000;
            const endPos = end.distance * 1000;
            
            if (trainPos >= startPos && trainPos <= endPos) {
                this.currentStationIndex = i;
                this.nextStationIndex = i + 1;
                this.stationProgress = (trainPos - startPos) / (endPos - startPos);
                
                // Check if at station
                const stationThreshold = 50; // meters
                if (Math.abs(trainPos - startPos) < stationThreshold && trainSystem.getSpeed() < 1) {
                    if (!this.isAtStation) {
                        this.arriveAtStation(start);
                    }
                } else if (Math.abs(trainPos - endPos) < stationThreshold && trainSystem.getSpeed() < 1) {
                    if (!this.isAtStation) {
                        this.arriveAtStation(end);
                    }
                }
                break;
            }
        }
    }
    
    arriveAtStation(station) {
        this.isAtStation = true;
        this.stationDwellTime = 0;
        this.currentStationIndex = this.STATIONS[this.currentLine].findIndex(s => s.code === station.code);
        
        console.log(`[StationSystem] Arrived at ${station.name}`);
        
        // Trigger station arrival events
        if (this.gameManager.systems.horrorSystem) {
            const modifier = this.stationHorrorModifiers[station.name] || 0.5;
            this.gameManager.systems.horrorSystem.setLocationIntensity(modifier);
        }
        
        // Open doors
        if (this.gameManager.systems.trainSystem) {
            this.gameManager.systems.trainSystem.openDoors();
        }
        
        // Notify UI
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.showStationArrival(station);
        }
        
        // Play arrival sound
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playStationArrival(station.name);
        }
    }
    
    departStation() {
        const lineStations = this.STATIONS[this.currentLine];
        const station = lineStations[this.currentStationIndex];
        
        this.isAtStation = false;
        this.stationDwellTime = 0;
        
        console.log(`[StationSystem] Departed from ${station.name}`);
        
        // Close doors
        if (this.gameManager.systems.trainSystem) {
            this.gameManager.systems.trainSystem.closeDoors();
        }
        
        // Notify UI
        if (this.gameManager.systems.uiManager) {
            this.gameManager.systems.uiManager.showStationDeparture(station);
        }
        
        // Play departure sound
        if (this.gameManager.systems.audioManager) {
            this.gameManager.systems.audioManager.playStationDeparture();
        }
    }
    
    updateHorrorModifier() {
        if (!this.isAtStation) return;
        
        const lineStations = this.STATIONS[this.currentLine];
        const station = lineStations[this.currentStationIndex];
        if (station) {
            const modifier = this.stationHorrorModifiers[station.name] || 0.5;
            if (this.gameManager.systems.horrorSystem) {
                this.gameManager.systems.horrorSystem.setLocationIntensity(modifier);
            }
        }
    }
    
    getCurrentStation() {
        const lineStations = this.STATIONS[this.currentLine];
        if (this.currentStationIndex >= 0 && this.currentStationIndex < lineStations.length) {
            return lineStations[this.currentStationIndex];
        }
        return null;
    }
    
    getNextStation() {
        const lineStations = this.STATIONS[this.currentLine];
        if (this.nextStationIndex >= 0 && this.nextStationIndex < lineStations.length) {
            return lineStations[this.nextStationIndex];
        }
        return null;
    }
    
    getStationProgress() {
        return this.stationProgress;
    }
    
    isTrainAtStation() {
        return this.isAtStation;
    }
    
    getStationDwellRemaining() {
        return Math.max(0, this.dwellDuration - this.stationDwellTime);
    }
    
    setLine(line) {
        if (this.STATIONS[line]) {
            this.currentLine = line;
            this.currentStationIndex = 0;
            this.nextStationIndex = 1;
            this.stationProgress = 0;
            this.rebuildStations();
        }
    }
    
    rebuildStations() {
        // Clear existing
        for (const entity of this.stationEntities.values()) {
            entity.destroy();
        }
        for (const entity of this.trackEntities) {
            entity.destroy();
        }
        this.stationEntities.clear();
        this.platformEntities.clear();
        this.trackEntities = [];
        
        // Rebuild
        this.buildStations();
    }
    
    getStationCount() {
        return this.STATIONS[this.currentLine].length;
    }
    
    getAllStations() {
        return this.STATIONS[this.currentLine];
    }
    
    getHorrorModifier(stationName) {
        return this.stationHorrorModifiers[stationName] || 0.5;
    }
    
    // Save/Load
    toJSON() {
        return {
            currentLine: this.currentLine,
            currentStationIndex: this.currentStationIndex,
            nextStationIndex: this.nextStationIndex,
            stationProgress: this.stationProgress,
            isAtStation: this.isAtStation,
            stationDwellTime: this.stationDwellTime
        };
    }
    
    fromJSON(data) {
        this.currentLine = data.currentLine || this.LINE.WESTERN;
        this.currentStationIndex = data.currentStationIndex || 0;
        this.nextStationIndex = data.nextStationIndex || 1;
        this.stationProgress = data.stationProgress || 0;
        this.isAtStation = data.isAtStation || false;
        this.stationDwellTime = data.stationDwellTime || 0;
        this.rebuildStations();
    }
}