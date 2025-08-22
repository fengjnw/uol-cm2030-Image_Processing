// Global variables for video handling
let videoFeed;
let snapshot;
let grid = [];

// Slider variables
let sliderR, sliderG, sliderB;
let sliderYCC, sliderHSI;

// Constants for layout
const videoWidth = 320;
const videoHeight = 240;
const padding = 20;
const gridCols = 3;
const gridRows = 7;
const cellWidth = 160;
const cellHeight = 120;

// Face detection variables
let detector;
let faceEffect = 'box';

// Live mode control
let isLiveMode = false;

/**
 * p5.js setup function
 */
function setup() {
    // Create canvas and setup video
    createCanvas(800, 1600, { willReadFrequently: true, });
    videoFeed = createCapture(VIDEO);
    videoFeed.size(videoWidth, videoHeight);
    videoFeed.hide();

    // Setup sliders for RGB channels
    sliderR = createSlider(0, 255, 128);
    sliderG = createSlider(0, 255, 128);
    sliderB = createSlider(0, 255, 128);

    // Setup sliders for YCC and HSI
    sliderYCC = createSlider(0, 255, 128);
    sliderHSI = createSlider(0, 255, 128);

    // Setup face detector
    detector = new objectdetect.detector(cellWidth, cellHeight, 1.1, objectdetect.frontalface);
}

/**
 * p5.js draw funtion
 */
function draw() {
    background(0);

    // Calculate positions
    let videoY = height / 8 - videoHeight / 2;
    let videoX = width / 2 - videoWidth - padding;
    let snapshotX = width / 2 + padding;

    // Display video feed
    image(videoFeed, videoX, videoY, videoWidth, videoHeight);

    // Handle live mode updates
    if (isLiveMode) {
        snapshot = videoFeed.get();
    }

    // Display snapshot or placeholder
    if (snapshot) {
        image(snapshot, snapshotX, videoY, videoWidth, videoHeight);
        // Update grid with snapshot
        addToGrid(snapshot);
    } else {
        fill(50);
        rect(snapshotX, videoY, videoWidth, videoHeight);
    }

    // Calculate grid layout
    let gridWidth = gridCols * cellWidth + (gridCols - 1) * padding;
    let gridX = width / 2 - gridWidth / 2;
    let gridY = height / 4;

    // Draw grid
    for (let i = 0; i < gridRows; i++) {
        for (let j = 0; j < gridCols; j++) {
            let x = gridX + j * (cellWidth + padding);
            let y = gridY + i * (cellHeight + padding * 2);

            fill(50);
            rect(x, y, cellWidth, cellHeight);

            let index = i * gridCols + j;
            if (grid[index] && grid[index].image) {
                image(grid[index].image, x, y, cellWidth, cellHeight);
            }

            fill(255);
            textAlign(CENTER);
            if (grid[index] && grid[index].title) {
                text(grid[index].title, x + cellWidth / 2, y + cellHeight + padding);
            }
        }
    }

    // Display mode status and instructions
    textAlign(CENTER);
    if (isLiveMode) {
        fill(255, 0, 0);
        text('Live Mode', width / 2, padding * 2);
        text('Press L to toggle snapshot mode', width / 2, padding * 3);
    } else {
        fill(0, 255, 0);
        text('Snapshot Mode', width / 2, padding * 2);
        text('Press C for snapshot, L to toggle live mode', width / 2, padding * 3);
    }

    // Position and label RGB sliders
    let sliderRGBY = gridY + (cellHeight + padding * 2);
    sliderR.position(
        gridX,
        sliderRGBY + cellHeight + padding
    );
    sliderG.position(
        gridX + cellWidth + padding,
        sliderRGBY + cellHeight + padding
    );
    sliderB.position(
        gridX + 2 * (cellWidth + padding),
        sliderRGBY + cellHeight + padding
    );

    // Draw RGB slider labels
    textAlign(CENTER);
    fill(255, 0, 0);
    text('R: ' + sliderR.value(),
        gridX + cellWidth,
        sliderRGBY + cellHeight + padding * 1.5);
    fill(0, 255, 0);
    text('G: ' + sliderG.value(),
        gridX + cellWidth + padding + cellWidth,
        sliderRGBY + cellHeight + padding * 1.5);
    fill(0, 0, 255);
    text('B: ' + sliderB.value(),
        gridX + 2 * (cellWidth + padding) + cellWidth,
        sliderRGBY + cellHeight + padding * 1.5);

    // Position and label YCC/HSI sliders
    let sliderYCCY = gridY + 3 * (cellHeight + padding * 2);
    sliderYCC.position(
        gridX + cellWidth + padding,
        sliderYCCY + cellHeight + padding
    );
    sliderHSI.position(
        gridX + 2 * (cellWidth + padding),
        sliderYCCY + cellHeight + padding
    );

    // Draw YCC/HSI slider labels
    fill(255);
    text('Y: ' + sliderYCC.value(),
        gridX + cellWidth + padding + cellWidth,
        sliderYCCY + cellHeight + padding * 1.5);
    text('I: ' + sliderHSI.value(),
        gridX + 2 * (cellWidth + padding) + cellWidth,
        sliderYCCY + cellHeight + padding * 1.5);
}

/**
 * Handle keyboard inputs
 */
function keyPressed() {
    if (key.toLowerCase() === 'c') {
        // Capture snapshot
        let videoY = height / 8 - videoHeight / 2;
        let videoX = width / 2 - videoWidth - padding;
        snapshot = get(videoX, videoY, videoWidth, videoHeight);
        addToGrid(snapshot);
    } else if (key.toLowerCase() === 'l') {
        // Toggle live mode
        isLiveMode = !isLiveMode;
        if (!isLiveMode) {
            videoFeed = createCapture(VIDEO);
            videoFeed.hide();
        }
    } else {
        // Handle face effect selection
        switch (key.toLowerCase()) {
            case '0':
                faceEffect = 'box';
                break;
            case '1':
                faceEffect = 'grayscale';
                break;
            case '2':
                faceEffect = 'blur';
                break;
            case '3':
                faceEffect = 'ycc';
                break;
            case '4':
                faceEffect = 'hsi';
                break;
            case '5':
                faceEffect = 'pixelate';
                break;
        }
        if (snapshot) {
            addToGrid(snapshot);
        }
    }
}

/**
 * Creates and initializes a new image for processing effects
 * @param {p5.Image} img - The source image to base dimensions on
 * @returns {p5.Image} A new blank image with pixels loaded for manipulation
 */
function setProcessed(img) {
    let processed = createImage(img.width, img.height);
    processed.loadPixels();
    img.loadPixels();
    return processed;
}