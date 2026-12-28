/**
 * Reusable ProjectGallery UI component displayed inside a house interior.
 */
export function renderProjectGallery(container, projects, onSelectProject) {
  if (!container) return;
  container.innerHTML = '';

  projects.forEach((project) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'gallery-item';
    card.style.setProperty('--item-accent', project.accent);
    card.innerHTML = `
      <span class="gallery-dot" aria-hidden="true"></span>
      <span class="gallery-meta">
        <strong>${project.title}</strong>
        <small>${project.tools.slice(0, 3).join(' · ')}</small>
      </span>
      <span class="gallery-view">Details →</span>
    `;
    card.addEventListener('click', () => onSelectProject(project));
    container.appendChild(card);
  });
}
