/**
 * Applies blur effect to the image
 * @param {p5.Image} img - Source image
 * @returns {p5.Image} Blurred image
 */
function createBlurred(img) {
    let processed = createImage(img.width, img.height);
    processed.copy(img, 0, 0, img.width, img.height, 0, 0, img.width, img.height);
    processed.filter(BLUR, 5);
    return processed;
}

/**
 * Creates a grayscale pixelated version of the image
 * Divides image into 5x5 blocks and averages intensity
 * @param {p5.Image} img - Source image
 * @returns {p5.Image} Pixelated grayscale image
 */
function createPixelated(img) {
    // Step i: Convert to grayscale
    let grayScale = createGrayscale(img);
    let processed = createImage(floor(img.width), floor(img.height));
    processed.loadPixels();

    // Step ii: Split into 5x5 pixel blocks
    const blockSize = 5;

    // Step v: Loop through all blocks
    for (let x = 0; x < img.width; x += blockSize) {
        for (let y = 0; y < img.height; y += blockSize) {
            // Step iii: Calculate average pixel intensity
            let totalIntensity = 0;
            let count = 0;

            // Sum intensities in the block
            for (let i = 0; i < blockSize; i++) {
                for (let j = 0; j < blockSize; j++) {
                    if (x + i < img.width && y + j < img.height) {
                        let c = grayScale.get(x + i, y + j);
                        totalIntensity += red(c);
                        count++;
                    }
                }
            }

            // Calculate block average
            let avgIntensity = totalIntensity / count;

            // Fill block with average intensity
            for (let i = 0; i < blockSize; i++) {
                for (let j = 0; j < blockSize; j++) {
                    if (x + i < img.width && y + j < img.height) {
                        processed.set(x + i, y + j, color(avgIntensity));
                    }
                }
            }
        }
    }

    processed.updatePixels();
    return processed;
}

/**
 * Draws a bounding box around the detected face
 * @param {p5.Image} img - Image to draw on
 * @param {number[]} coords - Face coordinates [x, y, width, height]
 */
function drawFaceBoundingBox(img, coords) {
    let [x, y, width, height] = coords.map(Math.floor);
    img.loadPixels();

    // Draw green rectangle borders 
    // Don't know why rect() doesn't work, so do it manually
    // Each for loop draws a 2px border of the rectangle
    const boxColor = color(0, 255, 0);

    for (let i = 0; i < 2; i++) {
        for (let dx = 0; dx < width; dx++) {
            img.set(x + dx, y + i, boxColor);
        }
        for (let dx = 0; dx < width; dx++) {
            img.set(x + dx, y + height - i - 1, boxColor);
        }
    }
    for (let i = 0; i < 2; i++) {
        for (let dy = 0; dy < height; dy++) {
            img.set(x + i, y + dy, boxColor);
        }
        for (let dy = 0; dy < height; dy++) {
            img.set(x + width - i - 1, y + dy, boxColor);
        }
    }

    img.updatePixels();
}

/**
 * Creates an image containing just the detected face region
 * @param {p5.Image} sourceImg - Source image containing the face
 * @param {number[]} coords - Array of [x, y, width, height] coordinates
 * @returns {p5.Image} Cropped image containing just the face
 */
function createFaceImage(sourceImg, coords) {
    let [x, y, width, height] = coords.map(Math.floor);
    let faceImg = createImage(width, height);
    faceImg.copy(sourceImg, x, y, width, height, 0, 0, width, height);
    return faceImg;
}

/**
 * Processes a detected face with the selected effect
 * @param {p5.Image} face - Face image to process
 * @returns {p5.Image} Processed face image
 */
function processFaceWithEffect(face) {
    switch (faceEffect) {
        case 'box':
            return face;
        case 'grayscale':
            return createGrayscale(face);
        case 'blur':
            return createBlurred(face);
        case 'ycc':
            return createPhotoYCC(face);
        case 'hsi':
            return createHSI(face);
        case 'pixelate':
            return createPixelated(face);
        default:
            return face;
    }
}

/**
 * Handles face detection and applies selected effect
 * @param {p5.Image} img - Source image to process
 * @returns {Object} Object containing processed image and display title
 */
function handleFaceDetection(img) {
    // Detect face using objectdetect.js library
    // Returns array of [x, y, width, height] coordinates or null if no face found
    let coords = detector.detect(img.canvas);
    if (!coords || coords.length === 0) {
        return {
            image: img,
            title: "Face Detection: No face"
        };
    }

    // Copy original image to maintain background
    let result = createImage(img.width, img.height);
    result.copy(img, 0, 0, img.width, img.height, 0, 0, cellWidth, cellHeight);

    // Extract face region and apply selected effect
    let face = createFaceImage(result, coords[0].map(Math.floor));
    let processedFace = processFaceWithEffect(face);

    // Copy processed face back to original position
    let [x, y, width, height] = coords[0].map(Math.floor);
    result.copy(processedFace, 0, 0, width, height, x, y, width, height);

    // Only draw bounding box if no other effects are applied
    if (faceEffect === 'box') {
        drawFaceBoundingBox(result, coords[0]);
    }

    // Return result with instructions
    return {
        image: result,
        title: "Face: " + faceEffect + "\n[0]Box [1]Grayscale [2]Blur [3]YCC [4]HSI [5]Pixelate"
    };
}