/* =========================================================
   HelpDesk Pro - Knowledge Base & FAQ Management
   Data Alcott Systems | WD-CRM-004
   ========================================================= */
import {
  KB_CATEGORIES,
  initAppShell,
  getKBArticles,
  saveKBArticles,
  formatDate,
  escapeHTML,
  showToast,
  pushActivity,
} from './app.js';

const user = initAppShell({
  activePage: 'knowledge-base',
  pageTitle: 'Knowledge Base',
  breadcrumb: 'Self-Service / FAQ & Guides',
});

if (user) {
  initKnowledgeBase(user);
}

function initKnowledgeBase(currentUser) {
  const canManage = currentUser.role !== 'Customer';
  const addBtn = document.getElementById('addArticleBtn');
  if (!canManage && addBtn) addBtn.style.display = 'none';

  const searchEl = document.getElementById('kbSearchInput');
  const catFilterEl = document.getElementById('kbCategoryFilter');
  const kbGrid = document.getElementById('kbGrid');

  const catInputEl = document.getElementById('kbCategoryInput');
  KB_CATEGORIES.forEach((cat) => {
    catFilterEl.insertAdjacentHTML('beforeend', `<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`);
    catInputEl.insertAdjacentHTML('beforeend', `<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`);
  });

  const viewModal = document.getElementById('kbViewModal');
  const editModal = document.getElementById('kbEditModal');
  const editForm = document.getElementById('kbEditForm');
  let activeArticleId = null;

  // Check ?article=KB-101 from global search
  const params = new URLSearchParams(window.location.search);
  const preselectId = params.get('article');

  function openViewModal(articleId) {
    const art = getKBArticles().find((a) => a.id === articleId);
    if (!art) return;
    activeArticleId = art.id;
    document.getElementById('kbViewCategory').textContent = art.category;
    document.getElementById('kbViewTitle').textContent = art.title;
    document.getElementById('kbViewMeta').textContent = `By ${art.author} • Published ${formatDate(art.publishedDate)}`;
    document.getElementById('kbViewDesc').textContent = art.description;
    document.getElementById('kbViewContent').textContent = art.content || art.description;
    document.getElementById('kbHelpfulCount').textContent = art.helpful || 0;
    document.getElementById('kbNotHelpfulCount').textContent = art.notHelpful || 0;
    viewModal.classList.add('open');
  }

  function openEditModal(articleId = null) {
    if (articleId) {
      const art = getKBArticles().find((a) => a.id === articleId);
      if (!art) return;
      document.getElementById('kbEditModalTitle').textContent = 'Edit Knowledge Base Article';
      document.getElementById('kbArticleId').value = art.id;
      document.getElementById('kbTitleInput').value = art.title;
      document.getElementById('kbCategoryInput').value = art.category;
      document.getElementById('kbAuthorInput').value = art.author;
      document.getElementById('kbDescInput').value = art.description;
      document.getElementById('kbContentInput').value = art.content || art.description;
    } else {
      document.getElementById('kbEditModalTitle').textContent = 'Add Knowledge Base Article';
      document.getElementById('kbArticleId').value = '';
      editForm.reset();
      document.getElementById('kbAuthorInput').value = currentUser.name;
    }
    editModal.classList.add('open');
  }

  document.getElementById('closeKbViewModal')?.addEventListener('click', () => viewModal.classList.remove('open'));
  document.getElementById('closeKbEditModal')?.addEventListener('click', () => editModal.classList.remove('open'));
  document.getElementById('cancelKbEditModal')?.addEventListener('click', () => editModal.classList.remove('open'));
  addBtn?.addEventListener('click', () => openEditModal(null));

  document.getElementById('kbHelpfulBtn')?.addEventListener('click', () => {
    if (!activeArticleId) return;
    const articles = getKBArticles();
    const idx = articles.findIndex((a) => a.id === activeArticleId);
    if (idx !== -1) {
      articles[idx].helpful = (articles[idx].helpful || 0) + 1;
      saveKBArticles(articles);
      document.getElementById('kbHelpfulCount').textContent = articles[idx].helpful;
      showToast('Feedback Recorded', 'Marked article as helpful.', 'success');
      renderGrid();
    }
  });

  document.getElementById('kbNotHelpfulBtn')?.addEventListener('click', () => {
    if (!activeArticleId) return;
    const articles = getKBArticles();
    const idx = articles.findIndex((a) => a.id === activeArticleId);
    if (idx !== -1) {
      articles[idx].notHelpful = (articles[idx].notHelpful || 0) + 1;
      saveKBArticles(articles);
      document.getElementById('kbNotHelpfulCount').textContent = articles[idx].notHelpful;
      showToast('Feedback Recorded', 'Thank you for helping us improve this guide.', 'info');
      renderGrid();
    }
  });

  editForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('kbArticleId').value;
    const title = document.getElementById('kbTitleInput').value.trim();
    const category = document.getElementById('kbCategoryInput').value;
    const author = document.getElementById('kbAuthorInput').value.trim();
    const description = document.getElementById('kbDescInput').value.trim();
    const content = document.getElementById('kbContentInput').value.trim();

    if (!title || !description || !content) {
      showToast('Validation Error', 'Please fill out all required fields.', 'warning');
      return;
    }

    const articles = getKBArticles();
    if (id) {
      const idx = articles.findIndex((a) => a.id === id);
      if (idx !== -1) {
        articles[idx] = { ...articles[idx], title, category, author, description, content };
      }
      pushActivity(`KB article "${title}" updated`, 'fa-book');
      showToast('Article Updated', 'Knowledge Base article saved.', 'success');
    } else {
      const newId = `KB-${101 + articles.length + Math.floor(Math.random() * 10)}`;
      articles.unshift({
        id: newId,
        title,
        category,
        author,
        description,
        content,
        publishedDate: new Date().toISOString(),
        helpful: 0,
        notHelpful: 0,
      });
      pushActivity(`New KB article published: "${title}"`, 'fa-book-open');
      showToast('Article Published', 'New FAQ article added to Knowledge Base.', 'success');
    }

    saveKBArticles(articles);
    editModal.classList.remove('open');
    renderGrid();
  });

  function renderGrid() {
    const q = (searchEl.value || '').trim().toLowerCase();
    const cat = catFilterEl.value;
    const articles = getKBArticles().filter((a) => {
      const matchQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q);
      const matchCat = cat === 'All' || a.category === cat;
      return matchQ && matchCat;
    });

    if (!articles.length) {
      kbGrid.innerHTML = `<div class="card" style="grid-column:1/-1;padding:32px;text-align:center;" class="text-muted">No articles match your search.</div>`;
      return;
    }

    kbGrid.innerHTML = articles
      .map(
        (a) => `
      <article class="kb-card">
        <div class="flex-between mb-2">
          <span class="badge badge-purple">${escapeHTML(a.category)}</span>
          <span class="text-sm text-muted">${formatDate(a.publishedDate)}</span>
        </div>
        <h3>${escapeHTML(a.title)}</h3>
        <p>${escapeHTML(a.description)}</p>
        <div class="text-sm text-muted mb-3">
          <i class="fa-regular fa-user" style="margin-right:4px;"></i> ${escapeHTML(a.author)}
          &nbsp;•&nbsp;
          <i class="fa-regular fa-thumbs-up" style="color:var(--success);"></i> ${a.helpful || 0}
        </div>
        <div class="flex-between" style="margin-top:auto;padding-top:12px;border-top:1px solid var(--border-color);">
          <button class="btn btn-primary btn-sm view-kb-btn" data-id="${escapeHTML(a.id)}">
            Read Article
          </button>
          ${
            canManage
              ? `<div style="display:flex;gap:6px;">
                  <button class="btn btn-secondary btn-sm edit-kb-btn" data-id="${escapeHTML(a.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                  <button class="btn btn-danger btn-sm delete-kb-btn" data-id="${escapeHTML(a.id)}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                </div>`
              : ''
          }
        </div>
      </article>
    `
      )
      .join('');

    kbGrid.querySelectorAll('.view-kb-btn').forEach((btn) => {
      btn.addEventListener('click', () => openViewModal(btn.dataset.id));
    });
    kbGrid.querySelectorAll('.edit-kb-btn').forEach((btn) => {
      btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });
    kbGrid.querySelectorAll('.delete-kb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (!confirm('Delete this Knowledge Base article?')) return;
        saveKBArticles(getKBArticles().filter((a) => a.id !== id));
        showToast('Article Deleted', 'Article removed from Knowledge Base.', 'success');
        renderGrid();
      });
    });
  }

  searchEl?.addEventListener('input', renderGrid);
  catFilterEl?.addEventListener('change', renderGrid);
  renderGrid();

  if (preselectId) {
    openViewModal(preselectId);
  }
}
