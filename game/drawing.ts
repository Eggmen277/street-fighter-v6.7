export class BackgroundManager {
    private width: number;
    private groundY: number;
    private clouds: any[] = [];
    private stars: any[] = [];
    private mountains: any[] = [];

    constructor(width: number, groundY: number) {
        this.width = width;
        this.groundY = groundY;
        this.init();
    }

    init() {
        this.clouds = Array.from({ length: 5 }, () => ({
            x: Math.random() * this.width,
            y: Math.random() * 100 + 50,
            speed: Math.random() * 0.3 + 0.2,
            r1: Math.random() * 10 + 25,
            r2: Math.random() * 10 + 30,
            r3: Math.random() * 10 + 25
        }));
        this.stars = Array.from({ length: 50 }, () => ({
            x: Math.random() * this.width,
            y: Math.random() * (this.width * 0.6),
            phase: Math.random() * Math.PI * 2
        }));
        this.mountains = [
            { x: 0, y: this.groundY }, { x: this.width * 0.2, y: this.groundY - 150 },
            { x: this.width * 0.4, y: this.groundY - 100 }, { x: this.width * 0.6, y: this.groundY - 180 },
            { x: this.width * 0.8, y: this.groundY - 120 }, { x: this.width, y: this.groundY - 80 },
            { x: this.width, y: this.groundY },
        ];
    }

    draw(ctx: CanvasRenderingContext2D, frameCount: number) {
        const skyGradient = ctx.createLinearGradient(0, 0, 0, this.groundY);
        skyGradient.addColorStop(0, '#1a2a6c');
        skyGradient.addColorStop(0.5, '#2e4a8b');
        skyGradient.addColorStop(1, '#6a89cc');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, this.width, this.groundY);

        this.stars.forEach(star => {
            const brightness = 200 + Math.sin(frameCount * 0.05 + star.phase) * 55;
            ctx.fillStyle = `rgba(${brightness},${brightness},${brightness}, 0.8)`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, Math.random() * 1.5, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.fillStyle = '#3C5064';
        ctx.beginPath();
        this.mountains.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        this.clouds.forEach(cloud => {
            cloud.x += cloud.speed;
            if (cloud.x - cloud.r2 > this.width) cloud.x = -cloud.r2;
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.r1, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.r1, cloud.y, cloud.r2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.fillStyle = '#228B22';
        ctx.fillRect(0, this.groundY, this.width, this.width - this.groundY);
        ctx.fillStyle = '#146414';
        ctx.fillRect(0, this.groundY, this.width, 5);
    }
}

export function drawLightningBolt(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, width: number, color1: string, color2: string, frameCount: number) {
    ctx.save();
    ctx.lineWidth = width / 2;
    ctx.strokeStyle = (Math.floor(frameCount / 2) % 2 === 0) ? color1 : color2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    let segments = 5;
    for (let i = 1; i <= segments; i++) {
        let px = x1 + (x2 - x1) * (i / segments);
        let py = y1 + (y2 - y1) * (i / segments);
        if (i < segments) {
            px += (Math.random() - 0.5) * 20;
            py += (Math.random() - 0.5) * 20;
        }
        ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
}

export function drawRocket(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, facingRight: boolean, enhanced: boolean) {
    ctx.save();
    ctx.translate(x, y);
    if (!facingRight) ctx.scale(-1, 1);
    ctx.fillStyle = enhanced ? '#FF4500' : '#FF0000';
    ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w * 0.7, -h / 2); ctx.lineTo(w, 0); ctx.lineTo(w * 0.7, h / 2); ctx.lineTo(0, h / 2); ctx.lineTo(w * 0.2, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = enhanced ? '#FFFF00' : '#FFA500';
    ctx.beginPath(); ctx.arc(-w * 0.1, 0, h / 2 + Math.random() * 3, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.restore();
}

export function drawSauce(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(x - radius / 3, y - radius / 3, radius / 3, 0, Math.PI * 2); ctx.fill();
}

export function drawPlane(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, facingRight: boolean) {
    ctx.save();
    ctx.translate(x, y);
    if (!facingRight) ctx.scale(-1, 1);
    ctx.fillStyle = '#C0C0C0'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2, h / 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#87CEEB'; ctx.beginPath(); ctx.moveTo(w * 0.3, h / 2); ctx.lineTo(w * 0.6, h / 2 - h * 0.5); ctx.lineTo(w * 0.7, h / 2 - h * 0.4); ctx.lineTo(w * 0.4, h / 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.3, h / 2); ctx.lineTo(w * 0.6, h / 2 + h * 0.5); ctx.lineTo(w * 0.7, h / 2 + h * 0.4); ctx.lineTo(w * 0.4, h / 2); ctx.closePath(); ctx.fill();
    ctx.restore();
}

export function drawBasketball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rotation: number) {
    ctx.save();
    ctx.translate(x,y); ctx.rotate(rotation * Math.PI / 180); ctx.translate(-x,-y);
    ctx.fillStyle = '#FFA500'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#000000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke();
    ctx.restore();
}

export function drawSausage(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = '#8B4513'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#A0522D'; ctx.lineWidth = 5;
    for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(x, y + (h / 4) * i - 10); ctx.lineTo(x + w, y + (h / 4) * i + 10); ctx.stroke();
    }
}

export function drawWarningCircle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, frameCount: number) {
    const pulse = Math.sin(frameCount * 0.2);
    ctx.fillStyle = `rgba(${color === 'red' ? 255 : 255}, ${color === 'red' ? 0 : 165}, 0, ${0.3 + pulse * 0.2})`;
    ctx.strokeStyle = `rgba(${color === 'red' ? 255 : 255}, ${color === 'red' ? 0 : 165}, 0, 0.8)`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius * (0.8 + pulse * 0.2), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
}

export function drawDetention(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = 'rgba(100, 100, 100, 0.5)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.8)'; ctx.lineWidth = 4;
    for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * (w / 4), y); ctx.lineTo(x + i * (w / 4), y + h); ctx.stroke();
    }
    ctx.strokeRect(x, y, w, h);
}

export function drawShuttlecock(ctx: CanvasRenderingContext2D, x: number, y: number, rotation: number) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rotation * Math.PI / 180);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(angle) * 15, Math.sin(angle) * 15 - 10); ctx.stroke();
    }
    ctx.restore();
}

export function drawRubbishBin(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = "#228B22"; ctx.fillRect(x - 10, y - 10, w + 20, h + 10);
    ctx.fillStyle = "#808080"; ctx.fillRect(x - 15, y - 20, w + 30, 10);
    ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 15, 0, Math.PI * 2); ctx.stroke();
}
