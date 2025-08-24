// Circuit Simulator Engine
class CircuitSimulator {
    constructor() {
        this.components = [];
        this.wires = [];
        this.nodes = [];
        this.isSimulating = false;
        this.simulationInterval = null;
    }

    addComponent(component) {
        this.components.push(component);
    }

    removeComponent(componentId) {
        this.components = this.components.filter(comp => comp.id !== componentId);
        // Remove connected wires
        this.wires = this.wires.filter(wire => 
            wire.startComponent?.id !== componentId && wire.endComponent?.id !== componentId
        );
    }

    addWire(wire) {
        this.wires.push(wire);
    }

    removeWire(wireId) {
        this.wires = this.wires.filter(wire => wire.id !== wireId);
    }

    clear() {
        this.components = [];
        this.wires = [];
        this.nodes = [];
        this.stopSimulation();
    }

    // Find component at given coordinates
    getComponentAt(x, y) {
        return this.components.find(comp => comp.isPointInside(x, y));
    }

    // Find wire near given coordinates
    getWireAt(x, y) {
        return this.wires.find(wire => wire.isPointNear(x, y));
    }

    // Get terminal near given coordinates
    getTerminalAt(x, y, component) {
        if (!component || !component.terminals) return null;
        
        for (let terminal of component.terminals) {
            const terminalX = component.x + terminal.x;
            const terminalY = component.y + terminal.y;
            const distance = Math.sqrt(Math.pow(x - terminalX, 2) + Math.pow(y - terminalY, 2));
            
            if (distance <= 10) {
                return { terminal, x: terminalX, y: terminalY };
            }
        }
        return null;
    }

    // Build circuit nodes for analysis
    buildNodes() {
        this.nodes = [];
        const nodeMap = new Map();
        let nodeId = 0;

        // Create nodes for each terminal
        this.components.forEach(component => {
            component.terminals.forEach(terminal => {
                const x = component.x + terminal.x;
                const y = component.y + terminal.y;
                const key = `${Math.round(x)},${Math.round(y)}`;
                
                if (!nodeMap.has(key)) {
                    const node = {
                        id: nodeId++,
                        x: x,
                        y: y,
                        components: [],
                        voltage: 0
                    };
                    nodeMap.set(key, node);
                    this.nodes.push(node);
                }
                
                const node = nodeMap.get(key);
                node.components.push({
                    component: component,
                    terminal: terminal
                });
            });
        });

        // Connect nodes through wires
        this.wires.forEach(wire => {
            const startKey = `${Math.round(wire.startX)},${Math.round(wire.startY)}`;
            const endKey = `${Math.round(wire.endX)},${Math.round(wire.endY)}`;
            
            const startNode = nodeMap.get(startKey);
            const endNode = nodeMap.get(endKey);
            
            if (startNode && endNode && startNode !== endNode) {
                // Merge nodes connected by wire
                this.mergeNodes(startNode, endNode);
            }
        });

        // Remove duplicate nodes
        this.nodes = this.nodes.filter((node, index, self) => 
            index === self.findIndex(n => n.id === node.id)
        );
    }

    mergeNodes(node1, node2) {
        // Move all components from node2 to node1
        node1.components.push(...node2.components);
        
        // Update all references to node2 to point to node1
        this.nodes.forEach(node => {
            if (node.id === node2.id) {
                node.id = node1.id;
                node.components = node1.components;
            }
        });
    }

    // Simple circuit analysis using nodal analysis
    analyzeCircuit() {
        this.buildNodes();
        
        if (this.nodes.length === 0) return;

        // Reset all component states
        this.components.forEach(comp => {
            comp.current = 0;
            comp.voltage = 0;
            if (comp.type === 'led') {
                comp.isOn = false;
            }
        });

        this.wires.forEach(wire => {
            wire.current = 0;
        });

        // Find voltage sources (batteries)
        const voltageSources = this.components.filter(comp => comp.type === 'battery');
        
        if (voltageSources.length === 0) return;

        // Simple series circuit analysis
        this.analyzeSeriesCircuit(voltageSources[0]);
    }

    analyzeSeriesCircuit(battery) {
        // Find all components in series with the battery
        const circuit = this.traceSeriesCircuit(battery);
        
        if (circuit.length < 2) return; // Need at least battery + one component

        // Calculate total resistance
        let totalResistance = 0;
        circuit.forEach(comp => {
            if (comp.type === 'resistor') {
                totalResistance += comp.resistance;
            } else if (comp.type === 'led') {
                totalResistance += 100; // Assume 100Ω internal resistance for LED
            }
        });

        if (totalResistance === 0) return;

        // Calculate current using Ohm's law (I = V/R)
        const current = battery.voltage / totalResistance;

        // Apply current to all components in the circuit
        circuit.forEach(comp => {
            comp.current = current;
            
            if (comp.type === 'resistor') {
                comp.voltage = current * comp.resistance;
            } else if (comp.type === 'led') {
                comp.voltage = current * 100;
                comp.isOn = current > 0.01; // LED turns on with sufficient current
            }
        });

        // Apply current to wires
        this.wires.forEach(wire => {
            wire.current = current;
        });
    }

    traceSeriesCircuit(startComponent) {
        const visited = new Set();
        const circuit = [];
        
        const trace = (component) => {
            if (visited.has(component.id)) return;
            
            visited.add(component.id);
            circuit.push(component);
            
            // Find connected components through wires
            component.terminals.forEach(terminal => {
                const terminalX = component.x + terminal.x;
                const terminalY = component.y + terminal.y;
                
                this.wires.forEach(wire => {
                    let connectedX, connectedY;
                    
                    if (Math.abs(wire.startX - terminalX) < 5 && Math.abs(wire.startY - terminalY) < 5) {
                        connectedX = wire.endX;
                        connectedY = wire.endY;
                    } else if (Math.abs(wire.endX - terminalX) < 5 && Math.abs(wire.endY - terminalY) < 5) {
                        connectedX = wire.startX;
                        connectedY = wire.startY;
                    }
                    
                    if (connectedX !== undefined) {
                        // Find component at connected point
                        this.components.forEach(comp => {
                            if (comp.id !== component.id) {
                                comp.terminals.forEach(compTerminal => {
                                    const compTerminalX = comp.x + compTerminal.x;
                                    const compTerminalY = comp.y + compTerminal.y;
                                    
                                    if (Math.abs(compTerminalX - connectedX) < 5 && 
                                        Math.abs(compTerminalY - connectedY) < 5) {
                                        trace(comp);
                                    }
                                });
                            }
                        });
                    }
                });
            });
        };
        
        trace(startComponent);
        return circuit;
    }

    startSimulation() {
        if (this.isSimulating) return;
        
        this.isSimulating = true;
        this.simulationInterval = setInterval(() => {
            this.analyzeCircuit();
        }, 100); // Update every 100ms
    }

    stopSimulation() {
        this.isSimulating = false;
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
        
        // Reset all component states
        this.components.forEach(comp => {
            comp.current = 0;
            comp.voltage = 0;
            if (comp.type === 'led') {
                comp.isOn = false;
            }
        });
        
        this.wires.forEach(wire => {
            wire.current = 0;
        });
    }

    // AC Analysis
    performACAnalysis(frequencies) {
        const results = [];
        
        for (const frequency of frequencies) {
            const omega = 2 * Math.PI * frequency;
            const result = this.analyzeACCircuit(omega);
            results.push({
                frequency: frequency,
                magnitude: result.magnitude,
                phase: result.phase,
                impedance: result.impedance
            });
        }
        
        return results;
    }
    
    analyzeACCircuit(omega) {
        // Build impedance matrix for AC analysis
        const nodes = this.buildNodes();
        const nodeCount = nodes.length;
        
        if (nodeCount === 0) {
            return { magnitude: 0, phase: 0, impedance: Infinity };
        }
        
        // Create admittance matrix (Y = G + jωC - j/ωL)
        const Y = this.createAdmittanceMatrix(nodes, omega);
        const I = this.createCurrentVector(nodes, omega);
        
        // Solve Y * V = I for voltage vector V
        const V = this.solveComplexLinearSystem(Y, I);
        
        // Calculate transfer function (output/input)
        const inputNode = this.findInputNode(nodes);
        const outputNode = this.findOutputNode(nodes);
        
        if (inputNode !== -1 && outputNode !== -1) {
            const inputVoltage = V[inputNode];
            const outputVoltage = V[outputNode];
            
            const transferFunction = this.complexDivide(outputVoltage, inputVoltage);
            
            return {
                magnitude: this.complexMagnitude(transferFunction),
                phase: this.complexPhase(transferFunction),
                impedance: this.complexMagnitude(inputVoltage) / this.complexMagnitude(I[inputNode] || {real: 1, imag: 0})
            };
        }
        
        return { magnitude: 0, phase: 0, impedance: Infinity };
    }
    
    createAdmittanceMatrix(nodes, omega) {
        const size = nodes.length;
        const Y = Array(size).fill().map(() => Array(size).fill().map(() => ({real: 0, imag: 0})));
        
        // Process each component
        this.components.forEach(component => {
            const admittance = this.getComponentAdmittance(component, omega);
            const nodeIndices = this.getComponentNodeIndices(component, nodes);
            
            if (nodeIndices.length === 2) {
                const [node1, node2] = nodeIndices;
                
                // Add admittance to diagonal elements
                Y[node1][node1] = this.complexAdd(Y[node1][node1], admittance);
                Y[node2][node2] = this.complexAdd(Y[node2][node2], admittance);
                
                // Subtract admittance from off-diagonal elements
                Y[node1][node2] = this.complexSubtract(Y[node1][node2], admittance);
                Y[node2][node1] = this.complexSubtract(Y[node2][node1], admittance);
            }
        });
        
        return Y;
    }
    
    getComponentAdmittance(component, omega) {
        switch (component.type) {
            case 'resistor':
                return { real: 1 / component.resistance, imag: 0 };
            
            case 'capacitor':
                return { real: 0, imag: omega * component.capacitance };
            
            case 'inductor':
                return { real: 0, imag: -1 / (omega * component.inductance) };
            
            case 'variable_capacitor':
                return { real: 0, imag: omega * component.capacitance };
            
            default:
                return { real: 0, imag: 0 };
        }
    }
    
    createCurrentVector(nodes, omega) {
        const size = nodes.length;
        const I = Array(size).fill().map(() => ({real: 0, imag: 0}));
        
        // Add current sources
        this.components.forEach(component => {
            if (component.type === 'current_source' || component.type === 'ac_source') {
                const nodeIndices = this.getComponentNodeIndices(component, nodes);
                if (nodeIndices.length === 2) {
                    const [positiveNode, negativeNode] = nodeIndices;
                    const current = this.getComponentCurrent(component, omega);
                    
                    I[positiveNode] = this.complexAdd(I[positiveNode], current);
                    I[negativeNode] = this.complexSubtract(I[negativeNode], current);
                }
            }
        });
        
        return I;
    }
    
    getComponentCurrent(component, omega) {
        switch (component.type) {
            case 'current_source':
                return { real: component.current, imag: 0 };
            
            case 'ac_source':
                const phase = component.phase || 0;
                return {
                    real: component.amplitude * Math.cos(phase),
                    imag: component.amplitude * Math.sin(phase)
                };
            
            default:
                return { real: 0, imag: 0 };
        }
    }
    
    // Complex number operations
    complexAdd(a, b) {
        return { real: a.real + b.real, imag: a.imag + b.imag };
    }
    
    complexSubtract(a, b) {
        return { real: a.real - b.real, imag: a.imag - b.imag };
    }
    
    complexMultiply(a, b) {
        return {
            real: a.real * b.real - a.imag * b.imag,
            imag: a.real * b.imag + a.imag * b.real
        };
    }
    
    complexDivide(a, b) {
        const denominator = b.real * b.real + b.imag * b.imag;
        return {
            real: (a.real * b.real + a.imag * b.imag) / denominator,
            imag: (a.imag * b.real - a.real * b.imag) / denominator
        };
    }
    
    complexMagnitude(z) {
        return Math.sqrt(z.real * z.real + z.imag * z.imag);
    }
    
    complexPhase(z) {
        return Math.atan2(z.imag, z.real) * 180 / Math.PI;
    }
    
    solveComplexLinearSystem(A, b) {
        // Simplified Gaussian elimination for complex numbers
        const n = A.length;
        const augmented = A.map((row, i) => [...row, b[i]]);
        
        // Forward elimination
        for (let i = 0; i < n; i++) {
            // Find pivot
            let maxRow = i;
            for (let k = i + 1; k < n; k++) {
                if (this.complexMagnitude(augmented[k][i]) > this.complexMagnitude(augmented[maxRow][i])) {
                    maxRow = k;
                }
            }
            
            // Swap rows
            [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];
            
            // Make diagonal element 1
            const pivot = augmented[i][i];
            if (this.complexMagnitude(pivot) > 1e-10) {
                for (let j = i; j <= n; j++) {
                    augmented[i][j] = this.complexDivide(augmented[i][j], pivot);
                }
                
                // Eliminate column
                for (let k = i + 1; k < n; k++) {
                    const factor = augmented[k][i];
                    for (let j = i; j <= n; j++) {
                        augmented[k][j] = this.complexSubtract(
                            augmented[k][j],
                            this.complexMultiply(factor, augmented[i][j])
                        );
                    }
                }
            }
        }
        
        // Back substitution
        const x = Array(n).fill().map(() => ({real: 0, imag: 0}));
        for (let i = n - 1; i >= 0; i--) {
            x[i] = augmented[i][n];
            for (let j = i + 1; j < n; j++) {
                x[i] = this.complexSubtract(x[i], this.complexMultiply(augmented[i][j], x[j]));
            }
        }
        
        return x;
    }
    
    findInputNode(nodes) {
        // Find node connected to voltage source
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            for (const terminal of node.terminals) {
                if (terminal.component.type === 'voltage_source' || 
                    terminal.component.type === 'ac_source' ||
                    terminal.component.type === 'function_generator') {
                    return i;
                }
            }
        }
        return 0; // Default to first node
    }
    
    findOutputNode(nodes) {
        // Find node connected to load or measurement point
        for (let i = nodes.length - 1; i >= 0; i--) {
            const node = nodes[i];
            for (const terminal of node.terminals) {
                if (terminal.component.type === 'resistor' || 
                    terminal.component.type === 'voltmeter') {
                    return i;
                }
            }
        }
        return nodes.length - 1; // Default to last node
    }
    
    getComponentNodeIndices(component, nodes) {
        const indices = [];
        
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            for (const terminal of node.terminals) {
                if (terminal.component === component) {
                    indices.push(i);
                    break;
                }
            }
        }
        
        return indices;
    }
    
    // Frequency Response Analysis
    generateFrequencyResponse(startFreq, endFreq, pointsPerDecade = 10) {
        const frequencies = [];
        const decades = Math.log10(endFreq / startFreq);
        const totalPoints = Math.ceil(decades * pointsPerDecade);
        
        for (let i = 0; i <= totalPoints; i++) {
            const freq = startFreq * Math.pow(10, (i / pointsPerDecade));
            if (freq <= endFreq) {
                frequencies.push(freq);
            }
        }
        
        return this.performACAnalysis(frequencies);
    }
    
    // Bode Plot Data
    generateBodePlot(startFreq = 1, endFreq = 1000000, pointsPerDecade = 10) {
        const response = this.generateFrequencyResponse(startFreq, endFreq, pointsPerDecade);
        
        return {
            magnitude: response.map(point => ({
                frequency: point.frequency,
                magnitude_dB: 20 * Math.log10(point.magnitude)
            })),
            phase: response.map(point => ({
                frequency: point.frequency,
                phase_deg: point.phase
            }))
        };
    }

    // Export circuit data
    exportCircuit() {
        return {
            components: this.components.map(comp => comp.getProperties()),
            wires: this.wires.map(wire => wire.getProperties())
        };
    }

    // Import circuit data
    importCircuit(data) {
        this.clear();
        
        // Recreate components
        data.components.forEach(compData => {
            const component = ComponentFactory.createComponent(compData.type, compData.x, compData.y);
            Object.keys(compData).forEach(key => {
                if (component.hasOwnProperty(key)) {
                    component[key] = compData[key];
                }
            });
            component.updateTerminals();
            this.addComponent(component);
        });
        
        // Recreate wires
        data.wires.forEach(wireData => {
            const wire = new Wire(wireData.startX, wireData.startY, wireData.endX, wireData.endY);
            Object.keys(wireData).forEach(key => {
                if (wire.hasOwnProperty(key)) {
                    wire[key] = wireData[key];
                }
            });
            this.addWire(wire);
        });
    }

    // Component Libraries and Subcircuits
    createSubcircuit(name, components, wires, inputPins, outputPins) {
        return {
            name: name,
            components: components.map(comp => ({
                type: comp.type,
                x: comp.x,
                y: comp.y,
                properties: comp.getProperties ? comp.getProperties() : {}
            })),
            wires: wires.map(wire => ({
                startComponent: components.indexOf(wire.startComponent),
                startTerminal: wire.startTerminal,
                endComponent: components.indexOf(wire.endComponent),
                endTerminal: wire.endTerminal
            })),
            inputPins: inputPins,
            outputPins: outputPins,
            created: new Date().toISOString()
        };
    }
    
    saveToLibrary(subcircuit, libraryName = 'default') {
        if (!this.componentLibraries) {
            this.componentLibraries = {};
        }
        
        if (!this.componentLibraries[libraryName]) {
            this.componentLibraries[libraryName] = [];
        }
        
        this.componentLibraries[libraryName].push(subcircuit);
        
        // Save to localStorage
        try {
            localStorage.setItem('circuitLibraries', JSON.stringify(this.componentLibraries));
        } catch (error) {
            console.warn('Could not save to localStorage:', error);
        }
    }
    
    loadLibraries() {
        try {
            const saved = localStorage.getItem('circuitLibraries');
            if (saved) {
                this.componentLibraries = JSON.parse(saved);
            } else {
                this.componentLibraries = this.getDefaultLibraries();
            }
        } catch (error) {
            console.warn('Could not load from localStorage:', error);
            this.componentLibraries = this.getDefaultLibraries();
        }
    }
    
    getDefaultLibraries() {
        return {
            'Basic Circuits': [
                {
                    name: 'Voltage Divider',
                    components: [
                        { type: 'resistor', x: 100, y: 100, properties: { resistance: 1000 } },
                        { type: 'resistor', x: 100, y: 200, properties: { resistance: 1000 } }
                    ],
                    wires: [
                        { startComponent: 0, startTerminal: 1, endComponent: 1, endTerminal: 0 }
                    ],
                    inputPins: [{ component: 0, terminal: 0 }, { component: 1, terminal: 1 }],
                    outputPins: [{ component: 0, terminal: 1 }]
                },
                {
                    name: 'RC Low Pass Filter',
                    components: [
                        { type: 'resistor', x: 100, y: 100, properties: { resistance: 1000 } },
                        { type: 'capacitor', x: 200, y: 150, properties: { capacitance: 0.000001 } }
                    ],
                    wires: [
                        { startComponent: 0, startTerminal: 1, endComponent: 1, endTerminal: 0 }
                    ],
                    inputPins: [{ component: 0, terminal: 0 }],
                    outputPins: [{ component: 1, terminal: 0 }]
                },
                {
                    name: 'RC High Pass Filter',
                    components: [
                        { type: 'capacitor', x: 100, y: 100, properties: { capacitance: 0.000001 } },
                        { type: 'resistor', x: 200, y: 150, properties: { resistance: 1000 } }
                    ],
                    wires: [
                        { startComponent: 0, startTerminal: 1, endComponent: 1, endTerminal: 0 }
                    ],
                    inputPins: [{ component: 0, terminal: 0 }],
                    outputPins: [{ component: 1, terminal: 0 }]
                }
            ],
            'Amplifiers': [
                {
                    name: 'Non-Inverting Op-Amp',
                    components: [
                        { type: 'op_amp', x: 150, y: 150, properties: {} },
                        { type: 'resistor', x: 100, y: 200, properties: { resistance: 1000 } },
                        { type: 'resistor', x: 200, y: 200, properties: { resistance: 10000 } }
                    ],
                    wires: [
                        { startComponent: 0, startTerminal: 2, endComponent: 1, endTerminal: 0 },
                        { startComponent: 1, startTerminal: 1, endComponent: 2, endTerminal: 0 },
                        { startComponent: 2, startTerminal: 1, endComponent: 0, endTerminal: 3 }
                    ],
                    inputPins: [{ component: 0, terminal: 1 }],
                    outputPins: [{ component: 0, terminal: 3 }]
                },
                {
                    name: 'Inverting Op-Amp',
                    components: [
                        { type: 'op_amp', x: 150, y: 150, properties: {} },
                        { type: 'resistor', x: 100, y: 130, properties: { resistance: 1000 } },
                        { type: 'resistor', x: 150, y: 100, properties: { resistance: 10000 } }
                    ],
                    wires: [
                        { startComponent: 1, startTerminal: 1, endComponent: 0, endTerminal: 0 },
                        { startComponent: 0, startTerminal: 0, endComponent: 2, endTerminal: 0 },
                        { startComponent: 2, startTerminal: 1, endComponent: 0, endTerminal: 3 }
                    ],
                    inputPins: [{ component: 1, terminal: 0 }],
                    outputPins: [{ component: 0, terminal: 3 }]
                }
            ],
            'Logic Circuits': [
                {
                    name: 'Full Adder',
                    components: [
                        { type: 'xor_gate', x: 100, y: 100, properties: {} },
                        { type: 'xor_gate', x: 200, y: 100, properties: {} },
                        { type: 'and_gate', x: 100, y: 200, properties: {} },
                        { type: 'and_gate', x: 200, y: 200, properties: {} },
                        { type: 'or_gate', x: 300, y: 200, properties: {} }
                    ],
                    wires: [
                        { startComponent: 0, startTerminal: 2, endComponent: 1, endTerminal: 0 },
                        { startComponent: 0, startTerminal: 0, endComponent: 2, endTerminal: 0 },
                        { startComponent: 0, startTerminal: 1, endComponent: 2, endTerminal: 1 },
                        { startComponent: 1, startTerminal: 1, endComponent: 3, endTerminal: 0 },
                        { startComponent: 1, startTerminal: 2, endComponent: 3, endTerminal: 1 },
                        { startComponent: 2, startTerminal: 2, endComponent: 4, endTerminal: 0 },
                        { startComponent: 3, startTerminal: 2, endComponent: 4, endTerminal: 1 }
                    ],
                    inputPins: [
                        { component: 0, terminal: 0 },
                        { component: 0, terminal: 1 },
                        { component: 1, terminal: 1 }
                    ],
                    outputPins: [
                        { component: 1, terminal: 2 },
                        { component: 4, terminal: 2 }
                    ]
                }
            ]
        };
    }
    
    instantiateSubcircuit(subcircuit, x, y) {
        const newComponents = [];
        const componentMap = new Map();
        
        // Create components
        subcircuit.components.forEach((compData, index) => {
            const component = ComponentFactory.createComponent(
                compData.type,
                x + compData.x,
                y + compData.y
            );
            
            if (compData.properties && component.setProperties) {
                component.setProperties(compData.properties);
            }
            
            newComponents.push(component);
            componentMap.set(index, component);
            this.components.push(component);
        });
        
        // Create wires
        subcircuit.wires.forEach(wireData => {
            const startComp = componentMap.get(wireData.startComponent);
            const endComp = componentMap.get(wireData.endComponent);
            
            if (startComp && endComp) {
                this.wires.push({
                    startComponent: startComp,
                    startTerminal: wireData.startTerminal,
                    endComponent: endComp,
                    endTerminal: wireData.endTerminal
                });
            }
        });
        
        return {
            components: newComponents,
            inputPins: subcircuit.inputPins.map(pin => ({
                component: componentMap.get(pin.component),
                terminal: pin.terminal
            })),
            outputPins: subcircuit.outputPins.map(pin => ({
                component: componentMap.get(pin.component),
                terminal: pin.terminal
            }))
        };
    }
    
    getLibraryNames() {
        return Object.keys(this.componentLibraries || {});
    }
    
    getLibraryContents(libraryName) {
        return this.componentLibraries[libraryName] || [];
    }
    
    deleteFromLibrary(libraryName, subcircuitName) {
        if (this.componentLibraries[libraryName]) {
            this.componentLibraries[libraryName] = this.componentLibraries[libraryName]
                .filter(sub => sub.name !== subcircuitName);
            
            // Update localStorage
            try {
                localStorage.setItem('circuitLibraries', JSON.stringify(this.componentLibraries));
            } catch (error) {
                console.warn('Could not save to localStorage:', error);
            }
        }
    }
    
    exportLibrary(libraryName) {
        if (this.componentLibraries[libraryName]) {
            return JSON.stringify({
                libraryName: libraryName,
                subcircuits: this.componentLibraries[libraryName],
                exported: new Date().toISOString()
            }, null, 2);
        }
        return null;
    }
    
    importLibrary(jsonData) {
        try {
            const libraryData = JSON.parse(jsonData);
            
            if (!this.componentLibraries) {
                this.componentLibraries = {};
            }
            
            this.componentLibraries[libraryData.libraryName] = libraryData.subcircuits;
            
            // Save to localStorage
            try {
                localStorage.setItem('circuitLibraries', JSON.stringify(this.componentLibraries));
            } catch (error) {
                console.warn('Could not save to localStorage:', error);
            }
            
            return true;
        } catch (error) {
            console.error('Error importing library:', error);
            return false;
        }
    }

    // Get simulation statistics
    getStats() {
        const stats = {
            components: this.components.length,
            wires: this.wires.length,
            nodes: this.nodes.length,
            totalPower: 0,
            isSimulating: this.isSimulating
        };
        
        // Calculate total power consumption
        this.components.forEach(comp => {
            if (comp.voltage && comp.current) {
                stats.totalPower += Math.abs(comp.voltage * comp.current);
            }
        });
        
        return stats;
    }
}