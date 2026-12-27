const data = JSON.parse(document.getElementById('data').textContent);
document.getElementById('lang').addEventListener('click', (e) => {
  try { localStorage.setItem('lang', e.currentTarget.lang); } catch { /* private mode */ }
});

// The page reads fine without WebGL: the 3D is an upgrade, loaded after the text.
const canvas = document.createElement('canvas');
if (canvas.getContext('webgl2')) {
  import('./world.js').then(({ start }) => start(data)).catch((e) => {
    document.documentElement.classList.remove('gl');
    document.getElementById('stage')?.remove();
    document.body.style.background = '';
    console.error(e);
  });
}
