let current = { colors: [], fonts: [] };
const toast = msg => {
  const el = document.getElementById('toast');
  el.textContent = msg;
  setTimeout(() => el.textContent = '', 1500);
};

function rgbToHex(rgb) {
  const m = rgb.match(/\d+/g);
  if (!m || m.length < 3) return null;
  return '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('');
}

async function scanPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const colorCount = {}, fontSet = new Map();
      document.querySelectorAll('*').forEach(el => {
        const s = getComputedStyle(el);
        [s.color, s.backgroundColor].forEach(c => {
          if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') {
            colorCount[c] = (colorCount[c] || 0) + 1;
          }
        });
        if (el.innerText && el.innerText.trim().length > 0 && el.children.length === 0) {
          const key = `${s.fontFamily.split(',')[0].replace(/['"]/g, '')} | ${s.fontWeight} | ${s.fontSize}`;
          fontSet.set(key, (fontSet.get(key) || 0) + 1);
        }
      });
      const topColors = Object.entries(colorCount).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
      const topFonts = [...fontSet.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]);
      return { topColors, topFonts };
    }
  });
  current.colors = result.topColors.map(rgbToHex).filter(Boolean);
  current.fonts = result.topFonts;
  render();
}

function render() {
  document.getElementById('colors').innerHTML = current.colors.map(hex => `
    <div class="item" data-copy="${hex}">
      <div class="row" style="margin:0;"><span class="swatch" style="background:${hex}"></span><span>${hex}</span></div>
      <span style="color:#94a3b8;">copy</span>
    </div>`).join('') || '<span style="color:#94a3b8;">Click Inspect This Page</span>';

  document.getElementById('fonts').innerHTML = current.fonts.map(f => `
    <div class="item" data-copy="${f}"><span>${f}</span><span style="color:#94a3b8;">copy</span></div>`).join('');

  document.querySelectorAll('[data-copy]').forEach(el => {
    el.onclick = () => {
      navigator.clipboard.writeText(el.dataset.copy);
      toast(`Copied: ${el.dataset.copy}`);
    };
  });
}

function toCSS(kit) {
  const vars = kit.colors.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n');
  const f = kit.fonts[0] ? `\n  --font-main: "${kit.fonts[0].split(' | ')[0]}", sans-serif;` : '';
  return `:root {\n${vars}${f}\n}`;
}

async function loadKits() {
  const { kits = [] } = await chrome.storage.local.get('kits');
  document.getElementById('kits').innerHTML = kits.map((k, i) => `
    <div class="item"><span>${k.name} (${k.colors.length} cols)</span>
    <button class="sec" data-idx="${i}">CSS</button></div>`).join('');
  document.querySelectorAll('[data-idx]').forEach(btn => {
    btn.onclick = () => {
      navigator.clipboard.writeText(toCSS(kits[btn.dataset.idx]));
      toast('Kit CSS copied!');
    };
  });
}

document.getElementById('scanBtn').onclick = scanPage;
document.getElementById('copyCssBtn').onclick = () => {
  navigator.clipboard.writeText(toCSS(current));
  toast('CSS variables copied!');
};
document.getElementById('saveKitBtn').onclick = async () => {
  const name = document.getElementById('kitName').value.trim();
  if (!name || !current.colors.length) return toast('Scan a page & enter a name');
  const { kits = [] } = await chrome.storage.local.get('kits');
  kits.unshift({ name, ...current });
  await chrome.storage.local.set({ kits });
  document.getElementById('kitName').value = '';
  toast('Kit saved!');
  loadKits();
};

render();
loadKits();