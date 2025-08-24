// Base Component Class
class Component {
    constructor(x, y, type) {
        this.id = Math.random().toString(36).substr(2, 9);
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 60;
        this.height = 30;
        this.selected = false;
        this.connections = [];
        this.terminals = [];
        this.voltage = 0;
        this.current = 0;
        this.resistance = 1000; // Default resistance in ohms
        this.rotation = 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        ctx.rotate(this.rotation * Math.PI / 180);
        ctx.translate(-this.width/2, -this.height/2);
        
        if (this.selected) {
            ctx.strokeStyle = '#3498db';
            ctx.lineWidth = 3;
            ctx.strokeRect(-5, -5, this.width + 10, this.height + 10);
        }
        
        this.drawComponent(ctx);
        this.drawTerminals(ctx);
        
        ctx.restore();
    }

    drawComponent(ctx) {
        // Override in subclasses
    }

    drawTerminals(ctx) {
        ctx.fillStyle = '#2c3e50';
        this.terminals.forEach(terminal => {
            ctx.beginPath();
            ctx.arc(terminal.x, terminal.y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });
    }

    isPointInside(x, y) {
        return x >= this.x && x <= this.x + this.width &&
               y >= this.y && y <= this.y + this.height;
    }

    move(dx, dy) {
        this.x += dx;
        this.y += dy;
        this.updateTerminals();
    }

    updateTerminals() {
        // Override in subclasses
    }

    getProperties() {
        return {
            id: this.id,
            type: this.type,
            x: this.x,
            y: this.y,
            rotation: this.rotation
        };
    }

    setProperty(property, value) {
        if (this.hasOwnProperty(property)) {
            this[property] = value;
            if (property === 'x' || property === 'y' || property === 'rotation') {
                this.updateTerminals();
            }
        }
    }
}

// Battery Component
class Battery extends Component {
    constructor(x, y) {
        super(x, y, 'battery');
        this.voltage = 9; // 9V battery
        this.width = 80;
        this.height = 30;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Battery body
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(0, 5, this.width - 10, this.height - 10);
        
        // Positive terminal
        ctx.fillStyle = '#c0392b';
        ctx.fillRect(this.width - 10, 8, 10, this.height - 16);
        
        // Labels
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('+', this.width - 5, this.height/2 + 4);
        ctx.fillText('-', 10, this.height/2 + 4);
        
        // Voltage label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.fillText(`${this.voltage}V`, this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'negative' },
            { x: this.width, y: this.height/2, type: 'positive' }
        ];
    }

    getProperties() {
        return {
            ...super.getProperties(),
            voltage: this.voltage
        };
    }
}

// Resistor Component
class Resistor extends Component {
    constructor(x, y) {
        super(x, y, 'resistor');
        this.resistance = 1000; // 1kΩ
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Resistor body (zigzag pattern)
        ctx.strokeStyle = '#8e44ad';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        const segments = 6;
        const segmentWidth = (this.width - 20) / segments;
        const amplitude = 8;
        
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(10, this.height/2);
        
        for (let i = 0; i < segments; i++) {
            const x1 = 10 + i * segmentWidth;
            const x2 = 10 + (i + 0.5) * segmentWidth;
            const x3 = 10 + (i + 1) * segmentWidth;
            
            ctx.lineTo(x2, this.height/2 + (i % 2 === 0 ? -amplitude : amplitude));
            ctx.lineTo(x3, this.height/2);
        }
        
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Resistance label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.resistance}Ω`, this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'terminal' },
            { x: this.width, y: this.height/2, type: 'terminal' }
        ];
    }

    getProperties() {
        return {
            ...super.getProperties(),
            resistance: this.resistance
        };
    }
}

// Capacitor Component
class Capacitor extends Component {
    constructor(x, y) {
        super(x, y, 'capacitor');
        this.capacitance = 100; // 100μF
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Capacitor plates
        ctx.strokeStyle = '#3498db';
        ctx.lineWidth = 4;
        
        // Left plate
        ctx.beginPath();
        ctx.moveTo(this.width/2 - 5, 5);
        ctx.lineTo(this.width/2 - 5, this.height - 5);
        ctx.stroke();
        
        // Right plate
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 5, 5);
        ctx.lineTo(this.width/2 + 5, this.height - 5);
        ctx.stroke();
        
        // Connection lines
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 5, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Capacitance label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.capacitance}μF`, this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'terminal' },
            { x: this.width, y: this.height/2, type: 'terminal' }
        ];
    }

    getProperties() {
        return {
            ...super.getProperties(),
            capacitance: this.capacitance
        };
    }
}

// LED Component
class LED extends Component {
    constructor(x, y) {
        super(x, y, 'led');
        this.isOn = false;
        this.color = '#ff0000'; // Red LED
        this.forwardVoltage = 2.0; // Forward voltage drop
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // LED body (triangle)
        ctx.fillStyle = this.isOn ? this.color : '#95a5a6';
        ctx.beginPath();
        ctx.moveTo(this.width/2 - 10, this.height - 5);
        ctx.lineTo(this.width/2 + 10, this.height - 5);
        ctx.lineTo(this.width/2, 5);
        ctx.closePath();
        ctx.fill();
        
        // LED outline
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Connection lines
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 10, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 10, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Anode/Cathode markers
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('+', this.width/2 + 15, this.height/2 + 4);
        ctx.fillText('-', this.width/2 - 15, this.height/2 + 4);
        
        // Glow effect when on
        if (this.isOn) {
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(this.width/2, this.height/2, 8, 0, 2 * Math.PI);
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'cathode' },
            { x: this.width, y: this.height/2, type: 'anode' }
        ];
    }

    getProperties() {
        return {
            ...super.getProperties(),
            color: this.color,
            forwardVoltage: this.forwardVoltage,
            isOn: this.isOn
        };
    }
}

// Wire Component
class Wire {
    constructor(startX, startY, endX, endY) {
        this.id = Math.random().toString(36).substr(2, 9);
        this.startX = startX;
        this.startY = startY;
        this.endX = endX;
        this.endY = endY;
        this.type = 'wire';
        this.selected = false;
        this.current = 0;
        this.startComponent = null;
        this.endComponent = null;
        this.startTerminal = null;
        this.endTerminal = null;
    }

    draw(ctx) {
        ctx.strokeStyle = this.selected ? '#3498db' : '#2c3e50';
        ctx.lineWidth = this.selected ? 4 : 3;
        
        // Current flow animation
        if (Math.abs(this.current) > 0.001) {
            ctx.strokeStyle = '#e74c3c';
            ctx.lineWidth = 4;
        }
        
        ctx.beginPath();
        ctx.moveTo(this.startX, this.startY);
        ctx.lineTo(this.endX, this.endY);
        ctx.stroke();
        
        // Draw connection points
        ctx.fillStyle = '#2c3e50';
        ctx.beginPath();
        ctx.arc(this.startX, this.startY, 3, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.endX, this.endY, 3, 0, 2 * Math.PI);
        ctx.fill();
    }

    isPointNear(x, y, threshold = 10) {
        const A = this.startX;
        const B = this.startY;
        const C = this.endX;
        const D = this.endY;
        
        const distance = Math.abs((D - B) * x - (C - A) * y + C * B - D * A) / 
                        Math.sqrt(Math.pow(D - B, 2) + Math.pow(C - A, 2));
        
        return distance <= threshold;
    }

    getLength() {
        return Math.sqrt(Math.pow(this.endX - this.startX, 2) + Math.pow(this.endY - this.startY, 2));
    }

    getProperties() {
        return {
            id: this.id,
            type: this.type,
            startX: this.startX,
            startY: this.startY,
            endX: this.endX,
            endY: this.endY,
            current: this.current
        };
    }
}

// Diode Component
class Diode extends Component {
    constructor(x, y) {
        super(x, y, 'diode');
        this.forwardVoltage = 0.7; // Forward voltage drop
        this.isForwardBiased = false;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Diode triangle
        ctx.fillStyle = this.isForwardBiased ? '#e74c3c' : '#95a5a6';
        ctx.beginPath();
        ctx.moveTo(this.width/2 - 8, 8);
        ctx.lineTo(this.width/2 - 8, this.height - 8);
        ctx.lineTo(this.width/2 + 8, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        // Cathode line
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 8, 8);
        ctx.lineTo(this.width/2 + 8, this.height - 8);
        ctx.stroke();
        
        // Connection lines
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 8, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 8, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('A', this.width/2 - 15, this.height + 15);
        ctx.fillText('K', this.width/2 + 15, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'anode' },
            { x: this.width, y: this.height/2, type: 'cathode' }
        ];
    }
}

// NPN Transistor Component
class NPNTransistor extends Component {
    constructor(x, y) {
        super(x, y, 'npn_transistor');
        this.beta = 100; // Current gain
        this.width = 50;
        this.height = 60;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Transistor body (circle)
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.width/2, this.height/2, 18, 0, 2 * Math.PI);
        ctx.stroke();
        
        // Base line
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 10, this.height/2);
        ctx.stroke();
        
        // Collector line
        ctx.beginPath();
        ctx.moveTo(this.width/2 - 5, this.height/2 - 10);
        ctx.lineTo(this.width, 10);
        ctx.stroke();
        
        // Emitter line with arrow
        ctx.beginPath();
        ctx.moveTo(this.width/2 - 5, this.height/2 + 10);
        ctx.lineTo(this.width, this.height - 10);
        ctx.stroke();
        
        // Arrow on emitter
        ctx.fillStyle = '#2c3e50';
        ctx.beginPath();
        ctx.moveTo(this.width - 8, this.height - 15);
        ctx.lineTo(this.width - 3, this.height - 10);
        ctx.lineTo(this.width - 13, this.height - 10);
        ctx.closePath();
        ctx.fill();
        
        // Labels
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('B', 8, this.height/2 + 4);
        ctx.fillText('C', this.width - 8, 15);
        ctx.fillText('E', this.width - 8, this.height - 5);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'base' },
            { x: this.width, y: 10, type: 'collector' },
            { x: this.width, y: this.height - 10, type: 'emitter' }
        ];
    }
}

// Switch Component
class Switch extends Component {
    constructor(x, y) {
        super(x, y, 'switch');
        this.isOpen = true;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Switch terminals
        ctx.fillStyle = '#2c3e50';
        ctx.beginPath();
        ctx.arc(10, this.height/2, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.width - 10, this.height/2, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Switch arm
        ctx.strokeStyle = this.isOpen ? '#e74c3c' : '#27ae60';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, this.height/2);
        if (this.isOpen) {
            ctx.lineTo(this.width - 15, this.height/2 - 8);
        } else {
            ctx.lineTo(this.width - 10, this.height/2);
        }
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(6, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width - 6, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Status label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.isOpen ? 'OPEN' : 'CLOSED', this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'terminal' },
            { x: this.width, y: this.height/2, type: 'terminal' }
        ];
    }

    toggle() {
        this.isOpen = !this.isOpen;
    }
}

// Voltage Source Component
class VoltageSource extends Component {
    constructor(x, y) {
        super(x, y, 'voltage_source');
        this.voltage = 5; // 5V source
        this.frequency = 0; // DC by default
        this.amplitude = 5;
        this.width = 60;
        this.height = 60;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Circle
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.width/2, this.height/2, 20, 0, 2 * Math.PI);
        ctx.stroke();
        
        // Voltage symbol
        ctx.fillStyle = '#2c3e50';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        if (this.frequency > 0) {
            // AC symbol (sine wave)
            ctx.strokeStyle = '#3498db';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < 20; i++) {
                const x = this.width/2 - 10 + i;
                const y = this.height/2 + 5 * Math.sin(i * 0.6);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        } else {
            // DC symbol
            ctx.fillText('V', this.width/2, this.height/2 + 5);
        }
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 20, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 20, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Voltage label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.voltage}V`, this.width/2, this.height + 15);
        
        // Polarity
        ctx.fillText('+', this.width - 8, this.height/2 + 4);
        ctx.fillText('-', 8, this.height/2 + 4);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'negative' },
            { x: this.width, y: this.height/2, type: 'positive' }
        ];
    }
}

// Inductor Component
class Inductor extends Component {
    constructor(x, y) {
        super(x, y, 'inductor');
        this.inductance = 1; // 1mH
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Inductor coils
        ctx.strokeStyle = '#8e44ad';
        ctx.lineWidth = 2;
        
        const coils = 4;
        const coilWidth = (this.width - 20) / coils;
        
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(10, this.height/2);
        
        for (let i = 0; i < coils; i++) {
            const x = 10 + i * coilWidth;
            ctx.arc(x + coilWidth/2, this.height/2, coilWidth/2, Math.PI, 0, false);
        }
        
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Inductance label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.inductance}mH`, this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'terminal' },
            { x: this.width, y: this.height/2, type: 'terminal' }
        ];
    }
}

// Ground Component
class Ground extends Component {
    constructor(x, y) {
        super(x, y, 'ground');
        this.width = 30;
        this.height = 40;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Ground symbol
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        
        // Vertical line
        ctx.beginPath();
        ctx.moveTo(this.width/2, 0);
        ctx.lineTo(this.width/2, this.height - 15);
        ctx.stroke();
        
        // Ground lines
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
            const y = this.height - 15 + i * 3;
            const width = 20 - i * 6;
            ctx.beginPath();
            ctx.moveTo(this.width/2 - width/2, y);
            ctx.lineTo(this.width/2 + width/2, y);
            ctx.stroke();
        }
    }

    updateTerminals() {
        this.terminals = [
            { x: this.width/2, y: 0, type: 'ground' }
        ];
    }
}

// AND Gate Component
class ANDGate extends Component {
    constructor(x, y) {
        super(x, y, 'and_gate');
        this.width = 60;
        this.height = 40;
        this.inputA = false;
        this.inputB = false;
        this.output = false;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Gate body
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        
        // Draw AND gate shape
        ctx.beginPath();
        ctx.moveTo(10, 5);
        ctx.lineTo(this.width/2, 5);
        ctx.arc(this.width/2, this.height/2, this.height/2 - 5, -Math.PI/2, Math.PI/2);
        ctx.lineTo(10, this.height - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Input/Output lines
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(10, 12);
        ctx.moveTo(0, 28);
        ctx.lineTo(10, 28);
        ctx.moveTo(this.width - 10, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Gate label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('&', this.width/2 - 5, this.height/2 + 4);
        
        // Input labels
        ctx.font = '8px Arial';
        ctx.fillText('A', 5, 10);
        ctx.fillText('B', 5, 35);
        ctx.fillText('Y', this.width - 5, this.height/2 - 5);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: 12, type: 'inputA' },
            { x: 0, y: 28, type: 'inputB' },
            { x: this.width, y: this.height/2, type: 'output' }
        ];
    }

    calculate() {
        this.output = this.inputA && this.inputB;
        return this.output;
    }
}

// OR Gate Component
class ORGate extends Component {
    constructor(x, y) {
        super(x, y, 'or_gate');
        this.width = 60;
        this.height = 40;
        this.inputA = false;
        this.inputB = false;
        this.output = false;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Gate body
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        
        // Draw OR gate shape
        ctx.beginPath();
        ctx.moveTo(10, 5);
        ctx.quadraticCurveTo(this.width/2, 5, this.width - 15, this.height/2);
        ctx.quadraticCurveTo(this.width/2, this.height - 5, 10, this.height - 5);
        ctx.quadraticCurveTo(20, this.height/2, 10, 5);
        ctx.fill();
        ctx.stroke();
        
        // Input/Output lines
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(15, 12);
        ctx.moveTo(0, 28);
        ctx.lineTo(15, 28);
        ctx.moveTo(this.width - 15, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Gate label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('≥1', this.width/2 - 5, this.height/2 + 4);
        
        // Input labels
        ctx.font = '8px Arial';
        ctx.fillText('A', 5, 10);
        ctx.fillText('B', 5, 35);
        ctx.fillText('Y', this.width - 5, this.height/2 - 5);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: 12, type: 'inputA' },
            { x: 0, y: 28, type: 'inputB' },
            { x: this.width, y: this.height/2, type: 'output' }
        ];
    }

    calculate() {
        this.output = this.inputA || this.inputB;
        return this.output;
    }
}

// NOT Gate Component
class NOTGate extends Component {
    constructor(x, y) {
        super(x, y, 'not_gate');
        this.width = 50;
        this.height = 30;
        this.input = false;
        this.output = true;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Gate body (triangle)
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(10, 5);
        ctx.lineTo(10, this.height - 5);
        ctx.lineTo(this.width - 15, this.height/2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Inversion bubble
        ctx.beginPath();
        ctx.arc(this.width - 10, this.height/2, 5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // Input/Output lines
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(10, this.height/2);
        ctx.moveTo(this.width - 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Input labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('A', 5, this.height/2 - 5);
        ctx.fillText('Y', this.width - 5, this.height/2 - 8);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'input' },
            { x: this.width, y: this.height/2, type: 'output' }
        ];
    }

    calculate() {
        this.output = !this.input;
        return this.output;
    }
}

// NAND Gate Component
class NANDGate extends Component {
    constructor(x, y) {
        super(x, y, 'nand_gate');
        this.width = 65;
        this.height = 40;
        this.inputA = false;
        this.inputB = false;
        this.output = true;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Gate body (AND shape)
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(10, 5);
        ctx.lineTo(this.width/2, 5);
        ctx.arc(this.width/2, this.height/2, this.height/2 - 5, -Math.PI/2, Math.PI/2);
        ctx.lineTo(10, this.height - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Inversion bubble
        ctx.beginPath();
        ctx.arc(this.width - 10, this.height/2, 5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // Input/Output lines
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(10, 12);
        ctx.moveTo(0, 28);
        ctx.lineTo(10, 28);
        ctx.moveTo(this.width - 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Gate label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('&', this.width/2 - 10, this.height/2 + 4);
        
        // Input labels
        ctx.font = '8px Arial';
        ctx.fillText('A', 5, 10);
        ctx.fillText('B', 5, 35);
        ctx.fillText('Y', this.width - 5, this.height/2 - 8);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: 12, type: 'inputA' },
            { x: 0, y: 28, type: 'inputB' },
            { x: this.width, y: this.height/2, type: 'output' }
        ];
    }

    calculate() {
        this.output = !(this.inputA && this.inputB);
        return this.output;
    }
}

// XOR Gate Component
class XORGate extends Component {
    constructor(x, y) {
        super(x, y, 'xor_gate');
        this.width = 65;
        this.height = 40;
        this.inputA = false;
        this.inputB = false;
        this.output = false;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Gate body
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        
        // Draw XOR gate shape (OR gate with extra line)
        ctx.beginPath();
        ctx.moveTo(15, 5);
        ctx.quadraticCurveTo(this.width/2, 5, this.width - 10, this.height/2);
        ctx.quadraticCurveTo(this.width/2, this.height - 5, 15, this.height - 5);
        ctx.quadraticCurveTo(25, this.height/2, 15, 5);
        ctx.fill();
        ctx.stroke();
        
        // Extra line for XOR
        ctx.beginPath();
        ctx.moveTo(10, 8);
        ctx.quadraticCurveTo(20, this.height/2, 10, this.height - 8);
        ctx.stroke();
        
        // Input/Output lines
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(18, 12);
        ctx.moveTo(0, 28);
        ctx.lineTo(18, 28);
        ctx.moveTo(this.width - 10, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Gate label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('=1', this.width/2 - 5, this.height/2 + 4);
        
        // Input labels
        ctx.font = '8px Arial';
        ctx.fillText('A', 5, 10);
        ctx.fillText('B', 5, 35);
        ctx.fillText('Y', this.width - 5, this.height/2 - 5);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: 12, type: 'inputA' },
            { x: 0, y: 28, type: 'inputB' },
            { x: this.width, y: this.height/2, type: 'output' }
        ];
    }

    calculate() {
        this.output = this.inputA !== this.inputB;
        return this.output;
    }
}

// Voltmeter Component
class Voltmeter extends Component {
    constructor(x, y) {
        super(x, y, 'voltmeter');
        this.width = 60;
        this.height = 60;
        this.voltage = 0;
        this.range = 10; // 10V range
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Meter body (circle)
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.width/2, this.height/2, 25, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // Meter symbol
        ctx.fillStyle = '#2c3e50';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('V', this.width/2, this.height/2 + 5);
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 25, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 25, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Reading display
        ctx.fillStyle = '#27ae60';
        ctx.font = '10px Arial';
        ctx.fillText(`${this.voltage.toFixed(2)}V`, this.width/2, this.height + 15);
        
        // Polarity
        ctx.fillStyle = '#e74c3c';
        ctx.fillText('+', this.width - 8, this.height/2 + 4);
        ctx.fillStyle = '#2c3e50';
        ctx.fillText('-', 8, this.height/2 + 4);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'negative' },
            { x: this.width, y: this.height/2, type: 'positive' }
        ];
    }

    measure(voltage) {
        this.voltage = Math.min(voltage, this.range);
    }
}

// Ammeter Component
class Ammeter extends Component {
    constructor(x, y) {
        super(x, y, 'ammeter');
        this.width = 60;
        this.height = 60;
        this.current = 0;
        this.range = 1; // 1A range
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Meter body (circle)
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.width/2, this.height/2, 25, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // Meter symbol
        ctx.fillStyle = '#2c3e50';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('A', this.width/2, this.height/2 + 5);
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 25, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 25, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Reading display
        ctx.fillStyle = '#e74c3c';
        ctx.font = '10px Arial';
        ctx.fillText(`${this.current.toFixed(3)}A`, this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'input' },
            { x: this.width, y: this.height/2, type: 'output' }
        ];
    }

    measure(current) {
        this.current = Math.min(current, this.range);
    }
}

// Oscilloscope Component
class Oscilloscope extends Component {
    constructor(x, y) {
        super(x, y, 'oscilloscope');
        this.width = 80;
        this.height = 60;
        this.waveform = [];
        this.timebase = 1; // ms/div
        this.voltageScale = 1; // V/div
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Oscilloscope body
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#34495e';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 5, this.width - 10, this.height - 10);
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
        
        // Screen
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(10, 10, this.width - 20, this.height - 25);
        
        // Grid lines
        ctx.strokeStyle = '#27ae60';
        ctx.lineWidth = 0.5;
        for (let i = 0; i < 6; i++) {
            const x = 10 + i * (this.width - 20) / 5;
            ctx.beginPath();
            ctx.moveTo(x, 10);
            ctx.lineTo(x, this.height - 15);
            ctx.stroke();
        }
        for (let i = 0; i < 4; i++) {
            const y = 10 + i * (this.height - 25) / 3;
            ctx.beginPath();
            ctx.moveTo(10, y);
            ctx.lineTo(this.width - 10, y);
            ctx.stroke();
        }
        
        // Waveform
        if (this.waveform.length > 1) {
            ctx.strokeStyle = '#f39c12';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < this.waveform.length; i++) {
                const x = 10 + i * (this.width - 20) / this.waveform.length;
                const y = (this.height - 15) / 2 - this.waveform[i] * 10;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(5, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, this.height - 10);
        ctx.lineTo(5, this.height - 10);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#ecf0f1';
        ctx.font = '8px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('CH1', 2, this.height/2 - 2);
        ctx.fillText('GND', 2, this.height - 5);
        
        // Scope label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('SCOPE', this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'channel1' },
            { x: 0, y: this.height - 10, type: 'ground' }
        ];
    }

    addSample(voltage) {
        this.waveform.push(voltage);
        if (this.waveform.length > 50) {
            this.waveform.shift();
        }
    }
}

// Function Generator Component
class FunctionGenerator extends Component {
    constructor(x, y) {
        super(x, y, 'function_generator');
        this.width = 70;
        this.height = 50;
        this.frequency = 1000; // 1kHz
        this.amplitude = 5; // 5V
        this.waveform = 'sine'; // sine, square, triangle
        this.phase = 0;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Generator body
        ctx.strokeStyle = '#2c3e50';
        ctx.fillStyle = '#3498db';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 5, this.width - 10, this.height - 10);
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
        
        // Waveform display
        ctx.strokeStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        const centerY = this.height / 2;
        const waveWidth = this.width - 20;
        
        for (let i = 0; i < waveWidth; i++) {
            const x = 10 + i;
            let y = centerY;
            
            switch (this.waveform) {
                case 'sine':
                    y = centerY + 8 * Math.sin(i * 0.3);
                    break;
                case 'square':
                    y = centerY + (Math.sin(i * 0.3) > 0 ? 8 : -8);
                    break;
                case 'triangle':
                    y = centerY + 8 * (2 * Math.abs((i * 0.1) % 2 - 1) - 1);
                    break;
            }
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.width, this.height/2 - 5);
        ctx.lineTo(this.width + 10, this.height/2 - 5);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width, this.height/2 + 5);
        ctx.lineTo(this.width + 10, this.height/2 + 5);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.frequency}Hz`, this.width/2, this.height + 12);
        ctx.fillText(`${this.amplitude}V`, this.width/2, this.height + 22);
        
        // Terminal labels
        ctx.textAlign = 'left';
        ctx.fillText('+', this.width + 12, this.height/2 - 2);
        ctx.fillText('-', this.width + 12, this.height/2 + 8);
    }

    updateTerminals() {
        this.terminals = [
            { x: this.width + 10, y: this.height/2 - 5, type: 'positive' },
            { x: this.width + 10, y: this.height/2 + 5, type: 'negative' }
        ];
    }

    getVoltage(time) {
        const omega = 2 * Math.PI * this.frequency;
        const t = time + this.phase;
        
        switch (this.waveform) {
            case 'sine':
                return this.amplitude * Math.sin(omega * t);
            case 'square':
                return this.amplitude * (Math.sin(omega * t) > 0 ? 1 : -1);
            case 'triangle':
                return this.amplitude * (2 * Math.abs((omega * t / Math.PI) % 2 - 1) - 1);
            default:
                return 0;
        }
    }
}

// Transformer Component
class Transformer extends Component {
    constructor(x, y) {
        super(x, y, 'transformer');
        this.width = 80;
        this.height = 60;
        this.primaryInductance = 10; // 10mH
        this.secondaryInductance = 40; // 40mH
        this.turnsRatio = 2; // 1:2 transformer
        this.coupling = 0.95; // 95% coupling
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Primary coil
        ctx.strokeStyle = '#8e44ad';
        ctx.lineWidth = 2;
        
        const coils = 4;
        const coilWidth = 15;
        
        // Primary side
        ctx.beginPath();
        ctx.moveTo(0, 15);
        ctx.lineTo(10, 15);
        
        for (let i = 0; i < coils; i++) {
            const x = 10 + i * 3;
            ctx.arc(x + 1.5, 15, 1.5, Math.PI, 0, false);
        }
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, 45);
        ctx.lineTo(10, 45);
        
        for (let i = 0; i < coils; i++) {
            const x = 10 + i * 3;
            ctx.arc(x + 1.5, 45, 1.5, Math.PI, 0, false);
        }
        ctx.stroke();
        
        // Core lines
        ctx.strokeStyle = '#34495e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(25, 5);
        ctx.lineTo(25, this.height - 5);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(30, 5);
        ctx.lineTo(30, this.height - 5);
        ctx.stroke();
        
        // Secondary side
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(this.width, 15);
        ctx.lineTo(this.width - 10, 15);
        
        for (let i = 0; i < coils * this.turnsRatio; i++) {
            const x = this.width - 10 - i * 1.5;
            ctx.arc(x - 0.75, 15, 0.75, 0, Math.PI, false);
        }
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width, 45);
        ctx.lineTo(this.width - 10, 45);
        
        for (let i = 0; i < coils * this.turnsRatio; i++) {
            const x = this.width - 10 - i * 1.5;
            ctx.arc(x - 0.75, 45, 0.75, 0, Math.PI, false);
        }
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`1:${this.turnsRatio}`, this.width/2, this.height + 15);
        
        // Terminal labels
        ctx.font = '8px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('P1', 2, 12);
        ctx.fillText('P2', 2, 50);
        ctx.textAlign = 'right';
        ctx.fillText('S1', this.width - 2, 12);
        ctx.fillText('S2', this.width - 2, 50);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: 15, type: 'primary1' },
            { x: 0, y: 45, type: 'primary2' },
            { x: this.width, y: 15, type: 'secondary1' },
            { x: this.width, y: 45, type: 'secondary2' }
        ];
    }
}

// Variable Capacitor Component
class VariableCapacitor extends Component {
    constructor(x, y) {
        super(x, y, 'variable_capacitor');
        this.capacitance = 100; // 100pF
        this.minCapacitance = 10; // 10pF
        this.maxCapacitance = 500; // 500pF
        this.position = 0.5; // 50% position
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Capacitor plates
        ctx.strokeStyle = '#f39c12';
        ctx.lineWidth = 3;
        
        // Fixed plate
        ctx.beginPath();
        ctx.moveTo(this.width/2 - 5, 8);
        ctx.lineTo(this.width/2 - 5, this.height - 8);
        ctx.stroke();
        
        // Variable plate
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 5, 8);
        ctx.lineTo(this.width/2 + 5, this.height - 8);
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(this.width/2 - 5, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Variable indicator (arrow)
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 15, 10);
        ctx.lineTo(this.width/2 + 10, 15);
        ctx.lineTo(this.width/2 + 20, 15);
        ctx.closePath();
        ctx.stroke();
        
        // Capacitance label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        this.capacitance = this.minCapacitance + (this.maxCapacitance - this.minCapacitance) * this.position;
        ctx.fillText(`${this.capacitance.toFixed(0)}pF`, this.width/2, this.height + 15);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'terminal' },
            { x: this.width, y: this.height/2, type: 'terminal' }
        ];
    }

    adjustCapacitance(delta) {
        this.position = Math.max(0, Math.min(1, this.position + delta));
        this.capacitance = this.minCapacitance + (this.maxCapacitance - this.minCapacitance) * this.position;
    }
}

// Crystal Oscillator Component
class CrystalOscillator extends Component {
    constructor(x, y) {
        super(x, y, 'crystal');
        this.frequency = 32768; // 32.768 kHz
        this.width = 50;
        this.height = 30;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Crystal body
        ctx.strokeStyle = '#95a5a6';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        ctx.fillRect(10, 8, this.width - 20, this.height - 16);
        ctx.strokeRect(10, 8, this.width - 20, this.height - 16);
        
        // Crystal plates
        ctx.strokeStyle = '#34495e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 10);
        ctx.lineTo(8, this.height - 10);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width - 8, 10);
        ctx.lineTo(this.width - 8, this.height - 10);
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(8, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width - 8, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Frequency label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        if (this.frequency >= 1000000) {
            ctx.fillText(`${(this.frequency/1000000).toFixed(1)}MHz`, this.width/2, this.height + 12);
        } else if (this.frequency >= 1000) {
            ctx.fillText(`${(this.frequency/1000).toFixed(1)}kHz`, this.width/2, this.height + 12);
        } else {
            ctx.fillText(`${this.frequency}Hz`, this.width/2, this.height + 12);
        }
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'terminal' },
            { x: this.width, y: this.height/2, type: 'terminal' }
        ];
    }
}

// Operational Amplifier Component
class OpAmp extends Component {
    constructor(x, y) {
        super(x, y, 'opamp');
        this.width = 60;
        this.height = 50;
        this.gain = 100000; // Open loop gain
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Triangle body
        ctx.strokeStyle = '#3498db';
        ctx.fillStyle = '#ecf0f1';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(10, 5);
        ctx.lineTo(this.width - 5, this.height/2);
        ctx.lineTo(10, this.height - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Input symbols
        ctx.fillStyle = '#2c3e50';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('-', 15, 18);
        ctx.fillText('+', 15, 38);
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        
        // Inverting input
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(10, 12);
        ctx.stroke();
        
        // Non-inverting input
        ctx.beginPath();
        ctx.moveTo(0, 32);
        ctx.lineTo(10, 32);
        ctx.stroke();
        
        // Output
        ctx.beginPath();
        ctx.moveTo(this.width - 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Power supply lines (optional)
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.width/2 - 5, 0);
        ctx.lineTo(this.width/2 - 5, 8);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2 + 5, this.height - 8);
        ctx.lineTo(this.width/2 + 5, this.height);
        ctx.stroke();
        
        // Label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('OpAmp', this.width/2, this.height + 12);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: 12, type: 'inverting' },
            { x: 0, y: 32, type: 'non_inverting' },
            { x: this.width, y: this.height/2, type: 'output' },
            { x: this.width/2 - 5, y: 0, type: 'vcc' },
            { x: this.width/2 + 5, y: this.height, type: 'vee' }
        ];
    }
}

// 555 Timer IC Component
class Timer555 extends Component {
    constructor(x, y) {
        super(x, y, 'timer555');
        this.width = 80;
        this.height = 60;
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // IC body
        ctx.strokeStyle = '#34495e';
        ctx.fillStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 5, this.width - 10, this.height - 10);
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
        
        // Pin 1 indicator (notch)
        ctx.fillStyle = '#95a5a6';
        ctx.beginPath();
        ctx.arc(15, 15, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Pin labels
        ctx.fillStyle = '#ecf0f1';
        ctx.font = '8px Arial';
        ctx.textAlign = 'left';
        
        // Left side pins
        ctx.fillText('1 GND', 8, 18);
        ctx.fillText('2 TRIG', 8, 28);
        ctx.fillText('3 OUT', 8, 38);
        ctx.fillText('4 RST', 8, 48);
        
        // Right side pins
        ctx.textAlign = 'right';
        ctx.fillText('VCC 8', this.width - 8, 18);
        ctx.fillText('DIS 7', this.width - 8, 28);
        ctx.fillText('THR 6', this.width - 8, 38);
        ctx.fillText('CV 5', this.width - 8, 48);
        
        // Center label
        ctx.fillStyle = '#ecf0f1';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('555', this.width/2, this.height/2 + 3);
        
        // Connection lines
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 1;
        
        // Left pins
        for (let i = 0; i < 4; i++) {
            const y = 15 + i * 10;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(5, y);
            ctx.stroke();
        }
        
        // Right pins
        for (let i = 0; i < 4; i++) {
            const y = 15 + i * 10;
            ctx.beginPath();
            ctx.moveTo(this.width - 5, y);
            ctx.lineTo(this.width, y);
            ctx.stroke();
        }
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: 15, type: 'gnd' },
            { x: 0, y: 25, type: 'trigger' },
            { x: 0, y: 35, type: 'output' },
            { x: 0, y: 45, type: 'reset' },
            { x: this.width, y: 15, type: 'vcc' },
            { x: this.width, y: 25, type: 'discharge' },
            { x: this.width, y: 35, type: 'threshold' },
            { x: this.width, y: 45, type: 'control' }
        ];
    }
}

// Microcontroller Component
class Microcontroller extends Component {
    constructor(x, y) {
        super(x, y, 'microcontroller');
        this.width = 100;
        this.height = 80;
        this.model = 'Arduino Uno';
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // PCB body
        ctx.strokeStyle = '#27ae60';
        ctx.fillStyle = '#2ecc71';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 5, this.width - 10, this.height - 10);
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
        
        // Microcontroller chip
        ctx.strokeStyle = '#34495e';
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(20, 20, this.width - 40, this.height - 40);
        ctx.strokeRect(20, 20, this.width - 40, this.height - 40);
        
        // Pin headers
        ctx.fillStyle = '#f39c12';
        
        // Left side pins
        for (let i = 0; i < 6; i++) {
            const y = 15 + i * 8;
            ctx.fillRect(2, y - 1, 6, 2);
        }
        
        // Right side pins
        for (let i = 0; i < 6; i++) {
            const y = 15 + i * 8;
            ctx.fillRect(this.width - 8, y - 1, 6, 2);
        }
        
        // USB connector
        ctx.fillStyle = '#95a5a6';
        ctx.fillRect(this.width/2 - 8, 2, 16, 6);
        
        // Power LED
        ctx.fillStyle = '#e74c3c';
        ctx.beginPath();
        ctx.arc(this.width - 15, 15, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Labels
        ctx.fillStyle = '#ecf0f1';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('μC', this.width/2, this.height/2 + 2);
        
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.model, this.width/2, this.height + 12);
    }

    updateTerminals() {
        this.terminals = [];
        
        // Left side pins (Digital pins)
        for (let i = 0; i < 6; i++) {
            this.terminals.push({
                x: 0,
                y: 15 + i * 8,
                type: `digital_${i}`
            });
        }
        
        // Right side pins (Analog pins)
        for (let i = 0; i < 6; i++) {
            this.terminals.push({
                x: this.width,
                y: 15 + i * 8,
                type: `analog_${i}`
            });
        }
    }
}

// Seven Segment Display Component
class SevenSegmentDisplay extends Component {
    constructor(x, y) {
        super(x, y, 'seven_segment');
        this.width = 50;
        this.height = 70;
        this.segments = {
            a: false, b: false, c: false, d: false,
            e: false, f: false, g: false, dp: false
        };
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Display background
        ctx.strokeStyle = '#34495e';
        ctx.fillStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 5, this.width - 10, this.height - 10);
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
        
        const segmentColor = '#e74c3c';
        const offColor = '#34495e';
        
        // Segment positions
        const segments = {
            a: { x1: 15, y1: 10, x2: 35, y2: 10 },
            b: { x1: 35, y1: 10, x2: 35, y2: 30 },
            c: { x1: 35, y1: 35, x2: 35, y2: 55 },
            d: { x1: 15, y1: 55, x2: 35, y2: 55 },
            e: { x1: 15, y1: 35, x2: 15, y2: 55 },
            f: { x1: 15, y1: 10, x2: 15, y2: 30 },
            g: { x1: 15, y1: 32, x2: 35, y2: 32 },
            dp: { x: 38, y: 55, r: 2 }
        };
        
        // Draw segments
        ctx.lineWidth = 3;
        
        Object.keys(segments).forEach(seg => {
            ctx.strokeStyle = this.segments[seg] ? segmentColor : offColor;
            
            if (seg === 'dp') {
                ctx.fillStyle = this.segments[seg] ? segmentColor : offColor;
                ctx.beginPath();
                ctx.arc(segments[seg].x, segments[seg].y, segments[seg].r, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.moveTo(segments[seg].x1, segments[seg].y1);
                ctx.lineTo(segments[seg].x2, segments[seg].y2);
                ctx.stroke();
            }
        });
        
        // Pin connections
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 8; i++) {
            const y = 10 + i * 7;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(5, y);
            ctx.stroke();
        }
        
        // Labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('7-Seg', this.width/2, this.height + 12);
    }

    updateTerminals() {
        this.terminals = [];
        const segmentNames = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
        
        for (let i = 0; i < 8; i++) {
            this.terminals.push({
                x: 0,
                y: 10 + i * 7,
                type: segmentNames[i]
            });
        }
    }

    setDigit(digit) {
        const patterns = {
            0: { a: true, b: true, c: true, d: true, e: true, f: true, g: false },
            1: { a: false, b: true, c: true, d: false, e: false, f: false, g: false },
            2: { a: true, b: true, c: false, d: true, e: true, f: false, g: true },
            3: { a: true, b: true, c: true, d: true, e: false, f: false, g: true },
            4: { a: false, b: true, c: true, d: false, e: false, f: true, g: true },
            5: { a: true, b: false, c: true, d: true, e: false, f: true, g: true },
            6: { a: true, b: false, c: true, d: true, e: true, f: true, g: true },
            7: { a: true, b: true, c: true, d: false, e: false, f: false, g: false },
            8: { a: true, b: true, c: true, d: true, e: true, f: true, g: true },
            9: { a: true, b: true, c: true, d: true, e: false, f: true, g: true }
        };
        
        if (patterns[digit]) {
            this.segments = { ...patterns[digit], dp: this.segments.dp };
        }
    }
}

// AC Voltage Source Component
class ACVoltageSource extends Component {
    constructor(x, y) {
        super(x, y, 'ac_source');
        this.amplitude = 5; // 5V peak
        this.frequency = 60; // 60Hz
        this.phase = 0; // 0 degrees
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Circle body
        ctx.strokeStyle = '#e74c3c';
        ctx.fillStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.width/2, this.height/2, this.width/2 - 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // AC waveform symbol
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        const centerX = this.width/2;
        const centerY = this.height/2;
        const waveWidth = 20;
        const waveHeight = 8;
        
        // Draw sine wave
        for (let x = -waveWidth/2; x <= waveWidth/2; x += 2) {
            const y = Math.sin((x / waveWidth) * Math.PI * 4) * waveHeight;
            if (x === -waveWidth/2) {
                ctx.moveTo(centerX + x, centerY + y);
            } else {
                ctx.lineTo(centerX + x, centerY + y);
            }
        }
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(5, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width - 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.amplitude}V`, this.width/2, this.height + 12);
        ctx.fillText(`${this.frequency}Hz`, this.width/2, this.height + 22);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'positive' },
            { x: this.width, y: this.height/2, type: 'negative' }
        ];
    }

    getVoltage(time) {
        return this.amplitude * Math.sin(2 * Math.PI * this.frequency * time + this.phase);
    }
}

// Current Source Component
class CurrentSource extends Component {
    constructor(x, y) {
        super(x, y, 'current_source');
        this.current = 0.001; // 1mA
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Circle body
        ctx.strokeStyle = '#f39c12';
        ctx.fillStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.width/2, this.height/2, this.width/2 - 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Current arrow
        ctx.strokeStyle = '#f39c12';
        ctx.lineWidth = 3;
        
        const centerX = this.width/2;
        const centerY = this.height/2;
        
        // Arrow shaft
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX, centerY + 10);
        ctx.stroke();
        
        // Arrow head
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX - 4, centerY - 6);
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX + 4, centerY - 6);
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(5, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width - 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Current label
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        if (this.current >= 1) {
            ctx.fillText(`${this.current.toFixed(2)}A`, this.width/2, this.height + 12);
        } else if (this.current >= 0.001) {
            ctx.fillText(`${(this.current * 1000).toFixed(1)}mA`, this.width/2, this.height + 12);
        } else {
            ctx.fillText(`${(this.current * 1000000).toFixed(1)}μA`, this.width/2, this.height + 12);
        }
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'positive' },
            { x: this.width, y: this.height/2, type: 'negative' }
        ];
    }
}

// Pulse Generator Component
class PulseGenerator extends Component {
    constructor(x, y) {
        super(x, y, 'pulse_generator');
        this.amplitude = 5; // 5V
        this.frequency = 1000; // 1kHz
        this.dutyCycle = 50; // 50%
        this.riseTime = 1e-9; // 1ns
        this.fallTime = 1e-9; // 1ns
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Rectangle body
        ctx.strokeStyle = '#9b59b6';
        ctx.fillStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 5, this.width - 10, this.height - 10);
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
        
        // Pulse waveform symbol
        ctx.strokeStyle = '#9b59b6';
        ctx.lineWidth = 2;
        
        const centerX = this.width/2;
        const centerY = this.height/2;
        const waveWidth = 24;
        const waveHeight = 8;
        
        // Draw square wave
        ctx.beginPath();
        ctx.moveTo(centerX - waveWidth/2, centerY + waveHeight/2);
        ctx.lineTo(centerX - waveWidth/4, centerY + waveHeight/2);
        ctx.lineTo(centerX - waveWidth/4, centerY - waveHeight/2);
        ctx.lineTo(centerX + waveWidth/4, centerY - waveHeight/2);
        ctx.lineTo(centerX + waveWidth/4, centerY + waveHeight/2);
        ctx.lineTo(centerX + waveWidth/2, centerY + waveHeight/2);
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(5, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width - 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PULSE', this.width/2, 15);
        if (this.frequency >= 1000000) {
            ctx.fillText(`${(this.frequency/1000000).toFixed(1)}MHz`, this.width/2, this.height + 12);
        } else if (this.frequency >= 1000) {
            ctx.fillText(`${(this.frequency/1000).toFixed(1)}kHz`, this.width/2, this.height + 12);
        } else {
            ctx.fillText(`${this.frequency}Hz`, this.width/2, this.height + 12);
        }
        ctx.fillText(`${this.dutyCycle}%`, this.width/2, this.height + 22);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'output' },
            { x: this.width, y: this.height/2, type: 'ground' }
        ];
    }

    getVoltage(time) {
        const period = 1 / this.frequency;
        const timeInPeriod = time % period;
        const highTime = period * (this.dutyCycle / 100);
        
        return timeInPeriod < highTime ? this.amplitude : 0;
    }
}

// Noise Generator Component
class NoiseGenerator extends Component {
    constructor(x, y) {
        super(x, y, 'noise_generator');
        this.amplitude = 1; // 1V RMS
        this.bandwidth = 10000; // 10kHz
        this.noiseType = 'white'; // white, pink, brown
        this.updateTerminals();
    }

    drawComponent(ctx) {
        // Rectangle body
        ctx.strokeStyle = '#95a5a6';
        ctx.fillStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 5, this.width - 10, this.height - 10);
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
        
        // Noise waveform symbol
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 1;
        
        const centerX = this.width/2;
        const centerY = this.height/2;
        const waveWidth = 24;
        const waveHeight = 8;
        
        // Draw random noise pattern
        ctx.beginPath();
        for (let x = -waveWidth/2; x <= waveWidth/2; x += 1) {
            const y = (Math.random() - 0.5) * waveHeight;
            if (x === -waveWidth/2) {
                ctx.moveTo(centerX + x, centerY + y);
            } else {
                ctx.lineTo(centerX + x, centerY + y);
            }
        }
        ctx.stroke();
        
        // Connection lines
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height/2);
        ctx.lineTo(5, this.height/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width - 5, this.height/2);
        ctx.lineTo(this.width, this.height/2);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('NOISE', this.width/2, 15);
        ctx.fillText(`${this.amplitude}V RMS`, this.width/2, this.height + 12);
        ctx.fillText(`${this.noiseType}`, this.width/2, this.height + 22);
    }

    updateTerminals() {
        this.terminals = [
            { x: 0, y: this.height/2, type: 'output' },
            { x: this.width, y: this.height/2, type: 'ground' }
        ];
    }

    getVoltage(time) {
        // Simple white noise implementation
        return (Math.random() - 0.5) * 2 * this.amplitude;
    }
}

// Component Factory
class ComponentFactory {
    static createComponent(type, x, y) {
        switch (type) {
            case 'battery':
                return new Battery(x, y);
            case 'resistor':
                return new Resistor(x, y);
            case 'capacitor':
                return new Capacitor(x, y);
            case 'led':
                return new LED(x, y);
            case 'diode':
                return new Diode(x, y);
            case 'npn_transistor':
                return new NPNTransistor(x, y);
            case 'switch':
                return new Switch(x, y);
            case 'voltage_source':
                return new VoltageSource(x, y);
            case 'inductor':
                return new Inductor(x, y);
            case 'ground':
                return new Ground(x, y);
            case 'and_gate':
                return new ANDGate(x, y);
            case 'or_gate':
                return new ORGate(x, y);
            case 'not_gate':
                return new NOTGate(x, y);
            case 'nand_gate':
                return new NANDGate(x, y);
            case 'xor_gate':
                return new XORGate(x, y);
            case 'voltmeter':
                return new Voltmeter(x, y);
            case 'ammeter':
                return new Ammeter(x, y);
            case 'oscilloscope':
                return new Oscilloscope(x, y);
            case 'function_generator':
                return new FunctionGenerator(x, y);
            case 'transformer':
                return new Transformer(x, y);
            case 'variable_capacitor':
                return new VariableCapacitor(x, y);
            case 'crystal':
                return new CrystalOscillator(x, y);
            case 'opamp':
                return new OpAmp(x, y);
            case 'timer555':
                return new Timer555(x, y);
            case 'microcontroller':
                return new Microcontroller(x, y);
            case 'seven_segment':
                return new SevenSegmentDisplay(x, y);
            case 'ac_source':
                return new ACVoltageSource(x, y);
            case 'current_source':
                return new CurrentSource(x, y);
            case 'pulse_generator':
                return new PulseGenerator(x, y);
            case 'noise_generator':
                return new NoiseGenerator(x, y);
            default:
                throw new Error(`Unknown component type: ${type}`);
        }
    }
}