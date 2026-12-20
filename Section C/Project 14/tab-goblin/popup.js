let keepIds = [];

async function refresh() {
  const store = await chrome.storage.local.get('keepIds');
  keepIds = store.keepIds || [];
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const asleep = tabs.filter(t => t.discarded).length;

  document.getElementById('count').textContent = `${tabs.length} open • ${asleep} asleep`;
  const mood = document.getElementById('mood'), emoji = document.getElementById('emoji');
  if (tabs.length >= 20) { mood.textContent = 'Goblin is starving! Feed me tabs!'; emoji.textContent = '👹'; }
  else if (tabs.length >= 10) { mood.textContent = 'Goblin is getting hungry.'; emoji.textContent = '😋'; }
  else { mood.textContent = 'Goblin is happy & full.'; emoji.textContent = '😴'; }

  const sorted = [...tabs].sort((a, b) => (a.lastAccessed || 0) - (b.lastAccessed || 0));
  document.getElementById('list').innerHTML = sorted.map(t => {
    const kept = keepIds.includes(t.id);
    const label = t.discarded ? '💤 ' : (kept ? '🔒 ' : '');
    return `<div class="tab">
      <span class="title" title="${t.title}">${label}${t.title}</span>
      <button class="sec" data-keep="${t.id}">${kept ? 'Unkeep' : 'Keep'}</button>
    </div>`;
  }).join('');

  document.querySelectorAll('[data-keep]').forEach(b => {
    b.onclick = async () => {
      const id = +b.dataset.keep;
      keepIds = keepIds.includes(id) ? keepIds.filter(x => x !== id) : [...keepIds, id];
      await chrome.storage.local.set({ keepIds });
      refresh();
    };
  });
}

document.getElementById('feedBtn').onclick = async () => {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  for (const t of tabs) {
    if (!t.active && !t.discarded && !t.pinned && !keepIds.includes(t.id) && t.url.startsWith('http')) {
      try { await chrome.tabs.discard(t.id); } catch {}
    }
  }
  refresh();
};

document.getElementById('saveBtn').onclick = async () => {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const urls = tabs.map(t => t.url).filter(u => u.startsWith('http'));
  await chrome.storage.local.set({ savedSession: urls });
  document.getElementById('mood').textContent = `Saved session (${urls.length} tabs)`;
};

document.getElementById('restoreBtn').onclick = async () => {
  const { savedSession = [] } = await chrome.storage.local.get('savedSession');
  for (const url of savedSession) chrome.tabs.create({ url });
};

refresh();