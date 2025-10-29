const generateBtn = document.getElementById("generate-btn");
const promptInput = document.getElementById("prompt-input");
const responseOutput = document.getElementById("response-output");
const statusMessageContainer = document.getElementById("status-message");
const copyPrompt = document.getElementById('copy-prompt'); // Added reference


const workerPath = './worker.js';
let worker;
let modelReady = false;
let loadingDisclaimer = ""; // Variable to hold the WebGPU warning

// Handle the click-to-copy event for an emoji translation result
function handleEmojiButtonClick(combo) {
  // Use document.execCommand for broader compatibility within potential iframe restrictions
  const textArea = document.createElement("textarea");
  textArea.value = combo;
  textArea.style.position = 'fixed'; // Prevent scrolling to bottom
  textArea.style.left = '-9999px';
  document.body.appendChild(textArea);
  textArea.select();
  try {
    document.execCommand('copy');
    statusMessageContainer.textContent = `Copied: ${combo}`; // Changed message slightly
    console.log(`[UI] Copied "${combo}" to clipboard.`);
  } catch (err) {
    console.error('[UI] Failed to copy text: ', err);
    statusMessageContainer.textContent = `Failed to copy.`;
  }
  document.body.removeChild(textArea);
}

// Create and append a button for an emoji translation result
function createEmojiButton(combo) {
  const button = document.createElement("button");
  button.textContent = combo;
  button.setAttribute('aria-label', `Copy emojis: ${combo}`); // Accessibility

  // --- Add Tailwind classes for styling, INCLUDING THE NEW BORDER ---
  button.className = "transition transform hover:scale-105 active:scale-95 cursor-pointer text-3xl p-3 m-1.5 rounded-full bg-white border-2 border-blue-300 shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";
  // Added: border-2 border-blue-300
  // Tweaked: text-3xl, p-3, m-1.5, shadow-sm, hover:shadow-md for better look

  button.onclick = () => handleEmojiButtonClick(combo);
  responseOutput.appendChild(button);
}

// Main function to run worker
async function initializeModelInWorker() {
  console.log("[UI] Initializing application...");
  statusMessageContainer.textContent = "Loading model (0%)";

  worker = new Worker(workerPath, { type: "module" });
  console.log("[UI] Worker created.");

  // Listen for messages from the worker
  worker.onmessage = (event) => {
    const { type, data } = event.data;

    switch (type) {
      case "status_update":
        loadingDisclaimer = `<span style="display:block; font-size: 0.8em;">${data}</span>`;
        statusMessageContainer.innerHTML = `${statusMessageContainer.textContent.split('<span')[0]}${loadingDisclaimer}`;
        break;

      case "progress":
        statusMessageContainer.innerHTML = `Loading model (${data.progress}%)${loadingDisclaimer}`;
        break;

      case "loaded":
        statusMessageContainer.innerHTML = `Loading model (100%)${loadingDisclaimer}`;
        modelReady = true;
        generateBtn.disabled = false;
        setTimeout(() => {
          statusMessageContainer.textContent = `Model ready.`; // Simpler ready message
        }, 500);
        break;

      case "result":
        const line = data.trim();
        if (line) {
          createEmojiButton(line);
        }
        break;

      case "complete":
        responseComplete();
        break;
      case "error":
        console.error("Worker error:", data);
        if (modelReady) {
          statusMessageContainer.textContent = `Failed to generate: ${data}`;
          generateBtn.disabled = false; // Re-enable button
        } else {
          statusMessageContainer.textContent = `Failed to load model: ${data}`;
        }
        break;
    }
  };

  console.log('[UI] Sending "load" message to worker.');
  worker.postMessage({ type: "load" });
}

// Called when emoji generation is complete
function responseComplete() {
  generateBtn.disabled = false;

  if (responseOutput.childElementCount === 0) {
    statusMessageContainer.textContent = "No results. Try different text?";
    if(copyPrompt) copyPrompt.classList.add('opacity-0');
  } else {
    statusMessageContainer.textContent = "Tap button to copy emojis"; // Set status for copying
    if(copyPrompt) copyPrompt.classList.remove('opacity-0');
    responseOutput.firstChild?.focus();
  }
}

// Reset UI before generating emojis
function resetUI() {
  console.log("[UI] Resetting UI state for emoji generation.");
  generateBtn.disabled = true;
  responseOutput.innerHTML = ""; // Clear previous buttons
  statusMessageContainer.textContent = "Generating...";
  if(copyPrompt) copyPrompt.classList.add('opacity-0');
}

// Generate Emojis (called by button/enter key)
async function generateResponse() {
  const prompt = promptInput.value.trim();
  if (!prompt) {
    statusMessageContainer.textContent = "Please enter some text.";
    return;
  }

  if (!worker || !modelReady) {
    statusMessageContainer.textContent = "Model is not ready yet. Please wait.";
    return;
  }

  resetUI();

  console.log(`[UI] Sending "generate" message to worker with prompt: "${prompt}"`);
  worker.postMessage({ type: "generate", data: { prompt } });
}

// Initialize and attach listeners on page load
async function initializeAndAttachListeners() {
  console.log("[UI] Starting initialization and attaching listeners.");

  await initializeModelInWorker();

  generateBtn.addEventListener("click", generateResponse);
  promptInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey && !generateBtn.disabled) {
      console.log('[UI] "Enter" key pressed, triggering generation.');
      event.preventDefault();
      generateResponse();
    }
  });
}

initializeAndAttachListeners();

