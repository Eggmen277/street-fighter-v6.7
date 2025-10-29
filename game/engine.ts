import { Character, GameUIState, PlayerState } from '../types';
import { Player, Projectile, Particle, Trap, GameObject } from './entities';
import { InputManager } from './input';
import { BackgroundManager } from './drawing';
import { checkCollision } from './utils';

export class GameEngine {
    private ctx: CanvasRenderingContext2D;
    private width: number;
    private height: number;
    private groundLevel: number;

    private p1Char: Character;
    private p2Char: Character;
    private characterImages: Map<string, HTMLImageElement> = new Map();

    private onGameOver: (winner: Character) => void;
    private onUIUpdate: (state: GameUIState) => void;

    private players: Player[] = [];
    private projectiles: Projectile[] = [];
    private particles: Particle[] = [];
    private traps: Trap[] = [];
    private gameObjects: GameObject[] = [];

    private inputManager: InputManager;
    private backgroundManager: BackgroundManager;
    
    private animationFrameId: number | null = null;
    private frameCount = 0;
    
    private screenShake = { magnitude: 0, duration: 0 };
    
    private gameManager = {
        p1Score: 0,
        p2Score: 0,
        round: 1,
        maxRounds: 3,
        roundState: 'PRE_ROUND', // 'PRE_ROUND', 'FIGHTING', 'POST_ROUND'
        roundTimer: 180, // 3 seconds for "Round X... FIGHT!"
        roundMessage: "Round 1",
        subMessage: "FIGHT!"
    };

    constructor(
        ctx: CanvasRenderingContext2D,
        p1Char: Character,
        p2Char: Character,
        onGameOver: (winner: Character) => void,
        onUIUpdate: (state: GameUIState) => void
    ) {
        this.ctx = ctx;
        this.width = ctx.canvas.width;
        this.height = ctx.canvas.height;
        this.groundLevel = this.height - 100;
        
        this.p1Char = p1Char;
        this.p2Char = p2Char;

        this.onGameOver = onGameOver;
        this.onUIUpdate = onUIUpdate;

        this.inputManager = new InputManager();
        this.backgroundManager = new BackgroundManager(this.width, this.groundLevel);
    }
    
    private async loadImage(src: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    async init() {
        this.inputManager.init();
        
        const imagePromises = [
            this.loadImage(this.p1Char.imageSrc),
            this.loadImage(this.p2Char.imageSrc)
        ];
        const [p1Img, p2Img] = await Promise.all(imagePromises);
        this.characterImages.set(this.p1Char.name, p1Img);
        this.characterImages.set(this.p2Char.name, p2Img);

        this.players = [
            new Player(this.p1Char, 1, this.width, this.groundLevel, this.characterImages.get(this.p1Char.name)!),
            new Player(this.p2Char, 2, this.width, this.groundLevel, this.characterImages.get(this.p2Char.name)!)
        ];
        
        this.startNewRound();
    }
    
    start() {
        if (!this.animationFrameId) {
            this.gameLoop();
        }
    }

    stop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        this.inputManager.destroy();
    }

    private gameLoop = () => {
        this.update();
        this.draw();
        this.animationFrameId = requestAnimationFrame(this.gameLoop);
    }

    private update() {
        this.frameCount++;
        
        if (this.gameManager.roundState === 'FIGHTING') {
            const createProjectile = (type: any, owner: any, velX: any, velY: any, damage: any, life: any, props: any) => {
                this.projectiles.push(new Projectile(type, owner, velX, velY, damage, life, props, this.groundLevel));
            };
            const createTrap = (type: any, owner: any, x: any, y: any, life: any, props: any) => {
                this.traps.push(new Trap(type, owner, x, y, life, props));
            };
            const emitParticles = (x: number, y: number, count: number, color: string, gravity = 0.2) => {
                 for (let i = 0; i < count; i++) {
                    const p = new Particle();
                    const velX = (Math.random() - 0.5) * 8;
                    const velY = (Math.random() - 0.5) * 8 - 3;
                    const life = Math.random() * 40 + 20;
                    const size = Math.random() * 3 + 2;
                    p.init(x, y, velX, velY, life, size, color, gravity);
                    this.particles.push(p);
                }
            };
            const setScreenShake = (magnitude: number, duration: number) => {
                this.screenShake = { magnitude, duration };
            };
             const addGameObject = (obj: GameObject) => {
                this.gameObjects.push(obj);
            };

            const context = { createProjectile, createTrap, emitParticles, setScreenShake, addGameObject };
            
            this.players.forEach(p => p.update(this.inputManager, (p.playerNum === 1) ? this.players[1] : this.players[0], context));
            this.projectiles = this.projectiles.filter(p => { p.update(this.players); return p.active; });
            this.particles = this.particles.filter(p => { p.update(); return p.active; });
            this.traps = this.traps.filter(t => { t.update(this.players); return t.active; });
            this.gameObjects = this.gameObjects.filter(g => { g.update(this.players, this.groundLevel, context); return g.active; });

            this.handleCollisions();
            
            // Check for dead players to end the round
            this.players.forEach(p => {
                if (p.state === PlayerState.DEAD) {
                    const winner = p.playerNum === 1 ? this.players[1] : this.players[0];
                    this.endRound(winner);
                }
            });

        } else {
            this.updateRoundState();
        }

        if (this.screenShake.duration > 0) {
            this.screenShake.duration--;
        }
        
        this.onUIUpdate(this.getUIState());
    }

    private draw() {
        this.ctx.save();
        if (this.screenShake.duration > 0) {
            this.ctx.translate(Math.random() * this.screenShake.magnitude - this.screenShake.magnitude / 2, Math.random() * this.screenShake.magnitude - this.screenShake.magnitude / 2);
        }

        this.ctx.clearRect(0, 0, this.width, this.height);
        this.backgroundManager.draw(this.ctx, this.frameCount);
        
        this.traps.forEach(t => t.draw(this.ctx, this.frameCount));
        this.players.forEach(p => p.draw(this.ctx, this.frameCount));
        this.projectiles.forEach(p => p.draw(this.ctx, this.frameCount));
        this.gameObjects.forEach(g => g.draw(this.ctx, this.frameCount));
        this.particles.forEach(p => p.draw(this.ctx));
        
        this.ctx.restore();
    }

    private handleCollisions() {
        this.projectiles.forEach(proj => {
            if (!proj.active) return;
            this.players.forEach(player => {
                if (player.playerNum === proj.owner.playerNum || player.invincibilityTimer > 0) return;

                let projRect = proj.getRect();
                if (checkCollision(player.getRect(), projRect)) {
                    const setScreenShake = (magnitude: number, duration: number) => this.screenShake = { magnitude, duration };
                    const emitParticles = (x: number, y: number, count: number, color: string, gravity?: number) => {};
                    player.takeDamage(proj.damage, proj.owner, { setScreenShake, emitParticles });
                    proj.active = false;
                }
            });
        });

         this.players.forEach(p => {
            if (p.state === PlayerState.SLIDING) {
                const opponent = p.playerNum === 1 ? this.players[1] : this.players[0];
                if (checkCollision(p.getRect(), opponent.getRect())) {
                    const setScreenShake = (magnitude: number, duration: number) => this.screenShake = { magnitude, duration };
                    const emitParticles = (x: number, y: number, count: number, color: string, gravity?: number) => {};
                    opponent.takeDamage(20, p, { setScreenShake, emitParticles }, true); // singleHit = true
                }
            }
        });
    }

    private startNewRound() {
        this.players.forEach(p => p.reset());
        this.projectiles = [];
        this.particles = [];
        this.traps = [];
        this.gameObjects = [];

        this.gameManager.roundState = 'PRE_ROUND';
        this.gameManager.roundMessage = `Round ${this.gameManager.round}`;
        this.gameManager.subMessage = "FIGHT!";
        this.gameManager.roundTimer = 180; // 3s
    }

    private updateRoundState() {
        this.gameManager.roundTimer--;

        if (this.gameManager.roundState === 'PRE_ROUND' && this.gameManager.roundTimer <= 0) {
            this.gameManager.roundState = 'FIGHTING';
        }

        if (this.gameManager.roundState === 'POST_ROUND' && this.gameManager.roundTimer <= 0) {
            if (this.gameManager.p1Score >= 2 || this.gameManager.p2Score >= 2) {
                const winnerChar = this.gameManager.p1Score > this.gameManager.p2Score ? this.p1Char : this.p2Char;
                this.onGameOver(winnerChar);
            } else {
                this.gameManager.round++;
                this.startNewRound();
            }
        }
    }
    
    public endRound = (winner: Player) => {
        if (this.gameManager.roundState !== 'FIGHTING') return;

        this.gameManager.roundState = 'POST_ROUND';
        this.gameManager.roundTimer = 180; // 3s for message

        if (winner.playerNum === 1) {
            this.gameManager.p1Score++;
            this.gameManager.roundMessage = "Player 1 Wins!";
        } else {
            this.gameManager.p2Score++;
            this.gameManager.roundMessage = "Player 2 Wins!";
        }

        if (this.gameManager.p1Score >= 2 || this.gameManager.p2Score >= 2) {
            this.gameManager.subMessage = "Match Over!";
        } else {
            this.gameManager.subMessage = `${this.gameManager.p1Score} - ${this.gameManager.p2Score}`;
        }
    }
    
    private getUIState(): GameUIState {
        const getPlayerState = (player: Player) => ({
            hp: player.hp,
            maxHp: player.maxHp,
            shield: player.shield,
            name: player.name,
            cooldowns: player.cooldowns,
            maxCooldowns: {
                ab1: player.characterData.abilities.ab1.cd,
                ab2: player.characterData.abilities.ab2.cd,
                ab3: player.characterData.abilities.ab3.cd,
                hyper: player.characterData.abilities.hyper.cd
            }
        });

        return {
            p1: getPlayerState(this.players[0]),
            p2: getPlayerState(this.players[1]),
            round: this.gameManager.round,
            p1Score: this.gameManager.p1Score,
            p2Score: this.gameManager.p2Score,
            roundState: this.gameManager.roundState,
            roundMessage: this.gameManager.roundMessage,
            subMessage: this.gameManager.subMessage
        };
    }
}