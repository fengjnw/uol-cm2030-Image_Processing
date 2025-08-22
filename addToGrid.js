/**
 * Adds processed images to the grid display
 * @param {p5.Image} sourceImg - The snapshot from webcam
 */
function addToGrid(sourceImg) {
    // Scale image to 160x120
    let scaledImg = createScaledImage(sourceImg);

    // Row 1: Original and Grayscale
    grid[0] = {
        image: scaledImg,
        title: "Webcam image"
    };
    grid[1] = {
        image: createGrayscale(scaledImg, 1.2),
        title: "Grayscale +20% bright"
    };

    // Row 2: RGB Channels
    grid[3] = {
        image: createSingleChannel(scaledImg, 0),
        title: "Red Channel"
    };
    grid[4] = {
        image: createSingleChannel(scaledImg, 1),
        title: "Green Channel"
    };
    grid[5] = {
        image: createSingleChannel(scaledImg, 2),
        title: "Blue Channel"
    };

    // Row 3: RGB Thresholds
    grid[6] = {
        image: createThresholdChannel(scaledImg, 0, sliderR.value()),
        title: "Red Threshold"
    };
    grid[7] = {
        image: createThresholdChannel(scaledImg, 1, sliderG.value()),
        title: "Green Threshold"
    };
    grid[8] = {
        image: createThresholdChannel(scaledImg, 2, sliderB.value()),
        title: "Blue Threshold"
    };

    // Row 4: Color Space Conversions
    grid[9] = {
        image: scaledImg,
        title: "Webcam image"
    };
    grid[10] = {
        image: createPhotoYCC(scaledImg),
        title: "PhotoYCC"
    };
    grid[11] = {
        image: createHSI(scaledImg),
        title: "HSI"
    };

    // Row 5: Face Detection and Color Space Thresholds
    grid[12] = handleFaceDetection(scaledImg);
    grid[13] = {
        image: createPhotoYCCThreshold(scaledImg, sliderYCC.value()),
        title: "YCC Threshold"
    };
    grid[14] = {
        image: createHSIThreshold(scaledImg, sliderHSI.value()),
        title: "HSI Threshold"
    };

    // Row 6: Extensions
    grid[15] = {
        image: createKaleidoscope(scaledImg),
        title: "Kaleidoscope"
    };
    grid[16] = {
        image: createSketch(scaledImg),
        title: "Sketch"
    };
    grid[17] = {
        image: createPainterly(scaledImg),
        title: "Painterly"
    };

    // Row 7: Extensions
    grid[18] = {
        image: createFunHouse(scaledImg),
        title: "Fun House"
    };
    grid[19] = {
        image: createRainbowWave(scaledImg),
        title: "Rainbow Wave"
    };
    grid[20] = {
        image: createGlitch(scaledImg),
        title: "Glitch Art"
    };
}