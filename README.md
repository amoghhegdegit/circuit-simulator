# Advanced Circuit Simulator

A comprehensive web-based electronic circuit simulator with advanced components, analysis tools, and project management features.

## Features

### 🔧 Electronic Components
- **Basic Components**: Resistors, Capacitors, Inductors
- **Semiconductors**: Diodes, NPN Transistors
- **Power Sources**: DC/AC Voltage Sources, Current Sources
- **Switches & Controls**: Manual switches
- **Reactive Components**: Variable Capacitors, Transformers, Crystal Oscillators
- **Connections**: Ground components, Wire connections

### 🧠 Logic Gates & Digital Components
- **Logic Gates**: AND, OR, NOT, NAND, XOR
- **Integrated Circuits**: Op-Amps, 555 Timers, Microcontrollers
- **Display Components**: 7-Segment Displays

### 📊 Measurement & Analysis Tools
- **Measurement Instruments**: Voltmeters, Ammeters, Oscilloscopes
- **Signal Generators**: Function Generators, Pulse Generators, Noise Generators
- **Advanced Analysis**: AC circuit analysis with complex impedance
- **Frequency Response**: Bode plot generation

### 📚 Project Management
- **Component Libraries**: Pre-built circuit collections
- **Subcircuits**: Save and reuse custom designs
- **File Operations**: Save/load projects, export/import circuits
- **Library Management**: Share component libraries

## Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3.x (for local development server)

### Installation

1. Clone or download the project files
2. Navigate to the project directory
3. Start a local web server:
   ```bash
   python -m http.server 8000
   ```
4. Open your browser and go to `http://localhost:8000`

## Usage

### Building Circuits

1. **Add Components**: Click on components in the palette to add them to the canvas
2. **Connect Components**: Click and drag between component terminals to create wires
3. **Move Components**: Drag components to reposition them
4. **Delete Components**: Right-click and select delete, or use the delete key

### Component Categories

- **Basic Components**: Essential passive components
- **Semiconductors**: Diodes and transistors
- **Logic Gates**: Digital logic components
- **Integrated Circuits**: Complex ICs like op-amps
- **Power Sources**: Voltage and current sources
- **Measurement Tools**: Instruments for circuit analysis
- **Switches & Controls**: Manual control elements
- **Displays**: Output display components

### File Operations

Access the file menu for:

#### Project Management
- **New Project**: Start a fresh circuit design
- **Save Project**: Save your complete project
- **Load Project**: Open a previously saved project

#### Circuit Operations
- **Export Circuit**: Save circuit as a standalone file
- **Import Circuit**: Load a circuit file
- **Save as Subcircuit**: Create reusable circuit blocks
- **Load Subcircuit**: Insert saved subcircuits

#### Library Management
- **Export Library**: Share component libraries
- **Import Library**: Load external libraries

#### Analysis Tools
- **Generate Bode Plot**: Create frequency response plots
- **Run AC Analysis**: Perform AC circuit analysis

### Advanced Features

#### AC Analysis
- Supports complex impedance calculations
- Frequency sweep analysis
- Phase and magnitude response

#### Component Libraries
Pre-built libraries include:
- **Basic Circuits**: Common circuit patterns
- **Amplifiers**: Op-amp configurations
- **Logic Circuits**: Digital logic designs

#### Subcircuits
- Create custom reusable components
- Hierarchical circuit design
- Library organization

## Circuit Analysis

### DC Analysis
- Nodal analysis for DC circuits
- Voltage and current calculations
- Real-time simulation updates

### AC Analysis
- Complex impedance modeling
- Frequency domain analysis
- Bode plot generation
- Phase and magnitude response

## File Formats

### Project Files (.json)
Complete project data including:
- Circuit components and connections
- Component properties and values
- Canvas layout information

### Circuit Files (.json)
Standalone circuit designs for sharing

### Library Files (.json)
Component library collections

## Keyboard Shortcuts

- **Delete**: Remove selected components
- **Ctrl+S**: Save project (when implemented)
- **Ctrl+O**: Open project (when implemented)
- **Ctrl+N**: New project (when implemented)

## Browser Compatibility

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

## Technical Details

### Architecture
- **Frontend**: Vanilla JavaScript with HTML5 Canvas
- **Simulation Engine**: Custom circuit analysis algorithms
- **File Handling**: JSON-based serialization
- **UI Framework**: Custom component system

### Core Files
- `index.html`: Main application interface
- `app.js`: Application logic and UI management
- `circuit-simulator.js`: Circuit simulation engine
- `components.js`: Component definitions and factory
- `styles.css`: Application styling

## Contributing

This is an educational project demonstrating circuit simulation concepts. Feel free to:
- Add new component types
- Enhance analysis algorithms
- Improve the user interface
- Add new file format support

## License

This project is for educational purposes. Feel free to use and modify as needed.

## Troubleshooting

### Common Issues

**Components not connecting**: Ensure you're clicking directly on component terminals (small circles)

**Simulation not updating**: Check that all components have proper connections and values

**File operations not working**: Ensure you're using a modern browser with JavaScript enabled

**Performance issues**: Large circuits may require more processing time for analysis

### Browser Console
Check the browser's developer console (F12) for any error messages if you encounter issues.

## Future Enhancements

- SPICE file import/export
- 3D component visualization
- PCB layout generation
- Component parameter sweeping
- Monte Carlo analysis
- Thermal analysis
- EMI/EMC simulation

---

**Happy Circuit Designing! 🔌⚡**