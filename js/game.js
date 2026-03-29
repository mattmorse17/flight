/* ============================================
   SKYRIDER - Game Engine
   Three.js-powered 3D flight simulator
   ============================================ */

class GameEngine {
    constructor() {
        this.THREE = THREE;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();
        this.world = null;
        this.playerMesh = null;
        this.playerVehicle = null;
        this.otherPlayerMeshes = new Map();

        // Player state
        this.position = new THREE.Vector3(0, 60, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.rotation = new THREE.Euler(0, 0, 0);
        this.speed = 0;
        this.targetSpeed = 40;
        this.maxSpeed = 100;
        this.altitude = 60;
        this.fuel = 100;
        this.score = 0;
        this.coins = 0;
        this.combo = 1;
        this.comboTimer = 0;
        this.boosting = false;
        this.boostFuel = 100;
        this.trickCooldown = 0;
        this.isDoingTrick = false;
        this.trickRotation = 0;
        this.flightTime = 0;
        this.ringsPassed = 0;
        this.coinsCollected = 0;
        this.totalDistance = 0;
        this.level = 1;
        this.xp = 0;
        this.xpToNext = 100;

        // Input
        this.keys = {};
        this.touchInput = { x: 0, y: 0 };
        this.isMobile = 'ontouchstart' in window;

        // Missions
        this.missions = [
            { text: 'Fly through 5 rings!', type: 'rings', target: 5, current: 0, reward: 200 },
            { text: 'Collect 10 energy bolts!', type: 'coins', target: 10, current: 0, reward: 150 },
            { text: 'Reach altitude 200ft!', type: 'altitude', target: 200, current: 0, reward: 100 },
            { text: 'Do 3 barrel rolls!', type: 'tricks', target: 3, current: 0, reward: 250 },
            { text: 'Fly for 60 seconds!', type: 'time', target: 60, current: 0, reward: 100 },
            { text: 'Collect 20 energy bolts!', type: 'coins', target: 20, current: 0, reward: 300 },
            { text: 'Fly through 10 rings!', type: 'rings', target: 10, current: 0, reward: 400 },
            { text: 'Reach speed 80 kts!', type: 'speed', target: 80, current: 0, reward: 150 },
        ];
        this.currentMission = 0;

        // Achievements
        this.achievements = [
            { id: 'first_flight', name: 'First Flight!', icon: '🛫', condition: () => this.flightTime > 5, unlocked: false },
            { id: 'ring_master', name: 'Ring Master', icon: '💫', condition: () => this.ringsPassed >= 10, unlocked: false },
            { id: 'coin_hunter', name: 'Energy Collector', icon: '⚡', condition: () => this.coinsCollected >= 20, unlocked: false },
            { id: 'sky_high', name: 'Sky High', icon: '☁️', condition: () => this.altitude > 300, unlocked: false },
            { id: 'speed_demon', name: 'Speed Demon', icon: '💨', condition: () => this.speed > 90, unlocked: false },
            { id: 'trick_star', name: 'Trick Star', icon: '🌀', condition: () => this.trickCount >= 5, unlocked: false },
            { id: 'score_1000', name: 'Score 1000!', icon: '🏆', condition: () => this.score >= 1000, unlocked: false },
            { id: 'score_5000', name: 'Legendary Pilot', icon: '👑', condition: () => this.score >= 5000, unlocked: false },
        ];
        this.trickCount = 0;

        // Copilot messages
        this.copilotMessages = {
            start: ["Let's go, Captain!", "Ready for takeoff!", "Adventure awaits!"],
            ring: ["Nice ring pass!", "Through the ring! Great!", "Bullseye! 🎯"],
            coin: ["Energy collected!", "Ka-ching! ⚡", "Nice grab!"],
            altitude: ["We're so high up!", "Look at the view!", "Above the clouds!"],
            speed: ["We're going fast!", "Zoom zoom! 💨", "Hold on tight!"],
            trick: ["Awesome trick!", "Woah, barrel roll!", "That was EPIC!"],
            mission: ["Mission complete! 🎉", "Great job, Captain!", "You did it!"],
            fuel_low: ["Fuel is low!", "Find fuel pickups!", "Getting low on power!"],
            nearby: ["Another pilot nearby!", "We've got company!", "Say hi! 👋"],
            idle: ["Beautiful sky today!", "I love flying!", "Look at those clouds!", "Tesla power! ⚡", "Let's find some rings!"]
        };
        this.lastCopilotTime = 0;
        this.copilotInterval = 8;

        // Camera
        this.cameraMode = 'chase'; // chase, cockpit, top
        this.cameraOffset = new THREE.Vector3(0, 3, -10);

        this.running = false;
        this.paused = false;
    }

    init(canvasId) {
        const canvas = document.getElementById(canvasId);

        // Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x89cff0, 200, 1200);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            70, window.innerWidth / window.innerHeight, 0.1, 3000
        );

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = false;

        // Build world
        this.world = new WorldBuilder(this.scene, THREE);
        this.world.build();

        // Input
        this._setupInput();

        // Resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    setVehicle(vehicleId) {
        const vehicle = VEHICLES.find(v => v.id === vehicleId);
        if (!vehicle) return;
        this.playerVehicle = vehicle;

        // Remove old mesh
        if (this.playerMesh) this.scene.remove(this.playerMesh);

        // Build new mesh
        this.playerMesh = vehicle.buildMesh(THREE);
        this.playerMesh.position.copy(this.position);
        this.scene.add(this.playerMesh);

        // Set vehicle stats
        this.maxSpeed = 40 + vehicle.speed * 0.8;
        this.targetSpeed = this.maxSpeed * 0.5;
    }

    start() {
        this.running = true;
        this.paused = false;
        this.score = 0;
        this.coins = 0;
        this.fuel = 100;
        this.combo = 1;
        this.flightTime = 0;
        this.ringsPassed = 0;
        this.coinsCollected = 0;
        this.trickCount = 0;
        this.totalDistance = 0;
        this.level = 1;
        this.xp = 0;
        this.position.set(0, 60, 0);
        this.velocity.set(0, 0, 0);
        this.rotation.set(0, 0, 0);
        this.speed = this.targetSpeed;
        this.currentMission = 0;
        this.missions.forEach(m => m.current = 0);
        this.clock.start();

        this._animate();
    }

    pause() {
        this.paused = true;
    }

    resume() {
        this.paused = false;
        this.clock.getDelta(); // Reset delta
        this._animate();
    }

    stop() {
        this.running = false;
    }

    _setupInput() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'Escape') {
                if (this.paused) this.resume();
                else this.pause();
                if (window.app) window.app.togglePause();
            }
            if (e.code === 'Space') this.boosting = true;
            if (e.code === 'KeyQ' || e.code === 'KeyE') this._doTrick();
            if (e.code === 'KeyC') this._toggleCamera();
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            if (e.code === 'Space') this.boosting = false;
        });

        // Touch controls
        if (this.isMobile) {
            const stickZone = document.getElementById('touch-left');
            const stick = document.getElementById('stick-left');
            let stickActive = false;
            let stickCenter = { x: 0, y: 0 };

            if (stickZone) {
                stickZone.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    stickActive = true;
                    const rect = stickZone.getBoundingClientRect();
                    stickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
                });

                stickZone.addEventListener('touchmove', (e) => {
                    e.preventDefault();
                    if (!stickActive) return;
                    const touch = e.touches[0];
                    const dx = touch.clientX - stickCenter.x;
                    const dy = touch.clientY - stickCenter.y;
                    const maxDist = 50;
                    const dist = Math.min(Math.sqrt(dx * dx + dy * dy), maxDist);
                    const angle = Math.atan2(dy, dx);
                    this.touchInput.x = (Math.cos(angle) * dist) / maxDist;
                    this.touchInput.y = (Math.sin(angle) * dist) / maxDist;
                    if (stick) {
                        stick.style.transform = `translate(${-50 + this.touchInput.x * 30}%, ${-50 + this.touchInput.y * 30}%)`;
                    }
                });

                stickZone.addEventListener('touchend', () => {
                    stickActive = false;
                    this.touchInput.x = 0;
                    this.touchInput.y = 0;
                    if (stick) stick.style.transform = 'translate(-50%, -50%)';
                });
            }

            const boostBtn = document.getElementById('btn-boost');
            if (boostBtn) {
                boostBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.boosting = true; });
                boostBtn.addEventListener('touchend', () => this.boosting = false);
            }
            const trickBtn = document.getElementById('btn-trick');
            if (trickBtn) {
                trickBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this._doTrick(); });
            }
        }
    }

    _doTrick() {
        if (this.trickCooldown > 0 || this.isDoingTrick) return;
        this.isDoingTrick = true;
        this.trickRotation = 0;
        this.trickCooldown = 2;
        this.trickCount++;
        this.addScore(50, 'trick');
        window.audioEngine.play('trick');
        this._copilotSay('trick');
    }

    _toggleCamera() {
        const modes = ['chase', 'cockpit', 'top'];
        const idx = modes.indexOf(this.cameraMode);
        this.cameraMode = modes[(idx + 1) % modes.length];
    }

    _animate() {
        if (!this.running) return;
        if (this.paused) return;

        requestAnimationFrame(() => this._animate());

        const dt = Math.min(this.clock.getDelta(), 0.05);
        this.flightTime += dt;

        this._updatePhysics(dt);
        this._updateCollisions();
        this._updateMission(dt);
        this._updateCombo(dt);
        this._checkAchievements();
        this._updateCopilot(dt);
        this._updateCamera(dt);
        this._updateOtherPlayers(dt);
        this.world.update(this.flightTime);

        // Passive score from flying
        this.addScore(dt * 2, null, true);

        // Fuel drain
        this.fuel -= dt * (this.boosting ? 3 : 1);
        if (this.fuel <= 0) {
            this.fuel = 0;
            this.boosting = false;
            // Auto-refuel slowly
            this.fuel += dt * 0.5;
        }

        // Animate player mesh
        if (this.playerMesh) {
            this.playerMesh.position.copy(this.position);
            this.playerMesh.rotation.copy(this.rotation);

            // Trick animation
            if (this.isDoingTrick) {
                this.trickRotation += dt * 8;
                this.playerMesh.rotation.x += Math.sin(this.trickRotation) * 0.3;
                this.playerMesh.rotation.z += this.trickRotation;
                if (this.trickRotation >= Math.PI * 2) {
                    this.isDoingTrick = false;
                }
            }

            // Rotor animation for helicopters
            const mainRotor = this.playerMesh.getObjectByName('mainRotor');
            if (mainRotor) mainRotor.rotation.y += dt * 20;
            const tailRotor = this.playerMesh.getObjectByName('tailRotor');
            if (tailRotor) tailRotor.rotation.z += dt * 30;

            // Engine glow pulse
            const engineGlow = this.playerMesh.getObjectByName('engineGlow');
            if (engineGlow) {
                const pulse = 0.8 + Math.sin(this.flightTime * 5) * 0.2;
                engineGlow.scale.set(pulse, 1, pulse);
                if (this.boosting) {
                    engineGlow.scale.set(pulse * 1.5, 1.5, pulse * 1.5);
                }
            }
        }

        // Update HUD
        this._updateHUD();

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    _updatePhysics(dt) {
        // Input
        let pitchInput = 0;
        let rollInput = 0;
        let yawInput = 0;

        if (this.isMobile) {
            rollInput = this.touchInput.x;
            pitchInput = -this.touchInput.y;
        } else {
            if (this.keys['ArrowUp'] || this.keys['KeyW']) pitchInput = 1;
            if (this.keys['ArrowDown'] || this.keys['KeyS']) pitchInput = -1;
            if (this.keys['ArrowLeft'] || this.keys['KeyA']) rollInput = -1;
            if (this.keys['ArrowRight'] || this.keys['KeyD']) rollInput = 1;
        }

        // Agility modifier
        const agility = this.playerVehicle ? this.playerVehicle.agility / 100 : 0.6;
        const turnRate = 1.5 * agility;

        // Apply rotation
        this.rotation.z += -rollInput * turnRate * dt * 2;
        this.rotation.z *= 0.95; // Damping
        this.rotation.x += pitchInput * turnRate * dt;
        this.rotation.x = Math.max(-0.8, Math.min(0.8, this.rotation.x));
        this.rotation.x *= 0.97;

        // Yaw from roll
        this.rotation.y -= this.rotation.z * dt * 1.5;

        // Speed
        let targetSpd = this.targetSpeed;
        if (this.boosting && this.fuel > 0 && this.boostFuel > 0) {
            targetSpd = this.maxSpeed;
            this.boostFuel -= dt * 20;
        } else {
            this.boostFuel = Math.min(100, this.boostFuel + dt * 10);
        }
        this.speed += (targetSpd - this.speed) * dt * 2;

        // Direction from rotation
        const forward = new THREE.Vector3(0, 0, 1);
        const quat = new THREE.Quaternion();
        quat.setFromEuler(this.rotation);
        forward.applyQuaternion(quat);

        // Move
        this.velocity.copy(forward).multiplyScalar(this.speed * dt);
        this.position.add(this.velocity);
        this.totalDistance += this.velocity.length();

        // Altitude constraints
        this.altitude = this.position.y;
        if (this.position.y < 5) {
            this.position.y = 5;
            this.velocity.y = Math.abs(this.velocity.y) * 0.5;
            this.rotation.x = Math.max(0, this.rotation.x);
        }
        if (this.position.y > 400) {
            this.position.y = 400;
        }

        // Gravity
        if (pitchInput === 0) {
            this.position.y -= dt * 2;
        }

        // World wrap
        const boundary = 900;
        if (this.position.x > boundary) this.position.x = -boundary;
        if (this.position.x < -boundary) this.position.x = boundary;
        if (this.position.z > boundary) this.position.z = -boundary;
        if (this.position.z < -boundary) this.position.z = boundary;
    }

    _updateCollisions() {
        const playerPos = this.position;
        const collectRadius = 4;
        const ringRadius = 7;

        // Coins & fuel
        this.world.collectibles.forEach(c => {
            if (c.userData.collected) return;
            const dist = playerPos.distanceTo(c.position);
            if (dist < collectRadius) {
                c.userData.collected = true;
                c.visible = false;

                if (c.userData.type === 'coin') {
                    const value = c.userData.value * this.combo;
                    this.addScore(value, 'coin');
                    this.coins += c.userData.value;
                    this.coinsCollected++;
                    window.audioEngine.play('coin');
                    this._copilotSay('coin');
                    this._spawnParticles(c.position, 0xffd700, 8);
                } else if (c.userData.type === 'fuel') {
                    this.fuel = Math.min(100, this.fuel + 30);
                    this.addScore(20, 'fuel');
                    window.audioEngine.play('coin');
                    this._spawnParticles(c.position, 0x00e676, 8);
                }
            }
        });

        // Rings
        this.world.rings.forEach(ring => {
            if (ring.userData.passed) return;
            const dist = playerPos.distanceTo(ring.position);
            if (dist < ringRadius) {
                ring.userData.passed = true;
                ring.material.opacity = 0.2;
                this.ringsPassed++;
                this.addScore(100 * this.combo, 'ring');
                this.addCombo();
                window.audioEngine.play('ring');
                this._copilotSay('ring');
                this._spawnParticles(ring.position, ring.material.color.getHex(), 15);
            }
        });

        // Respawn collected items periodically
        if (this.flightTime % 30 < 0.05) {
            this.world.respawnCollectibles();
        }
    }

    _updateMission(dt) {
        if (this.currentMission >= this.missions.length) return;
        const mission = this.missions[this.currentMission];

        switch (mission.type) {
            case 'rings': mission.current = Math.min(this.ringsPassed, mission.target); break;
            case 'coins': mission.current = Math.min(this.coinsCollected, mission.target); break;
            case 'altitude': mission.current = this.altitude >= mission.target ? mission.target : Math.floor(this.altitude); break;
            case 'tricks': mission.current = Math.min(this.trickCount, mission.target); break;
            case 'time': mission.current = Math.min(Math.floor(this.flightTime), mission.target); break;
            case 'speed': mission.current = this.speed >= mission.target ? mission.target : Math.floor(this.speed); break;
        }

        if (mission.current >= mission.target) {
            this.addScore(mission.reward, 'mission');
            this._copilotSay('mission');
            window.audioEngine.play('mission');

            // Confetti!
            if (window.confetti) {
                confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            }

            this.currentMission++;
            this.addXP(50);

            // Update mission display after a tick
            setTimeout(() => this._updateMissionDisplay(), 100);
        }

        this._updateMissionDisplay();
    }

    _updateMissionDisplay() {
        if (this.currentMission >= this.missions.length) {
            const el = document.getElementById('mission-text');
            if (el) el.textContent = 'All missions complete! Free fly!';
            const fill = document.getElementById('mission-fill');
            if (fill) fill.style.width = '100%';
            const count = document.getElementById('mission-count');
            if (count) count.textContent = '✓';
            return;
        }
        const mission = this.missions[this.currentMission];
        const el = document.getElementById('mission-text');
        if (el) el.textContent = mission.text;
        const fill = document.getElementById('mission-fill');
        if (fill) fill.style.width = (mission.current / mission.target * 100) + '%';
        const count = document.getElementById('mission-count');
        if (count) count.textContent = `${mission.current}/${mission.target}`;
    }

    addScore(amount, type, silent = false) {
        this.score += Math.floor(amount);
        if (!silent) {
            this.addXP(Math.floor(amount / 10));
        }
    }

    addCombo() {
        this.combo = Math.min(this.combo + 1, 10);
        this.comboTimer = 5;
    }

    _updateCombo(dt) {
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) {
                this.combo = 1;
            }
        }
    }

    addXP(amount) {
        this.xp += amount;
        if (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.level++;
            this.xpToNext = Math.floor(this.xpToNext * 1.5);
            window.audioEngine.play('levelup');
            if (window.confetti) {
                confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } });
            }
            this._showAchievement('🎖️', `Level ${this.level}!`);
        }
    }

    _checkAchievements() {
        this.achievements.forEach(a => {
            if (!a.unlocked && a.condition()) {
                a.unlocked = true;
                window.audioEngine.play('achievement');
                this._showAchievement(a.icon, a.name);
                this.addScore(200, 'achievement');
                if (window.confetti) {
                    confetti({ particleCount: 80, spread: 60 });
                }
            }
        });
    }

    _showAchievement(icon, name) {
        const popup = document.getElementById('achievement-popup');
        const iconEl = document.getElementById('achievement-icon');
        const nameEl = document.getElementById('achievement-name');
        if (popup && iconEl && nameEl) {
            iconEl.textContent = icon;
            nameEl.textContent = name;
            popup.style.display = 'flex';
            popup.style.animation = 'none';
            popup.offsetHeight; // Force reflow
            popup.style.animation = 'achievementSlide 3s ease-in-out';
            setTimeout(() => popup.style.display = 'none', 3000);
        }
    }

    _updateCopilot(dt) {
        this.lastCopilotTime += dt;
        if (this.trickCooldown > 0) this.trickCooldown -= dt;

        if (this.lastCopilotTime > this.copilotInterval) {
            this.lastCopilotTime = 0;
            this.copilotInterval = 6 + Math.random() * 8;

            if (this.fuel < 20) {
                this._copilotSay('fuel_low');
            } else if (this.altitude > 250) {
                this._copilotSay('altitude');
            } else if (this.speed > 70) {
                this._copilotSay('speed');
            } else {
                this._copilotSay('idle');
            }
        }
    }

    _copilotSay(category) {
        const msgs = this.copilotMessages[category];
        if (!msgs) return;
        const msg = msgs[Math.floor(Math.random() * msgs.length)];
        const el = document.getElementById('copilot-message');
        if (el) {
            el.textContent = msg;
            el.style.animation = 'none';
            el.offsetHeight;
            el.style.animation = 'fadeInOut 4s ease-in-out';
        }
    }

    _updateCamera(dt) {
        if (!this.playerMesh) return;

        const lerpFactor = 1 - Math.pow(0.01, dt);

        if (this.cameraMode === 'chase') {
            const offset = new THREE.Vector3(0, 4, -12);
            offset.applyQuaternion(this.playerMesh.quaternion);
            const targetPos = this.position.clone().add(offset);
            this.camera.position.lerp(targetPos, lerpFactor);

            const lookTarget = this.position.clone().add(
                new THREE.Vector3(0, 1, 5).applyQuaternion(this.playerMesh.quaternion)
            );
            this.camera.lookAt(lookTarget);
        } else if (this.cameraMode === 'cockpit') {
            const offset = new THREE.Vector3(0, 0.5, 1);
            offset.applyQuaternion(this.playerMesh.quaternion);
            this.camera.position.copy(this.position).add(offset);
            const lookTarget = this.position.clone().add(
                new THREE.Vector3(0, 0, 20).applyQuaternion(this.playerMesh.quaternion)
            );
            this.camera.lookAt(lookTarget);
        } else if (this.cameraMode === 'top') {
            this.camera.position.lerp(
                new THREE.Vector3(this.position.x, this.position.y + 40, this.position.z - 5),
                lerpFactor
            );
            this.camera.lookAt(this.position);
        }
    }

    _updateOtherPlayers(dt) {
        if (!window.app || !window.app.multiplayer) return;
        const mp = window.app.multiplayer;

        mp.players.forEach((player, id) => {
            if (!player.position) return;

            let mesh = this.otherPlayerMeshes.get(id);
            if (!mesh) {
                // Create mesh for other player
                const vehicle = VEHICLES.find(v => v.id === player.vehicle) || VEHICLES[0];
                mesh = vehicle.buildMesh(THREE);
                mesh.scale.set(0.8, 0.8, 0.8);

                // Add name label
                const canvas = document.createElement('canvas');
                canvas.width = 256;
                canvas.height = 64;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#00000088';
                ctx.fillRect(0, 0, 256, 64);
                ctx.fillStyle = '#4fc3f7';
                ctx.font = 'bold 28px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(player.name || 'Pilot', 128, 40);
                const texture = new THREE.CanvasTexture(canvas);
                const label = new THREE.Sprite(
                    new THREE.SpriteMaterial({ map: texture, transparent: true })
                );
                label.scale.set(4, 1, 1);
                label.position.y = 2.5;
                mesh.add(label);

                this.scene.add(mesh);
                this.otherPlayerMeshes.set(id, mesh);
            }

            // Update position
            const targetPos = new THREE.Vector3(player.position.x, player.position.y, player.position.z);
            mesh.position.lerp(targetPos, 0.1);
            if (player.rotation) {
                mesh.rotation.x += (player.rotation.x - mesh.rotation.x) * 0.1;
                mesh.rotation.y += (player.rotation.y - mesh.rotation.y) * 0.1;
                mesh.rotation.z += (player.rotation.z - mesh.rotation.z) * 0.1;
            }

            // Animate rotors
            const mainRotor = mesh.getObjectByName('mainRotor');
            if (mainRotor) mainRotor.rotation.y += dt * 18;
            const tailRotor = mesh.getObjectByName('tailRotor');
            if (tailRotor) tailRotor.rotation.z += dt * 25;
        });

        // Remove disconnected players
        this.otherPlayerMeshes.forEach((mesh, id) => {
            if (!mp.players.has(id)) {
                this.scene.remove(mesh);
                this.otherPlayerMeshes.delete(id);
            }
        });
    }

    _spawnParticles(position, color, count) {
        // Simple particle burst using small meshes
        for (let i = 0; i < count; i++) {
            const particle = new THREE.Mesh(
                new THREE.SphereGeometry(0.2, 4, 4),
                new THREE.MeshBasicMaterial({ color })
            );
            particle.position.copy(position);
            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10
            );
            this.scene.add(particle);

            // Animate and remove
            const startTime = this.flightTime;
            const animate = () => {
                const elapsed = this.flightTime - startTime;
                if (elapsed > 1 || !this.running) {
                    this.scene.remove(particle);
                    return;
                }
                particle.position.add(vel.clone().multiplyScalar(0.02));
                particle.material.opacity = 1 - elapsed;
                particle.scale.multiplyScalar(0.97);
                requestAnimationFrame(animate);
            };
            animate();
        }
    }

    _updateHUD() {
        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        setText('hud-altitude', Math.floor(this.altitude));
        setText('hud-speed', Math.floor(this.speed));
        setText('hud-score', Math.floor(this.score));
        setText('hud-coins', this.coins);

        const fuelFill = document.getElementById('fuel-fill');
        if (fuelFill) fuelFill.style.width = this.fuel + '%';

        // Combo
        const comboDisplay = document.getElementById('combo-display');
        if (comboDisplay) {
            if (this.combo > 1) {
                comboDisplay.style.display = 'block';
                document.getElementById('combo-value').textContent = this.combo;
            } else {
                comboDisplay.style.display = 'none';
            }
        }

        // Minimap
        this._updateMinimap();
    }

    _updateMinimap() {
        const canvas = document.getElementById('minimap-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const size = canvas.width;
        const half = size / 2;
        const scale = size / 600;

        ctx.fillStyle = '#001428cc';
        ctx.fillRect(0, 0, size, size);

        // Draw other players
        if (window.app && window.app.multiplayer) {
            window.app.multiplayer.players.forEach(p => {
                if (!p.position) return;
                const dx = (p.position.x - this.position.x) * scale;
                const dz = (p.position.z - this.position.z) * scale;
                if (Math.abs(dx) < half && Math.abs(dz) < half) {
                    ctx.fillStyle = '#4fc3f7';
                    ctx.beginPath();
                    ctx.arc(half + dx, half + dz, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
        }

        // Draw collectibles
        this.world.collectibles.forEach(c => {
            if (c.userData.collected) return;
            const dx = (c.position.x - this.position.x) * scale;
            const dz = (c.position.z - this.position.z) * scale;
            if (Math.abs(dx) < half && Math.abs(dz) < half) {
                ctx.fillStyle = c.userData.type === 'coin' ? '#ffd700' : '#00e676';
                ctx.fillRect(half + dx - 1, half + dz - 1, 2, 2);
            }
        });

        // Draw rings
        this.world.rings.forEach(r => {
            if (r.userData.passed) return;
            const dx = (r.position.x - this.position.x) * scale;
            const dz = (r.position.z - this.position.z) * scale;
            if (Math.abs(dx) < half && Math.abs(dz) < half) {
                ctx.strokeStyle = '#ff4081';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(half + dx, half + dz, 3, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        // Player (center)
        ctx.fillStyle = '#e82127';
        ctx.beginPath();
        ctx.moveTo(half, half - 4);
        ctx.lineTo(half - 3, half + 3);
        ctx.lineTo(half + 3, half + 3);
        ctx.closePath();
        ctx.fill();

        // Compass
        ctx.fillStyle = '#ffffff88';
        ctx.font = '8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('N', half, 10);
    }

    getState() {
        return {
            position: this.position,
            rotation: this.rotation,
            score: Math.floor(this.score),
            speed: Math.floor(this.speed),
            altitude: Math.floor(this.altitude),
            fuel: this.fuel,
            coins: this.coins,
            combo: this.combo,
            level: this.level,
            vehicle: this.playerVehicle ? this.playerVehicle.id : 'jet1'
        };
    }
}

window.GameEngine = GameEngine;
