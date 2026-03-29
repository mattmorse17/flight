/* ============================================
   SKYRIDER - Vehicle Definitions
   ============================================ */

const VEHICLES = [
    {
        id: 'jet1',
        name: 'Tesla Jet X',
        type: 'Private Jet',
        emoji: '✈️',
        speed: 80,
        agility: 60,
        fuel: 90,
        color: 0xe82127,
        secondaryColor: 0x333333,
        unlockScore: 0,
        description: 'Sleek and fast! Perfect for beginners.',
        buildMesh: function(THREE) {
            const group = new THREE.Group();
            // Fuselage
            const body = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.2, 3, 8),
                new THREE.MeshPhongMaterial({ color: 0xdddddd, shininess: 100 })
            );
            body.rotation.z = Math.PI / 2;
            group.add(body);
            // Nose
            const nose = new THREE.Mesh(
                new THREE.ConeGeometry(0.3, 0.8, 8),
                new THREE.MeshPhongMaterial({ color: 0xe82127, shininess: 100 })
            );
            nose.rotation.z = -Math.PI / 2;
            nose.position.x = 1.9;
            group.add(nose);
            // Wings
            const wingGeo = new THREE.BoxGeometry(0.6, 0.05, 2.8);
            const wingMat = new THREE.MeshPhongMaterial({ color: 0xe82127, shininess: 80 });
            const wings = new THREE.Mesh(wingGeo, wingMat);
            wings.position.x = -0.2;
            group.add(wings);
            // Tail wing
            const tailWing = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 0.05, 1.2),
                wingMat
            );
            tailWing.position.x = -1.3;
            group.add(tailWing);
            // Vertical tail
            const vTail = new THREE.Mesh(
                new THREE.BoxGeometry(0.5, 0.8, 0.05),
                wingMat
            );
            vTail.position.set(-1.3, 0.4, 0);
            group.add(vTail);
            // Engine glow
            const engineGlow = new THREE.Mesh(
                new THREE.CylinderGeometry(0.15, 0.2, 0.3, 8),
                new THREE.MeshBasicMaterial({ color: 0x00b0ff })
            );
            engineGlow.rotation.z = Math.PI / 2;
            engineGlow.position.x = -1.6;
            engineGlow.name = 'engineGlow';
            group.add(engineGlow);
            return group;
        }
    },
    {
        id: 'jet2',
        name: 'Falcon Elite',
        type: 'Private Jet',
        emoji: '🛩️',
        speed: 90,
        agility: 70,
        fuel: 70,
        color: 0x1a237e,
        secondaryColor: 0xffd700,
        unlockScore: 500,
        description: 'Faster and more agile. For skilled pilots!',
        buildMesh: function(THREE) {
            const group = new THREE.Group();
            const body = new THREE.Mesh(
                new THREE.CylinderGeometry(0.25, 0.15, 2.8, 8),
                new THREE.MeshPhongMaterial({ color: 0x1a237e, shininess: 100 })
            );
            body.rotation.z = Math.PI / 2;
            group.add(body);
            const nose = new THREE.Mesh(
                new THREE.ConeGeometry(0.25, 1, 8),
                new THREE.MeshPhongMaterial({ color: 0xffd700, shininess: 100 })
            );
            nose.rotation.z = -Math.PI / 2;
            nose.position.x = 1.9;
            group.add(nose);
            // Swept wings
            const wingShape = new THREE.Shape();
            wingShape.moveTo(0, 0);
            wingShape.lineTo(-0.8, 1.4);
            wingShape.lineTo(-0.3, 1.4);
            wingShape.lineTo(0.3, 0);
            const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.05, bevelEnabled: false });
            const wingMat = new THREE.MeshPhongMaterial({ color: 0x1a237e, shininess: 80 });
            const wingL = new THREE.Mesh(wingGeo, wingMat);
            wingL.rotation.x = Math.PI / 2;
            wingL.position.set(0, 0, 0.025);
            group.add(wingL);
            const wingR = wingL.clone();
            wingR.rotation.x = -Math.PI / 2;
            wingR.position.set(0, 0, -0.025);
            wingR.scale.z = -1;
            group.add(wingR);
            // Tail
            const vTail = new THREE.Mesh(
                new THREE.BoxGeometry(0.6, 0.7, 0.04),
                new THREE.MeshPhongMaterial({ color: 0xffd700, shininess: 80 })
            );
            vTail.position.set(-1.2, 0.35, 0);
            group.add(vTail);
            const engineGlow = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.18, 0.3, 8),
                new THREE.MeshBasicMaterial({ color: 0xff4081 })
            );
            engineGlow.rotation.z = Math.PI / 2;
            engineGlow.position.x = -1.5;
            engineGlow.name = 'engineGlow';
            group.add(engineGlow);
            return group;
        }
    },
    {
        id: 'heli1',
        name: 'Thunder Copter',
        type: 'Helicopter',
        emoji: '🚁',
        speed: 50,
        agility: 95,
        fuel: 80,
        color: 0x00e676,
        secondaryColor: 0x222222,
        unlockScore: 0,
        description: 'Super agile! Hover and do tricks!',
        buildMesh: function(THREE) {
            const group = new THREE.Group();
            // Body
            const body = new THREE.Mesh(
                new THREE.SphereGeometry(0.5, 8, 8),
                new THREE.MeshPhongMaterial({ color: 0x00e676, shininess: 80 })
            );
            body.scale.set(1.5, 0.8, 0.9);
            group.add(body);
            // Cockpit
            const cockpit = new THREE.Mesh(
                new THREE.SphereGeometry(0.4, 8, 8),
                new THREE.MeshPhongMaterial({ color: 0x42a5f5, transparent: true, opacity: 0.6 })
            );
            cockpit.position.set(0.3, 0.2, 0);
            cockpit.scale.set(1.2, 0.8, 0.9);
            group.add(cockpit);
            // Tail boom
            const tail = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.12, 1.5, 6),
                new THREE.MeshPhongMaterial({ color: 0x00e676 })
            );
            tail.rotation.z = Math.PI / 2;
            tail.position.x = -1;
            group.add(tail);
            // Tail rotor
            const tailRotor = new THREE.Mesh(
                new THREE.BoxGeometry(0.05, 0.6, 0.02),
                new THREE.MeshPhongMaterial({ color: 0x333333 })
            );
            tailRotor.position.set(-1.7, 0, 0.1);
            tailRotor.name = 'tailRotor';
            group.add(tailRotor);
            // Main rotor
            const rotorGroup = new THREE.Group();
            rotorGroup.name = 'mainRotor';
            const blade1 = new THREE.Mesh(
                new THREE.BoxGeometry(2.5, 0.02, 0.15),
                new THREE.MeshPhongMaterial({ color: 0x333333 })
            );
            rotorGroup.add(blade1);
            const blade2 = blade1.clone();
            blade2.rotation.y = Math.PI / 2;
            rotorGroup.add(blade2);
            rotorGroup.position.y = 0.5;
            group.add(rotorGroup);
            // Skids
            const skidMat = new THREE.MeshPhongMaterial({ color: 0x333333 });
            [-0.3, 0.3].forEach(z => {
                const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), skidMat);
                skid.rotation.z = Math.PI / 2;
                skid.position.set(0, -0.5, z);
                group.add(skid);
            });
            return group;
        }
    },
    {
        id: 'heli2',
        name: 'Tesla Rotor S',
        type: 'Helicopter',
        emoji: '🚁',
        speed: 60,
        agility: 85,
        fuel: 85,
        color: 0xe82127,
        secondaryColor: 0xffffff,
        unlockScore: 1000,
        description: 'Tesla-powered electric helicopter!',
        buildMesh: function(THREE) {
            const group = new THREE.Group();
            const body = new THREE.Mesh(
                new THREE.SphereGeometry(0.5, 8, 8),
                new THREE.MeshPhongMaterial({ color: 0xe82127, shininess: 100 })
            );
            body.scale.set(1.6, 0.9, 1);
            group.add(body);
            const cockpit = new THREE.Mesh(
                new THREE.SphereGeometry(0.42, 8, 8),
                new THREE.MeshPhongMaterial({ color: 0x42a5f5, transparent: true, opacity: 0.5 })
            );
            cockpit.position.set(0.35, 0.2, 0);
            cockpit.scale.set(1.1, 0.8, 0.9);
            group.add(cockpit);
            const tail = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.1, 1.6, 6),
                new THREE.MeshPhongMaterial({ color: 0xe82127 })
            );
            tail.rotation.z = Math.PI / 2;
            tail.position.x = -1.1;
            group.add(tail);
            const tailRotor = new THREE.Mesh(
                new THREE.BoxGeometry(0.05, 0.5, 0.02),
                new THREE.MeshPhongMaterial({ color: 0xffffff })
            );
            tailRotor.position.set(-1.8, 0, 0.1);
            tailRotor.name = 'tailRotor';
            group.add(tailRotor);
            const rotorGroup = new THREE.Group();
            rotorGroup.name = 'mainRotor';
            for (let i = 0; i < 4; i++) {
                const blade = new THREE.Mesh(
                    new THREE.BoxGeometry(2.2, 0.015, 0.12),
                    new THREE.MeshPhongMaterial({ color: 0xffffff })
                );
                blade.rotation.y = (Math.PI / 4) * i;
                rotorGroup.add(blade);
            }
            rotorGroup.position.y = 0.55;
            group.add(rotorGroup);
            const skidMat = new THREE.MeshPhongMaterial({ color: 0xffffff });
            [-0.35, 0.35].forEach(z => {
                const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 4), skidMat);
                skid.rotation.z = Math.PI / 2;
                skid.position.set(0, -0.55, z);
                group.add(skid);
            });
            return group;
        }
    },
    {
        id: 'jet3',
        name: 'Starship One',
        type: 'Space Jet',
        emoji: '🚀',
        speed: 100,
        agility: 50,
        fuel: 60,
        color: 0xffd700,
        secondaryColor: 0xff4081,
        unlockScore: 2000,
        description: 'The fastest ship in the sky!',
        buildMesh: function(THREE) {
            const group = new THREE.Group();
            const body = new THREE.Mesh(
                new THREE.ConeGeometry(0.35, 3.5, 6),
                new THREE.MeshPhongMaterial({ color: 0xffd700, shininess: 120 })
            );
            body.rotation.z = -Math.PI / 2;
            group.add(body);
            // Delta wings
            const wingGeo = new THREE.BoxGeometry(1.2, 0.04, 2.4);
            const wings = new THREE.Mesh(wingGeo, new THREE.MeshPhongMaterial({ color: 0xff4081, shininess: 80 }));
            wings.position.x = -0.5;
            group.add(wings);
            // Canards
            const canard = new THREE.Mesh(
                new THREE.BoxGeometry(0.3, 0.03, 0.8),
                new THREE.MeshPhongMaterial({ color: 0xff4081 })
            );
            canard.position.set(1, 0, 0);
            group.add(canard);
            // Engine
            const eng1 = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2, 0.25, 0.5, 8),
                new THREE.MeshBasicMaterial({ color: 0x00b0ff })
            );
            eng1.rotation.z = Math.PI / 2;
            eng1.position.x = -1.8;
            eng1.name = 'engineGlow';
            group.add(eng1);
            return group;
        }
    },
    {
        id: 'heli3',
        name: 'Optimus Flyer',
        type: 'Robot Copter',
        emoji: '🤖',
        speed: 75,
        agility: 90,
        fuel: 75,
        color: 0x42a5f5,
        secondaryColor: 0xb0bec5,
        unlockScore: 3000,
        description: 'Optimus transforms into a helicopter!',
        buildMesh: function(THREE) {
            const group = new THREE.Group();
            // Robot-styled body
            const body = new THREE.Mesh(
                new THREE.BoxGeometry(1.2, 0.8, 0.9),
                new THREE.MeshPhongMaterial({ color: 0xb0bec5, shininess: 80 })
            );
            group.add(body);
            // Head
            const head = new THREE.Mesh(
                new THREE.BoxGeometry(0.5, 0.4, 0.5),
                new THREE.MeshPhongMaterial({ color: 0xb0bec5 })
            );
            head.position.set(0.4, 0.5, 0);
            group.add(head);
            // Eyes
            [-0.12, 0.12].forEach(z => {
                const eye = new THREE.Mesh(
                    new THREE.SphereGeometry(0.06, 6, 6),
                    new THREE.MeshBasicMaterial({ color: 0x42a5f5 })
                );
                eye.position.set(0.65, 0.55, z);
                group.add(eye);
            });
            // Tesla chest emblem
            const emblem = new THREE.Mesh(
                new THREE.BoxGeometry(0.01, 0.25, 0.2),
                new THREE.MeshBasicMaterial({ color: 0xe82127 })
            );
            emblem.position.set(0.61, 0, 0);
            group.add(emblem);
            // Arms as wings
            [-0.6, 0.6].forEach(z => {
                const arm = new THREE.Mesh(
                    new THREE.BoxGeometry(0.8, 0.12, 0.25),
                    new THREE.MeshPhongMaterial({ color: 0x42a5f5 })
                );
                arm.position.set(-0.1, 0, z);
                group.add(arm);
                const wing = new THREE.Mesh(
                    new THREE.BoxGeometry(0.5, 0.04, 0.8),
                    new THREE.MeshPhongMaterial({ color: 0x42a5f5 })
                );
                wing.position.set(-0.2, 0, z * 1.5);
                group.add(wing);
            });
            // Rotor
            const rotorGroup = new THREE.Group();
            rotorGroup.name = 'mainRotor';
            for (let i = 0; i < 3; i++) {
                const blade = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 0.02, 0.12),
                    new THREE.MeshPhongMaterial({ color: 0x42a5f5 })
                );
                blade.rotation.y = (Math.PI / 3) * i * 2;
                rotorGroup.add(blade);
            }
            rotorGroup.position.y = 0.5;
            group.add(rotorGroup);
            // Legs/skids
            [-0.3, 0.3].forEach(z => {
                const leg = new THREE.Mesh(
                    new THREE.BoxGeometry(0.1, 0.4, 0.15),
                    new THREE.MeshPhongMaterial({ color: 0x78909c })
                );
                leg.position.set(0, -0.6, z);
                group.add(leg);
            });
            const tailRotor = new THREE.Mesh(
                new THREE.BoxGeometry(0.03, 0.4, 0.02),
                new THREE.MeshPhongMaterial({ color: 0x42a5f5 })
            );
            tailRotor.position.set(-0.9, 0, 0);
            tailRotor.name = 'tailRotor';
            group.add(tailRotor);
            return group;
        }
    }
];

window.VEHICLES = VEHICLES;
