/* ============================================
   SKYRIDER - Main Application Controller
   Ties everything together
   ============================================ */

class App {
    constructor() {
        this.game = new GameEngine();
        this.multiplayer = new MultiplayerManager();
        this.selectedVehicle = 'jet1';
        this.playerName = 'Micah';

        this._setupScreens();
        this._setupMultiplayer();
        this._buildVehicleCarousel();
        this._animateSplashStats();
    }

    _setupScreens() {
        // Splash screen
        document.getElementById('btn-start').addEventListener('click', () => {
            window.audioEngine.init();
            window.audioEngine.play('click');
            this.playerName = document.getElementById('player-name').value.trim() || 'Pilot';
            this.multiplayer.playerName = this.playerName;
            this._showScreen('vehicle-screen');
        });

        document.getElementById('player-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') document.getElementById('btn-start').click();
        });

        // Vehicle select
        document.getElementById('btn-fly').addEventListener('click', () => {
            window.audioEngine.play('select');
            this._startGame();
        });

        // Pause menu
        document.getElementById('btn-resume').addEventListener('click', () => {
            this.game.resume();
            document.getElementById('pause-overlay').style.display = 'none';
        });
        document.getElementById('btn-change-vehicle').addEventListener('click', () => {
            this.game.stop();
            document.getElementById('pause-overlay').style.display = 'none';
            this._showScreen('vehicle-screen');
        });
        document.getElementById('btn-leaderboard').addEventListener('click', () => {
            this.game.pause();
            document.getElementById('pause-overlay').style.display = 'none';
            this._showLeaderboard();
        });
        document.getElementById('btn-quit').addEventListener('click', () => {
            this._endGame();
            this._showScreen('splash-screen');
        });

        // Leaderboard
        document.getElementById('btn-share').addEventListener('click', () => this._shareGame());
        document.getElementById('btn-copy').addEventListener('click', () => this._copyLink());
        document.getElementById('btn-back-menu').addEventListener('click', () => {
            if (this.game.running) {
                this._showScreen('game-screen');
                this.game.resume();
            } else {
                this._showScreen('splash-screen');
            }
        });

        // Leaderboard tabs
        document.querySelectorAll('.leaderboard-tabs .tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.leaderboard-tabs .tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this._renderLeaderboard();
            });
        });

        // Chat
        document.getElementById('chat-toggle').addEventListener('click', () => {
            const win = document.getElementById('chat-window');
            win.style.display = win.style.display === 'none' ? 'block' : 'none';
            window.audioEngine.play('click');
        });

        document.querySelectorAll('.quick-msg').forEach(btn => {
            btn.addEventListener('click', () => {
                const text = btn.dataset.msg;
                this.multiplayer.sendChat(text);
                window.audioEngine.play('chat');
            });
        });
    }

    _buildVehicleCarousel() {
        const carousel = document.getElementById('vehicle-carousel');
        const totalScore = this._getTotalScore();

        VEHICLES.forEach(v => {
            const card = document.createElement('div');
            card.className = 'vehicle-card' + (v.id === this.selectedVehicle ? ' selected' : '');
            const locked = v.unlockScore > totalScore;

            card.innerHTML = `
                <span class="vehicle-emoji">${locked ? '🔒' : v.emoji}</span>
                <div class="vehicle-name">${v.name}</div>
                <div class="vehicle-type">${v.type}</div>
                ${locked ? `<div class="vehicle-locked">Need ${v.unlockScore} pts</div>` : ''}
            `;

            card.addEventListener('click', () => {
                if (locked) {
                    window.audioEngine.play('click');
                    return;
                }
                window.audioEngine.play('select');
                document.querySelectorAll('.vehicle-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedVehicle = v.id;
                this._updateVehicleStats(v);
            });

            carousel.appendChild(card);
        });

        this._updateVehicleStats(VEHICLES[0]);
    }

    _updateVehicleStats(vehicle) {
        const panel = document.getElementById('vehicle-stats');
        panel.innerHTML = `
            <div class="stat-bar-item">
                <div class="stat-bar-label">Speed</div>
                <div class="stat-bar-track"><div class="stat-bar-fill speed" style="width:${vehicle.speed}%"></div></div>
            </div>
            <div class="stat-bar-item">
                <div class="stat-bar-label">Agility</div>
                <div class="stat-bar-track"><div class="stat-bar-fill agility" style="width:${vehicle.agility}%"></div></div>
            </div>
            <div class="stat-bar-item">
                <div class="stat-bar-label">Fuel</div>
                <div class="stat-bar-track"><div class="stat-bar-fill fuel" style="width:${vehicle.fuel}%"></div></div>
            </div>
        `;
    }

    _startGame() {
        this._showScreen('game-screen');
        this.game.init('game-canvas');
        this.game.setVehicle(this.selectedVehicle);
        this.game.start();

        // Update multiplayer
        this.multiplayer._getMyScore = () => this.game.score;
        this.multiplayer._getMyVehicle = () => this.selectedVehicle;

        // Start multiplayer update loop
        this._multiplayerLoop();
    }

    _multiplayerLoop() {
        if (!this.game.running) return;

        const state = this.game.getState();

        // Update bots
        this.multiplayer.updateBots(0.05, this.game.position);

        // Send my position
        this.multiplayer.updateMyPosition(
            this.game.position, this.game.rotation,
            Math.floor(this.game.score), this.selectedVehicle
        );

        // Update nearby players display
        this._updateNearbyPlayers();

        setTimeout(() => this._multiplayerLoop(), 50);
    }

    _updateNearbyPlayers() {
        const container = document.getElementById('nearby-players');
        if (!container) return;

        const nearby = this.multiplayer.getNearbyPlayers(this.game.position, 200);
        container.innerHTML = nearby.map(p => `
            <div class="nearby-player">
                <span class="player-dot"></span>
                <span class="player-name">${p.name}</span>
                <span class="player-dist">${p.distance}m</span>
            </div>
        `).join('');
    }

    _setupMultiplayer() {
        this.multiplayer.onChatMessage = (msg) => {
            const container = document.getElementById('chat-messages');
            if (!container) return;
            const div = document.createElement('div');
            div.className = 'chat-msg';
            div.innerHTML = `<span class="msg-name">${msg.name}: </span><span class="msg-text">${msg.text}</span>`;
            container.appendChild(div);
            container.scrollTop = container.scrollHeight;

            // Keep last 30 messages
            while (container.children.length > 30) {
                container.removeChild(container.firstChild);
            }

            window.audioEngine.play('chat');
        };

        this.multiplayer.onPlayerCountChange = (count) => {
            const el = document.getElementById('online-count');
            if (el) el.textContent = count;
        };
    }

    _endGame() {
        if (this.game.score > 0) {
            this.multiplayer.saveScore(this.playerName, Math.floor(this.game.score), this.selectedVehicle);
        }
        this.game.stop();
    }

    togglePause() {
        const overlay = document.getElementById('pause-overlay');
        if (this.game.paused) {
            overlay.style.display = 'flex';
        } else {
            overlay.style.display = 'none';
        }
    }

    _showLeaderboard() {
        this._showScreen('leaderboard-screen');
        this._renderLeaderboard();
    }

    _renderLeaderboard() {
        const list = document.getElementById('leaderboard-list');
        const entries = this.multiplayer.getLeaderboard();

        list.innerHTML = entries.map((entry, i) => {
            const vehicle = VEHICLES.find(v => v.id === entry.vehicle);
            const emoji = vehicle ? vehicle.emoji : '✈️';
            return `
                <div class="lb-entry ${i < 3 ? 'top-3' : ''}" ${entry.isMe ? 'style="border-color: var(--neon-green);"' : ''}>
                    <span class="lb-rank">${i + 1}</span>
                    <span class="lb-vehicle">${emoji}</span>
                    <span class="lb-name">${entry.name}${entry.isMe ? ' (You)' : ''}</span>
                    <span class="lb-score">${entry.score.toLocaleString()}</span>
                </div>
            `;
        }).join('');
    }

    _shareGame() {
        const box = document.getElementById('share-link-box');
        const input = document.getElementById('share-link');
        const url = window.location.href;

        box.style.display = 'flex';
        input.value = url;

        if (navigator.share) {
            navigator.share({
                title: 'SkyRider - Tesla Flight Simulator',
                text: `I scored ${Math.floor(this.game.score)} points in SkyRider! Can you beat my score? 🛫`,
                url: url
            }).catch(() => {});
        }
    }

    _copyLink() {
        const input = document.getElementById('share-link');
        input.select();
        navigator.clipboard.writeText(input.value).then(() => {
            document.getElementById('btn-copy').textContent = '✓ Copied!';
            setTimeout(() => document.getElementById('btn-copy').textContent = '📋 Copy', 2000);
        }).catch(() => {
            document.execCommand('copy');
        });
    }

    _showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    }

    _getTotalScore() {
        const saved = JSON.parse(localStorage.getItem('skyrider_scores') || '[]');
        const myScores = saved.filter(s => true); // All scores count toward unlocks
        return myScores.reduce((max, s) => Math.max(max, s.score), 0);
    }

    _animateSplashStats() {
        // Animate online count
        const onlineEl = document.getElementById('online-count');
        const flightsEl = document.getElementById('flights-today');
        let count = 0;
        const targetOnline = 5 + Math.floor(Math.random() * 20);
        const targetFlights = 50 + Math.floor(Math.random() * 200);

        const animate = () => {
            count++;
            if (count <= targetOnline) {
                onlineEl.textContent = count;
            }
            if (count <= targetFlights) {
                flightsEl.textContent = count;
            }
            if (count <= Math.max(targetOnline, targetFlights)) {
                setTimeout(animate, 30);
            }
        };
        setTimeout(animate, 500);
    }
}

// Start the app
window.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
