/**
 * Upgraded Phase 4 ProjectDetailsPanel with:
 * - Main Features list
 * - Screenshots / Video Preview fallback
 * - Previous / Next Project navigation
 * - Safe external links (noopener noreferrer)
 */
let activeList = [];
let activeIndex = -1;
let currentPanel = null;

export function showProjectDetails(panelEl, project, projectList = []) {
  if (!panelEl || !project) return;
  currentPanel = panelEl;
  activeList = Array.isArray(projectList) && projectList.length > 0 ? projectList : [project];
  activeIndex = Math.max(
    0,
    activeList.findIndex((p) => p.id === project.id)
  );

  panelEl.style.setProperty('--accent-default', project.accent || '#3b82f6');

  const titleEl = panelEl.querySelector('#pd-title');
  const catEl = panelEl.querySelector('#pd-category');
  const descEl = panelEl.querySelector('#pd-description');
  const toolsEl = panelEl.querySelector('#pd-tools');
  const featuresEl = panelEl.querySelector('#pd-features');
  const mediaEl = panelEl.querySelector('#pd-media');
  const linksEl = panelEl.querySelector('#pd-links');
  const prevBtn = panelEl.querySelector('#pd-prev-btn');
  const nextBtn = panelEl.querySelector('#pd-next-btn');

  if (titleEl) titleEl.textContent = project.title;
  if (catEl) {
    const label = project.isSample ? `${project.category} · Sample Data` : project.category;
    catEl.textContent = project.featured ? `★ ${label}` : label;
  }
  if (descEl) descEl.textContent = project.description;

  if (toolsEl) {
    toolsEl.innerHTML = (project.tools || []).map((t) => `<span class="tool-chip">${t}</span>`).join('');
  }

  if (featuresEl) {
    if (Array.isArray(project.features) && project.features.length > 0) {
      featuresEl.innerHTML = project.features.map((f) => `<li>${f}</li>`).join('');
      featuresEl.hidden = false;
    } else {
      featuresEl.innerHTML = '';
      featuresEl.hidden = true;
    }
  }

  if (mediaEl) {
    if (project.videoUrl) {
      mediaEl.innerHTML = `<div class="pd-preview-note">Video Preview available: <a href="${project.videoUrl}" target="_blank" rel="noopener noreferrer">Open Video</a></div>`;
      mediaEl.hidden = false;
    } else if (Array.isArray(project.screenshots) && project.screenshots.length > 0) {
      mediaEl.innerHTML = project.screenshots
        .map((src) => `<img src="${src}" alt="${project.title} screenshot" loading="lazy" />`)
        .join('');
      mediaEl.hidden = false;
    } else {
      mediaEl.hidden = true;
    }
  }

  if (linksEl) {
    const liveBtn = project.liveUrl
      ? `<a class="card-action-btn" href="${project.liveUrl}" target="_blank" rel="noopener noreferrer">Live Demo</a>`
      : `<button class="card-action-btn is-disabled" type="button" disabled>Live Demo (Add URL)</button>`;
    const gitBtn = project.githubUrl
      ? `<a class="card-action-btn card-action-secondary" href="${project.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>`
      : `<button class="card-action-btn card-action-secondary is-disabled" type="button" disabled>GitHub (Add URL)</button>`;
    linksEl.innerHTML = liveBtn + gitBtn;
  }

  if (prevBtn && nextBtn) {
    const hasNav = activeList.length > 1;
    prevBtn.hidden = !hasNav;
    nextBtn.hidden = !hasNav;
    prevBtn.onclick = () => navigateRelative(-1);
    nextBtn.onclick = () => navigateRelative(1);
  }

  panelEl.hidden = false;
}

export function navigateRelative(step) {
  if (!currentPanel || activeList.length <= 1) return;
  activeIndex = (activeIndex + step + activeList.length) % activeList.length;
  showProjectDetails(currentPanel, activeList[activeIndex], activeList);
}

export function hideProjectDetails(panelEl) {
  if (panelEl) panelEl.hidden = true;
}
