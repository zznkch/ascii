const file = document.getElementById('file');
const out = document.getElementById('out');
const canvas = document.getElementById('cv');
const outputCanvas = document.getElementById('outputCanvas');
const ctx = canvas.getContext('2d');
const outputCtx = outputCanvas.getContext('2d');
const invertCheck = document.getElementById('invert');
const copyBtn = document.getElementById('copy');
const downloadBtn = document.getElementById('download');
const charsInput = document.getElementById('chars');

const width = 120;

let image = new Image();

// Charger l'image par défaut
image.onload = convertToASCII;
image.src = 'avatar.png';

// Conversion en ASCII
function convertToASCII() {
  const aspect = image.height / image.width;
  const height = Math.round(width * aspect * 0.55);

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(image, 0, 0, width, height);

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const chars = charsInput.value || ' .,:;i1tfLCG08@';
  let result = '';

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const brightness = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const normalized = invertCheck.checked ? brightness : 1 - brightness;
    result += chars[Math.floor(normalized * (chars.length - 1))] || chars[0];
    
    if ((i / 4 + 1) % width === 0) result += '\n';
  }

  out.textContent = result;
  
  // Mettre à jour le canvas de sortie pour le téléchargement
  createOutputImage(result);
}

// Créer une image à partir du texte ASCII
function createOutputImage(asciiText) {
  const lines = asciiText.split('\n');
  const lineCount = lines.length;
  const maxLineLength = Math.max(...lines.map(line => line.length));
  
  // Taille de police pour le canvas de sortie
  const fontSize = 12;
  const lineHeight = fontSize * 1.2;
  const padding = 20;
  
  // Calculer la taille du canvas
  outputCanvas.width = maxLineLength * fontSize * 0.6 + padding * 2;
  outputCanvas.height = lineCount * lineHeight + padding * 2;
  
  // Remplir le fond en blanc
  outputCtx.fillStyle = '#FFFFFF';
  outputCtx.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
  
  // Configurer le texte
  outputCtx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`;
  outputCtx.fillStyle = '#000000';
  outputCtx.textBaseline = 'top';
  
  // Dessiner chaque ligne
  lines.forEach((line, index) => {
    const y = padding + index * lineHeight;
    outputCtx.fillText(line, padding, y);
  });
}

// Upload d'image
file.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const url = URL.createObjectURL(file);
  image.onload = () => {
    URL.revokeObjectURL(url);
    convertToASCII();
  };
  image.src = url;
});

// Mise à jour en temps réel
invertCheck.addEventListener('change', convertToASCII);
charsInput.addEventListener('input', convertToASCII);

// Copier
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(out.textContent);
    copyBtn.textContent = '✅ Copié';
    setTimeout(() => copyBtn.textContent = '⧉ Copier', 900);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = out.textContent;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }
});

// Télécharger en format image
downloadBtn.addEventListener('click', () => {
  // Créer un lien de téléchargement
  const link = document.createElement('a');
  link.download = 'ascii-art.png';
  link.href = outputCanvas.toDataURL('image/png');
  link.click();
});

// Raccourci clavier Ctrl/Cmd+C
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag !== 'input' && tag !== 'textarea') {
      copyBtn.click();
    }
  }
});

// Raccourci clavier Ctrl/Cmd+S pour télécharger
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag !== 'input' && tag !== 'textarea') {
      downloadBtn.click();
    }
  }
});