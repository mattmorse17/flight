/* ============================================
   SKYRIDER - Multiplayer Manager
   Real-time multiplayer with Firebase + AI bots
   ============================================ */

class MultiplayerManager {
    constructor() {
        this.playerId = 'pilot_' + Math.random().toString(36).substr(2, 9);
        this.playerName = 'Pilot';
        this.players = new Map();
        this.chatMessages = [];
        this.onPlayerUpdate = null;
        this.onChatMessage = null;
        this.onPlayerCountChange = null;
        this.isOnline = false;
        this.db = null;

        // AI bot names for simulated multiplayer
        this.botNames = [
            'Captain Sky', 'Ace Cooper', 'Luna Jet', 'Turbo Max',
            'StarPilot99', 'FlyGirl', 'RocketBoy', 'CloudSurfer',
            'NightHawk', 'ThunderWing', 'CosmicPilot', 'JetStream',
            'SkyDancer', 'AeroKid', 'FlashFlyer', 'BravePilot'
        ];
        this.botVehicles = ['jet1', 'jet2', 'heli1', 'heli2', 'jet3', 'heli3'];
        this.bots = [];

        this._tryFirebaseConnect();
    }

    _tryFirebaseConnect() {
        // Try to connect to Firebase if config exists
        // Users can set their own Firebase config in localStorage
        try {
            const configStr = localStorage.getItem('skyrider_firebase_config');
            if (configStr) {
                const config = JSON.parse(configStr);
                if (!firebase.apps.length) {
                    firebase.initializeApp(config);
                }
                this.db = firebase.database();
                this.isOnline = true;
                this._setupFirebaseListeners();
                return;
            }
        } catch (e) {
            // Firebase not configured, use bot simulation
        }
        this._initBots();
    }

    _setupFirebaseListeners() {
        if (!this.db) return;

        const playersRef = this.db.ref('players');
        const chatRef = this.db.ref('chat');

        // Listen for player updates
        playersRef.on('value', (snapshot) => {
            const data = snapshot.val() || {};
            this.players.clear();
            Object.keys(data).forEach(id => {
                if (id !== this.playerId) {
                    this.players.set(id, data[id]);
                }
            });
            if (this.onPlayerCountChange) {
                this.onPlayerCountChange(this.players.size + 1);
            }
        });

        // Listen for chat
        chatRef.orderByChild('timestamp').limitToLast(20).on('child_added', (snapshot) => {
            const msg = snapshot.val();
            if (msg && msg.playerId !== this.playerId) {
                this.chatMessages.push(msg);
                if (this.onChatMessage) this.onChatMessage(msg);
            }
        });

        // Handle disconnect
        const myRef = playersRef.child(this.playerId);
        myRef.onDisconnect().remove();

        // Also add some bots for fun
        this._initBots(4);
    }

    _initBots(count = 8) {
        const usedNames = new Set();
        for (let i = 0; i < count; i++) {
            let name;
            do {
                name = this.botNames[Math.floor(Math.random() * this.botNames.length)];
            } while (usedNames.has(name));
            usedNames.add(name);

            const bot = {
                id: 'bot_' + i,
                name: name,
                vehicle: this.botVehicles[Math.floor(Math.random() * this.botVehicles.length)],
                position: {
                    x: (Math.random() - 0.5) * 600,
                    y: 30 + Math.random() * 100,
                    z: (Math.random() - 0.5) * 600
                },
                rotation: { x: 0, y: Math.random() * Math.PI * 2, z: 0 },
                score: Math.floor(Math.random() * 5000),
                target: null,
                chatTimer: 5 + Math.random() * 30,
                state: 'cruise' // cruise, turn, climb, dive
            };
            bot.target = this._newBotTarget(bot);
            this.bots.push(bot);
            this.players.set(bot.id, bot);
        }

        if (this.onPlayerCountChange) {
            this.onPlayerCountChange(this.players.size + 1);
        }
    }

    _newBotTarget(bot) {
        return {
            x: (Math.random() - 0.5) * 800,
            y: 20 + Math.random() * 150,
            z: (Math.random() - 0.5) * 800
        };
    }

    updateBots(dt, playerPos) {
        const botMessages = [
            "Woohoo! 🎉", "Nice flying! ✈️", "Hi there! 👋",
            "Race me! 🏁", "I love flying! 🚀", "Cool trick! 🌀",
            "Watch this!", "Follow me! 🌟", "To the clouds! ☁️",
            "Optimus says hi! 🤖", "Tesla power! ⚡"
        ];

        this.bots.forEach(bot => {
            // Move toward target
            const dx = bot.target.x - bot.position.x;
            const dy = bot.target.y - bot.position.y;
            const dz = bot.target.z - bot.position.z;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

            if (dist < 30) {
                bot.target = this._newBotTarget(bot);
            }

            const speed = 30 + Math.random() * 20;
            const moveSpeed = speed * dt;

            bot.position.x += (dx / dist) * moveSpeed;
            bot.position.y += (dy / dist) * moveSpeed;
            bot.position.z += (dz / dist) * moveSpeed;

            // Face movement direction
            bot.rotation.y = Math.atan2(dx, dz);
            bot.rotation.x = Math.atan2(dy, Math.sqrt(dx * dx + dz * dz)) * 0.5;

            // Sometimes move toward player for interaction
            if (playerPos && Math.random() < 0.002) {
                bot.target = {
                    x: playerPos.x + (Math.random() - 0.5) * 100,
                    y: playerPos.y + (Math.random() - 0.5) * 30,
                    z: playerPos.z + (Math.random() - 0.5) * 100
                };
            }

            // Random score increments
            if (Math.random() < 0.01) {
                bot.score += Math.floor(Math.random() * 20);
            }

            // Chat occasionally
            bot.chatTimer -= dt;
            if (bot.chatTimer <= 0) {
                bot.chatTimer = 15 + Math.random() * 45;
                if (playerPos) {
                    const botDist = Math.sqrt(
                        (bot.position.x - playerPos.x) ** 2 +
                        (bot.position.z - playerPos.z) ** 2
                    );
                    if (botDist < 200) {
                        const msg = {
                            playerId: bot.id,
                            name: bot.name,
                            text: botMessages[Math.floor(Math.random() * botMessages.length)],
                            timestamp: Date.now()
                        };
                        this.chatMessages.push(msg);
                        if (this.onChatMessage) this.onChatMessage(msg);
                    }
                }
            }

            // Update in players map
            this.players.set(bot.id, bot);
        });
    }

    updateMyPosition(position, rotation, score, vehicle) {
        if (this.db) {
            this.db.ref('players/' + this.playerId).set({
                name: this.playerName,
                vehicle: vehicle,
                position: { x: position.x, y: position.y, z: position.z },
                rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
                score: score,
                timestamp: Date.now()
            });
        }
    }

    sendChat(text) {
        const msg = {
            playerId: this.playerId,
            name: this.playerName,
            text: text,
            timestamp: Date.now()
        };
        this.chatMessages.push(msg);
        if (this.onChatMessage) this.onChatMessage(msg);

        if (this.db) {
            this.db.ref('chat').push(msg);
        }
    }

    getNearbyPlayers(playerPos, radius = 200) {
        const nearby = [];
        this.players.forEach((player, id) => {
            if (player.position) {
                const dist = Math.sqrt(
                    (player.position.x - playerPos.x) ** 2 +
                    (player.position.y - playerPos.y) ** 2 +
                    (player.position.z - playerPos.z) ** 2
                );
                if (dist < radius) {
                    nearby.push({ ...player, distance: Math.floor(dist) });
                }
            }
        });
        return nearby.sort((a, b) => a.distance - b.distance).slice(0, 5);
    }

    getLeaderboard() {
        const entries = [];
        entries.push({
            name: this.playerName,
            score: this._getMyScore(),
            vehicle: this._getMyVehicle(),
            isMe: true
        });
        this.players.forEach(p => {
            entries.push({
                name: p.name,
                score: p.score || 0,
                vehicle: p.vehicle || 'jet1',
                isMe: false
            });
        });

        // Add historical scores from localStorage
        const saved = JSON.parse(localStorage.getItem('skyrider_scores') || '[]');
        saved.forEach(s => {
            if (!entries.find(e => e.name === s.name && e.score === s.score)) {
                entries.push({ ...s, isMe: false });
            }
        });

        return entries.sort((a, b) => b.score - a.score).slice(0, 20);
    }

    saveScore(name, score, vehicle) {
        const saved = JSON.parse(localStorage.getItem('skyrider_scores') || '[]');
        saved.push({ name, score, vehicle, date: Date.now() });
        // Keep top 50
        saved.sort((a, b) => b.score - a.score);
        localStorage.setItem('skyrider_scores', JSON.stringify(saved.slice(0, 50)));
    }

    _getMyScore() { return 0; }
    _getMyVehicle() { return 'jet1'; }

    getPlayerCount() {
        return this.players.size + 1;
    }

    disconnect() {
        if (this.db) {
            this.db.ref('players/' + this.playerId).remove();
        }
    }
}

window.MultiplayerManager = MultiplayerManager;
