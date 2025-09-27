// ---- Sistema Principal do Jogo ----
class RPGGame {
    constructor() {
        this.currentMode = 'arena';
        this.player = null;
        this.enemy = null;
        this.battleSystem = null;
        this.skillManager = new SkillManager();
        this.storyProgress = 1;
        this.isInBattle = false;
        
        this.selectedPlayerClass = null;
        this.selectedEnemyClass = null;
        
        this.characterImages = {
            'Cavaleiro': 'assets/images/Cavaleiro.png',
            'Ninja': 'assets/images/Ninja.png',
            'Mago': 'assets/images/Mago.png',
            'LittleMonster': 'assets/images/Little Monster.png',
            'BigMonster': 'assets/images/Big Monster.png',
            'Dragon': 'assets/images/Dragão.png'
        };
        
        this.initializeGame();
    }

    initializeGame() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Modos de jogo
        document.getElementById('arenaMode').addEventListener('click', () => this.switchMode('arena'));
        document.getElementById('storyMode').addEventListener('click', () => this.switchMode('story'));
        
        // Botões de início
        document.getElementById('startFightBtn').addEventListener('click', () => this.startArenaBattle());
        document.getElementById('startStoryBtn').addEventListener('click', () => this.startStoryBattle());
        
        // Popups
        document.getElementById('nextBattleBtn').addEventListener('click', () => this.nextBattle());
        document.getElementById('backToMenuBtn').addEventListener('click', () => this.backToMenu());
        
        // Seleção de personagens
        this.setupCharacterSelection();
    }

    setupCharacterSelection() {
        document.querySelectorAll('.char-card').forEach(card => {
            card.addEventListener('click', (e) => {
                this.selectCharacter(e.currentTarget);
            });
        });
    }

    switchMode(mode) {
        this.currentMode = mode;
        
        // Atualizar botões de modo
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(mode + 'Mode').classList.add('active');
        
        // Mostrar conteúdo do modo
        document.querySelectorAll('.game-content').forEach(content => content.classList.add('hidden'));
        document.getElementById(mode + 'ModeContent').classList.remove('hidden');
        
        // Esconder área de batalha se estiver visível
        document.getElementById('battleArea').classList.add('hidden');
        
        // Resetar seleções
        this.selectedPlayerClass = null;
        this.selectedEnemyClass = null;
        
        // Resetar seleções visuais
        document.querySelectorAll('.char-card').forEach(card => {
            card.classList.remove('selected');
        });
    }

    selectCharacter(card) {
        const characterClass = card.dataset.class;
        const isPlayer = card.closest('.player-selection');
        
        // Remover seleção anterior do mesmo tipo
        const parent = card.closest('.character-cards');
        parent.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
        
        // Adicionar seleção atual
        card.classList.add('selected');
        
        if (isPlayer) {
            this.selectedPlayerClass = characterClass;
        } else {
            this.selectedEnemyClass = characterClass;
        }
    }

    startArenaBattle() {
        if (!this.selectedPlayerClass || !this.selectedEnemyClass) {
            alert('Selecione um personagem para o Jogador e um para o Inimigo!');
            return;
        }

        this.createCharacters(this.selectedPlayerClass, this.selectedEnemyClass);
        this.startBattle();
    }

    startStoryBattle() {
        const enemyClasses = ['LittleMonster', 'BigMonster', 'Dragon'];
        const enemyClass = enemyClasses[this.storyProgress - 1] || 'BigMonster';
        
        this.createCharacters('Cavaleiro', enemyClass);
        this.startBattle();
    }

    createCharacters(playerClass, enemyClass) {
        const characterClasses = {
            'Cavaleiro': Cavaleiro,
            'Ninja': Ninja,
            'Mago': Mago,
            'LittleMonster': LittleMonster,
            'BigMonster': BigMonster,
            'Dragon': Dragon
        };

        this.player = new characterClasses[playerClass]();
        this.enemy = new characterClasses[enemyClass]();
        
        // Adicionar habilidades baseadas na classe
        this.addSkillsToCharacter(this.player, playerClass);
        this.addSkillsToCharacter(this.enemy, enemyClass);
    }

    addSkillsToCharacter(character, className) {
        const skillKeys = this.skillManager.getSkillsForClass(className);
        character.skills = skillKeys.map(key => {
            const skillTemplate = this.skillManager.allSkills[key];
            return {
                ...skillTemplate,
                currentCooldown: 0
            };
        });
    }

    startBattle() {
        if (!this.player || !this.enemy) {
            alert('Erro ao iniciar batalha!');
            return;
        }

        this.isInBattle = true;
        
        // Mostrar área de batalha
        document.getElementById('battleArea').classList.remove('hidden');
        document.getElementById('arenaModeContent').classList.add('hidden');
        document.getElementById('storyModeContent').classList.add('hidden');
        
        // Atualizar sprites dos personagens
        this.updateCharacterSprites();
        
        // Inicializar sistema de batalha
        this.battleSystem = new BattleSystem(this.player, this.enemy);
        this.battleSystem.startBattle();
        
        // Atualizar interface
        this.updateBattleUI();
        this.createActionButtons();
    }

    updateCharacterSprites() {
        // Atualizar sprite do jogador
        const playerSprite = document.getElementById('playerSprite');
        const playerEmoji = playerSprite.nextElementSibling;
        
        if (this.characterImages[this.player.constructor.name]) {
            playerSprite.src = this.characterImages[this.player.constructor.name];
            playerSprite.style.display = 'block';
            playerEmoji.style.display = 'none';
        } else {
            playerSprite.style.display = 'none';
            playerEmoji.style.display = 'block';
            playerEmoji.textContent = this.getCharacterEmoji(this.player.constructor.name);
        }
        
        // Atualizar sprite do inimigo
        const enemySprite = document.getElementById('enemySprite');
        const enemyEmoji = enemySprite.nextElementSibling;
        
        if (this.characterImages[this.enemy.constructor.name]) {
            enemySprite.src = this.characterImages[this.enemy.constructor.name];
            enemySprite.style.display = 'block';
            enemyEmoji.style.display = 'none';
        } else {
            enemySprite.style.display = 'none';
            enemyEmoji.style.display = 'block';
            enemyEmoji.textContent = this.getCharacterEmoji(this.enemy.constructor.name);
        }
    }

    getCharacterEmoji(className) {
        const emojis = {
            'Cavaleiro': '⚔️',
            'Ninja': '🥷',
            'Mago': '🔮',
            'LittleMonster': '👹',
            'BigMonster': '👺',
            'Dragon': '🐉'
        };
        return emojis[className] || '❓';
    }

    updateBattleUI() {
        if (!this.player || !this.enemy) return;
        
        // Atualizar informações do jogador
        document.getElementById('playerLevel').textContent = this.player.levelSystem.level;
        document.querySelector('#playerChar .name').textContent = this.player.name;
        document.querySelector('#playerChar .hp-text').textContent = 
            `${Math.floor(this.player.life)}/${this.player.maxLife}`;
        document.querySelector('#playerChar .mana-text').textContent = 
            `${Math.floor(this.player.mana)}/${this.player.maxMana}`;
        
        // Atualizar barra de vida e mana
        const playerLifePercent = (this.player.life / this.player.maxLife) * 100;
        const playerManaPercent = (this.player.mana / this.player.maxMana) * 100;
        document.querySelector('#playerChar .bar').style.width = playerLifePercent + '%';
        document.querySelector('#playerChar .mana-fill').style.width = playerManaPercent + '%';
        
        // Atualizar informações do inimigo
        document.getElementById('enemyLevel').textContent = this.enemy.levelSystem.level;
        document.querySelector('#enemyChar .name').textContent = this.enemy.name;
        document.querySelector('#enemyChar .hp-text').textContent = 
            `${Math.floor(this.enemy.life)}/${this.enemy.maxLife}`;
        
        const enemyLifePercent = (this.enemy.life / this.enemy.maxLife) * 100;
        document.querySelector('#enemyChar .bar').style.width = enemyLifePercent + '%';
        
        // Atualizar log de batalha
        this.updateBattleLog();
        
        // Atualizar indicador de turno
        this.updateTurnIndicator();
    }

    updateTurnIndicator() {
        const turnDisplay = document.getElementById('turnDisplay');
        if (!turnDisplay) return;
        
        if (this.battleSystem.isPlayerTurn) {
            turnDisplay.textContent = 'Sua vez!';
            turnDisplay.style.background = 'linear-gradient(45deg, #27ae60, #2ecc71)';
        } else {
            turnDisplay.textContent = 'Vez do inimigo';
            turnDisplay.style.background = 'linear-gradient(45deg, #e74c3c, #c0392b)';
        }
    }

    createActionButtons() {
        const actionButtons = document.querySelector('.action-buttons');
        if (!actionButtons) return;
        
        actionButtons.innerHTML = '';
        
        // Botão de ataque básico
        const attackBtn = document.createElement('button');
        attackBtn.className = 'action-btn basic-attack';
        attackBtn.innerHTML = '⚔️ Ataque Básico';
        attackBtn.onclick = () => this.playerAction('basic');
        actionButtons.appendChild(attackBtn);
        
        // Botões de habilidades
        if (this.player.skills && this.player.skills.length > 0) {
            this.player.skills.forEach((skill, index) => {
                const skillBtn = document.createElement('button');
                skillBtn.className = `action-btn skill-btn ${skill.currentCooldown > 0 ? 'cooldown' : ''}`;
                skillBtn.innerHTML = skill.name;
                skillBtn.onclick = () => this.playerAction('skill', index);
                
                if (skill.currentCooldown > 0) {
                    const cooldownOverlay = document.createElement('div');
                    cooldownOverlay.className = 'cooldown-overlay';
                    cooldownOverlay.textContent = skill.currentCooldown;
                    skillBtn.appendChild(cooldownOverlay);
                    skillBtn.disabled = true;
                }
                
                skillBtn.title = `${skill.description}\nMana: ${skill.manaCost || 0} | Recarga: ${skill.cooldown} turnos`;
                actionButtons.appendChild(skillBtn);
            });
        }
        
        // Botão de defesa
        const defendBtn = document.createElement('button');
        defendBtn.className = 'action-btn defend';
        defendBtn.innerHTML = '🛡️ Defender';
        defendBtn.onclick = () => this.playerAction('defend');
        actionButtons.appendChild(defendBtn);
    }

    playerAction(actionType, skillIndex = null) {
        if (!this.battleSystem || !this.battleSystem.isPlayerTurn) {
            this.addToBattleLog("⏳ Aguarde sua vez!");
            return;
        }

        let result = '';
        
        try {
            if (actionType === 'skill' && skillIndex !== null) {
                const skill = this.player.skills[skillIndex];
                if (!skill) {
                    this.addToBattleLog('❌ Habilidade não encontrada!');
                    return;
                }
                
                if (skill.currentCooldown > 0) {
                    this.addToBattleLog('⏳ Habilidade em recarga!');
                    return;
                }
                
                if (this.player.mana < (skill.manaCost || 0)) {
                    this.addToBattleLog('💧 Mana insuficiente!');
                    return;
                }
                
                result = this.battleSystem.executePlayerAction(
                    { type: 'skill', skill: skill }, 
                    this.enemy
                );
                
            } else if (actionType === 'basic') {
                const basicAttack = this.player.attacks[
                    Math.floor(Math.random() * this.player.attacks.length)
                ];
                result = this.battleSystem.executePlayerAction(
                    { type: 'attack', attack: basicAttack }, 
                    this.enemy
                );
                
            } else if (actionType === 'defend') {
                result = this.battleSystem.executePlayerAction(
                    { type: 'defend' }, 
                    this.enemy
                );
            } else {
                result = '❌ Ação inválida!';
            }
            
            this.addToBattleLog(result);
            this.updateBattleUI();
            this.createActionButtons();
            
            // Animar ataque
            this.animateAttack(this.player, this.enemy);
            
            // Verificar fim de batalha após um delay
            setTimeout(() => {
                this.checkBattleEnd();
            }, 2000);
            
        } catch (error) {
            console.error('Erro na ação do jogador:', error);
            this.addToBattleLog('❌ Erro na ação!');
        }
    }

    addToBattleLog(message) {
        if (!this.battleSystem) return;
        
        this.battleSystem.battleLog.push(message);
        this.updateBattleLog();
    }

    animateAttack(attacker, defender) {
        const attackerEl = attacker === this.player ? 
            document.getElementById('playerChar') : document.getElementById('enemyChar');
        const defenderEl = defender === this.player ? 
            document.getElementById('playerChar') : document.getElementById('enemyChar');
        
        if (!attackerEl || !defenderEl) return;
        
        attackerEl.classList.add('attack-animation');
        setTimeout(() => {
            attackerEl.classList.remove('attack-animation');
            if (defender.life > 0) {
                defenderEl.classList.add('damage-animation');
                setTimeout(() => defenderEl.classList.remove('damage-animation'), 300);
            }
        }, 300);
    }

    updateBattleLog() {
        const logContainer = document.getElementById('battleLog');
        if (!logContainer || !this.battleSystem) return;
        
        logContainer.innerHTML = '';
        
        this.battleSystem.battleLog.forEach(entry => {
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry';
            logEntry.textContent = entry;
            logContainer.appendChild(logEntry);
        });
        
        logContainer.scrollTop = logContainer.scrollHeight;
    }

    checkBattleEnd() {
        if (!this.player.isAlive) {
            this.addToBattleLog(`💀 ${this.player.name} foi derrotado!`);
            this.endBattle(false);
        } else if (!this.enemy.isAlive) {
            const expGained = this.enemy.levelSystem.level * 25;
            const goldGained = this.enemy.levelSystem.level * 10;
            
            this.addToBattleLog(`🎉 ${this.player.name} venceu! Ganhou ${expGained} EXP e ${goldGained} de ouro!`);
            this.endBattle(true, expGained, goldGained);
        }
    }

    endBattle(playerWon, expGained = 0, goldGained = 0) {
        this.isInBattle = false;
        
        if (playerWon) {
            // Ganhar recompensas
            this.player.levelSystem.addExp(expGained);
            
            // Criar efeito de confete
            this.createConfetti();
            
            // Mostrar popup de vitória
            setTimeout(() => {
                this.showVictoryPopup(expGained, goldGained);
            }, 1000);
        } else {
            // Mostrar popup de derrota
            setTimeout(() => {
                this.showDefeatPopup();
            }, 1000);
        }
    }

    createConfetti() {
        const colors = ['#ffd700', '#ff6b6b', '#48dbfb', '#1dd1a1', '#f368e0'];
        const container = document.body;
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.width = Math.random() * 10 + 5 + 'px';
            confetti.style.height = Math.random() * 10 + 5 + 'px';
            confetti.style.opacity = '1';
            container.appendChild(confetti);
            
            const animation = confetti.animate([
                { transform: 'translateY(-100vh) rotate(0deg)', opacity: 1 },
                { transform: `translateY(100vh) rotate(${Math.random() * 360}deg)`, opacity: 0 }
            ], {
                duration: Math.random() * 3000 + 2000,
                easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    }

    showVictoryPopup(expGained, goldGained) {
        document.getElementById('expGained').textContent = '+' + expGained;
        document.getElementById('goldGained').textContent = '+' + goldGained;
        
        // Verificar se subiu de nível
        const expProgress = this.player.levelSystem.getExpProgress();
        if (expProgress.percentage >= 100) {
            document.getElementById('levelUpMessage').style.display = 'block';
        } else {
            document.getElementById('levelUpMessage').style.display = 'none';
        }
        
        document.getElementById('victoryPopup').classList.remove('hidden');
    }

    showDefeatPopup() {
        alert('💀 Você foi derrotado! Tente novamente.');
        this.backToMenu();
    }

    nextBattle() {
        document.getElementById('victoryPopup').classList.add('hidden');
        
        if (this.currentMode === 'story') {
            this.storyProgress++;
            if (this.storyProgress > 5) {
                this.completeStory();
                return;
            }
            this.startStoryBattle();
        } else {
            this.backToMenu();
        }
    }

    completeStory() {
        alert('🏆 Parabéns! Você completou a história!');
        this.backToMenu();
    }

    backToMenu() {
        document.getElementById('victoryPopup').classList.add('hidden');
        document.getElementById('battleArea').classList.add('hidden');
        
        if (this.currentMode === 'arena') {
            document.getElementById('arenaModeContent').classList.remove('hidden');
        } else {
            document.getElementById('storyModeContent').classList.remove('hidden');
        }
        
        this.isInBattle = false;
        this.player = null;
        this.enemy = null;
        this.battleSystem = null;
    }
}

// Inicializar o jogo quando a página carregar
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new RPGGame();
});