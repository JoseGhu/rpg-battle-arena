// ---- Sistema de Níveis e Experiência ----
class LevelSystem {
    constructor() {
        this.level = 1;
        this.exp = 0;
        this.expToNextLevel = 100;
    }

    addExp(amount) {
        this.exp += amount;
        let levelsGained = 0;
        
        while (this.exp >= this.expToNextLevel) {
            this.exp -= this.expToNextLevel;
            this.levelUp();
            levelsGained++;
        }
        
        return levelsGained;
    }

    levelUp() {
        this.level++;
        this.expToNextLevel = Math.floor(this.expToNextLevel * 1.5);
        return this.level;
    }

    getExpProgress() {
        return {
            current: this.exp,
            needed: this.expToNextLevel,
            percentage: (this.exp / this.expToNextLevel) * 100
        };
    }
}

// ---- Classe Base de Personagem ----
class Character {
    constructor(name) {
        this.name = name;
        this._life = 1;
        this.maxLife = 1;
        this.attack = 0;
        this.defense = 0;
        this.speed = 0;
        this.mana = 100;
        this.maxMana = 100;
        this.criticalChance = 5;
        this.dodgeChance = 5;
        this.attacks = [];
        this.skills = [];
        this.levelSystem = new LevelSystem();
        this.id = Math.random().toString(36).substr(2, 9);
    }

    get life() {
        return this._life;
    }

    set life(newLife) {
        this._life = newLife < 0 ? 0 : newLife;
    }

    get isAlive() {
        return this.life > 0;
    }

    reset() {
        this.life = this.maxLife;
        this.mana = this.maxMana;
    }
}

// ---- Classes de Personagens ----
class Cavaleiro extends Character {
    constructor(name = "Cavaleiro") {
        super(name);
        this.life = 100;
        this.maxLife = 100;
        this.attack = 10;
        this.defense = 8;
        this.speed = 5;
        this.criticalChance = 10;
        this.dodgeChance = 3;
        
        this.attacks = [
            { name: "Espadada Poderosa", damageMultiplier: 1.5 },
            { name: "Golpe de Escudo", damageMultiplier: 1.2 },
            { name: "Investida Corajosa", damageMultiplier: 1.8 },
            { name: "Corte Giratório", damageMultiplier: 1.3 }
        ];
    }
}

class Ninja extends Character {
    constructor(name = "Ninja") {
        super(name);
        this.life = 80;
        this.maxLife = 80;
        this.attack = 25;
        this.defense = 5;
        this.speed = 15;
        this.criticalChance = 25;
        this.dodgeChance = 20;
        
        this.attacks = [
            { name: "Shuriken Veloz", damageMultiplier: 1.4 },
            { name: "Golpe Sombrio", damageMultiplier: 1.7 },
            { name: "Ataque Furtivo", damageMultiplier: 2.0 },
            { name: "Técnica da Sombra", damageMultiplier: 1.6 }
        ];
    }
}

class Mago extends Character {
    constructor(name = "Mago") {
        super(name);
        this.life = 70;
        this.maxLife = 70;
        this.attack = 30;
        this.defense = 3;
        this.speed = 8;
        this.mana = 150;
        this.maxMana = 150;
        
        this.attacks = [
            { name: "Bola de Fogo", damageMultiplier: 1.8 },
            { name: "Raio Gélido", damageMultiplier: 1.5 },
            { name: "Explosão Arcana", damageMultiplier: 2.2 },
            { name: "Feitiço Rápido", damageMultiplier: 1.2 }
        ];
    }
}

class LittleMonster extends Character {
    constructor() {
        super("Little Monster");
        this.life = 40;
        this.maxLife = 40;
        this.attack = 4;
        this.defense = 4;
        this.speed = 12;
        
        this.attacks = [
            { name: "Mordida Venenosa", damageMultiplier: 1.5 },
            { name: "Arranhão Rápido", damageMultiplier: 1.2 },
            { name: "Grito Assustador", damageMultiplier: 1.1 },
            { name: "Investida Selvagem", damageMultiplier: 1.3 }
        ];
    }
}

class BigMonster extends Character {
    constructor() {
        super("Big Monster");
        this.life = 120;
        this.maxLife = 120;
        this.attack = 16;
        this.defense = 6;
        this.speed = 6;
        
        this.attacks = [
            { name: "Pancada Devastadora", damageMultiplier: 1.6 },
            { name: "Rugido Atordoante", damageMultiplier: 1.3 },
            { name: "Esmagamento Brutal", damageMultiplier: 1.8 },
            { name: "Golpe de Cauda", damageMultiplier: 1.4 }
        ];
    }
}

class Dragon extends Character {
    constructor() {
        super("Dragão");
        this.life = 150;
        this.maxLife = 150;
        this.attack = 20;
        this.defense = 10;
        this.speed = 8;
        
        this.attacks = [
            { name: "Sopro de Fogo", damageMultiplier: 2.0 },
            { name: "Garra Afiada", damageMultiplier: 1.5 },
            { name: "Investida Alada", damageMultiplier: 1.7 },
            { name: "Rugido Atordoante", damageMultiplier: 1.3 }
        ];
    }
}

// ---- Sistema de Habilidades ----
class SkillManager {
    constructor() {
        this.allSkills = {
            // Cavaleiro
            divineProtection: {
                name: "🛡️ Proteção Divina",
                description: "Aumenta a defesa em 50% por 3 turnos",
                manaCost: 20,
                cooldown: 5,
                execute: (caster, target) => {
                    const originalDefense = caster.defense;
                    caster.defense *= 1.5;
                    setTimeout(() => {
                        caster.defense = originalDefense;
                    }, 3000);
                    return `${caster.name} usa Proteção Divina! Defesa aumentada!`;
                }
            },

            criticalStrike: {
                name: "⚔️ Golpe Crítico",
                description: "Ataque com 100% de chance de crítico",
                manaCost: 25,
                cooldown: 3,
                execute: (caster, target) => {
                    const damage = caster.attack * 2;
                    target.life -= damage;
                    return `${caster.name} usa Golpe Crítico! Causa ${damage} de dano!`;
                }
            },

            // Ninja
            stealth: {
                name: "🥷 Furtividade",
                description: "Aumenta chance de esquiva para 50% por 2 turnos",
                manaCost: 15,
                cooldown: 4,
                execute: (caster, target) => {
                    const originalDodge = caster.dodgeChance;
                    caster.dodgeChance = 50;
                    setTimeout(() => {
                        caster.dodgeChance = originalDodge;
                    }, 2000);
                    return `${caster.name} desaparece nas sombras!`;
                }
            },

            quickAttack: {
                name: "💨 Ataque Rápido",
                description: "Ataca duas vezes consecutivas",
                manaCost: 30,
                cooldown: 4,
                execute: (caster, target) => {
                    let totalDamage = 0;
                    for (let i = 0; i < 2; i++) {
                        const damage = caster.attack * (0.8 + Math.random() * 0.4);
                        target.life -= damage;
                        totalDamage += damage;
                    }
                    return `${caster.name} usa Ataque Rápido! Causa ${totalDamage.toFixed(1)} de dano!`;
                }
            },

            // Mago
            magicHeal: {
                name: "🔮 Cura Mágica",
                description: "Recupera 30% da vida máxima",
                manaCost: 40,
                cooldown: 5,
                execute: (caster, target) => {
                    const healAmount = caster.maxLife * 0.3;
                    caster.life = Math.min(caster.maxLife, caster.life + healAmount);
                    return `${caster.name} usa Cura Mágica! Recupera ${healAmount} de vida!`;
                }
            },

            arcaneBlessing: {
                name: "✨ Bênção Arcana",
                description: "Aumenta o ataque em 40% por 3 turnos",
                manaCost: 35,
                cooldown: 6,
                execute: (caster, target) => {
                    caster.attack *= 1.4;
                    setTimeout(() => {
                        caster.attack /= 1.4;
                    }, 3000);
                    return `${caster.name} invoca uma Bênção Arcana! Ataque aumentado!`;
                }
            }
        };
    }

    getSkillsForClass(className) {
        const skills = {
            'Cavaleiro': ['divineProtection', 'criticalStrike'],
            'Ninja': ['stealth', 'quickAttack'],
            'Mago': ['magicHeal', 'arcaneBlessing'],
            'Dragon': []
        };

        return skills[className] || [];
    }
}

// ---- Sistema de Batalha ----
class BattleSystem {
    constructor(player, enemy) {
        this.player = player;
        this.enemy = enemy;
        this.turn = 0;
        this.isPlayerTurn = true;
        this.battleLog = [];
    }

    startBattle() {
        this.battleLog.push("⚔️ A batalha começou!");
        this.battleLog.push(`🎯 ${this.player.name} vs ${this.enemy.name}`);
    }

    executePlayerAction(action, target) {
        if (!this.isPlayerTurn) {
            return "⏳ Aguarde sua vez!";
        }

        let result = '';
        
        switch (action.type) {
            case 'attack':
                result = this.performAttack(this.player, target, action.attack);
                break;
                
            case 'skill':
                result = this.performSkill(this.player, target, action.skill);
                // Aplicar cooldown
                action.skill.currentCooldown = action.skill.cooldown;
                break;
                
            case 'defend':
                result = this.defend(this.player);
                break;
                
            default:
                result = "❌ Ação inválida!";
        }

        // Processar turno
        this.processTurn();
        
        return result;
    }

    performAttack(attacker, defender, attack) {
        // Calcular dano base
        let damage = attacker.attack * attack.damageMultiplier;
        
        // Aplicar defesa
        damage = Math.max(1, damage - (defender.defense * 0.3));
        
        // Chance de crítico
        const isCritical = Math.random() * 100 < attacker.criticalChance;
        if (isCritical) {
            damage *= 1.5;
        }
        
        // Aplicar dano
        defender.life -= damage;
        
        // Mensagem de resultado
        if (isCritical) {
            return `💥 CRÍTICO! ${attacker.name} usa ${attack.name} e causa ${damage.toFixed(1)} de dano!`;
        } else {
            return `⚔️ ${attacker.name} usa ${attack.name} e causa ${damage.toFixed(1)} de dano!`;
        }
    }

    performSkill(caster, target, skill) {
        // Verificar mana
        if (caster.mana < (skill.manaCost || 0)) {
            return "💧 Mana insuficiente!";
        }
        
        // Consumir mana
        caster.mana -= (skill.manaCost || 0);
        
        // Executar habilidade
        return skill.execute(caster, target);
    }

    defend(character) {
        // Aumentar defesa temporariamente
        const originalDefense = character.defense;
        character.defense *= 1.5;
        
        // Reverter após um turno
        setTimeout(() => {
            character.defense = originalDefense;
        }, 1000);
        
        return `🛡️ ${character.name} assume posição defensiva!`;
    }

    processTurn() {
        this.turn++;
        this.isPlayerTurn = false;
        
        // Reduzir cooldowns do jogador
        this.player.skills.forEach(skill => {
            if (skill.currentCooldown > 0) {
                skill.currentCooldown--;
            }
        });
        
        // Turno do inimigo após um delay
        setTimeout(() => {
            this.enemyTurn();
        }, 1500);
    }

    enemyTurn() {
        if (!this.player.isAlive) return;
        
        let action;
        
        // IA simples do inimigo
        if (this.enemy.skills && this.enemy.skills.length > 0 && Math.random() < 0.3) {
            const availableSkills = this.enemy.skills.filter(skill => skill.currentCooldown === 0);
            if (availableSkills.length > 0) {
                const skill = availableSkills[Math.floor(Math.random() * availableSkills.length)];
                action = { type: 'skill', skill: skill };
            }
        }
        
        if (!action) {
            const attack = this.enemy.attacks[Math.floor(Math.random() * this.enemy.attacks.length)];
            action = { type: 'attack', attack: attack };
        }
        
        let result;
        if (action.type === 'skill') {
            result = this.performSkill(this.enemy, this.player, action.skill);
            action.skill.currentCooldown = action.skill.cooldown;
        } else {
            result = this.performAttack(this.enemy, this.player, action.attack);
        }
        
        this.battleLog.push(result);
        
        // Reduzir cooldowns do inimigo
        if (this.enemy.skills) {
            this.enemy.skills.forEach(skill => {
                if (skill.currentCooldown > 0) {
                    skill.currentCooldown--;
                }
            });
        }
        
        // Voltar para o jogador
        this.isPlayerTurn = true;
    }
}