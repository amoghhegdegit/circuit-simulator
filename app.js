// Main Application Class
class CircuitApp {
    constructor() {
        this.canvas = document.getElementById('circuitBoard');
        this.ctx = this.canvas.getContext('2d');
        this.simulator = new CircuitSimulator();
        
        // Initialize component factory
        this.componentFactory = ComponentFactory;
        
        // Interaction state
        this.isDragging = false;
        this.isConnecting = false;
        this.draggedComponent = null;
        this.selectedComponent = null;
        this.connectionStart = null;
        this.tempWire = null;
        this.mouseX = 0;
        this.mouseY = 0;
        this.dragOffset = { x: 0, y: 0 };
        this.scale = 1;
        this.panOffset = { x: 0, y: 0 };
        
        // Grid settings
        this.gridSize = 20;
        this.snapToGrid = true;
        
        // Project management
        this.currentProject = {
            name: 'Untitled Circuit',
            created: new Date().toISOString(),
            modified: new Date().toISOString()
        };
        
        // Load component libraries
        this.simulator.loadLibraries();
        
        this.initializeEventListeners();
        this.initializeFileOperations();
        this.startRenderLoop();
    }

    initializeEventListeners() {
        // Component palette drag events
        const componentItems = document.querySelectorAll('.component-item');
        componentItems.forEach(item => {
            item.addEventListener('dragstart', (e) => this.handlePaletteDragStart(e));
        });

        // Canvas events
        this.canvas.addEventListener('dragover', (e) => this.handleCanvasDragOver(e));
        this.canvas.addEventListener('drop', (e) => this.handleCanvasDrop(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('contextmenu', (e) => this.handleRightClick(e));
        this.canvas.addEventListener('dblclick', (e) => this.handleDoubleClick(e));

        // Control buttons
        document.getElementById('clearBtn').addEventListener('click', () => this.clearCircuit());
        document.getElementById('simulateBtn').addEventListener('click', () => this.startSimulation());
        document.getElementById('stopBtn').addEventListener('click', () => this.stopSimulation());

        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    initializeFileOperations() {
        // Create file menu if it doesn't exist
        this.createFileMenu();
        
        // Add file operation event listeners
        document.getElementById('new-project')?.addEventListener('click', () => this.newProject());
        document.getElementById('save-project')?.addEventListener('click', () => this.saveProject());
        document.getElementById('load-project')?.addEventListener('click', () => this.loadProject());
        document.getElementById('export-circuit')?.addEventListener('click', () => this.exportCircuit());
        document.getElementById('import-circuit')?.addEventListener('click', () => this.importCircuit());
        document.getElementById('export-library')?.addEventListener('click', () => this.exportLibrary());
        document.getElementById('import-library')?.addEventListener('click', () => this.importLibrary());
        document.getElementById('save-subcircuit')?.addEventListener('click', () => this.saveAsSubcircuit());
        document.getElementById('load-subcircuit')?.addEventListener('click', () => this.loadSubcircuit());
        document.getElementById('generate-bode-plot')?.addEventListener('click', () => this.generateBodePlot());
        document.getElementById('run-ac-analysis')?.addEventListener('click', () => this.runACAnalysis());
    }
    
    createFileMenu() {
        const existingMenu = document.getElementById('file-menu');
        if (existingMenu) return;
        
        const menuHTML = `
            <div id="file-menu" class="file-menu">
                <div class="menu-section">
                    <h3>Project</h3>
                    <button id="new-project">New Project</button>
                    <button id="save-project">Save Project</button>
                    <button id="load-project">Load Project</button>
                </div>
                <div class="menu-section">
                    <h3>Circuit</h3>
                    <button id="export-circuit">Export Circuit</button>
                    <button id="import-circuit">Import Circuit</button>
                </div>
                <div class="menu-section">
                    <h3>Libraries</h3>
                    <button id="save-subcircuit">Save as Subcircuit</button>
                    <button id="load-subcircuit">Load Subcircuit</button>
                    <button id="export-library">Export Library</button>
                    <button id="import-library">Import Library</button>
                </div>
                <div class="menu-section">
                    <h3>Analysis</h3>
                    <button id="generate-bode-plot">Generate Bode Plot</button>
                    <button id="run-ac-analysis">Run AC Analysis</button>
                </div>
            </div>
        `;
        
        // Insert menu after the component palette
        const palette = document.querySelector('.component-palette');
        if (palette) {
            palette.insertAdjacentHTML('afterend', menuHTML);
        }
    }

    handlePaletteDragStart(e) {
        const componentType = e.target.closest('.component-item').dataset.component;
        e.dataTransfer.setData('componentType', componentType);
        e.target.closest('.component-item').classList.add('component-dragging');
    }

    handleCanvasDragOver(e) {
        e.preventDefault();
        this.canvas.classList.add('drop-zone-active');
    }

    handleCanvasDrop(e) {
        e.preventDefault();
        this.canvas.classList.remove('drop-zone-active');
        
        const componentType = e.dataTransfer.getData('componentType');
        if (componentType) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            this.addComponent(componentType, x, y);
        }
        
        // Remove dragging class from palette items
        document.querySelectorAll('.component-item').forEach(item => {
            item.classList.remove('component-dragging');
        });
    }

    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;

        // Check if clicking on a component
        const component = this.simulator.getComponentAt(this.mouseX, this.mouseY);
        
        if (e.button === 0) { // Left click
            if (e.shiftKey && component) {
                // Start wire connection
                this.startWireConnection(component);
            } else if (component) {
                // Start dragging component
                this.startComponentDrag(component);
            } else {
                // Check if clicking on a wire
                const wire = this.simulator.getWireAt(this.mouseX, this.mouseY);
                if (wire) {
                    this.selectWire(wire);
                } else {
                    this.clearSelection();
                }
            }
        }
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;

        if (this.isDragging && this.draggedComponent) {
            // Update component position
            let newX = this.mouseX - this.dragOffset.x;
            let newY = this.mouseY - this.dragOffset.y;
            
            if (this.snapToGrid) {
                newX = Math.round(newX / this.gridSize) * this.gridSize;
                newY = Math.round(newY / this.gridSize) * this.gridSize;
            }
            
            this.draggedComponent.x = Math.max(0, Math.min(newX, this.canvas.width - this.draggedComponent.width));
            this.draggedComponent.y = Math.max(0, Math.min(newY, this.canvas.height - this.draggedComponent.height));
            this.draggedComponent.updateTerminals();
        }
        
        if (this.isConnecting && this.tempWire) {
            // Update temporary wire end position
            this.tempWire.endX = this.mouseX;
            this.tempWire.endY = this.mouseY;
        }
    }

    handleMouseUp(e) {
        if (this.isConnecting && this.tempWire) {
            // Try to complete wire connection
            this.completeWireConnection();
        }
        
        this.isDragging = false;
        this.draggedComponent = null;
    }

    handleRightClick(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const component = this.simulator.getComponentAt(x, y);
        const wire = this.simulator.getWireAt(x, y);
        
        if (component) {
            this.deleteComponent(component);
        } else if (wire) {
            this.deleteWire(wire);
        }
    }

    handleDoubleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const component = this.simulator.getComponentAt(x, y);
        if (component) {
            this.showComponentProperties(component);
        }
    }

    handleKeyDown(e) {
        switch (e.key) {
            case 'Delete':
            case 'Backspace':
                if (this.selectedComponent) {
                    this.deleteComponent(this.selectedComponent);
                }
                break;
            case 'Escape':
                this.cancelWireConnection();
                this.clearSelection();
                break;
            case 'g':
            case 'G':
                this.snapToGrid = !this.snapToGrid;
                break;
        }
    }

    addComponent(type, x, y) {
        try {
            if (this.snapToGrid) {
                x = Math.round(x / this.gridSize) * this.gridSize;
                y = Math.round(y / this.gridSize) * this.gridSize;
            }
            
            const component = ComponentFactory.createComponent(type, x, y);
            this.simulator.addComponent(component);
        } catch (error) {
            console.error('Error adding component:', error);
        }
    }

    startComponentDrag(component) {
        this.isDragging = true;
        this.draggedComponent = component;
        this.selectComponent(component);
        
        this.dragOffset.x = this.mouseX - component.x;
        this.dragOffset.y = this.mouseY - component.y;
    }

    startWireConnection(component) {
        const terminal = this.simulator.getTerminalAt(this.mouseX, this.mouseY, component);
        if (terminal) {
            this.isConnecting = true;
            this.connectionStart = {
                component: component,
                terminal: terminal.terminal,
                x: terminal.x,
                y: terminal.y
            };
            
            this.tempWire = new Wire(terminal.x, terminal.y, this.mouseX, this.mouseY);
        }
    }

    completeWireConnection() {
        const component = this.simulator.getComponentAt(this.mouseX, this.mouseY);
        if (component && component !== this.connectionStart.component) {
            const terminal = this.simulator.getTerminalAt(this.mouseX, this.mouseY, component);
            if (terminal) {
                // Create permanent wire
                const wire = new Wire(
                    this.connectionStart.x,
                    this.connectionStart.y,
                    terminal.x,
                    terminal.y
                );
                
                wire.startComponent = this.connectionStart.component;
                wire.endComponent = component;
                wire.startTerminal = this.connectionStart.terminal;
                wire.endTerminal = terminal.terminal;
                
                this.simulator.addWire(wire);
            }
        }
        
        this.cancelWireConnection();
    }

    cancelWireConnection() {
        this.isConnecting = false;
        this.connectionStart = null;
        this.tempWire = null;
    }

    selectComponent(component) {
        this.clearSelection();
        this.selectedComponent = component;
        component.selected = true;
        this.showComponentProperties(component);
    }

    selectWire(wire) {
        this.clearSelection();
        wire.selected = true;
    }

    clearSelection() {
        this.simulator.components.forEach(comp => comp.selected = false);
        this.simulator.wires.forEach(wire => wire.selected = false);
        this.selectedComponent = null;
        this.hideComponentProperties();
    }

    deleteComponent(component) {
        this.simulator.removeComponent(component.id);
        this.clearSelection();
    }

    deleteWire(wire) {
        this.simulator.removeWire(wire.id);
    }

    showComponentProperties(component) {
        const panel = document.getElementById('propertiesPanel');
        const controls = document.getElementById('propertyControls');
        
        let html = `<h4>${component.type.toUpperCase()} Properties</h4>`;
        
        const properties = component.getProperties();
        Object.keys(properties).forEach(key => {
            if (key !== 'id' && key !== 'type' && key !== 'x' && key !== 'y') {
                const value = properties[key];
                if (typeof value === 'number') {
                    html += `
                        <div class="property-group">
                            <label for="${key}">${key.charAt(0).toUpperCase() + key.slice(1)}:</label>
                            <input type="number" id="${key}" value="${value}" 
                                   onchange="app.updateComponentProperty('${component.id}', '${key}', this.value)">
                        </div>
                    `;
                } else if (typeof value === 'string' && key === 'color') {
                    html += `
                        <div class="property-group">
                            <label for="${key}">${key.charAt(0).toUpperCase() + key.slice(1)}:</label>
                            <input type="color" id="${key}" value="${value}" 
                                   onchange="app.updateComponentProperty('${component.id}', '${key}', this.value)">
                        </div>
                    `;
                }
            }
        });
        
        controls.innerHTML = html;
        panel.classList.add('active');
    }

    hideComponentProperties() {
        const panel = document.getElementById('propertiesPanel');
        panel.classList.remove('active');
    }

    updateComponentProperty(componentId, property, value) {
        const component = this.simulator.components.find(comp => comp.id === componentId);
        if (component) {
            const numValue = parseFloat(value);
            component.setProperty(property, isNaN(numValue) ? value : numValue);
        }
    }

    clearCircuit() {
        this.simulator.clear();
        this.clearSelection();
        document.body.classList.remove('simulation-running');
    }

    startSimulation() {
        this.simulator.startSimulation();
        document.body.classList.add('simulation-running');
    }

    stopSimulation() {
        this.simulator.stopSimulation();
        document.body.classList.remove('simulation-running');
    }

    // File Operations
    newProject() {
        if (confirm('Create new project? Unsaved changes will be lost.')) {
            this.simulator.clearCircuit();
            this.selectedComponent = null;
            this.currentProject = {
                name: 'Untitled Circuit',
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };
            this.render();
        }
    }
    
    saveProject() {
        const projectData = {
            ...this.currentProject,
            modified: new Date().toISOString(),
            circuit: this.simulator.exportCircuit()
        };
        
        const dataStr = JSON.stringify(projectData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `${this.currentProject.name.replace(/[^a-z0-9]/gi, '_')}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
    }
    
    loadProject() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const projectData = JSON.parse(e.target.result);
                        this.currentProject = {
                            name: projectData.name || 'Loaded Project',
                            created: projectData.created || new Date().toISOString(),
                            modified: new Date().toISOString()
                        };
                        
                        if (this.simulator.importCircuit(projectData.circuit)) {
                            this.selectedComponent = null;
                            this.render();
                            alert('Project loaded successfully!');
                        } else {
                            alert('Error loading project file.');
                        }
                    } catch (error) {
                        alert('Invalid project file format.');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    exportCircuit() {
        const circuitData = this.simulator.exportCircuit();
        const dataBlob = new Blob([circuitData], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'circuit.json';
        link.click();
        
        URL.revokeObjectURL(url);
    }
    
    importCircuit() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (this.simulator.importCircuit(e.target.result)) {
                        this.selectedComponent = null;
                        this.render();
                        alert('Circuit imported successfully!');
                    } else {
                        alert('Error importing circuit file.');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    saveAsSubcircuit() {
        if (this.simulator.components.length === 0) {
            alert('No components to save as subcircuit.');
            return;
        }
        
        const name = prompt('Enter subcircuit name:');
        if (!name) return;
        
        const libraryName = prompt('Enter library name (or leave empty for default):', 'My Circuits') || 'My Circuits';
        
        // For simplicity, assume all components are part of the subcircuit
        const inputPins = [];
        const outputPins = [];
        
        // Auto-detect input/output pins (simplified)
        this.simulator.components.forEach((comp, index) => {
            if (comp.type === 'voltage_source' || comp.type === 'current_source') {
                inputPins.push({ component: index, terminal: 0 });
            }
            if (comp.type === 'resistor' || comp.type === 'led') {
                outputPins.push({ component: index, terminal: 1 });
            }
        });
        
        const subcircuit = this.simulator.createSubcircuit(
            name,
            this.simulator.components,
            this.simulator.wires,
            inputPins,
            outputPins
        );
        
        this.simulator.saveToLibrary(subcircuit, libraryName);
        alert(`Subcircuit '${name}' saved to library '${libraryName}'!`);
    }
    
    loadSubcircuit() {
        const libraries = this.simulator.getLibraryNames();
        if (libraries.length === 0) {
            alert('No libraries available.');
            return;
        }
        
        const libraryName = prompt(`Select library (${libraries.join(', ')}):`);
        if (!libraryName || !libraries.includes(libraryName)) {
            alert('Invalid library name.');
            return;
        }
        
        const subcircuits = this.simulator.getLibraryContents(libraryName);
        if (subcircuits.length === 0) {
            alert('No subcircuits in selected library.');
            return;
        }
        
        const subcircuitNames = subcircuits.map(sub => sub.name);
        const subcircuitName = prompt(`Select subcircuit (${subcircuitNames.join(', ')}):`);
        
        const subcircuit = subcircuits.find(sub => sub.name === subcircuitName);
        if (!subcircuit) {
            alert('Invalid subcircuit name.');
            return;
        }
        
        // Place subcircuit at center of canvas
        const x = this.canvas.width / 2;
        const y = this.canvas.height / 2;
        
        this.simulator.instantiateSubcircuit(subcircuit, x, y);
        this.render();
        alert(`Subcircuit '${subcircuitName}' loaded!`);
    }
    
    exportLibrary() {
        const libraries = this.simulator.getLibraryNames();
        if (libraries.length === 0) {
            alert('No libraries to export.');
            return;
        }
        
        const libraryName = prompt(`Select library to export (${libraries.join(', ')}):`);
        if (!libraryName || !libraries.includes(libraryName)) {
            alert('Invalid library name.');
            return;
        }
        
        const libraryData = this.simulator.exportLibrary(libraryName);
        if (libraryData) {
            const dataBlob = new Blob([libraryData], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `${libraryName.replace(/[^a-z0-9]/gi, '_')}_library.json`;
            link.click();
            
            URL.revokeObjectURL(url);
        }
    }
    
    importLibrary() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (this.simulator.importLibrary(e.target.result)) {
                        alert('Library imported successfully!');
                    } else {
                        alert('Error importing library file.');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    generateBodePlot() {
        if (this.simulator.components.length === 0) {
            alert('No circuit to analyze.');
            return;
        }
        
        const startFreq = parseFloat(prompt('Enter start frequency (Hz):', '1')) || 1;
        const endFreq = parseFloat(prompt('Enter end frequency (Hz):', '1000000')) || 1000000;
        
        try {
            const bodeData = this.simulator.generateBodePlot(startFreq, endFreq);
            
            // Create a simple text output (in a real application, you'd use a plotting library)
            let output = 'Bode Plot Data:\n\n';
            output += 'Frequency (Hz)\tMagnitude (dB)\tPhase (deg)\n';
            
            bodeData.magnitude.forEach((point, index) => {
                const phasePoint = bodeData.phase[index];
                output += `${point.frequency.toExponential(2)}\t${point.magnitude_dB.toFixed(2)}\t${phasePoint.phase_deg.toFixed(2)}\n`;
            });
            
            // Display in a new window
            const newWindow = window.open('', '_blank');
            newWindow.document.write(`<pre>${output}</pre>`);
            newWindow.document.title = 'Bode Plot Data';
            
        } catch (error) {
            alert('Error generating Bode plot: ' + error.message);
        }
    }
    
    runACAnalysis() {
        if (this.simulator.components.length === 0) {
            alert('No circuit to analyze.');
            return;
        }
        
        const frequency = parseFloat(prompt('Enter analysis frequency (Hz):', '1000')) || 1000;
        
        try {
            const result = this.simulator.performACAnalysis([frequency]);
            
            if (result.length > 0) {
                const analysis = result[0];
                const output = `AC Analysis Results at ${frequency} Hz:\n\n` +
                             `Magnitude: ${analysis.magnitude.toFixed(4)}\n` +
                             `Phase: ${analysis.phase.toFixed(2)}°\n` +
                             `Impedance: ${analysis.impedance.toFixed(2)} Ω`;
                
                alert(output);
            } else {
                alert('No analysis results available.');
            }
        } catch (error) {
            alert('Error running AC analysis: ' + error.message);
        }
    }

    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw components
        this.simulator.components.forEach(component => {
            component.draw(this.ctx);
        });
        
        // Draw wires
        this.simulator.wires.forEach(wire => {
            wire.draw(this.ctx);
        });
        
        // Draw temporary wire during connection
        if (this.tempWire) {
            this.ctx.strokeStyle = '#3498db';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.moveTo(this.tempWire.startX, this.tempWire.startY);
            this.ctx.lineTo(this.tempWire.endX, this.tempWire.endY);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        // Draw connection hints
        if (this.isConnecting) {
            const component = this.simulator.getComponentAt(this.mouseX, this.mouseY);
            if (component && component !== this.connectionStart.component) {
                const terminal = this.simulator.getTerminalAt(this.mouseX, this.mouseY, component);
                if (terminal) {
                    this.ctx.strokeStyle = '#2ecc71';
                    this.ctx.lineWidth = 3;
                    this.ctx.beginPath();
                    this.ctx.arc(terminal.x, terminal.y, 8, 0, 2 * Math.PI);
                    this.ctx.stroke();
                }
            }
        }
    }

    startRenderLoop() {
        const animate = () => {
            this.render();
            requestAnimationFrame(animate);
        };
        animate();
    }
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CircuitApp();
    
    // Add some helpful instructions
    console.log('Circuit Simulator Controls:');
    console.log('- Drag components from palette to canvas');
    console.log('- Hold Shift + Click to start wire connections');
    console.log('- Right-click to delete components/wires');
    console.log('- Double-click components to edit properties');
    console.log('- Press G to toggle grid snapping');
    console.log('- Press Delete to remove selected component');
});

// Make app globally accessible for property updates
window.app = app;