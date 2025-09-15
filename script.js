(function() {
  const docEl = document.documentElement;
  const THEME_KEY = 'preferred-theme';
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') docEl.setAttribute('data-theme', 'dark');

  const toggle = document.createElement('button');
  toggle.id = 'theme-toggle';
  toggle.type = 'button';
  function setToggleLabel() {
    toggle.textContent = docEl.getAttribute('data-theme') === 'dark' ? '☀️ Light' : '🌙 Dark';
    toggle.setAttribute('aria-label', 'Toggle color theme');
  }
  setToggleLabel();
  toggle.addEventListener('click', function() {
    const isDark = docEl.getAttribute('data-theme') === 'dark';
    if (isDark) {
      docEl.removeAttribute('data-theme');
      localStorage.setItem(THEME_KEY, 'light');
    } else {
      docEl.setAttribute('data-theme', 'dark');
      localStorage.setItem(THEME_KEY, 'dark');
    }
    setToggleLabel();
  });
  document.body.appendChild(toggle);

  const toTop = document.createElement('button');
  toTop.id = 'backToTop';
  toTop.type = 'button';
  toTop.title = 'Back to top';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '↑';
  toTop.addEventListener('click', function() { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(toTop);
  window.addEventListener('scroll', function() {
    if (window.scrollY > 300) { toTop.classList.add('show'); } else { toTop.classList.remove('show'); }
  });

  (function updateYear() {
    var yearEl = document.getElementById('year');
    if (yearEl) { yearEl.textContent = new Date().getFullYear(); }
  })();

  (function enableLazyLoad() {
    var images = document.querySelectorAll('img');
    images.forEach(function(img) {
      if (!img.hasAttribute('loading')) { img.setAttribute('loading', 'lazy'); }
      if (!img.hasAttribute('decoding')) { img.setAttribute('decoding', 'async'); }
    });
  })();

  (function highlightActiveNav() {
    var sectionIds = ['about', 'projects', 'skills', 'contact'];
    var sections = sectionIds
      .map(function(id) { var el = document.getElementById(id); return el ? el : null; })
      .filter(Boolean);
    var links = Array.from(document.querySelectorAll('nav a'));
    if (!('IntersectionObserver' in window) || sections.length === 0) return;
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          links.forEach(function(a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.25, 0.5, 1] });
    sections.forEach(function(sec) { observer.observe(sec); });
  })();

  (function makeProjectsInteractive() {
    var projects = [
      {
        title: 'Project A',
        description: 'A simple landing page using only HTML and CSS.',
        longDescription: 'This project demonstrates clean HTML structure and modern CSS techniques. Built with semantic HTML5 elements and responsive design principles. Features include mobile-first approach, accessibility considerations, and smooth animations.',
        image: 'screenshot-project-a.png',
        link: 'http://localhost/BRGY_ATTENDANCE/',
        tags: ['HTML5', 'CSS3', 'Responsive Design', 'Accessibility']
      },
      {
        title: 'Project B',
        description: 'A responsive portfolio layout with flexbox.',
        longDescription: 'A comprehensive portfolio website showcasing responsive design skills. Utilizes CSS Grid and Flexbox for complex layouts. Includes interactive elements, smooth scrolling, and optimized performance.',
        image: 'project-b.png',
        link: '#',
        tags: ['CSS Grid', 'Flexbox', 'JavaScript', 'Performance']
      },
      {
        title: 'Project C',
        description: 'A clean contact page with form styles.',
        longDescription: 'A contact page with custom form styling and validation. Features include client-side validation, accessibility features, and modern form design patterns.',
        image: 'project-c.png',
        link: '#',
        tags: ['Forms', 'Validation', 'UX Design', 'Accessibility']
      }
    ];

    function createModal(project) {
      var modal = document.createElement('div');
      modal.className = 'project-modal';
      modal.innerHTML = 
        '<div class="modal-content">' +
          '<div class="modal-header">' +
            '<h3>' + project.title + '</h3>' +
            '<button class="modal-close" aria-label="Close modal">&times;</button>' +
          '</div>' +
          '<div class="modal-body">' +
            '<img src="' + project.image + '" alt="' + project.title + '" class="modal-image">' +
            '<p>' + project.longDescription + '</p>' +
            '<div class="project-tags">' +
              project.tags.map(function(tag) { return '<span class="project-tag">' + tag + '</span>'; }).join('') +
            '</div>' +
            '<div class="modal-actions">' +
              '<a href="' + project.link + '" class="btn" target="_blank" rel="noopener">View Project</a>' +
              '<button class="btn btn-outline modal-close">Close</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      
      document.body.appendChild(modal);
      
      function closeModal() {
        modal.classList.remove('show');
        setTimeout(function() { document.body.removeChild(modal); }, 300);
      }
      
      modal.querySelectorAll('.modal-close').forEach(function(btn) {
        btn.addEventListener('click', closeModal);
      });
      
      modal.addEventListener('click', function(e) {
        if (e.target === modal) closeModal();
      });
      
      setTimeout(function() { modal.classList.add('show'); }, 10);
    }

    var cards = document.querySelectorAll('.card');
    cards.forEach(function(card, index) {
      if (projects[index]) {
        card.addEventListener('click', function() {
          createModal(projects[index]);
        });
        
        // Add keyboard support
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', 'View details for ' + projects[index].title);
        
        card.addEventListener('keydown', function(e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            createModal(projects[index]);
          }
        });
      }
    });
  })();

  // About section inline editing with Save/Toggle and persistence
  (function enableAboutEditing() {
    var editBtn = document.getElementById('about-edit');
    var p1 = document.getElementById('about-p1');
    var p2 = document.getElementById('about-p2');
    var ABOUT_KEY = 'about-content';

    if (!editBtn || !p1 || !p2) return;

    // Load saved content if present
    try {
      var saved = localStorage.getItem(ABOUT_KEY);
      if (saved) {
        var data = JSON.parse(saved);
        if (data && typeof data.p1 === 'string') p1.innerHTML = data.p1;
        if (data && typeof data.p2 === 'string') p2.innerHTML = data.p2;
      }
    } catch (e) { /* noop */ }

    function setEditing(isEditing) {
      [p1, p2].forEach(function(el) { el.setAttribute('contenteditable', isEditing ? 'true' : 'false'); });
      editBtn.textContent = isEditing ? 'Save' : 'Edit';
      editBtn.setAttribute('aria-pressed', isEditing ? 'true' : 'false');
      if (isEditing) { p1.focus(); }
    }

    function saveContent() {
      var data = { p1: p1.innerHTML, p2: p2.innerHTML };
      try { localStorage.setItem(ABOUT_KEY, JSON.stringify(data)); } catch (e) { /* noop */ }
    }

    var editing = false;
    setEditing(false);

    editBtn.addEventListener('click', function() {
      editing = !editing;
      if (!editing) { saveContent(); }
      setEditing(editing);
    });

    // Save with Ctrl+S while editing
    document.addEventListener('keydown', function(e) {
      if (editing && (e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        editing = false;
        saveContent();
        setEditing(false);
      }
    });
  })();
})();
