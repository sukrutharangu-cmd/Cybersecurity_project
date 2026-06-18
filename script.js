// DOM Element Binding
const inputText = document.getElementById('inputText');
const charCount = document.getElementById('charCount');
const fileInput = document.getElementById('fileInput');
const algoSelect = document.getElementById('algoSelect');
const secretKey = document.getElementById('secretKey');
const keyGroup = document.getElementById('keyGroup');
const keyLabel = document.getElementById('keyLabel');
const strengthContainer = document.getElementById('strengthContainer');
const strengthLabel = document.getElementById('strengthLabel');
const strengthProgress = document.getElementById('strengthProgress');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const outputText = document.getElementById('outputText');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const historyLog = document.getElementById('historyLog');

// ---- Feature 1: Dynamic Algorithm Config & UI Switching ----
algoSelect.addEventListener('change', () => {
    const algo = algoSelect.value;
    
    if (algo === 'base64') {
        keyGroup.style.display = 'none';
        strengthContainer.style.display = 'none';
    } else {
        keyGroup.style.display = 'flex';
        strengthContainer.style.display = 'block';
        
        if (algo === 'caesar') {
            keyLabel.innerText = "Secret Shift Key (Numeric)";
            secretKey.type = "number";
            secretKey.value = "3";
        } else if (algo === 'vigenere') {
            keyLabel.innerText = "Secret Passphrase (Words)";
            secretKey.type = "text";
            secretKey.value = "KEY";
        }
    }
    evaluateKeyStrength();
});

// Character Counter
inputText.addEventListener('input', () => {
    charCount.innerText = `${inputText.value.length} chars`;
});

// ---- Feature 2: Real-time Entropy/Key Strength Analyzer ----
secretKey.addEventListener('input', evaluateKeyStrength);

function evaluateKeyStrength() {
    const algo = algoSelect.value;
    const val = secretKey.value;
    let strength = { text: 'Weak', color: '#ef4444', width: '25%' };

    if (algo === 'caesar') {
        const num = parseInt(val);
        if (num > 0 && num < 26) strength = { text: 'Normal (Fixed Limit)', color: '#f59e0b', width: '50%' };
    } else if (algo === 'vigenere') {
        if (val.length >= 8) {
            strength = { text: 'Strong Secure Key', color: '#10b981', width: '100%' };
        } else if (val.length >= 4) {
            strength = { text: 'Medium Key', color: '#f59e0b', width: '65%' };
        }
    }
    
    strengthLabel.innerText = strength.text;
    strengthLabel.style.color = strength.color;
    strengthProgress.style.backgroundColor = strength.color;
    strengthProgress.style.width = strength.width;
}

// ---- Feature 3: Local Text File File Reader Pipeline ----
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        inputText.value = event.target.result;
        charCount.innerText = `${event.target.result.length} chars`;
    };
    reader.readAsText(file);
});

// ---- Feature 4: Core Modular Cryptographic Algorithms ----

// A. Caesar Cipher
function runCaesar(text, shift, encrypt = true) {
    let s = parseInt(shift) || 0;
    if (!encrypt) s = (26 - s) % 26;
    return text.split('').map(char => {
        if (char.match(/[a-z]/i)) {
            const code = char.charCodeAt(0);
            if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + s) % 26) + 65);
            if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + s) % 26) + 97);
        }
        return char;
    }).join('');
}

// B. Vigenere Cipher 
function runVigenere(text, key, encrypt = true) {
    if (!key || key.length === 0) return text;
    let result = "";
    let keyIndex = 0;
    key = key.toLowerCase();

    for (let i = 0; i < text.length; i++) {
        let char = text[i];
        if (char.match(/[a-z]/i)) {
            let code = text.charCodeAt(i);
            let kShift = key[keyIndex % key.length].charCodeAt(0) - 97;
            if (!encrypt) kShift = (26 - kShift) % 26;

            // Upper Case
            if (code >= 65 && code <= 90) {
                result += String.fromCharCode(((code - 65 + kShift) % 26) + 65);
                keyIndex++;
            } 
            // Lower Case
            else if (code >= 97 && code <= 122) {
                result += String.fromCharCode(((code - 97 + kShift) % 26) + 97);
                keyIndex++;
            }
        } else {
            result += char;
        }
    }
    return result;
}

// ---- Feature 5: Central Command Controller & Audit Engine ----
function process(actionType) {
    const text = inputText.value;
    const algo = algoSelect.value;
    const key = secretKey.value;
    let out = "";

    if (!text) return;

    if (algo === 'base64') {
        out = actionType === 'encrypt' ? btoa(text) : atob(text);
    } else if (algo === 'caesar') {
        out = runCaesar(text, key, actionType === 'encrypt');
    } else if (algo === 'vigenere') {
        out = runVigenere(text, key, actionType === 'encrypt');
    }

    outputText.value = out;
    pushToLog(algo, actionType);
}

encryptBtn.addEventListener('click', () => process('encrypt'));
decryptBtn.addEventListener('click', () => process('decrypt'));

function pushToLog(algo, action) {
    const emptyMsg = historyLog.querySelector('.empty-log');
    if (emptyMsg) emptyMsg.remove();

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const logItem = document.createElement('div');
    logItem.className = `log-item ${action}`;
    logItem.innerHTML = `
        <span><strong>${action.toUpperCase()}</strong> (${algo})</span>
        <span class="log-time">${timestamp}</span>
    `;
    historyLog.insertBefore(logItem, historyLog.firstChild);
}

// ---- Feature 6: Local Disk Export Pipeline & Utils ----
copyBtn.addEventListener('click', () => {
    if (!outputText.value) return;
    navigator.clipboard.writeText(outputText.value).then(() => {
        const originalText = copyBtn.innerText;
        copyBtn.innerText = 'Copied Code!';
        setTimeout(() => copyBtn.innerText = originalText, 1500);
    });
});

downloadBtn.addEventListener('click', () => {
    const data = outputText.value;
    if (!data) return;
    const blob = new Blob([data], { type: 'text/plain' });
    const link = document.createElement('a');
    link.download = `cryptovault-payload.txt`;
    link.href = window.URL.createObjectURL(blob);
    link.click();
});