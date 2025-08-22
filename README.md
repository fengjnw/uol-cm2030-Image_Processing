# Image Processing Application

A real-time webcam image processing application built with p5.js as part of the UoL CM2030 Graphics Programming coursework.

## Description

This application captures live video from your webcam and applies various image processing effects in real-time. It displays 21 different processed versions of your webcam feed in a grid, demonstrating color space conversions, channel manipulations, face detection, and creative visual effects.

## Technologies Used

- **p5.js** - Graphics and visualization library
- **JavaScript** - Core programming language
- **HTML5 Canvas** - Image rendering and manipulation
- **WebRTC** - Webcam video capture
- **ObjectDetect.js** - Face detection library

## How to Run

1. Open `index.html` in a web browser
2. Allow webcam access when prompted
3. Press 'C' to capture snapshots or 'L' for live mode
4. Use sliders to adjust RGB, YCC, and HSI thresholds
5. Press number keys 0-5 to change face detection effects

## Project Structure

```
├── index.html          # Main HTML file
├── sketch.js           # Main application logic
├── libraries/          # External libraries
├── face.js            # Face detection/processing
├── extension.js       # Additional features
├── addToGrid.js       # Grid-based operations
├── scale_channel.js   # Channel scaling operations
└── ycc_hsi.js         # Color space conversions
```

## Features

### Core Image Processing Effects (21 total)
**Row 1-2: Basic Processing**
- Original webcam image
- Grayscale with brightness adjustment
- Individual RGB channel extraction

**Row 3: RGB Thresholding**
- Red, Green, Blue channel thresholds (adjustable with sliders)

**Row 4-5: Color Space Conversions**
- PhotoYCC color space conversion
- HSI (Hue, Saturation, Intensity) conversion
- YCC and HSI thresholding with sliders

**Row 5: Face Detection**
- Real-time face detection with multiple effects:
  - Face box overlay (key '0')
  - Grayscale faces (key '1') 
  - Blur faces (key '2')
  - YCC effect on faces (key '3')
  - HSI effect on faces (key '4')
  - Pixelated faces (key '5')

**Row 6-7: Creative Extensions**
- Kaleidoscope effect (mirrored segments)
- Sketch effect (edge detection)
- Painterly effect (artistic rendering)
- Fun House effect (distortion)
- Rainbow Wave effect (color animation)
- Glitch Art effect (digital corruption)

## Controls

- **C Key**: Capture snapshot from webcam
- **L Key**: Toggle between live mode and snapshot mode
- **Number Keys 0-5**: Change face detection effects
- **RGB Sliders**: Adjust red, green, blue thresholds
- **YCC/HSI Sliders**: Adjust color space thresholds

## Key Algorithms

- **Color Space Transformations**: RGB, PhotoYCC, HSI conversions
- **Face Detection**: Real-time face recognition using Viola-Jones algorithm
- **Channel Thresholding**: Binary image creation based on color values
- **Convolution Filters**: Edge detection and artistic effects
- **Geometric Transformations**: Kaleidoscope and distortion effects

## Course Information

- **Course**: CM2030 Graphics Programming
- **Institution**: University of London
- **Academic Year**: 2024-2025

## Learning Objectives

- Real-time image processing with webcam input
- Color space theory and conversions (RGB, YCC, HSI)
- Computer vision and face detection algorithms
- Interactive parameter control with sliders
- Creative coding and visual effects programming

---
*This project was created as coursework for the University of London Computer Science degree program.*
