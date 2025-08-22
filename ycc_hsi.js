/**
 * Applies gamma correction for PhotoYCC calculations
 * @param {number} value - Input color value (0-1)
 * @returns {number} Gamma corrected value
 */
function applyGammaCorrection(value) {
    return value > 0.018 ?
        1.099 * pow(value, 0.45) - 0.099 :
        4.5 * value;
}

/**
 * Converts RGB to PhotoYCC color space
 * @param {p5.Image} img - Source RGB image
 * @returns {p5.Image} PhotoYCC encoded image
 */
function createPhotoYCC(img) {
    let processed = setProcessed(img);

    for (let i = 0; i < processed.pixels.length; i += 4) {
        // Normalize RGB values to 0-1 range
        let r = img.pixels[i] / 255;
        let g = img.pixels[i + 1] / 255;
        let b = img.pixels[i + 2] / 255;

        // Apply gamma correction to RGB values
        let rPrime = applyGammaCorrection(r);
        let gPrime = applyGammaCorrection(g);
        let bPrime = applyGammaCorrection(b);

        // Convert to YCC components
        let luma = 0.299 * rPrime + 0.587 * gPrime + 0.114 * bPrime;
        let chroma1 = -0.299 * rPrime - 0.587 * gPrime + 0.886 * bPrime;
        let chroma2 = 0.701 * rPrime - 0.587 * gPrime - 0.114 * bPrime;

        // Convert to 8-bit integer
        processed.pixels[i] = constrain((255 / 1.402) * luma, 0, 255);
        processed.pixels[i + 1] = constrain(111.40 * chroma1 + 156, 0, 255);
        processed.pixels[i + 2] = constrain(135.64 * chroma2 + 137, 0, 255);
        processed.pixels[i + 3] = img.pixels[i + 3];
    }

    processed.updatePixels();
    return processed;
}

/**
 * Converts RGB to HSI (Hue, Saturation, Intensity) color space
 * @param {p5.Image} img - Source RGB image
 * @returns {p5.Image} HSI encoded image
 */
function createHSI(img) {
    let processed = setProcessed(img);

    for (let i = 0; i < processed.pixels.length; i += 4) {
        // Normalize RGB values to 0-1 range
        let r = img.pixels[i] / 255;
        let g = img.pixels[i + 1] / 255;
        let b = img.pixels[i + 2] / 255;

        // S=0 when R=G=B, then H is meaningless
        if (r === g && g === b) {
            processed.pixels[i] = 0;
            processed.pixels[i + 1] = 0;
            processed.pixels[i + 2] = r * 255;
            processed.pixels[i + 3] = img.pixels[i + 3];
            continue;
        }

        // Calculate Hue
        let num = 0.5 * ((r - g) + (r - b));
        let den = sqrt((r - g) * (r - g) + (r - b) * (g - b));
        // Avoid zero division
        let H = acos(constrain(num / (den + 0.000001), -1, 1));
        H = b <= g ? H : TWO_PI - H;

        // Calculate Saturation
        let min_rgb = min(min(r, g), b);
        let S = 1 - (3 * min_rgb) / (r + g + b + 0.000001);

        // Calculate Intensity
        let I = (r + g + b) / 3;

        // Store HSI values in 0-255 range
        processed.pixels[i] = (H / TWO_PI) * 255;
        processed.pixels[i + 1] = S * 255;
        processed.pixels[i + 2] = I * 255;
        processed.pixels[i + 3] = img.pixels[i + 3];
    }

    processed.updatePixels();
    return processed;
}

/**
 * Creates a threshold image based on the luma of PhotoYCC
 * @param {p5.Image} img - Source RGB image
 * @param {number} threshold - Threshold value (0-255)
 * @returns {p5.Image} Binary image based on YCC luma threshold
 */
function createPhotoYCCThreshold(img, threshold) {
    let yccImage = createPhotoYCC(img);
    let processed = setProcessed(img);

    for (let i = 0; i < processed.pixels.length; i += 4) {
        let luma = yccImage.pixels[i];
        let value = luma > threshold ? 255 : 0;
        processed.pixels[i] = value;
        processed.pixels[i + 1] = value;
        processed.pixels[i + 2] = value;
        processed.pixels[i + 3] = yccImage.pixels[i + 3];
    }

    processed.updatePixels();
    return processed;
}

/**
 * Creates a threshold image based on the intensity of HSI
 * @param {p5.Image} img - Source RGB image
 * @param {number} threshold - Threshold value (0-255)
 * @returns {p5.Image} Binary image based on HSI intensity threshold
 */
function createHSIThreshold(img, threshold) {
    let hsiImage = createHSI(img);
    let processed = setProcessed(img);

    for (let i = 0; i < processed.pixels.length; i += 4) {
        let intensity = hsiImage.pixels[i + 2];
        let value = intensity > threshold ? 255 : 0;
        processed.pixels[i] = value;
        processed.pixels[i + 1] = value;
        processed.pixels[i + 2] = value;
        processed.pixels[i + 3] = img.pixels[i + 3];
    }

    processed.updatePixels();
    return processed;
}