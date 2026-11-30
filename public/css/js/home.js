const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabButtons.forEach((b) => b.classList.remove('active'));
    tabPanels.forEach((p) => p.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(`tab-${target}`).classList.add('active');
  });
});

const starButtons = document.querySelectorAll('.star-btn');

starButtons.forEach((btn) => {
  btn.addEventListener('click', async () => {
    const id = btn.dataset.id;

    try {
      const response = await fetch(`/api/characters/${id}/favorite`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour');
      }

      const data = await response.json();
      btn.classList.toggle('is-favorite', data.favori);
      btn.textContent = data.favori ? '★' : '☆';
    } catch (error) {
      console.error(error);
      alert('Impossible de modifier le favori.');
    }
  });
});