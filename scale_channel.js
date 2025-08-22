/**
 * Scales image to 160x120
 * @param {p5.Image} img - Source image to scale
 * @returns {p5.Image} Scaled image (160x120)
 */
function createScaledImage(img) {
    let scaled = createImage(cellWidth, cellHeight);
    scaled.copy(img, 0, 0, img.width, img.height, 0, 0, 160, 120);
    return scaled;
}

/**
 * Convert image to grayscale
 * @param {p5.Image} img - Source image
 * @param {number} [brightness=1.0] - For brightness adjustment
 * @returns {p5.Image} Grayscale image
 */
function createGrayscale(img, brightness = 1.0) {
    let processed = setProcessed(img);

    for (let i = 0; i < processed.pixels.length; i += 4) {
        // Get RGB components
        let r = img.pixels[i];
        let g = img.pixels[i + 1];
        let b = img.pixels[i + 2];

        // Calculate average grayscale value, apply brightness if needed, and constrain to 0-255
        let gray = constrain((r + g + b) / 3 * brightness, 0, 255);

        // Set all channels to grayscale value
        processed.pixels[i] = gray;
        processed.pixels[i + 1] = gray;
        processed.pixels[i + 2] = gray;
        processed.pixels[i + 3] = img.pixels[i + 3];
    }

    processed.updatePixels();
    return processed;
}

/**
 * For processing RGB channel, can use as threshold or single channel by setting processValue
 * @param {p5.Image} img - Source image
 * @param {number} channel - Channel to process
 * @param {function} processValue - Function to process channel value
 * @returns {p5.Image} Processed image
 */
function processSingleChannel(img, channel, processValue) {
    let processed = setProcessed(img);

    for (let i = 0; i < processed.pixels.length; i += 4) {
        // Get and process value from specified channel
        let value = processValue(img.pixels[i + channel]);

        // Set all channels to 0 except the selected one
        processed.pixels[i] = 0;
        processed.pixels[i + 1] = 0;
        processed.pixels[i + 2] = 0;
        processed.pixels[i + channel] = value;
        processed.pixels[i + 3] = img.pixels[i + 3];
    }

    processed.updatePixels();
    return processed;
}

/**
 * Convert the image into a single RGB channel
 * In this case we don't need to modify the original channel values
 * @param {p5.Image} img - Source image
 * @param {number} channel - Channel to convert
 * @returns {p5.Image} Image with only the specified channel
 */
function createSingleChannel(img, channel) {
    return processSingleChannel(img, channel, value => value);
}

/**
 * Creates a threshold filter for a color channel
 * Now we need to compare the channel value to the threshold
 * @param {p5.Image} img - Source image
 * @param {number} channel - Channel to threshold
 * @param {number} threshold - Threshold value (0-255)
 * @returns {p5.Image} Thresholded image
 */
function createThresholdChannel(img, channel, threshold) {
    return processSingleChannel(img, channel, value => value > threshold ? 255 : 0);
}