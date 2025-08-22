/**
 * Creates a kaleidoscope effect by mirroring segments of the image around the center
 * @param {p5.Image} img - The source image to apply the effect to
 * @returns {p5.Image} A new image with the kaleidoscope effect applied
 */
function createKaleidoscope(img) {
    let processed = setProcessed(img);

    // Number of mirror segments
    let segments = 8;

    // Loop through each pixel
    for (let x = 0; x < img.width; x++) {
        for (let y = 0; y < img.height; y++) {
            // Calculate distance and angle
            let dx = x - img.width / 2;
            let dy = y - img.height / 2;
            let angle = atan2(dy, dx);
            let distance = sqrt(dx * dx + dy * dy);

            // Calculate segment angle 
            let segAngle = TWO_PI / segments;
            angle = (angle + TWO_PI) % segAngle;

            // Calculate source pixel position in first segment
            let srcX = cos(angle) * distance + img.width / 2;
            let srcY = sin(angle) * distance + img.height / 2;

            // Check if in bounds
            if (srcX >= 0 && srcX < img.width && srcY >= 0 && srcY < img.height) {
                let idx = (x + y * img.width) * 4;
                let srcIdx = (floor(srcX) + floor(srcY) * img.width) * 4;

                // Copy RGB values from source to target
                for (let i = 0; i < 3; i++) {
                    processed.pixels[idx + i] = img.pixels[srcIdx + i];
                }
                processed.pixels[idx + 3] = img.pixels[idx + 3];
            }
        }
    }

    processed.updatePixels();
    return processed;
}

/**
 * Creates a sketch effect using edge detection convolution
 * @param {p5.Image} img - The source image to apply the effect to
 * @returns {p5.Image} A new image with the sketch effect applied
 */
function createSketch(img) {
    let processed = setProcessed(img);

    // Gray scale to simplify edge detection
    let grayScale = createGrayscale(img);

    // Define operators for edge detection
    const kernelX = [
        [-1, 0, 1],
        [-2, 0, 2],
        [-1, 0, 1]
    ];
    const kernelY = [
        [-1, -2, -1],
        [0, 0, 0],
        [1, 2, 1]
    ];

    // Apply edge detection
    for (let x = 1; x < img.width - 1; x++) {
        for (let y = 1; y < img.height - 1; y++) {
            let gx = 0, gy = 0;

            // Apply convolution
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    let idx = ((x + i) + (y + j) * img.width) * 4;
                    let val = grayScale.pixels[idx];
                    gx += val * kernelX[i + 1][j + 1];
                    gy += val * kernelY[i + 1][j + 1];
                }
            }

            // Compute values of pixels
            let value = 255 - constrain(sqrt(gx * gx + gy * gy), 0, 255);
            // Thresholding for better visibility
            value = value > 200 ? 255 : value * 0.8;

            // Draw the output
            let idx = (x + y * img.width) * 4;
            processed.pixels[idx] = value;
            processed.pixels[idx + 1] = value;
            processed.pixels[idx + 2] = value;
            processed.pixels[idx + 3] = 255;
        }
    }

    processed.updatePixels();
    return processed;
}

/**
 * Creates a painterly effect by imitating brushstrokes
 * @param {p5.Image} img - The source image to apply the effect to
 * @returns {p5.Image} A new image with the painterly effect applied
 */
function createPainterly(img) {
    let processed = setProcessed(img);

    // Light gray background for better blending
    for (let i = 0; i < processed.pixels.length; i += 4) {
        processed.pixels[i] = 240;
        processed.pixels[i + 1] = 240;
        processed.pixels[i + 2] = 240;
        processed.pixels[i + 3] = 255;
    }

    // Apply multiple layers of brushstrokes
    // Divide the image into grids, then use brushstroke effect to fill each grid
    for (let layer = 0; layer < 4; layer++) {
        // Decrease stroke spacing
        let strokeSpacing = 8 - layer * 2;
        let brushSize = random(4, 12 - layer * 2);

        for (let x = 0; x < img.width; x += strokeSpacing) {
            for (let y = 0; y < img.height; y += strokeSpacing) {
                let idx = (x + y * img.width) * 4;

                // Add noise for stroke angles
                let angle = noise(x * 0.05, y * 0.05) * TWO_PI;

                // Get source color
                let r = img.pixels[idx];
                let g = img.pixels[idx + 1];
                let b = img.pixels[idx + 2];

                // Apply brush stroke
                for (let i = -brushSize / 2; i < brushSize / 2; i++) {
                    for (let j = -brushSize / 2; j < brushSize / 2; j++) {
                        // Calculate brush position
                        let bx = x + cos(angle) * i - sin(angle) * j;
                        let by = y + sin(angle) * i + cos(angle) * j;

                        // Draw when in bounds
                        if (bx >= 0 && bx < img.width && by >= 0 && by < img.height) {
                            let bidx = (floor(bx) + floor(by) * img.width) * 4;
                            let blend = random(0.3, 0.7);
                            processed.pixels[bidx] = r * blend + processed.pixels[bidx] * (1 - blend);
                            processed.pixels[bidx + 1] = g * blend + processed.pixels[bidx + 1] * (1 - blend);
                            processed.pixels[bidx + 2] = b * blend + processed.pixels[bidx + 2] * (1 - blend);
                            processed.pixels[bidx + 3] = 255;
                        }
                    }
                }
            }
        }
    }

    processed.updatePixels();
    return processed;
}

/**
 * Creates a fun house mirror effect with animated distortion
 * @param {p5.Image} img - The source image to apply the effect to
 * @returns {p5.Image} A new image with the fun house effect applied
 */
function createFunHouse(img) {
    let processed = setProcessed(img);

    // Animation parameters
    let timeEffect = frameCount * 0.1;
    let waveStrength = 2;
    let secWaveStrength = 1;

    // Go through each pixel in the image
    for (let x = 0; x < img.width; x++) {
        for (let y = 0; y < img.height; y++) {
            // Primary wave distortion
            let distX = sin(y * 0.1 + timeEffect) * waveStrength;
            let distY = cos(x * 0.1 + timeEffect) * waveStrength;

            // Secondary diagonal wave distortion
            distX += sin((x + y) * 0.05 + timeEffect) * secWaveStrength;
            distY += cos((x - y) * 0.05 + timeEffect) * secWaveStrength;

            // Calculate source pixel position with constraints
            let srcX = constrain(x + distX, 0, img.width - 1);
            let srcY = constrain(y + distY, 0, img.height - 1);

            // Locate pixels
            let idx = (x + y * img.width) * 4;
            let srcIdx = (floor(srcX) + floor(srcY) * img.width) * 4;

            // Draw pixels
            processed.pixels[idx] = img.pixels[srcIdx];
            processed.pixels[idx + 1] = img.pixels[srcIdx + 1];
            processed.pixels[idx + 2] = img.pixels[srcIdx + 2];
            processed.pixels[idx + 3] = img.pixels[srcIdx + 3];
        }
    }

    processed.updatePixels();
    return processed;
}

/**
 * Creates a rainbow wave effect with animated color transitions
 * @param {p5.Image} img - The source image to apply the effect to
 * @returns {p5.Image} A new image with the rainbow wave effect applied
 */
function createRainbowWave(img) {
    let processed = setProcessed(img);

    // Switch to HSB mode for easier rainbow generation
    colorMode(HSB, 360, 100, 100);

    // Animation parameters
    let timeEffect = frameCount * 0.05;
    const frequency = 0.02;
    const amplitude = 2;
    const satRange = 5;
    const brightRange = 15;

    // Go through each pixel, calculate a hsb color, then blend with original image
    for (let x = 0; x < img.width; x++) {
        for (let y = 0; y < img.height; y++) {
            // Calculate hue from position and time
            let h = ((x + y) * 0.5 + timeEffect * 30) % 360;

            // Add wave effect to s and b
            let wave = sin(x * frequency +
                y * frequency +
                timeEffect) * amplitude;
            let s = 85 + wave * satRange;
            let b = 60 + wave * brightRange;

            // Create color
            let c = color(h, s, b);

            // Calculate pixel index
            let idx = (x + y * img.width) * 4;

            // Blend rainbow colors with original image
            processed.pixels[idx] = red(c) * red(img.pixels[idx]) / 255;
            processed.pixels[idx + 1] = green(c) * green(img.pixels[idx + 1]) / 255;
            processed.pixels[idx + 2] = blue(c) * blue(img.pixels[idx + 2]) / 255;
            processed.pixels[idx + 3] = img.pixels[idx + 3];
        }
    }

    // Reset to RGB mode
    colorMode(RGB);

    processed.updatePixels();
    return processed;
}

/**
 * Creates a glitch effect with RGB splitting and noise
 * @param {p5.Image} img - The source image to apply the effect to
 * @returns {p5.Image} A new image with the glitch effect applied
 */
function createGlitch(img) {
    let processed = setProcessed(img);

    // Copy original image for background
    processed.copy(img, 0, 0, img.width, img.height, 0, 0, img.width, img.height);
    processed.loadPixels();

    // Number of glitch blocks
    const blocks = 10;
    // Maximum pixel offset
    const maxOffset = img.width * 0.1;
    // RGB channel shift amount
    const colorShift = 4;

    // Create glitch blocks randomly, and do some position and color offsets
    for (let i = 0; i < blocks; i++) {
        const block = {
            x: random(img.width * 0.9),
            y: random(img.height),
            w: random(img.width * 0.1, img.width * 0.4),
            h: random(img.height * 0.01, img.height * 0.1),
            offset: random(-maxOffset, maxOffset),
            colorOffset: floor(random(-colorShift, colorShift)) * 4
        };

        // Go throungh each pixels in the block
        for (let bx = 0; bx < block.w; bx++) {
            for (let by = 0; by < block.h; by++) {
                let sx = floor(block.x + bx);
                let sy = floor(block.y + by);
                // Only offset horizontally
                let tx = floor(sx + block.offset);

                if (tx >= 0 && tx < img.width) {
                    let srcIdx = (sx + sy * img.width) * 4;
                    let idx = (tx + sy * img.width) * 4;

                    // Offset each color channel differently
                    let rOffset = constrain(idx + block.colorOffset, 0, processed.pixels.length - 4);
                    let gOffset = constrain(idx - block.colorOffset, 0, processed.pixels.length - 4);
                    let bOffset = idx;

                    // Red shifted right, green shifted left, blue unchanged
                    processed.pixels[rOffset] = img.pixels[srcIdx];
                    processed.pixels[gOffset + 1] = img.pixels[srcIdx + 1];
                    processed.pixels[bOffset + 2] = img.pixels[srcIdx + 2];
                }
            }
        }
    }

    processed.updatePixels();
    return processed;
}