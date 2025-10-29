
import { Character, PlayerState } from '../types';
import { InputManager } from './input';
import { getDistance, checkCollision } from './utils';
import * as Drawing from './drawing';

interface AbilityContext {
    createProjectile: (type: string, owner: Player, velX: number, velY: number, damage: number, life: number, props?: any) => void;
    createTrap: (type: string, owner: Player, x: number, y: number, life: number, props?: any) => void;
    emitParticles: (x: number, y: number, count: number, color: string, gravity?: number) => void;
    setScreenShake: (magnitude: number, duration: number) => void;
    addGameObject: (obj: GameObject) => void;
}

const GRAVITY = 0.8;

export class Player {
    characterData: Character;
    name: string;
    playerNum: number;
    width: number;
    height: number;
    x: number;
    y: number;
    velX = 0;
    velY = 0;
    speed = 5;
    jumpPower = -15;
    direction: 1 | -1;
    image: HTMLImageElement;
    
    private groundLevel: number;
    private canvasWidth: number;

    maxHp = 100;
    hp = 100;
    shield = 0;
    invincibilityTimer = 0;
    state: PlayerState = PlayerState.IDLE;
    isGrounded = true;

    cooldowns = { ab1: 0, ab2: 0, ab3: 0, hyper: 0 };
    
    hypercharge = { active: false, timer: 0 };

    slideTimer = 0;
    slideRotation = 0;
    
    private singleHitUsed = false;

    controls: { left: string; right: string; up: string; ab1: string; ab2: string; ab3: string; hyper: string; };

    constructor(charData: Character, playerNum: number, canvasWidth: number, groundLevel: number, image: HTMLImageElement) {
        this.characterData = charData;
        this.name = charData.name;
        this.playerNum = playerNum;
        this.width = charData.size.w;
        this.height = charData.size.h;
        this.image = image;

        this.canvasWidth = canvasWidth;
        this.groundLevel = groundLevel;
        
        if (playerNum === 1) {
            this.x = canvasWidth * 0.25 - this.width / 2;
            this.direction = 1;
            this.controls = { left: 'KeyA', right: 'KeyD', up: 'KeyW', ab1: 'Digit1', ab2: 'Digit2', ab3: 'Digit3', hyper: 'Digit4' };
        } else {
            this.x = canvasWidth * 0.75 - this.width / 2;
            this.direction = -1;
            this.controls = { left: 'KeyJ', right: 'KeyL', up: 'KeyI', ab1: 'Digit7', ab2: 'Digit8', ab3: 'Digit9', hyper: 'Digit0' };
        }
        this.y = groundLevel - this.height;
    }
    
    getRect() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }

    reset() {
        this.hp = this.maxHp;
        this.shield = 0;
        this.invincibilityTimer = 0;
        this.state = PlayerState.IDLE;
        this.velX = 0;
        this.velY = 0;
        this.hypercharge = { active: false, timer: 0 };
        Object.keys(this.cooldowns).forEach(k => (this.cooldowns as any)[k] = 0);

        if (this.playerNum === 1) {
            this.x = this.canvasWidth * 0.25 - this.width / 2;
            this.direction = 1;
        } else {
            this.x = this.canvasWidth * 0.75 - this.width / 2;
            this.direction = -1;
        }
        this.y = this.groundLevel - this.height;
        this.isGrounded = true;
    }
    
    update(input: InputManager, opponent: Player, context: AbilityContext) {
        this.updateTimers();
        
        if (this.state === PlayerState.HIT && this.invincibilityTimer <= 0) this.state = PlayerState.IDLE;
        if (this.state === PlayerState.INVULNERABLE && !this.hypercharge.active) this.state = PlayerState.IDLE;
        if (this.state === PlayerState.SLAMMING && this.isGrounded) this.executeJumpSlam(opponent, context);
        if (this.state === PlayerState.SLIDING) this.updateSlide(opponent, context);

        if (![PlayerState.HIT, PlayerState.SLAMMING, PlayerState.INVULNERABLE, PlayerState.SLIDING, PlayerState.DEAD].includes(this.state)) {
            this.handleInput(input, opponent, context);
        }

        this.applyPhysics();
        
        if (this.state !== PlayerState.SLIDING) {
           if (this.x < opponent.x) this.direction = 1;
           else this.direction = -1;
        }
    }
    
    private activateHypercharge(duration: number, context: AbilityContext) {
        this.hypercharge.active = true;
        this.hypercharge.timer = duration;
        context.setScreenShake(6, 20);
    }
    
    private useAbility(abilityKey: 'ab1' | 'ab2' | 'ab3' | 'hyper', opponent: Player, context: AbilityContext) {
        switch (`${this.name}-${abilityKey}`) {
            // --- Telesheepy ---
            case 'Telesheepy-ab1': {
                const damage = this.hypercharge.active ? 25 : 15;
                const speed = this.hypercharge.active ? 15 : 12;
                context.createProjectile('lightning', this, speed * this.direction, 0, damage, 180, { color: '#FFFF00', enhanced: this.hypercharge.active });
                break;
            }
            case 'Telesheepy-ab2': {
                const count = this.hypercharge.active ? 5 : 3;
                for (let i = 0; i < count; i++) {
                    setTimeout(() => { if (this.hp > 0) context.createProjectile('lightning', this, 12 * this.direction, 0, 15, 180, { color: '#FFFF00', enhanced: this.hypercharge.active }); }, i * 150);
                }
                break;
            }
            case 'Telesheepy-ab3': {
                const angles = this.hypercharge.active ? [-30, -15, 0, 15, 30] : [-20, 0, 20];
                angles.forEach(angle => {
                    const rad = angle * Math.PI / 180;
                    const velX = Math.cos(rad) * 12 * this.direction;
                    const velY = Math.sin(rad) * 12;
                    context.createProjectile('lightning', this, velX, velY, 15, 180, { color: '#FFFF00', enhanced: this.hypercharge.active });
                });
                break;
            }
            case 'Telesheepy-hyper': {
                this.activateHypercharge(180, context);
                context.emitParticles(this.x + this.width / 2, this.y + this.height / 2, 50, '#00FFFF');
                for (let i = 0; i < 10; i++) {
                    setTimeout(() => { if (this.hp > 0) context.createProjectile('lightning', this, (10 + Math.random() * 5) * this.direction, Math.random() * 4 - 2, 30, 180, { color: '#00FFFF', enhanced: true }); }, i * 100);
                }
                break;
            }
             // --- Rocket Hair ---
            case 'Rocket Hair-ab1':
                context.createProjectile('rocket', this, 8 * this.direction, 0, 18, 300, { enhanced: this.hypercharge.active, homing: true });
                break;
            case 'Rocket Hair-ab2': {
                const count = this.hypercharge.active ? 6 : 3;
                for (let i = 0; i < count; i++) {
                    context.createProjectile('rocket', this, (7 + Math.random() * 2) * this.direction, 0, 18, 300, { enhanced: this.hypercharge.active, homing: false, yOffset: -i * 20 });
                }
                break;
            }
            case 'Rocket Hair-ab3':
                context.createProjectile('rocket', this, 12 * this.direction, 0, 25, 300, { enhanced: this.hypercharge.active, homing: false, size: 1.5 });
                break;
            case 'Rocket Hair-hyper':
                this.activateHypercharge(180, context);
                context.emitParticles(this.x + this.width / 2, this.y + this.height / 2, 100, '#FF4500');
                break;
            // --- Sausage ---
            case 'Sausage-ab1':
                context.createProjectile('sauce', this, 10 * this.direction, -5, 12, 180, { color: '#00FF00', wobble: 2 });
                break;
            case 'Sausage-ab2':
                context.createProjectile('sauce', this, 10 * this.direction, -5, 15, 180, { color: '#FF0000', wobble: 1.5 });
                break;
            case 'Sausage-ab3':
                context.createProjectile('sauce', this, 10 * this.direction, -5, 18, 180, { color: '#5C4033', wobble: 1, size: 1.5 });
                break;
            case 'Sausage-hyper': {
                this.activateHypercharge(180, context);
                const trapX = opponent.x + opponent.width / 2;
                context.createTrap('warning_circle', this, trapX, this.groundLevel, 120, { radius: 75, color: 'red' });
                setTimeout(() => {
                    context.createProjectile('falling_sausage', this, 0, 0, 40, 300, { x: trapX, y: -200, width: 80, height: 200, area: 150 });
                }, 1000);
                break;
            }
            // --- Fat Spoon ---
            case 'Fat Spoon-ab1':
                context.createProjectile('plane', this, 10 * this.direction, 0, 20, 300);
                break;
            case 'Fat Spoon-ab2':
                if (this.isGrounded) { this.velY = -20; this.state = PlayerState.SLAMMING; this.isGrounded = false; }
                break;
            case 'Fat Spoon-ab3':
                this.shield = 30;
                context.emitParticles(this.x + this.width / 2, this.y + this.height / 2, 20, '#FFD700');
                break;
            case 'Fat Spoon-hyper':
                this.activateHypercharge(300, context);
                context.createTrap('detention', this, opponent.x + opponent.width / 2 - 40, this.groundLevel - 100, 300, { w: 80, h: 100 });
                break;
            // --- Ma Sir ---
            case 'Ma Sir-ab1':
                context.createProjectile('basketball', this, 10 * this.direction, -8, 15, 360);
                break;
            case 'Ma Sir-ab2':
                if (this.isGrounded) { this.state = PlayerState.SLIDING; this.slideTimer = 60; this.velX = 15 * this.direction; this.slideRotation = 0; this.singleHitUsed = false; }
                break;
            case 'Ma Sir-ab3': {
                const shuttle = new GameObject('shuttlecock', this.x + this.width / 2, this.y, 0, -15, this);
                context.addGameObject(shuttle);
                break;
            }
            case 'Ma Sir-hyper':
                this.activateHypercharge(180, context);
                this.state = PlayerState.INVULNERABLE;
                this.velX = 0;
                break;
        }
    }

    private executeJumpSlam(opponent: Player, context: AbilityContext) {
        this.state = PlayerState.IDLE;
        const slamRadius = 150;
        context.emitParticles(this.x + this.width / 2, this.y + this.height, 30, '#8B4513');
        context.setScreenShake(5, 15);
        if (getDistance(this.x, this.y, opponent.x, opponent.y) < slamRadius) {
            opponent.takeDamage(25, this, context);
        }
    }

    private updateSlide(opponent: Player, context: AbilityContext) {
        this.slideTimer--;
        if (this.slideTimer > 20) {
            this.velX = 15 * this.direction;
            context.emitParticles(this.x + this.width / 2, this.y + this.height, 1, '#808080');
        } else if (this.slideTimer > 0) {
            this.velX *= 0.9;
            this.slideRotation += 18;
        } else {
            this.state = PlayerState.IDLE;
            this.slideRotation = 0;
        }
    }

    private updateTimers() {
        Object.keys(this.cooldowns).forEach(key => {
            const cdKey = key as keyof typeof this.cooldowns;
            if (this.cooldowns[cdKey] > 0) {
                this.cooldowns[cdKey]--;
            }
        });
        if (this.hypercharge.active) {
            this.hypercharge.timer--;
            if (this.hypercharge.timer <= 0) {
                 this.hypercharge.active = false;
                 if (this.state === PlayerState.INVULNERABLE) this.state = PlayerState.IDLE;
            }
        }
        if (this.invincibilityTimer > 0) this.invincibilityTimer--;
        if (this.shield > 0) {
            this.shield -= 0.05;
            if (this.shield < 0) this.shield = 0;
        }
    }

    private handleInput(input: InputManager, opponent: Player, context: AbilityContext) {
        if (input.keys[this.controls.left]) this.velX = -this.speed;
        else if (input.keys[this.controls.right]) this.velX = this.speed;
        else this.velX = 0;
        
        if (this.isGrounded) {
             this.state = this.velX !== 0 ? PlayerState.MOVING : PlayerState.IDLE;
        }

        if (input.keys[this.controls.up] && this.isGrounded) {
            this.velY = this.jumpPower;
            this.isGrounded = false;
            this.state = PlayerState.JUMPING;
        }
        
        (['ab1', 'ab2', 'ab3', 'hyper'] as const).forEach(abKey => {
            if (input.keys[this.controls[abKey]] && this.cooldowns[abKey] === 0) {
                this.useAbility(abKey, opponent, context);
                this.cooldowns[abKey] = this.characterData.abilities[abKey].cd;
            }
        });
    }

    private applyPhysics() {
        this.velY += GRAVITY;
        this.x += this.velX;
        this.y += this.velY;

        if (this.y + this.height > this.groundLevel) {
            this.y = this.groundLevel - this.height;
            this.velY = 0;
            if (!this.isGrounded) {
                if (this.state === PlayerState.JUMPING) this.state = PlayerState.IDLE;
                this.isGrounded = true;
            }
        } else {
            this.isGrounded = false;
             if (this.state === PlayerState.IDLE || this.state === PlayerState.MOVING) this.state = PlayerState.JUMPING;
        }

        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.canvasWidth) this.x = this.canvasWidth - this.width;
    }

    draw(ctx: CanvasRenderingContext2D, frameCount: number) {
        ctx.save();
        if (this.invincibilityTimer > 0 && Math.floor(frameCount / 4) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        if (this.hypercharge.active && this.name === 'Ma Sir') {
            Drawing.drawRubbishBin(ctx, this.x, this.y, this.width, this.height);
            ctx.restore();
            return;
        }

        const bob = (this.state === PlayerState.IDLE || this.state === PlayerState.MOVING) ? Math.sin(frameCount * 0.1) * 3 : 0;
        
        ctx.drawImage(this.image, this.x, this.y + bob, this.width, this.height);

        if (this.shield > 0) {
             ctx.fillStyle = `rgba(255, 215, 0, ${0.1 + (this.shield / 30) * 0.3})`;
             ctx.strokeStyle = `rgba(255, 215, 0, 0.7)`;
             ctx.lineWidth = 3;
             ctx.beginPath();
             ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 5, 0, Math.PI * 2);
             ctx.fill();
             ctx.stroke();
        }

        ctx.restore();
    }
    
    takeDamage(amount: number, attacker: Player, context: { setScreenShake: (mag: number, dur: number) => void, emitParticles: any }, singleHit = false) {
        if (this.invincibilityTimer > 0 || this.state === PlayerState.INVULNERABLE) return;
        if (singleHit && this.singleHitUsed) return;
        
        if (this.shield > 0) {
            const absorbed = Math.min(this.shield, amount);
            this.shield -= absorbed;
            amount -= absorbed;
            context.emitParticles(this.x + this.width / 2, this.y + this.height / 2, 10, '#FFD700');
        }

        if (amount > 0) {
            if (singleHit) this.singleHitUsed = true;
            this.hp -= amount;
            this.state = PlayerState.HIT;
            this.invincibilityTimer = 20;
            context.setScreenShake(2, 10);
            if (this.hp <= 0) {
                this.hp = 0;
                this.state = PlayerState.DEAD;
            }
        }
    }
}

export class Projectile {
    type: string; owner: Player; x: number; y: number; velX: number; velY: number; damage: number; life: number; active = true; props: any;
    width=0; height=0; radius=0; rotation=0;
    private physics: string | undefined;
    private gravity: number;
    private groundLevel: number;
    
    constructor(type: string, owner: Player, velX: number, velY: number, damage: number, life: number, props: any = {}, groundLevel: number) {
        this.type = type; this.owner = owner; this.x = owner.x + owner.width / 2 + (props.xOffset || 0); this.y = owner.y + owner.height / 2 + (props.yOffset || 0);
        this.velX = velX; this.velY = velY; this.damage = damage; this.life = life; this.props = props;
        this.groundLevel = groundLevel;
        this.gravity = 0;

        switch (type) {
            case 'rocket': this.width = props.size ? 25 * props.size : 25; this.height = props.size ? 10 * props.size : 10; break;
            case 'sauce': this.radius = props.size ? 10 * props.size : 10; this.physics = 'arc'; this.gravity = 0.1; break;
            case 'plane': this.width = 40; this.height = 20; break;
            case 'basketball': this.radius = 12; this.physics = 'bounce'; this.gravity = 0.5; break;
            case 'falling_sausage': this.x = props.x; this.y = props.y; this.width = props.width; this.height = props.height; this.physics = 'fall'; this.gravity = 0.2; this.velY = 0.1; break;
        }
    }
    
    getRect() { 
        if (this.radius > 0) return { x: this.x - this.radius, y: this.y - this.radius, width: this.radius * 2, height: this.radius * 2 };
        return { x: this.x, y: this.y - this.height/2, width: this.width, height: this.height };
    }
    
    update(players: Player[]) { 
        this.life--; 
        if (this.life <= 0) this.active = false; 

        if (this.physics === 'arc' || this.physics === 'bounce' || this.physics === 'fall') {
            this.velY += this.gravity;
        }

        if (this.props.homing) {
            const opponent = this.owner.playerNum === 1 ? players[1] : players[0];
            if (opponent) {
                const targetY = opponent.y + opponent.height / 2;
                if (this.y < targetY) this.velY = Math.min(this.velY + 0.5, 5);
                else if (this.y > targetY) this.velY = Math.max(this.velY - 0.5, -5);
            }
        }
        
        this.x += this.velX; 
        this.y += this.velY;

        if (this.physics === 'bounce' && this.y + this.radius > this.groundLevel) {
            this.y = this.groundLevel - this.radius;
            this.velY *= -0.6;
        }
        if ((this.physics === 'arc' || this.physics === 'fall') && this.y + (this.height || this.radius) > this.groundLevel) {
            this.active = false;
        }
    }
    
    draw(ctx: CanvasRenderingContext2D, frameCount: number) {
        ctx.save();
        switch (this.type) {
            case 'lightning': Drawing.drawLightningBolt(ctx, this.x, this.y, this.x + this.velX * 1.5, this.y + this.velY, this.props.enhanced ? 15 : 10, this.props.color, this.props.enhanced ? '#00FFFF' : '#FFFFFF', frameCount); break;
            case 'rocket': Drawing.drawRocket(ctx, this.x, this.y, this.width, this.height, this.velX > 0, this.props.enhanced); break;
            case 'sauce': Drawing.drawSauce(ctx, this.x, this.y, this.radius, this.props.color); break;
            case 'plane': Drawing.drawPlane(ctx, this.x, this.y, this.width, this.height, this.velX > 0); break;
            case 'basketball': this.rotation += 10; Drawing.drawBasketball(ctx, this.x, this.y, this.radius, this.rotation); break;
            case 'falling_sausage': Drawing.drawSausage(ctx, this.x - this.width / 2, this.y, this.width, this.height); break;
            default:
                ctx.fillStyle = this.props.color || 'red';
                ctx.beginPath(); ctx.arc(this.x, this.y, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }
}
export class Particle {
    active = false; x=0; y=0; velX=0; velY=0; life=0; maxLife=0; size=0; color='white'; gravity=0.2;
    init(x: number, y: number, velX: number, velY: number, life: number, size: number, color: string, gravity: number) {
        Object.assign(this, { x, y, velX, velY, life, maxLife: life, size, color, gravity, active: true });
    }
    update() {
        if (!this.active) return;
        this.life--;
        if (this.life <= 0) this.active = false;
        this.velY += this.gravity;
        this.x += this.velX;
        this.y += this.velY;
    }
    draw(ctx: CanvasRenderingContext2D) {
        if (!this.active) return;
        ctx.save();
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class Trap {
    active = true;
    life: number;
    type: string; x: number; y: number; props: any; owner: Player;
    
    constructor(type: string, owner: Player, x: number, y: number, life: number, props = {}) {
        this.type = type; this.owner = owner; this.x = x; this.y = y; this.life = life; this.props = props;
    }
    update(players: Player[]) {
        this.life--;
        if (this.life <= 0) this.active = false;
        
        if (this.type === 'detention') {
            const opponent = this.owner.playerNum === 1 ? players[1] : players[0];
            if (checkCollision(opponent.getRect(), { x: this.x, y: this.y, width: this.props.w, height: this.props.h })) {
                opponent.state = PlayerState.HIT;
                opponent.invincibilityTimer = 60;
                this.active = false;
            }
        }
    }
    draw(ctx: CanvasRenderingContext2D, frameCount: number) {
        switch (this.type) {
            case 'warning_circle': Drawing.drawWarningCircle(ctx, this.x, this.y, this.props.radius, this.props.color, frameCount); break;
            case 'detention': Drawing.drawDetention(ctx, this.x, this.y, this.props.w, this.props.h); break;
            case 'shuttle_warning': Drawing.drawWarningCircle(ctx, this.x, this.y, this.props.radius, 'orange', frameCount); break;
        }
    }
}
export class GameObject {
    active = true;
    type: string; x: number; y: number; velX: number; velY: number; owner: Player;
    state = 'rise'; timer = 180; rotation = 0; targetX = 0;

    constructor(type: string, x: number, y: number, velX: number, velY: number, owner: Player, props = {}) {
        this.type = type; this.x = x; this.y = y; this.velX = velX; this.velY = velY; this.owner = owner;
    }
    update(players: Player[], groundLevel: number, context: AbilityContext) {
        if (this.type === 'shuttlecock') {
            const opponent = this.owner.playerNum === 1 ? players[1] : players[0];
            if (this.state === 'rise') {
                this.y += this.velY;
                if (this.y < 20) { this.y = 20; this.velY = 0; this.state = 'wait'; }
            } else if (this.state === 'wait') {
                this.timer--;
                if (this.timer <= 0) {
                    this.state = 'fall';
                    this.velY = 2;
                    this.targetX = opponent.x + opponent.width / 2;
                    context.createTrap('shuttle_warning', this.owner, this.targetX, groundLevel, 60, { radius: 40 });
                    this.x = this.targetX;
                }
            } else if (this.state === 'fall') {
                this.velY += 0.5;
                this.y += this.velY;
                if (this.y > groundLevel) {
                    this.active = false;
                    if (getDistance(this.x, groundLevel, opponent.x, opponent.y) < 80) {
                        opponent.takeDamage(30, this.owner, context);
                    }
                }
            }
        }
    }
    draw(ctx: CanvasRenderingContext2D, frameCount: number) {
        if (this.type === 'shuttlecock') {
             this.rotation += (this.state === 'wait' ? 2 : 10);
             Drawing.drawShuttlecock(ctx, this.x, this.y, this.rotation);
        }
    }
}