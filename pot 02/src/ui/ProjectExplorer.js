import { CATEGORIES, filterProjects, getAllTechnologies } from '../data/projects.js';

/**
 * Dynamic, accessible 2D Portfolio Explorer with Search, Category Filter,
 * Technology Filter, Featured Toggle, Sorting, Clear Filters, and Empty State.
 */
export function createProjectExplorer({ container, onSelectProject, onClose }) {
  const state = {
    query: '',
    category: 'All',
    tech: 'All',
    featuredOnly: false,
    sortBy: 'newest',
  };

  let currentResults = [];

  container.innerHTML = `
    <div class="explorer-shell" role="dialog" aria-modal="true" aria-labelledby="explorer-title">
      <div class="explorer-header">
        <div>
          <h2 id="explorer-title">All Projects</h2>
          <p class="explorer-sub">Search &amp; filter across all five project houses (sample data ready to replace)</p>
        </div>
        <button type="button" class="card-close" id="explorer-close-btn" aria-label="Close project explorer">×</button>
      </div>

      <div class="explorer-controls">
        <input
          type="search"
          id="explorer-search"
          class="explorer-input"
          placeholder="Search projects by title or tool..."
          aria-label="Search projects"
        />
        <select id="explorer-tech" class="explorer-select" aria-label="Filter by technology">
          <option value="All">All Tools</option>
          ${getAllTechnologies().map((t) => `<option value="${t}">${t}</option>`).join('')}
        </select>
        <select id="explorer-sort" class="explorer-select" aria-label="Sort projects">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title A–Z</option>
        </select>
        <label class="explorer-check">
          <input type="checkbox" id="explorer-featured" />
          <span>Featured</span>
        </label>
        <button type="button" id="explorer-clear-btn" class="j-btn">Clear</button>
      </div>

      <div class="explorer-cats" id="explorer-cats" role="tablist" aria-label="Filter by category">
        ${['All', ...CATEGORIES]
          .map(
            (cat) =>
              `<button type="button" class="cat-pill ${cat === 'All' ? 'is-active' : ''}" data-cat="${cat}">${cat}</button>`
          )
          .join('')}
      </div>

      <div class="explorer-grid" id="explorer-grid"></div>
    </div>
  `;

  const closeBtn = container.querySelector('#explorer-close-btn');
  const searchInput = container.querySelector('#explorer-search');
  const techSelect = container.querySelector('#explorer-tech');
  const sortSelect = container.querySelector('#explorer-sort');
  const featuredCheck = container.querySelector('#explorer-featured');
  const clearBtn = container.querySelector('#explorer-clear-btn');
  const catsWrap = container.querySelector('#explorer-cats');
  const grid = container.querySelector('#explorer-grid');

  function render() {
    currentResults = filterProjects(state);
    if (currentResults.length === 0) {
      grid.innerHTML = `
        <div class="explorer-empty">
          <p>No matching projects found.</p>
          <button type="button" class="j-btn j-btn-primary" id="empty-clear-btn">Clear Filters</button>
        </div>
      `;
      const btn = grid.querySelector('#empty-clear-btn');
      if (btn) btn.addEventListener('click', clearFilters);
      return;
    }

    grid.innerHTML = currentResults
      .map(
        (p) => `
        <article class="explorer-card" style="--item-accent: ${p.accent}">
          <div class="explorer-card-top">
            <span class="explorer-card-cat">${p.category}</span>
            ${p.featured ? '<span class="featured-badge">★ Featured</span>' : ''}
          </div>
          <h3>${p.title}</h3>
          <p>${p.shortDescription || p.description}</p>
          <div class="pd-tools">
            ${p.tools.slice(0, 3).map((t) => `<span class="tool-chip">${t}</span>`).join('')}
          </div>
          <div class="explorer-card-footer">
            <span class="phase-note">${p.isSample ? 'Sample' : p.status}</span>
            <button type="button" class="card-action-btn explorer-view-btn" data-id="${p.id}">View Details</button>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('.explorer-view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = currentResults.find((x) => x.id === btn.dataset.id);
        if (proj && onSelectProject) onSelectProject(proj, currentResults);
      });
    });
  }

  function clearFilters() {
    state.query = '';
    state.category = 'All';
    state.tech = 'All';
    state.featuredOnly = false;
    state.sortBy = 'newest';
    searchInput.value = '';
    techSelect.value = 'All';
    sortSelect.value = 'newest';
    featuredCheck.checked = false;
    catsWrap.querySelectorAll('.cat-pill').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.cat === 'All');
    });
    render();
  }

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    render();
  });
  techSelect.addEventListener('change', () => {
    state.tech = techSelect.value;
    render();
  });
  sortSelect.addEventListener('change', () => {
    state.sortBy = sortSelect.value;
    render();
  });
  featuredCheck.addEventListener('change', () => {
    state.featuredOnly = featuredCheck.checked;
    render();
  });
  clearBtn.addEventListener('click', clearFilters);
  catsWrap.querySelectorAll('.cat-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.category = pill.dataset.cat;
      catsWrap.querySelectorAll('.cat-pill').forEach((b) => b.classList.toggle('is-active', b === pill));
      render();
    });
  });

  closeBtn.addEventListener('click', () => {
    container.hidden = true;
    if (onClose) onClose();
  });

  return {
    open() {
      render();
      container.hidden = false;
      searchInput.focus();
    },
    close() {
      container.hidden = true;
    },
    getCurrentResults: () => currentResults,
  };
}
