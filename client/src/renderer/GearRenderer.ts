export class GearRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  drawGear(
    x: number,
    y: number,
    radius: number,
    teeth: number,
    rotation: number,
    color: string,
    isRusty: boolean = false,
    rustLevel: number = 0
  ): void {
    const ctx = this.ctx;
    const toothHeight = radius * 0.12;
    const innerRadius = radius - toothHeight;
    const hubRadius = radius * 0.25;
    const toothWidth = (Math.PI * 2 * innerRadius) / teeth * 0.4;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    this.drawGearBody(radius, teeth, innerRadius, toothHeight, toothWidth, color);

    if (isRusty && rustLevel > 0) {
      this.drawRustEffect(radius, teeth, rustLevel);
    }

    this.drawHub(hubRadius, color);

    ctx.restore();
  }

  private drawGearBody(
    radius: number,
    teeth: number,
    innerRadius: number,
    toothHeight: number,
    toothWidth: number,
    color: string
  ): void {
    const ctx = this.ctx;

    const gradient = ctx.createRadialGradient(0, 0, innerRadius * 0.5, 0, 0, radius);
    gradient.addColorStop(0, this.lightenColor(color, 20));
    gradient.addColorStop(0.7, color);
    gradient.addColorStop(1, this.darkenColor(color, 30));

    ctx.beginPath();

    for (let i = 0; i < teeth; i++) {
      const angle = (i / teeth) * Math.PI * 2;
      const nextAngle = ((i + 1) / teeth) * Math.PI * 2;

      const toothOuterAngle1 = angle + toothWidth / innerRadius / 2;
      const toothOuterAngle2 = angle + (toothWidth / innerRadius) * 1.5;

      const x1 = Math.cos(angle) * innerRadius;
      const y1 = Math.sin(angle) * innerRadius;
      const x2 = Math.cos(toothOuterAngle1) * (innerRadius + toothHeight);
      const y2 = Math.sin(toothOuterAngle1) * (innerRadius + toothHeight);
      const x3 = Math.cos(toothOuterAngle2) * (innerRadius + toothHeight);
      const y3 = Math.sin(toothOuterAngle2) * (innerRadius + toothHeight);
      const x4 = Math.cos(nextAngle - toothWidth / innerRadius / 2) * innerRadius;
      const y4 = Math.sin(nextAngle - toothWidth / innerRadius / 2) * innerRadius;

      if (i === 0) {
        ctx.moveTo(x1, y1);
      } else {
        ctx.lineTo(x1, y1);
      }
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
    }

    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = this.darkenColor(color, 40);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, innerRadius * 0.85, 0, Math.PI * 2);
    ctx.fillStyle = this.darkenColor(color, 15);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, innerRadius * 0.75, 0, Math.PI * 2);
    ctx.strokeStyle = this.darkenColor(color, 25);
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  private drawRustEffect(radius: number, teeth: number, rustLevel: number): void {
    const ctx = this.ctx;
    const rustSpots = Math.floor(teeth * rustLevel * 2);

    for (let i = 0; i < rustSpots; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = radius * (0.3 + Math.random() * 0.65);
      const spotSize = 2 + Math.random() * 6;
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;

      ctx.beginPath();
      ctx.arc(x, y, spotSize, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139, 69, 19, ${0.3 + Math.random() * 0.4})`;
      ctx.fill();
    }
  }

  private drawHub(hubRadius: number, color: string): void {
    const ctx = this.ctx;

    const hubGradient = ctx.createRadialGradient(
      -hubRadius * 0.3, -hubRadius * 0.3, 0,
      0, 0, hubRadius
    );
    hubGradient.addColorStop(0, this.lightenColor(color, 30));
    hubGradient.addColorStop(1, this.darkenColor(color, 20));

    ctx.beginPath();
    ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = hubGradient;
    ctx.fill();
    ctx.strokeStyle = this.darkenColor(color, 40);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, hubRadius * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = this.darkenColor(color, 50);
    ctx.fill();
  }

  drawHole(
    x: number,
    y: number,
    isInput: boolean = false,
    isOutput: boolean = false,
    hasGear: boolean = false
  ): void {
    const ctx = this.ctx;
    const holeRadius = 8;

    ctx.save();
    ctx.translate(x, y);

    if (!hasGear) {
      const glowColor = isInput ? 'rgba(255, 200, 100, 0.3)' : 
                        isOutput ? 'rgba(100, 200, 255, 0.3)' : 'rgba(200, 200, 200, 0.15)';
      ctx.beginPath();
      ctx.arc(0, 0, holeRadius + 6, 0, Math.PI * 2);
      ctx.fillStyle = glowColor;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, holeRadius, 0, Math.PI * 2);
    
    const holeGradient = ctx.createRadialGradient(-2, -2, 0, 0, 0, holeRadius);
    holeGradient.addColorStop(0, '#2a1810');
    holeGradient.addColorStop(1, '#0a0503');
    ctx.fillStyle = holeGradient;
    ctx.fill();

    ctx.strokeStyle = isInput ? '#ffc864' : isOutput ? '#64c8ff' : '#5a4535';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (isInput) {
      ctx.fillStyle = '#ffc864';
      ctx.font = '10px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText('入', 0, -holeRadius - 8);
    } else if (isOutput) {
      ctx.fillStyle = '#64c8ff';
      ctx.font = '10px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText('出', 0, -holeRadius - 8);
    }

    ctx.restore();
  }

  drawClockHand(x: number, y: number, length: number, rotation: number): void {
    const ctx = this.ctx;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.beginPath();
    ctx.moveTo(-6, 8);
    ctx.lineTo(0, -length);
    ctx.lineTo(6, 8);
    ctx.closePath();
    
    const handGradient = ctx.createLinearGradient(-6, 0, 6, 0);
    handGradient.addColorStop(0, '#c9a66b');
    handGradient.addColorStop(0.5, '#f5e6d3');
    handGradient.addColorStop(1, '#c9a66b');
    ctx.fillStyle = handGradient;
    ctx.fill();
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#c9a66b';
    ctx.fill();
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  drawBackground(width: number, height: number): void {
    const ctx = this.ctx;

    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, 50,
      width / 2, height / 2, Math.max(width, height) * 0.7
    );
    gradient.addColorStop(0, '#3d2817');
    gradient.addColorStop(1, '#1a0f0a');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(201, 166, 107, 0.1)';
    ctx.lineWidth = 1;

    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  private lightenColor(color: string, percent: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00ff) + amt);
    const B = Math.min(255, (num & 0x0000ff) + amt);
    return `rgb(${R}, ${G}, ${B})`;
  }

  private darkenColor(color: string, percent: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00ff) - amt);
    const B = Math.max(0, (num & 0x0000ff) - amt);
    return `rgb(${R}, ${G}, ${B})`;
  }
}
