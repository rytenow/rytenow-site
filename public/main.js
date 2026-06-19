/* ─── Config ──────────────────────────────────────────────────────────────── */
const GITHUB_USER = 'rytenow';
const REPOS_API   = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`;

/* ─── Nav: scroll shadow ──────────────────────────────────────────────────── */
const siteNav = document.getElementById('site-nav');
window.addEventListener('scroll', () => {
  siteNav.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

/* ─── Nav: active section highlight via IntersectionObserver ─────────────── */
const navLinks = document.querySelectorAll('.nav-links a');
const sections  = document.querySelectorAll('main section[id]');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(a =>
      a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`)
    );
  });
}, { rootMargin: `-${60}px 0px -55% 0px` });

sections.forEach(s => sectionObserver.observe(s));

/* ─── Nav: mobile hamburger ───────────────────────────────────────────────── */
const navToggle = document.getElementById('nav-toggle');
const navList   = document.getElementById('nav-links');

navToggle.addEventListener('click', () => {
  const open = navList.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});

navList.addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    navList.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});

/* ─── Repos ───────────────────────────────────────────────────────────────── */
const LANG_COLORS = {
  JavaScript: '#f7df1e', TypeScript: '#3178c6', Python:  '#3572a5',
  Java:       '#b07219', HTML:       '#e34c26', CSS:     '#563d7c',
  Go:         '#00add8', Rust:       '#dea584', Ruby:    '#701516',
  Swift:      '#f05138', Kotlin:     '#a97bff', 'C#':    '#178600',
  'C++':      '#f34b7d', C:          '#555555', Shell:   '#89e051',
  Dart:       '#00b4ab', PHP:        '#4f5d95', Vue:     '#41b883',
  Svelte:     '#ff3e00',
};

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}

function repoCard(repo) {
  const lang  = repo.language || '';
  const color = LANG_COLORS[lang] || '#94a3b8';
  const desc  = repo.description
    ? `<p class="repo-desc">${escHtml(repo.description)}</p>`
    : `<p class="repo-desc" style="font-style:italic;opacity:.7">No description.</p>`;

  return `
    <article class="card repo-card">
      <div class="card-body">
        <h3><a href="${escHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">${escHtml(repo.name)}</a></h3>
        ${desc}
      </div>
      <div class="repo-meta">
        ${lang ? `<span class="repo-lang"><span class="lang-dot" style="background:${color}"></span>${escHtml(lang)}</span>` : ''}
        <span>★ ${repo.stargazers_count}</span>
      </div>
    </article>`;
}

async function loadRepos() {
  const grid = document.getElementById('repos-grid');
  try {
    const res = await fetch(REPOS_API);
    if (!res.ok) throw new Error(`GitHub API: ${res.status}`);

    const all   = await res.json();
    const repos = all.filter(r => !r.fork);

    if (!repos.length) {
      grid.innerHTML = '<p class="repos-status">No public repositories yet.</p>';
      return;
    }

    grid.innerHTML = repos.map(repoCard).join('');
  } catch {
    grid.innerHTML = `
      <p class="repos-error">
        Couldn't load repositories.
        <a href="https://github.com/${GITHUB_USER}?tab=repositories" target="_blank" rel="noopener noreferrer">View on GitHub →</a>
      </p>`;
  }
}

loadRepos();
