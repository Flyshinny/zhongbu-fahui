(function () {
  'use strict';
  var CFG = window.FAHUI_CONFIG || {};
  var TITLE = CFG.siteTitle || '基礎忠恕中部道親聯合法會';
  var CACHE_KEY = 'fahui-data-v1';
  var app = document.getElementById('app');
  var DATA = null, YEAR = null, DEMO = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function zh(n) {
    if (n <= 10) return NUM[n] || String(n);
    if (n < 20) return '十' + NUM[n - 10];
    if (n < 100) return NUM[Math.floor(n / 10)] + '十' + (NUM[n % 10] || '');
    return String(n);
  }

  /* ---------- 吉祥物 ---------- */
  var MASCOTS = ['quan', 'zhen', 'zhong', 'rui', 'shu'];
  var MASCOT_NAMES = { quan: '全全', zhen: '真真', zhong: '忠忠', rui: '瑞瑞', shu: '恕恕' };
  function mascot(name, pose, cls) {
    return '<img class="mascot ' + (cls || '') + '" src="mascots/' + name + '_' + pose + '.webp" alt="' + MASCOT_NAMES[name] + '">';
  }
  function mascotByIndex(i, pose, cls) { return mascot(MASCOTS[i % 5], pose, cls); }

  /* ---------- 圖片與嵌入網址 ---------- */
  function demoImg(id, w) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
    var hue = 20 + (h % 30);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + hue + ',45%,' + (70 + h % 12) + '%)"/>' +
      '<stop offset="1" stop-color="hsl(' + (hue + 10) + ',40%,' + (45 + h % 15) + '%)"/></linearGradient></defs>' +
      '<rect width="800" height="560" fill="url(#g)"/><text x="400" y="300" font-size="44" text-anchor="middle" fill="rgba(255,255,255,.85)" font-family="sans-serif">範例照片</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function img(id, w) {
    if (!id) return '';
    if (id.indexOf('demo:') === 0) return demoImg(id, w);
    return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w;
  }
  function imgTag(id, w, alt) {
    return '<img loading="lazy" src="' + img(id, w) + '" data-id="' + esc(id) + '" data-w="' + w + '" alt="' + esc(alt || '') + '">';
  }
  // 縮圖讀取失敗時，改用另一個 Google 圖片網址再試一次
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t.tagName === 'IMG' && t.dataset.id && !t.dataset.retry && t.dataset.id.indexOf('demo:') !== 0) {
      t.dataset.retry = '1';
      t.src = 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(t.dataset.id) + '=w' + (t.dataset.w || 800);
    }
  }, true);

  function viewUrl(f) {
    if (f.mime === 'application/vnd.google-apps.presentation') return 'https://docs.google.com/presentation/d/' + f.id + '/edit?usp=sharing';
    return 'https://drive.google.com/file/d/' + f.id + '/view';
  }
  function previewUrl(f) {
    if (f.mime === 'application/vnd.google-apps.presentation') return 'https://docs.google.com/presentation/d/' + f.id + '/embed';
    return 'https://drive.google.com/file/d/' + f.id + '/preview';
  }
  function downloadUrl(f) {
    if (f.mime === 'application/vnd.google-apps.presentation') return 'https://docs.google.com/presentation/d/' + f.id + '/export/pdf';
    return 'https://drive.google.com/uc?export=download&id=' + f.id;
  }
  function videoEmbed(v) {
    if (v.type === 'drive') return 'https://drive.google.com/file/d/' + v.id + '/preview';
    var u = v.url || String(v);
    var yt = u.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    if (yt) return 'https://www.youtube-nocookie.com/embed/' + yt[1];
    var d = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
    if (d) return 'https://drive.google.com/file/d/' + d[1] + '/preview';
    return null;
  }
  function videoBlock(v) {
    var src = videoEmbed(v);
    if (!src) return '<p><a class="btn" href="' + esc(v.url) + '" target="_blank" rel="noopener">開啟影片連結</a></p>';
    return '<div class="video"><iframe src="' + esc(src) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
  }

  /* ---------- 資料讀取 ---------- */
  function load() {
    if (!CFG.scriptUrl) {
      DEMO = true;
      DATA = window.FAHUI_DEMO;
      render();
      return;
    }
    var cached = null;
    try { cached = localStorage.getItem(CACHE_KEY); } catch (e) {}
    if (cached) {
      try { DATA = JSON.parse(cached); render(); } catch (e) { DATA = null; }
    }
    fetch(CFG.scriptUrl).then(function (r) { return r.json(); }).then(function (j) {
      var s = JSON.stringify(j);
      if (s !== cached) {
        try { localStorage.setItem(CACHE_KEY, s); } catch (e) {}
        DATA = j;
        render();
      }
    }).catch(function () {
      if (!DATA) app.innerHTML = '<div class="loading">' + mascot('zhong', 'pray', 'm-mid') + '資料暫時讀不到，請稍後重新整理。</div>';
    });
  }

  /* ---------- 畫面 ---------- */
  function field(info, re) {
    if (!info || !info.fields) return '';
    for (var i = 0; i < info.fields.length; i++) if (re.test(info.fields[i].key)) return info.fields[i].value;
    return '';
  }
  function coverOf(y) {
    if (y.cover) return y.cover;
    if (y.gallery && y.gallery[0]) return y.gallery[0].id;
    for (var i = 0; i < (y.courses || []).length; i++) if (y.courses[i].photos[0]) return y.courses[i].photos[0].id;
    return null;
  }
  function photoCount(y) {
    var n = (y.gallery || []).length;
    (y.courses || []).forEach(function (c) { n += c.photos.length; });
    return n;
  }

  function render() {
    var q = new URLSearchParams(location.search).get('y');
    YEAR = null;
    if (q && DATA) DATA.years.forEach(function (y) { if (y.year === q) YEAR = y; });
    if (YEAR) renderYear(YEAR); else renderHome();
  }

  function demoBanner() {
    return DEMO ? '<div class="demo-banner">目前顯示的是<b>範例資料</b>。完成雲端設定後，會自動換成真實內容。</div>' : '';
  }

  function renderHome() {
    document.title = TITLE;
    var years = (DATA && DATA.years) || [];
    var cards = years.map(function (y, i) {
      var c = coverOf(y);
      var date = field(y.info, /日期/);
      return '<a class="year-card" href="?y=' + esc(y.year) + '" data-nav>' +
        '<div class="year-cover">' + (c ? imgTag(c, 800, y.name) : '<div class="no-cover">' + mascotByIndex(i, 'smile', 'm-cover') + '</div>') +
        (i === 0 ? '<span class="tag">最新</span>' : '') + '</div>' +
        '<div class="year-meta"><div class="year-name">' + esc(y.year) + '<small>年</small></div>' +
        (date ? '<div class="year-date">' + esc(date) + '</div>' : '') +
        '<div class="year-stat">' + y.courses.length + ' 堂課・' + photoCount(y) + ' 張照片</div></div></a>';
    }).join('');
    app.innerHTML = demoBanner() +
      '<header class="hero home-hero"><div class="hero-inner">' +
      '<p class="eyebrow">歷年法會資料</p><h1>' + esc(TITLE) + '</h1>' +
      '<p class="sub">請選擇要查看的年份</p>' +
      '<div class="mascot-row">' + MASCOTS.map(function (n) { return mascot(n, 'wave', 'm-hero'); }).join('') + '</div>' +
      '</div></header>' +
      '<section class="wrap"><div class="year-grid">' + (cards || '<p class="empty">' + mascot('zhong', 'pray', 'm-mid') + '法會資料整理中，敬請期待。</p>') + '</div></section>' +
      footer();
  }

  function renderYear(y) {
    document.title = y.year + '年 ' + TITLE;
    galleryShown = GALLERY_STEP;
    var c = coverOf(y);
    var date = field(y.info, /日期/), place = field(y.info, /地點/);
    var options = DATA.years.map(function (o) {
      return '<option value="' + esc(o.year) + '"' + (o.year === y.year ? ' selected' : '') + '>' + esc(o.year) + '年</option>';
    }).join('');
    var hasInfo = y.info && (y.info.fields.length || y.info.schedule.length || y.info.videos.length || y.info.desc);

    app.innerHTML = demoBanner() +
      '<div class="topbar"><a href="./" data-nav class="back">‹ 歷年總覽</a>' +
      '<label class="year-select">年份 <select id="year-select">' + options + '</select></label></div>' +
      (c ? '<div class="cover-banner">' + imgTag(c, 1600, y.name + ' 封面') + '</div>' : '') +
      '<header class="hero year-hero' + (c ? ' compact' : '') + '">' +
      '<div class="hero-inner"><p class="eyebrow">民國 ' + esc(y.year) + ' 年</p><h1>' + esc(TITLE) + '</h1>' +
      (date ? '<p class="sub">' + esc(date) + '</p>' : '') + (place ? '<p class="sub">' + esc(place) + '</p>' : '') +
      '</div></header>' +
      '<nav class="tabs">' + (hasInfo ? '<a href="#info">法會資訊</a>' : '') +
      (y.courses.length ? '<a href="#courses">課程分享</a>' : '') +
      (y.gallery.length ? '<a href="#gallery">精彩花絮</a>' : '') + '</nav>' +
      (hasInfo ? infoSection(y.info) : '') +
      (y.courses.length ? coursesSection(y) : '') +
      (y.gallery.length ? gallerySection(y) : '') +
      (!hasInfo && !y.courses.length && !y.gallery.length ? '<p class="empty wrap">' + mascot('zhong', 'pray', 'm-mid') + '這一年的資料還在整理中。</p>' : '') +
      footer();

    document.getElementById('year-select').addEventListener('change', function () {
      go('?y=' + encodeURIComponent(this.value));
    });
  }

  function infoSection(info) {
    var addr = field(info, /地址/) || field(info, /地點/);
    var rows = info.fields.map(function (f) {
      return '<div class="info-row"><dt>' + esc(f.key) + '</dt><dd>' + esc(f.value) + '</dd></div>';
    }).join('');
    var map = addr ? '<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(addr) + '">📍 開啟地圖導航</a>' : '';
    var sched = info.schedule.map(function (d) {
      return '<div class="day">' + (d.day ? '<h4>' + esc(d.day) + '</h4>' : '') + '<ol class="timeline">' +
        d.items.map(function (it) {
          return '<li><span class="time">' + esc(it.time) + '</span><span>' + esc(it.text) + '</span></li>';
        }).join('') + '</ol></div>';
    }).join('');
    var vids = info.videos.map(function (u) { return videoBlock({ type: 'url', url: u }); }).join('');
    return '<section id="info" class="wrap section"><h2>' + mascot('rui', 'wave', 'm-h2') + '法會資訊</h2>' +
      (rows ? '<dl class="info-list">' + rows + '</dl>' : '') + map +
      (info.desc ? '<p class="desc">' + esc(info.desc).replace(/\n/g, '<br>') + '</p>' : '') +
      (vids ? '<h3>' + mascot('zhen', 'like', 'm-h3') + '回顧影片</h3>' + vids : '') +
      (sched ? '<h3>' + mascot('zhong', 'pray', 'm-h3') + '法會流程</h3><div class="days">' + sched + '</div>' : '') + '</section>';
  }

  function coursesSection(y) {
    var cards = y.courses.map(function (c, i) {
      var thumb = c.photos[0] ? imgTag(c.photos[0].id, 800, c.title) : '<div class="no-cover small">' + mascotByIndex(c.order - 1, 'read', 'm-cover') + '</div>';
      var btns = '';
      if (c.slides.length) btns += '<button class="btn" data-act="slides" data-i="' + i + '">📖 投影片</button>';
      if (c.photos.length) btns += '<button class="btn" data-act="photos" data-i="' + i + '">📷 照片 ' + c.photos.length + '</button>';
      if (c.videos.length) btns += '<button class="btn" data-act="videos" data-i="' + i + '">▶ 影片</button>';
      return '<article class="course"><div class="course-thumb">' + thumb + '<span class="badge">第' + zh(c.order) + '堂</span></div>' +
        '<div class="course-body"><h3>' + esc(c.title) + '</h3>' +
        (c.teacher ? '<p class="teacher">講師：' + esc(c.teacher) + '</p>' : '') +
        (c.desc ? '<p class="desc">' + esc(c.desc) + '</p>' : '') +
        '<div class="btns">' + (btns || '<span class="muted">資料整理中</span>') + '</div></div></article>';
    }).join('');
    return '<section id="courses" class="wrap section"><h2>' + mascot('quan', 'read', 'm-h2') + '課程分享</h2><div class="course-grid">' + cards + '</div></section>';
  }

  var GALLERY_STEP = 24;
  function gallerySection(y) {
    return '<section id="gallery" class="wrap section"><h2>' + mascot('shu', 'cheer', 'm-h2') + '精彩花絮</h2>' +
      '<div class="photo-grid" id="gallery-grid">' + photoItems(y.gallery, 0, GALLERY_STEP, 'gallery') + '</div>' +
      (y.gallery.length > GALLERY_STEP ? '<div class="center"><button class="btn" data-act="more">看更多照片</button></div>' : '') +
      '</section>';
  }
  function photoItems(list, from, to, src) {
    return list.slice(from, to).map(function (p, k) {
      return '<button class="photo" data-act="lb" data-src="' + src + '" data-k="' + (from + k) + '">' + imgTag(p.id, 600, p.name) + '</button>';
    }).join('');
  }

  function footer() {
    var t = DATA && DATA.updated ? new Date(DATA.updated) : null;
    return '<footer class="foot"><div class="mascot-row foot-row">' +
      MASCOTS.map(function (n) { return mascot(n, 'love', 'm-foot'); }).join('') + '</div>' + esc(TITLE) + (t ? '<br><small>資料更新：' + t.toLocaleString('zh-TW') + '</small>' : '') + '</footer>';
  }

  /* ---------- 彈出視窗 ---------- */
  var modal = document.getElementById('modal');
  var modalBody = document.getElementById('modal-body');
  var CURRENT_PHOTOS = [];
  function openModal(title, html) {
    document.getElementById('modal-title').textContent = title;
    modalBody.innerHTML = html;
    modal.hidden = false;
    document.body.classList.add('locked');
  }
  function closeModal() {
    modal.hidden = true;
    modalBody.innerHTML = '';
    document.body.classList.remove('locked');
  }

  function slidesHtml(c, idx) {
    var f = c.slides[idx];
    var tabs = c.slides.length > 1 ? '<div class="slide-tabs">' + c.slides.map(function (s, k) {
      return '<button class="chip' + (k === idx ? ' on' : '') + '" data-act="slide-tab" data-k="' + k + '">' + esc(s.name.replace(/\.[^.]+$/, '')) + '</button>';
    }).join('') + '</div>' : '';
    var frame = f.id.indexOf('demo:') === 0
      ? '<div class="demo-slide">範例：這裡會顯示投影片，可以直接上下翻頁。</div>'
      : '<div class="slide-frame"><iframe src="' + previewUrl(f) + '" allow="autoplay; fullscreen" allowfullscreen></iframe></div>';
    var acts = f.id.indexOf('demo:') === 0 ? '' :
      '<div class="btns"><a class="btn" target="_blank" rel="noopener" href="' + viewUrl(f) + '">⛶ 全螢幕開啟</a>' +
      '<a class="btn" target="_blank" rel="noopener" href="' + downloadUrl(f) + '">⬇ 下載</a></div>';
    return tabs + frame + acts;
  }

  /* ---------- 燈箱 ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var LB = { list: [], k: 0 };
  function openLb(list, k) {
    LB.list = list; LB.k = k;
    lb.hidden = false;
    document.body.classList.add('locked');
    showLb();
  }
  function showLb() {
    var p = LB.list[LB.k];
    lbImg.removeAttribute('data-retry');
    lbImg.dataset.id = p.id;
    lbImg.dataset.w = 2000;
    lbImg.src = img(p.id, 2000);
    document.getElementById('lb-count').textContent = (LB.k + 1) + ' / ' + LB.list.length;
    var orig = document.getElementById('lb-orig');
    if (p.id.indexOf('demo:') === 0) orig.hidden = true;
    else { orig.hidden = false; orig.href = 'https://drive.google.com/file/d/' + p.id + '/view'; }
  }
  function stepLb(d) {
    LB.k = (LB.k + d + LB.list.length) % LB.list.length;
    showLb();
  }
  function closeLb() {
    lb.hidden = true;
    lbImg.src = '';
    if (modal.hidden) document.body.classList.remove('locked');
  }
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx == null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
    tx = null;
  });

  /* ---------- 事件 ---------- */
  function go(url) {
    history.pushState(null, '', url);
    render();
    window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', render);

  var galleryShown = GALLERY_STEP;
  document.addEventListener('click', function (e) {
    var nav = e.target.closest('a[data-nav]');
    if (nav) { e.preventDefault(); galleryShown = GALLERY_STEP; go(nav.getAttribute('href')); return; }
    if (e.target.closest('[data-close]') || e.target === modal) { closeModal(); return; }
    if (e.target.closest('[data-lb-close]') || e.target === lb) { closeLb(); return; }
    var lbNav = e.target.closest('[data-lb]');
    if (lbNav) { stepLb(Number(lbNav.dataset.lb)); return; }

    var a = e.target.closest('[data-act]');
    if (!a || !YEAR) return;
    var act = a.dataset.act;
    var c = YEAR.courses[Number(a.dataset.i)];
    var head = c ? '第' + zh(c.order) + '堂　' + c.title : '';
    if (act === 'slides') {
      openModal(head, slidesHtml(c, 0));
      modalBody.dataset.i = a.dataset.i;
    } else if (act === 'slide-tab') {
      var cc = YEAR.courses[Number(modalBody.dataset.i)];
      modalBody.innerHTML = slidesHtml(cc, Number(a.dataset.k));
    } else if (act === 'photos') {
      CURRENT_PHOTOS = c.photos;
      openModal(head, '<div class="photo-grid">' + photoItems(c.photos, 0, c.photos.length, 'modal') + '</div>');
    } else if (act === 'videos') {
      openModal(head, c.videos.map(videoBlock).join(''));
    } else if (act === 'lb') {
      openLb(a.dataset.src === 'gallery' ? YEAR.gallery : CURRENT_PHOTOS, Number(a.dataset.k));
    } else if (act === 'more') {
      var grid = document.getElementById('gallery-grid');
      grid.insertAdjacentHTML('beforeend', photoItems(YEAR.gallery, galleryShown, galleryShown + GALLERY_STEP, 'gallery'));
      galleryShown += GALLERY_STEP;
      if (galleryShown >= YEAR.gallery.length) a.remove();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.hidden) {
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowRight') stepLb(1);
      else if (e.key === 'ArrowLeft') stepLb(-1);
    } else if (!modal.hidden && e.key === 'Escape') closeModal();
  });

  load();
})();
