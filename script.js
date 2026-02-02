// Color palette data (12 columns x 10 rows)
const colorPalette = [
    // Row 1 (top)
    ['#fefffe', '#ebebeb', '#d6d6d6', '#c2c2c2', '#adadad', '#999999', '#858585', '#707070', '#5c5c5c', '#474747', '#333333', '#000000'],
    // Row 2
    ['#00374a', '#011d57', '#11053b', '#2e063d', '#3c071b', '#5c0701', '#5a1c00', '#583300', '#563d00', '#666100', '#4f5504', '#263e0f'],
    // Row 3
    ['#004d65', '#012f7b', '#1a0a52', '#450d59', '#551029', '#831100', '#7b2900', '#7a4a00', '#785800', '#8d8602', '#6f760a', '#38571a'],
    // Row 4
    ['#016e8f', '#0042a9', '#2c0977', '#61187c', '#791a3d', '#b51a00', '#ad3e00', '#a96800', '#a67b01', '#c4bc00', '#9ba50e', '#4e7a27'],
    // Row 5
    ['#008cb4', '#0056d6', '#371a94', '#7a219e', '#99244f', '#e22400', '#da5100', '#d38301', '#d19d01', '#f5ec00', '#c3d117', '#669d34'],
    // Row 6
    ['#00a1d8', '#0061fd', '#4d22b2', '#982abc', '#b92d5d', '#ff4015', '#ff6a00', '#ffab01', '#fcc700', '#fefb41', '#d9ec37', '#76bb40'],
    // Row 7
    ['#01c7fc', '#3a87fd', '#5e30eb', '#be38f3', '#e63b7a', '#fe6250', '#fe8648', '#feb43f', '#fecb3e', '#fff76b', '#e4ef65', '#96d35f'],
    // Row 8
    ['#52d6fc', '#74a7ff', '#864ffd', '#d357fe', '#ee719e', '#ff8c82', '#fea57d', '#fec777', '#fed977', '#fff994', '#eaf28f', '#b1dd8b'],
    // Row 9
    ['#93e3fc', '#a7c6ff', '#b18cfe', '#e292fe', '#f4a4c0', '#ffb5af', '#ffc5ab', '#fed9a8', '#fde4a8', '#fffbb9', '#f1f7b7', '#cde8b5'],
    // Row 10 (bottom)
    ['#cbf0ff', '#d2e2fe', '#d8c9fe', '#efcafe', '#f9d3e0', '#ffdad8', '#ffe2d6', '#feecd4', '#fef1d5', '#fdfbdd', '#f6fadb', '#deeed4']
];

// State
let currentColor = '#3a87fd';
let currentOpacity = 100;
let currentMode = 'grid';
let currentRGB = { r: 58, g: 135, b: 253 };

// Initialize the app
function init() {
    generateColorGrid();
    initGradientPicker();
    setupEventListeners();
    updatePreview();
}

// Generate the color grid
function generateColorGrid() {
    const colorSelector = document.querySelector('.mode-grid');
    
    colorPalette.forEach((row, rowIndex) => {
        row.forEach((color, colIndex) => {
            const colorBlock = document.createElement('div');
            colorBlock.className = 'color-block';
            colorBlock.style.backgroundColor = color;
            colorBlock.dataset.color = color;
            
            // Set the initial selected color (3a87fd)
            if (color === '#3a87fd') {
                colorBlock.classList.add('selected');
            }
            
            colorBlock.addEventListener('click', () => selectColor(colorBlock));
            colorSelector.appendChild(colorBlock);
        });
    });
}

// Initialize gradient picker
function initGradientPicker() {
    const canvas = document.getElementById('gradientCanvas');
    const ctx = canvas.getContext('2d');
    
    // Draw horizontal hue gradient
    for (let x = 0; x < canvas.width; x++) {
        const hue = (x / canvas.width) * 360;
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        
        gradient.addColorStop(0, `hsl(${hue}, 100%, 100%)`);
        gradient.addColorStop(0.5, `hsl(${hue}, 100%, 50%)`);
        gradient.addColorStop(1, `hsl(${hue}, 100%, 0%)`);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, 0, 1, canvas.height);
    }
    
    // Canvas click handler
    canvas.addEventListener('click', handleGradientClick);
}

function handleGradientClick(e) {
    const canvas = document.getElementById('gradientCanvas');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Scale to canvas coordinates
    const canvasX = (x / rect.width) * canvas.width;
    const canvasY = (y / rect.height) * canvas.height;
    
    // Get color from canvas
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(canvasX, canvasY, 1, 1);
    const [r, g, b] = imageData.data;
    
    // Update color and cursor position
    currentRGB = { r, g, b };
    currentColor = rgbToHex(r, g, b);
    
    const cursor = document.querySelector('.gradient-cursor');
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    
    updatePreview();
    updateRGBSliders();
}

// Select a color from the grid
function selectColor(colorBlock) {
    // Remove previous selection
    document.querySelectorAll('.color-block').forEach(block => {
        block.classList.remove('selected');
    });
    
    // Add selection to clicked block
    colorBlock.classList.add('selected');
    currentColor = colorBlock.dataset.color;
    
    // Update RGB values
    const rgb = hexToRgb(currentColor);
    currentRGB = rgb;
    
    updatePreview();
    updateRGBSliders();
}

// Setup event listeners
function setupEventListeners() {
    // Segmented control - Mode switching
    const segments = document.querySelectorAll('.segment-option');
    segments.forEach(segment => {
        segment.addEventListener('click', () => {
            segments.forEach(s => s.classList.remove('active'));
            segment.classList.add('active');
            
            const mode = segment.dataset.mode;
            currentMode = mode;
            switchMode(mode);
        });
    });
    
    // RGB Sliders
    const redSlider = document.getElementById('redSlider');
    const greenSlider = document.getElementById('greenSlider');
    const blueSlider = document.getElementById('blueSlider');
    
    redSlider.addEventListener('input', (e) => {
        currentRGB.r = parseInt(e.target.value);
        document.getElementById('redValue').textContent = currentRGB.r;
        updateColorFromRGB();
    });
    
    greenSlider.addEventListener('input', (e) => {
        currentRGB.g = parseInt(e.target.value);
        document.getElementById('greenValue').textContent = currentRGB.g;
        updateColorFromRGB();
    });
    
    blueSlider.addEventListener('input', (e) => {
        currentRGB.b = parseInt(e.target.value);
        document.getElementById('blueValue').textContent = currentRGB.b;
        updateColorFromRGB();
    });
    
    // Opacity slider
    const opacitySlider = document.querySelector('.opacity-slider');
    const opacityThumb = document.querySelector('.opacity-thumb');
    let isDragging = false;
    
    function updateOpacity(clientX) {
        const rect = opacitySlider.getBoundingClientRect();
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const percentage = Math.round((x / rect.width) * 100);
        
        currentOpacity = percentage;
        opacityThumb.style.right = `${rect.width - x - 2}px`;
        document.querySelector('.opacity-display').textContent = `${percentage}%`;
        updatePreview();
    }
    
    opacityThumb.addEventListener('mousedown', (e) => {
        isDragging = true;
        e.preventDefault();
    });
    
    opacitySlider.addEventListener('click', (e) => {
        if (e.target !== opacityThumb) {
            updateOpacity(e.clientX);
        }
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            updateOpacity(e.clientX);
        }
    });
    
    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
    
    // Saved swatches
    const savedSwatches = document.querySelectorAll('.saved-swatch');
    savedSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            savedSwatches.forEach(s => s.classList.remove('selected'));
            swatch.classList.add('selected');
            
            const swatchColor = swatch.dataset.color;
            currentColor = swatchColor;
            
            // Update RGB values
            const rgb = hexToRgb(currentColor);
            currentRGB = rgb;
            
            // Update the color grid selection if in grid mode
            if (currentMode === 'grid') {
                const colorBlock = document.querySelector(`.color-block[data-color="${swatchColor}"]`);
                if (colorBlock) {
                    selectColor(colorBlock);
                } else {
                    document.querySelectorAll('.color-block').forEach(block => {
                        block.classList.remove('selected');
                    });
                }
            }
            
            updatePreview();
            updateRGBSliders();
        });
    });
    
    // Add swatch button
    const addSwatchBtn = document.querySelector('.add-swatch');
    addSwatchBtn.addEventListener('click', () => {
        alert('Add swatch functionality would be implemented here');
    });
    
    // Close button
    const closeButton = document.querySelector('.close-button');
    closeButton.addEventListener('click', () => {
        alert('Close functionality would be implemented here');
    });
}

// Switch between modes
function switchMode(mode) {
    const modes = document.querySelectorAll('.color-selector');
    modes.forEach(m => m.classList.remove('active'));
    
    const activeMode = document.querySelector(`.mode-${mode}`);
    if (activeMode) {
        activeMode.classList.add('active');
    }
}

// Update RGB sliders to match current color
function updateRGBSliders() {
    document.getElementById('redSlider').value = currentRGB.r;
    document.getElementById('greenSlider').value = currentRGB.g;
    document.getElementById('blueSlider').value = currentRGB.b;
    
    document.getElementById('redValue').textContent = currentRGB.r;
    document.getElementById('greenValue').textContent = currentRGB.g;
    document.getElementById('blueValue').textContent = currentRGB.b;
}

// Update color from RGB sliders
function updateColorFromRGB() {
    currentColor = rgbToHex(currentRGB.r, currentRGB.g, currentRGB.b);
    updatePreview();
}

// Update the preview swatch
function updatePreview() {
    const preview = document.querySelector('.swatch-preview');
    const opacity = currentOpacity / 100;
    
    // Convert hex to rgba
    const rgb = hexToRgb(currentColor);
    
    preview.style.backgroundColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
    
    // Update the opacity gradient background
    const opacityGradient = document.querySelector('.opacity-gradient');
    opacityGradient.style.background = `linear-gradient(to right, ${currentColor}00 0%, ${currentColor}26 14.513%, ${currentColor} 85.487%)`;
}

// Helper: Convert hex to RGB
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

// Helper: Convert RGB to hex
function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    }).join('');
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
