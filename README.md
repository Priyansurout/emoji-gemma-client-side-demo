# Emoji Gemma ✨ (Client-Side Demo)

This project demonstrates a fine-tuned Google Gemma 3 270M model running entirely in the browser using Transformers.js and ONNX Runtime. The model translates text descriptions into corresponding emojis.

## Features

* **Client-Side AI:** All model inference happens directly in the user's browser (using WebGPU or WASM) - no server required after initial load!
* **Fine-Tuned Model:** Uses a Gemma 3 270M model fine-tuned specifically for emoji generation (Model: `Priyansu19/Priyansu-gemma-3-270m-it-onnx`).
* **Efficient:** Leverages 4-bit quantization (via ONNX conversion) for a smaller download and faster loading.
* **Interactive:** Simple interface to input text and get multiple emoji suggestions.

## How it Works

1.  The user loads `index.html`.
2.  `script.js` initializes a Web Worker (`worker.js`).
3.  `worker.js` uses Transformers.js to download and load the quantized ONNX model from Hugging Face Hub.
4.  User enters text and clicks "Generate".
5.  `script.js` sends the prompt to `worker.js`.
6.  `worker.js` runs the model inference via Transformers.js (client-side) and sends results back.
7.  `script.js` displays the generated emoji buttons.

## Running Locally

1.  Clone this repository.
2.  Ensure you have a local web server tool (like VS Code's "Live Server" extension).
3.  Open `index.html` using the Live Server.
4.  The model will download on the first load. Wait for "Model ready." status.
5.  Enter text and generate!

*(Add any other details, like links to your fine-tuning notebooks or challenges faced)*