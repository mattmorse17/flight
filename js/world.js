/* ============================================
   SKYRIDER - World Builder
   Creates the 3D sky environment
   ============================================ */

class WorldBuilder {
    constructor(scene, THREE) {
        this.scene = scene;
        this.THREE = THREE;
        this.collectibles = [];
        this.rings = [];
        this.clouds = [];
        this.buildings = [];
        this.decorations = [];
    }

    build() {
        this._createSky();
        this._createSun();
        this._createClouds(80);
        this._createGround();
        this._createCity();
        this._createMountains();
        this._createCollectibles(60);
        this._createRings(15);
        this._createFuelPickups(10);
        this._createRainbows(3);
    }

    _createSky() {
        const { THREE, scene } = this;
        // Sky gradient via large sphere
        const skyGeo = new THREE.SphereGeometry(2000, 32, 32);
        const skyMat = new THREE.ShaderMaterial({
            uniforms: {
                topColor: { value: new THREE.Color(0x0077ff) },
                bottomColor: { value: new THREE.Color(0x89cff0) },
                offset: { value: 400 },
                exponent: { value: 0.4 }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                void main() {
                    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPosition.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 bottomColor;
                uniform float offset;
                uniform float exponent;
                varying vec3 vWorldPosition;
                void main() {
                    float h = normalize(vWorldPosition + offset).y;
                    gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
                }
            `,
            side: THREE.BackSide
        });
        scene.add(new THREE.Mesh(skyGeo, skyMat));
    }

    _createSun() {
        const { THREE, scene } = this;
        const sun = new THREE.Mesh(
            new THREE.SphereGeometry(40, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xffee58 })
        );
        sun.position.set(500, 400, -800);
        scene.add(sun);

        // Sun glow
        const glow = new THREE.Mesh(
            new THREE.SphereGeometry(60, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xfff9c4, transparent: true, opacity: 0.3 })
        );
        glow.position.copy(sun.position);
        scene.add(glow);

        // Sun light
        const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
        sunLight.position.copy(sun.position);
        scene.add(sunLight);

        // Ambient
        scene.add(new THREE.AmbientLight(0x89cff0, 0.6));
    }

    _createClouds(count) {
        const { THREE, scene } = this;
        for (let i = 0; i < count; i++) {
            const cloud = new THREE.Group();
            const numPuffs = 3 + Math.floor(Math.random() * 4);
            const mat = new THREE.MeshPhongMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.85,
                flatShading: true
            });
            for (let j = 0; j < numPuffs; j++) {
                const puff = new THREE.Mesh(
                    new THREE.SphereGeometry(3 + Math.random() * 5, 7, 7),
                    mat
                );
                puff.position.set(
                    j * 4 - (numPuffs * 2),
                    Math.random() * 2,
                    Math.random() * 3
                );
                puff.scale.y = 0.6;
                cloud.add(puff);
            }
            cloud.position.set(
                (Math.random() - 0.5) * 1600,
                30 + Math.random() * 200,
                (Math.random() - 0.5) * 1600
            );
            cloud.userData = { speed: 0.02 + Math.random() * 0.05 };
            scene.add(cloud);
            this.clouds.push(cloud);
        }
    }

    _createGround() {
        const { THREE, scene } = this;
        // Water/ground plane
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(4000, 4000, 20, 20),
            new THREE.MeshPhongMaterial({
                color: 0x2e7d32,
                flatShading: true,
                shininess: 10
            })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -5;
        // Add some terrain variation
        const positions = ground.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const z = positions.getZ(i);
            positions.setY(i, positions.getY(i) + Math.sin(x * 0.01) * 3 + Math.cos(z * 0.01) * 3);
        }
        ground.geometry.computeVertexNormals();
        scene.add(ground);

        // Water
        const water = new THREE.Mesh(
            new THREE.PlaneGeometry(4000, 4000),
            new THREE.MeshPhongMaterial({
                color: 0x0288d1,
                transparent: true,
                opacity: 0.7,
                shininess: 100
            })
        );
        water.rotation.x = -Math.PI / 2;
        water.position.y = -3;
        scene.add(water);
    }

    _createCity() {
        const { THREE, scene } = this;
        const buildingColors = [0x37474f, 0x455a64, 0x546e7a, 0x607d8b, 0x78909c];

        // Create buildings in clusters
        for (let cluster = 0; cluster < 4; cluster++) {
            const cx = (Math.random() - 0.5) * 800;
            const cz = (Math.random() - 0.5) * 800;
            const numBuildings = 8 + Math.floor(Math.random() * 12);

            for (let i = 0; i < numBuildings; i++) {
                const w = 5 + Math.random() * 15;
                const h = 10 + Math.random() * 60;
                const d = 5 + Math.random() * 15;
                const building = new THREE.Mesh(
                    new THREE.BoxGeometry(w, h, d),
                    new THREE.MeshPhongMaterial({
                        color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
                        flatShading: true
                    })
                );
                building.position.set(
                    cx + (Math.random() - 0.5) * 100,
                    h / 2 - 5,
                    cz + (Math.random() - 0.5) * 100
                );
                scene.add(building);
                this.buildings.push(building);

                // Window lights
                if (h > 20) {
                    const windowMat = new THREE.MeshBasicMaterial({ color: 0xfff9c4 });
                    for (let wy = 5; wy < h - 5; wy += 6) {
                        for (let wz = -d/2 + 2; wz < d/2 - 1; wz += 4) {
                            if (Math.random() > 0.4) {
                                const win = new THREE.Mesh(
                                    new THREE.PlaneGeometry(1.5, 2),
                                    windowMat
                                );
                                win.position.set(
                                    building.position.x + w/2 + 0.1,
                                    wy - 5,
                                    building.position.z + wz
                                );
                                scene.add(win);
                            }
                        }
                    }
                }
            }
        }

        // Tesla Gigafactory (landmark)
        const factory = new THREE.Mesh(
            new THREE.BoxGeometry(60, 15, 40),
            new THREE.MeshPhongMaterial({ color: 0xe82127, shininess: 80 })
        );
        factory.position.set(200, 2.5, 200);
        scene.add(factory);
        // Tesla T on factory
        const tSign = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 8, 6),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        tSign.position.set(230.5, 8, 200);
        scene.add(tSign);
    }

    _createMountains() {
        const { THREE, scene } = this;
        for (let i = 0; i < 12; i++) {
            const radius = 30 + Math.random() * 60;
            const height = 50 + Math.random() * 120;
            const mtn = new THREE.Mesh(
                new THREE.ConeGeometry(radius, height, 6),
                new THREE.MeshPhongMaterial({
                    color: new THREE.Color().setHSL(0.3, 0.3, 0.3 + Math.random() * 0.2),
                    flatShading: true
                })
            );
            const angle = (i / 12) * Math.PI * 2;
            const dist = 600 + Math.random() * 400;
            mtn.position.set(
                Math.cos(angle) * dist,
                height / 2 - 10,
                Math.sin(angle) * dist
            );
            scene.add(mtn);

            // Snow cap
            if (height > 80) {
                const snow = new THREE.Mesh(
                    new THREE.ConeGeometry(radius * 0.3, height * 0.2, 6),
                    new THREE.MeshPhongMaterial({ color: 0xffffff })
                );
                snow.position.copy(mtn.position);
                snow.position.y = mtn.position.y + height * 0.4;
                scene.add(snow);
            }
        }
    }

    _createCollectibles(count) {
        const { THREE, scene } = this;
        for (let i = 0; i < count; i++) {
            const coin = new THREE.Group();

            // Lightning bolt (Tesla energy)
            const boltGeo = new THREE.CylinderGeometry(0, 0.8, 2, 4);
            const boltMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
            const bolt = new THREE.Mesh(boltGeo, boltMat);
            coin.add(bolt);

            // Glow
            const glow = new THREE.Mesh(
                new THREE.SphereGeometry(1.2, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.2 })
            );
            coin.add(glow);

            coin.position.set(
                (Math.random() - 0.5) * 1000,
                20 + Math.random() * 150,
                (Math.random() - 0.5) * 1000
            );
            coin.userData = {
                type: 'coin',
                collected: false,
                value: Math.random() > 0.8 ? 50 : 10,
                bobOffset: Math.random() * Math.PI * 2
            };
            scene.add(coin);
            this.collectibles.push(coin);
        }
    }

    _createRings(count) {
        const { THREE, scene } = this;
        for (let i = 0; i < count; i++) {
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(5, 0.4, 8, 24),
                new THREE.MeshBasicMaterial({
                    color: i % 3 === 0 ? 0xff4081 : i % 3 === 1 ? 0x00e676 : 0x00b0ff,
                    transparent: true,
                    opacity: 0.8
                })
            );
            // Inner glow
            const innerGlow = new THREE.Mesh(
                new THREE.TorusGeometry(5, 2, 8, 24),
                new THREE.MeshBasicMaterial({
                    color: ring.material.color,
                    transparent: true,
                    opacity: 0.1,
                    side: THREE.DoubleSide
                })
            );
            ring.add(innerGlow);

            ring.position.set(
                (Math.random() - 0.5) * 800,
                30 + Math.random() * 120,
                (Math.random() - 0.5) * 800
            );
            ring.rotation.y = Math.random() * Math.PI;
            ring.userData = { type: 'ring', passed: false };
            scene.add(ring);
            this.rings.push(ring);
        }
    }

    _createFuelPickups(count) {
        const { THREE, scene } = this;
        for (let i = 0; i < count; i++) {
            const pickup = new THREE.Group();
            const can = new THREE.Mesh(
                new THREE.CylinderGeometry(0.6, 0.6, 1.5, 8),
                new THREE.MeshPhongMaterial({ color: 0x00e676 })
            );
            pickup.add(can);
            const glow = new THREE.Mesh(
                new THREE.SphereGeometry(1.5, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.15 })
            );
            pickup.add(glow);

            pickup.position.set(
                (Math.random() - 0.5) * 1000,
                20 + Math.random() * 120,
                (Math.random() - 0.5) * 1000
            );
            pickup.userData = { type: 'fuel', collected: false, bobOffset: Math.random() * Math.PI * 2 };
            scene.add(pickup);
            this.collectibles.push(pickup);
        }
    }

    _createRainbows(count) {
        const { THREE, scene } = this;
        const colors = [0xff0000, 0xff8800, 0xffff00, 0x00ff00, 0x0088ff, 0x8800ff];
        for (let i = 0; i < count; i++) {
            const rainbow = new THREE.Group();
            colors.forEach((color, ci) => {
                const arc = new THREE.Mesh(
                    new THREE.TorusGeometry(40 + ci * 2, 1, 8, 32, Math.PI),
                    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 })
                );
                arc.rotation.z = Math.PI;
                rainbow.add(arc);
            });
            rainbow.position.set(
                (Math.random() - 0.5) * 600,
                50 + Math.random() * 50,
                (Math.random() - 0.5) * 600
            );
            rainbow.rotation.y = Math.random() * Math.PI;
            scene.add(rainbow);
            this.decorations.push(rainbow);
        }
    }

    update(time) {
        // Animate clouds
        this.clouds.forEach(cloud => {
            cloud.position.x += cloud.userData.speed;
            if (cloud.position.x > 800) cloud.position.x = -800;
        });

        // Bob collectibles
        this.collectibles.forEach(c => {
            if (!c.userData.collected) {
                c.position.y += Math.sin(time * 2 + c.userData.bobOffset) * 0.02;
                c.rotation.y += 0.02;
            }
        });

        // Animate rings
        this.rings.forEach(ring => {
            if (!ring.userData.passed) {
                ring.rotation.x += 0.005;
            }
        });
    }

    respawnCollectibles() {
        this.collectibles.forEach(c => {
            if (c.userData.collected) {
                c.userData.collected = false;
                c.visible = true;
                c.position.set(
                    (Math.random() - 0.5) * 1000,
                    20 + Math.random() * 150,
                    (Math.random() - 0.5) * 1000
                );
            }
        });
        this.rings.forEach(r => {
            if (r.userData.passed) {
                r.userData.passed = false;
                r.material.opacity = 0.8;
                r.position.set(
                    (Math.random() - 0.5) * 800,
                    30 + Math.random() * 120,
                    (Math.random() - 0.5) * 800
                );
            }
        });
    }
}

window.WorldBuilder = WorldBuilder;
