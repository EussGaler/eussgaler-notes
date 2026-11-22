(() => {
  'use strict';

  const content = document.getElementById('lesson-content');
  const root = document.querySelector('.annotated-note-root');
  if (!content || !root) return;

  const docId = root.dataset.documentId || location.pathname;
  const title = content.querySelector('h1')?.textContent?.trim() || document.title;
  const mode = root.dataset.readerMode || 'share'; // 'share' (online read-only) or 'offline' (downloaded editable HTML)
  const shareMode = mode === 'share';
  const baseUrl = (root.dataset.baseUrl || '.').replace(/\/+$/, '');
  const storageKey = 'eussgaler-offline-notes:v1:' + docId;

  const colors = ['yellow', 'blue', 'green', 'red'];
  const colorNames = { yellow: '黄色', blue: '蓝色', green: '绿色', red: '红色' };
  const excluded = '.katex-mathml,script,style,.toplink,.page-source,[data-note-ignore]';
  const supportsHighlights = Boolean(window.Highlight && CSS.highlights);

  let state = { version: 2, docId, title, notes: [], updatedAt: '' };
  let notes = [];
  let nodes = [];
  let nodeMap = new Map();
  let text = '';
  let chapters = [];
  let activeColor = 'yellow';
  let editorColor = 'yellow';
  let selectionAnchor = null;
  let editingId = null;
  let editorAnchor = null;
  let activeId = null;
  let isEditing = false;
  let dragging = false;
  let paintFrame = 0;
  let selectTimer = 0;
  let toastTimer = 0;
  let previewTimer = 0;
  const filters = { kind: 'all', chapter: 'all', color: 'all' };

  function el(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function btn(label, action, className = 'note-button') {
    const node = el('button', className, label);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function safeJson(value) {
    return JSON.stringify(value, null, 0)
      .replace(/&/g, '\\u0026')
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e');
  }

  function validNote(note) {
    return (
      note &&
      typeof note.id === 'string' &&
      typeof note.quote === 'string' &&
      note.quote.length > 0 &&
      typeof note.comment === 'string' &&
      colors.includes(note.color)
    );
  }

  function loadInitialState() {
    const embedded = document.getElementById('reading-annotations');
    if (embedded) {
      try {
        const parsed = JSON.parse(embedded.textContent || '{}');
        if (Array.isArray(parsed.notes)) state = { ...state, ...parsed };
      } catch (_) {}
    }
    if (!shareMode) {
      try {
        const cached = JSON.parse(localStorage.getItem(storageKey) || 'null');
        if (cached && cached.docId === docId && (cached.updatedAt || '') >= (state.updatedAt || '')) {
          state = { ...state, ...cached };
        }
      } catch (_) {}
    }
    notes = (state.notes || []).filter(validNote);
  }

  function persistOffline() {
    if (shareMode) return;
    state.notes = notes;
    state.updatedAt = new Date().toISOString();
    const scriptEl = document.getElementById('reading-annotations');
    if (scriptEl) scriptEl.textContent = safeJson(state);
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (_) {}
  }

  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3800);
  }

  function renderMarkdown(target, value) {
    if (window.ReadingNoteRenderer?.render) {
      window.ReadingNoteRenderer.render(target, value || '');
    } else {
      target.textContent = value || '';
    }
  }

  // Build UI portal
  const portal = el('div', 'note-ui');
  portal.dataset.noteIgnore = '';

  const toggle = btn(
    '批注 0',
    (event) => {
      event.stopPropagation();
      if (panel.hidden) openPanel();
      else closePanel();
    },
    'notes-toggle'
  );
  toggle.addEventListener('pointerup', (event) => event.stopPropagation());
  toggle.setAttribute('aria-controls', 'reading-notes-panel');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.title = '打开或关闭批注栏';

  const popup = el('div', 'selection-notes-toolbar');
  popup.hidden = true;
  popup.setAttribute('role', 'toolbar');
  popup.setAttribute('aria-label', '选中文字的标记与批注');
  popup.addEventListener('pointerdown', (e) => e.preventDefault());

  const colorBar = el('div', 'note-colors');
  const popupColors = [];
  colors.forEach((color) => {
    const b = btn('', () => { activeColor = color; syncColors(); }, 'note-swatch note-' + color);
    b.setAttribute('aria-label', colorNames[color]);
    b.title = colorNames[color];
    b.dataset.color = color;
    colorBar.append(b);
    popupColors.push(b);
  });
  popup.append(
    colorBar,
    btn('高亮', () => saveSelection('')),
    btn('批注', () => startEditor(null, selectionAnchor), 'note-button note-primary')
  );

  const panel = el('aside', 'reading-notes-panel');
  panel.id = 'reading-notes-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', '本篇批注');

  const header = el('div', 'notes-panel-header');
  header.append(el('h2', '', '本篇批注'), btn('关闭', closePanel));

  // Action bar: Online shows "下载离线可批注版 HTML"; Offline shows "保存更新后的 HTML" + JSON export/import
  const actionRow = el('div', 'note-download-row');
  let downloadOfflineBtn = null;
  if (shareMode) {
    downloadOfflineBtn = btn('下载离线可批注版 HTML', downloadOfflineEditableHTML, 'note-button note-primary note-download-btn');
    actionRow.append(downloadOfflineBtn);
  } else {
    const saveHtmlBtn = btn('保存为含最新批注的 HTML', saveUpdatedOfflineHTML, 'note-button note-primary note-download-btn');
    const transfers = el('div', 'note-transfers');
    const importInput = el('input');
    importInput.type = 'file';
    importInput.accept = '.json,application/json';
    importInput.hidden = true;
    importInput.addEventListener('change', async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        const incoming = Array.isArray(data.notes) ? data.notes : Array.isArray(data) ? data : null;
        if (!incoming) throw new Error('JSON 中未找到 notes 数组');
        notes = incoming.filter(validNote);
        persistOffline();
        render();
        notify('已导入 ' + notes.length + ' 条批注。');
      } catch (err) {
        notify(err.message || '批注 JSON 格式有误。');
      } finally {
        importInput.value = '';
      }
    });
    transfers.append(
      btn('导出批注 JSON', () => {
        const blob = new Blob([JSON.stringify({ ...state, notes }, null, 2)], { type: 'application/json' });
        triggerDownload(blob, sanitizeName(title) + '_批注.json');
        notify('已导出 ' + notes.length + ' 条批注。');
      }),
      btn('导入批注 JSON', () => importInput.click()),
      importInput
    );
    actionRow.append(saveHtmlBtn, transfers);
  }

  const help = el(
    'p',
    'note-help',
    shareMode
      ? '点击批注或“查看”可定位原文。需要新增或修改批注时，请下载离线可批注版 HTML。'
      : '选中正文文字即可高亮或添加批注，改动自动暂存在当前浏览器，点击上方按钮可保存为新的离线 HTML。支持 Markdown、$行内公式$ 与 $$独立公式$$。'
  );

  // Filters
  const filterControls = el('div', 'note-filters');
  filterControls.setAttribute('role', 'group');
  filterControls.setAttribute('aria-label', '筛选批注');

  function filterSelect(name, labelText, options) {
    const field = el('div', 'note-filter-field');
    const label = el('label', '', labelText);
    label.htmlFor = 'note-filter-' + name;
    const select = el('select');
    select.id = label.htmlFor;
    options.forEach(([value, textLabel]) => select.add(new Option(textLabel, value)));
    select.addEventListener('change', () => {
      filters[name] = select.value;
      refreshFilteredList();
    });
    field.append(label, select);
    filterControls.append(field);
    return select;
  }

  const kindFilter = filterSelect('kind', '类型', [['all', '全部类型'], ['highlight', '高亮'], ['comment', '文字批注']]);
  const chapterFilter = filterSelect('chapter', '章节', []);
  const colorFilter = filterSelect('color', '颜色', [['all', '全部颜色'], ...colors.map((c) => [c, colorNames[c]])]);
  const filterSummary = el('div', 'note-filter-summary');
  const filterCount = el('span', 'note-filter-count');
  filterCount.setAttribute('aria-live', 'polite');
  filterSummary.append(filterCount, btn('清除筛选', () => setFilters('all'), 'note-button note-filter-clear'));
  filterControls.append(filterSummary);

  // Selected note detail & offline editor
  const editor = el('form', 'note-editor');
  editor.hidden = true;
  const selectedContent = el('div', 'note-selected-content note-markdown');
  const editorFields = el('div', 'note-editor-fields');
  editorFields.hidden = true;
  const editorLabel = el('label', '', '批注内容');
  editorLabel.htmlFor = 'reading-note-text';
  const textarea = el('textarea');
  textarea.id = 'reading-note-text';
  textarea.rows = 5;
  textarea.placeholder = '写下你的理解、疑问或补充';

  const editorColors = el('div', 'note-colors');
  const editorSwatches = [];
  colors.forEach((color) => {
    const b = btn('', () => { editorColor = color; syncColors(); }, 'note-swatch note-' + color);
    b.setAttribute('aria-label', colorNames[color]);
    b.dataset.color = color;
    editorColors.append(b);
    editorSwatches.push(b);
  });

  const previewLabel = el('div', 'note-preview-label', '实时预览');
  const preview = el('div', 'note-preview note-markdown');
  editorFields.append(editorLabel, textarea, editorColors, previewLabel, preview);

  const editorActions = el('div', 'note-editor-actions');
  const saveButton = btn('编辑批注', () => (isEditing ? saveEditor() : startEditor(activeId)), 'note-button note-primary');
  const deleteButton = btn('删除批注', () => removeNote(activeId), 'note-button note-danger');
  const cancelButton = btn('取消', () => { resetEditor(); renderSelected(); }, 'note-button');
  deleteButton.hidden = true;
  cancelButton.hidden = true;
  editorActions.append(saveButton, deleteButton, cancelButton);
  editorActions.hidden = shareMode;

  editor.append(selectedContent, editorFields, editorActions);
  editor.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isEditing) saveEditor();
  });
  textarea.addEventListener('input', () => {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => renderMarkdown(preview, textarea.value), 100);
  });

  const list = el('div', 'reading-notes-list');
  const markers = el('div', 'reading-note-markers');
  const toast = el('div', 'reading-note-toast');
  toast.hidden = true;
  toast.setAttribute('role', 'status');

  panel.append(header, actionRow, help, filterControls, editor, list);
  portal.append(toggle, popup, panel, markers, toast);
  document.body.append(portal);

  // Text index & chapter mapping
  function buildIndex() {
    nodes = [];
    nodeMap = new Map();
    text = '';
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.textContent) return NodeFilter.FILTER_REJECT;
        return node.parentElement?.closest(excluded) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const start = text.length;
      text += node.textContent;
      const entry = { node, start, end: text.length };
      nodes.push(entry);
      nodeMap.set(node, entry);
    }
    buildChapters();
  }

  function buildChapters() {
    chapters = [{ id: 'intro', label: '导语与概述', start: 0, heading: null }];
    for (const h2 of content.querySelectorAll('h2')) {
      const label = h2.textContent.replace('回顶部 ↑', '').trim();
      const start = offsetAt(h2, 0);
      chapters.push({ id: h2.id || 'ch-' + chapters.length, label, start, heading: h2 });
    }
    chapterFilter.replaceChildren(new Option('全部章节', 'all'));
    for (const ch of chapters) {
      chapterFilter.add(new Option(ch.label, ch.id));
    }
    chapterFilter.value = filters.chapter;
  }

  function offsetAt(container, offset) {
    const found = nodeMap.get(container);
    if (found) return found.start + offset;
    const boundary = document.createRange();
    boundary.setStart(container, offset);
    boundary.collapse(true);
    let position = 0;
    for (const entry of nodes) {
      if (boundary.comparePoint(entry.node, entry.node.textContent.length) <= 0) position = entry.end;
      else break;
    }
    return position;
  }

  function rangeAt(start, end) {
    if (start < 0 || end <= start || end > text.length) return null;
    const first = nodes.find((item) => item.end > start);
    const last = nodes.find((item) => item.end >= end);
    if (!first || !last) return null;
    const range = document.createRange();
    range.setStart(first.node, start - first.start);
    range.setEnd(last.node, end - last.start);
    return range;
  }

  function resolve(note) {
    if (text.slice(note.start, note.end) === note.quote) {
      return { start: note.start, end: note.end };
    }
    let from = 0;
    let best = null;
    while (from < text.length) {
      const start = text.indexOf(note.quote, from);
      if (start < 0) break;
      const end = start + note.quote.length;
      let score = 0;
      const before = text.slice(Math.max(0, start - (note.prefix || '').length), start);
      const after = text.slice(end, end + (note.suffix || '').length);
      if (note.prefix && before === note.prefix) score += 4;
      if (note.suffix && after === note.suffix) score += 4;
      score -= Math.abs(start - (note.start || 0)) / Math.max(1, text.length);
      if (!best || score > best.score) best = { start, end, score };
      from = start + 1;
    }
    return best;
  }

  function chapterFor(note) {
    const anchor = resolve(note);
    if (anchor) {
      let chapter = chapters[0];
      for (const candidate of chapters) {
        if (candidate.start > anchor.start) break;
        chapter = candidate;
      }
      return chapter.id;
    }
    const number = note.section?.match(/^(\d+)(?:[.\s]|$)/)?.[1];
    return chapters.find((ch) => number && ch.label.match(/^(\d+)\s/)?.[1] === number)?.id || 'all';
  }

  function currentChapter() {
    let chapter = chapters[0];
    for (const candidate of chapters) {
      if (candidate.heading && !isInsideClosedDetails(candidate.heading) && candidate.heading.getBoundingClientRect().top <= 160) {
        chapter = candidate;
      }
    }
    return chapter.id;
  }

  function sectionFor(node) {
    let current = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    while (current && current !== content) {
      let previous = current.previousElementSibling;
      while (previous) {
        if (/^H[1-4]$/.test(previous.tagName)) return previous.textContent.replace('回顶部 ↑', '').trim();
        const headings = previous.querySelectorAll('h1,h2,h3,h4');
        if (headings.length) return headings[headings.length - 1].textContent.replace('回顶部 ↑', '').trim();
        previous = previous.previousElementSibling;
      }
      current = current.parentElement;
    }
    return title;
  }

  function isInsideClosedDetails(node) {
    for (let parent = node.parentElement; parent && parent !== content; parent = parent.parentElement) {
      if (parent.tagName !== 'DETAILS' || parent.open) continue;
      const summary = [...parent.children].find((child) => child.tagName === 'SUMMARY');
      if (!summary?.contains(node)) return true;
    }
    return false;
  }

  function revealDetails(node) {
    for (let parent = node.parentElement; parent && parent !== content; parent = parent.parentElement) {
      if (parent.tagName === 'DETAILS' && !parent.open) parent.open = true;
    }
  }

  function matchesFilters(note, chapter = chapterFor(note)) {
    const kind = note.comment.trim() ? 'comment' : 'highlight';
    return (
      (filters.kind === 'all' || filters.kind === kind) &&
      (filters.chapter === 'all' || filters.chapter === chapter) &&
      (filters.color === 'all' || filters.color === note.color)
    );
  }

  function setFilters(chapter) {
    filters.kind = 'all';
    filters.chapter = chapter;
    filters.color = 'all';
    kindFilter.value = 'all';
    chapterFilter.value = chapter;
    colorFilter.value = 'all';
    refreshFilteredList();
  }

  function refreshFilteredList() {
    const note = notes.find((item) => item.id === activeId);
    if (note && !matchesFilters(note)) {
      resetEditor();
      activeId = null;
      editor.hidden = true;
      schedulePaint();
    }
    renderList();
  }

  function syncColors() {
    popupColors.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === activeColor)));
    editorSwatches.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === editorColor)));
  }

  function openPanel(chapter) {
    if (panel.hidden) setFilters(chapter ?? 'all');
    else if (chapter !== undefined) {
      filters.chapter = chapter;
      chapterFilter.value = chapter;
      renderList();
    }
    panel.hidden = false;
    document.body.classList.add('reading-notes-open');
    toggle.setAttribute('aria-expanded', 'true');
  }

  function closePanel() {
    panel.hidden = true;
    document.body.classList.remove('reading-notes-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  function jumpToNote(note) {
    const anchor = resolve(note);
    if (!anchor) {
      notify('未能在当前正文定位该批注。');
      return;
    }
    const range = rangeAt(anchor.start, anchor.end);
    if (!range) return;
    revealDetails(range.startContainer);
    activeId = note.id;
    renderSelected();
    renderList();
    paint();
    const rect = [...range.getClientRects()].find((r) => r.width > 0 && r.height > 0);
    if (rect) {
      window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 120), behavior: 'smooth' });
    }
  }

  function viewNote(id) {
    const note = notes.find((item) => item.id === id);
    if (!note) return;
    if (editingId !== id) resetEditor();
    activeId = id;
    editor.hidden = false;
    openPanel(chapterFor(note));
    renderSelected();
    renderList();
    paint();
    panel.scrollTop = 0;
  }

  function resetEditor() {
    clearTimeout(previewTimer);
    isEditing = false;
    editingId = null;
    editorAnchor = null;
    textarea.value = '';
    editorFields.hidden = true;
    cancelButton.hidden = true;
    saveButton.textContent = '编辑批注';
  }

  function startEditor(id, anchor) {
    if (shareMode) return;
    const note = id ? notes.find((item) => item.id === id) : null;
    if (!note && !anchor) return;
    editingId = id || newId();
    editorAnchor = note || anchor;
    activeId = editingId;
    editorColor = note?.color || activeColor;
    textarea.value = note?.comment || '';
    isEditing = true;
    editor.hidden = false;
    editorFields.hidden = false;
    cancelButton.hidden = false;
    deleteButton.hidden = !note;
    saveButton.textContent = '完成编辑';
    popup.hidden = true;
    openPanel(chapterFor(editorAnchor));
    syncColors();
    renderSelected();
    renderMarkdown(preview, textarea.value);
    textarea.focus();
  }

  function saveEditor() {
    if (!editorAnchor) return;
    const now = new Date().toISOString();
    const existing = notes.find((item) => item.id === editingId);
    if (existing) {
      existing.comment = textarea.value;
      existing.color = editorColor;
      existing.updatedAt = now;
    } else {
      notes.push({
        ...editorAnchor,
        id: editingId,
        color: editorColor,
        comment: textarea.value,
        createdAt: now,
        updatedAt: now,
      });
    }
    const keptId = editingId;
    resetEditor();
    activeId = keptId;
    persistOffline();
    render();
    notify('批注已更新（暂存于浏览器）。');
  }

  function removeNote(id) {
    if (shareMode || !id) return;
    notes = notes.filter((item) => item.id !== id);
    resetEditor();
    activeId = null;
    editor.hidden = true;
    persistOffline();
    render();
    notify('已删除该条批注。');
  }

  function newId() {
    return 'note-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  function captureSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
    const range = selection.getRangeAt(0);
    if (!content.contains(range.startContainer) || !content.contains(range.endContainer)) return null;
    if (range.startContainer.parentElement?.closest(excluded)) return null;
    const start = offsetAt(range.startContainer, range.startOffset);
    const end = offsetAt(range.endContainer, range.endOffset);
    const value = text.slice(start, end);
    if (!value.trim()) return null;
    return {
      start,
      end,
      quote: value,
      prefix: text.slice(Math.max(0, start - 64), start),
      suffix: text.slice(end, end + 64),
      section: sectionFor(range.startContainer),
    };
  }

  function saveSelection(comment) {
    if (shareMode || !selectionAnchor) return;
    const now = new Date().toISOString();
    const note = { ...selectionAnchor, id: newId(), color: activeColor, comment, createdAt: now, updatedAt: now };
    notes.push(note);
    resetEditor();
    activeId = note.id;
    persistOffline();
    popup.hidden = true;
    window.getSelection()?.removeAllRanges();
    selectionAnchor = null;
    render();
    if (comment) openPanel(chapterFor(note));
  }

  function renderSelected() {
    if (editor.hidden) return;
    const note = notes.find((item) => item.id === activeId);
    const current = isEditing ? editorAnchor : note;
    if (!current) {
      editor.hidden = true;
      return;
    }
    deleteButton.hidden = shareMode || !note;
    const quoteText = current.quote.trim().slice(0, 200);
    selectedContent.replaceChildren();
    const quoteEl = el('div', 'note-section', '原文：' + quoteText);
    selectedContent.append(quoteEl);
    if (!isEditing && note?.comment?.trim()) {
      const commentBox = el('div', 'note-comment note-markdown');
      renderMarkdown(commentBox, note.comment);
      selectedContent.append(commentBox);
    }
  }

  function renderList() {
    list.replaceChildren();
    const items = notes
      .map((note) => ({ note, anchor: resolve(note), chapter: chapterFor(note) }))
      .sort((a, b) => (a.anchor?.start ?? Infinity) - (b.anchor?.start ?? Infinity));
    const visible = items.filter((item) => matchesFilters(item.note, item.chapter));
    filterCount.textContent = '显示 ' + visible.length + ' / ' + notes.length + ' 条';
    if (!visible.length) {
      list.append(el('p', 'note-empty', notes.length ? '当前筛选条件下没有批注。' : '本篇暂无批注。'));
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const { note } of visible) {
      const card = el('article', 'reading-note-card note-' + note.color + (note.id === activeId ? ' is-active' : ''));
      const quoteBtn = btn(note.quote.trim().slice(0, 140), () => jumpToNote(note), 'note-quote-button');
      card.append(quoteBtn);
      if (note.comment.trim()) {
        const commentEl = el('div', 'note-comment note-markdown');
        renderMarkdown(commentEl, note.comment);
        card.append(commentEl);
      }
      if (note.section) {
        card.append(el('div', 'note-section', note.section));
      }
      const actions = el('div', 'note-card-actions');
      actions.append(btn('查看', () => jumpToNote(note)));
      if (!shareMode) {
        actions.append(btn('编辑', () => startEditor(note.id)));
        actions.append(btn('删除', () => removeNote(note.id)));
      }
      card.append(actions);
      fragment.append(card);
    }
    list.append(fragment);
  }

  function paint() {
    const groups = Object.fromEntries(colors.map((c) => [c, []]));
    const active = [];
    const markerPositions = [];
    const ordered = notes.map((note) => ({ note, anchor: resolve(note) })).filter((item) => item.anchor);
    const article = content.closest('.md-content__inner') || content.closest('.article') || content;
    article.classList.toggle('has-reading-note-gutter', ordered.length > 0);

    for (const { note, anchor } of ordered) {
      const range = rangeAt(anchor.start, anchor.end);
      if (!range) continue;
      if (isInsideClosedDetails(range.startContainer)) continue;
      groups[note.color].push(range);
      if (note.id === activeId) active.push(range);
      const rect = [...range.getClientRects()].find((r) => r.width > 0 && r.height > 0);
      if (!rect) continue;
      markerPositions.push({ note, rect, start: anchor.start, centerY: (rect.top + rect.bottom) / 2 });
    }
    paintMarkerRows(article, markerPositions);
    if (supportsHighlights) {
      colors.forEach((color) => CSS.highlights.set('study-note-' + color, new Highlight(...groups[color])));
      CSS.highlights.set('study-note-active', new Highlight(...active));
    }
  }

  function paintMarkerRows(article, positions) {
    markers.replaceChildren();
    if (!positions.length) return;
    const style = getComputedStyle(markers);
    const markerSize = parseFloat(style.getPropertyValue('--reading-note-marker-size')) || 24;
    const markerGap = parseFloat(style.getPropertyValue('--reading-note-marker-gap')) || 4;
    const columns = 2;
    const lineTolerance = (parseFloat(getComputedStyle(content).lineHeight) || 24) / 2;
    const right = window.scrollX + Math.min(document.documentElement.clientWidth, article.getBoundingClientRect().right);

    const rows = [];
    positions.sort((a, b) => a.centerY - b.centerY || a.start - b.start);
    for (const pos of positions) {
      const row = rows.at(-1);
      if (row && pos.centerY - row.centerY < lineTolerance) row.positions.push(pos);
      else rows.push({ centerY: pos.centerY, positions: [pos] });
    }

    const fragment = document.createDocumentFragment();
    let nextTop = -Infinity;
    for (const row of rows) {
      const container = el('div', 'reading-note-marker-row');
      const top = Math.max(window.scrollY + row.centerY - markerSize / 2, nextTop);
      container.style.top = top + 'px';
      container.style.left = right + 'px';
      row.positions.sort((a, b) => a.rect.left - b.rect.left || a.start - b.start);
      for (const { note } of row.positions) {
        const marker = btn('✎', () => viewNote(note.id), 'reading-note-marker note-' + note.color);
        marker.setAttribute('aria-label', note.comment ? '查看批注：' + note.comment : '查看高亮标记');
        marker.title = note.comment || '高亮标记';
        container.append(marker);
      }
      fragment.append(container);
      nextTop = top + Math.ceil(row.positions.length / columns) * (markerSize + markerGap);
    }
    markers.append(fragment);
  }

  function schedulePaint() {
    if (paintFrame) return;
    paintFrame = requestAnimationFrame(() => {
      paintFrame = 0;
      paint();
    });
  }

  function render() {
    toggle.textContent = '批注 ' + notes.length;
    renderSelected();
    renderList();
    paint();
    syncColors();
  }

  function showSelection() {
    if (shareMode || dragging) return;
    const anchor = captureSelection();
    if (!anchor) {
      popup.hidden = true;
      return;
    }
    selectionAnchor = anchor;
    const range = rangeAt(anchor.start, anchor.end);
    const rects = range ? [...range.getClientRects()].filter((r) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight) : [];
    const rect = rects[rects.length - 1];
    if (!rect) return;
    popup.hidden = false;
    popup.style.left = Math.max(8, Math.min(window.innerWidth - popup.offsetWidth - 8, rect.left)) + 'px';
    popup.style.top = Math.max(8, Math.min(window.innerHeight - popup.offsetHeight - 8, rect.top - popup.offsetHeight - 8)) + 'px';
    syncColors();
  }

  function hitNote(event) {
    if (!content.contains(event.target) || !window.getSelection()?.isCollapsed) return;
    if (event.button !== 0 || event.target.closest('summary,a,button,input,textarea,select,[contenteditable]')) return;
    const caret = document.caretPositionFromPoint?.(event.clientX, event.clientY);
    let node = caret?.offsetNode;
    let offset = caret?.offset;
    if (!node && document.caretRangeFromPoint) {
      const range = document.caretRangeFromPoint(event.clientX, event.clientY);
      node = range?.startContainer;
      offset = range?.startOffset;
    }
    if (!node || !content.contains(node)) return;
    const index = offsetAt(node, offset);
    const note = [...notes].reverse().find((item) => {
      const a = resolve(item);
      if (!a || index < a.start || index > a.end) return false;
      const range = rangeAt(a.start, a.end);
      return range && [...range.getClientRects()].some(
        (r) => event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom
      );
    });
    if (note) viewNote(note.id);
  }

  // Helpers for self-contained offline editable HTML download
  function sanitizeName(name) {
    return (name || '笔记').replace(/[\\/:*?"<>|]/g, '_').trim();
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function fetchText(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('无法加载资源：' + url);
    return res.text();
  }

  async function fetchDataUri(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('无法加载图片：' + url);
    const blob = await res.blob();
    return new Promise((resolveUri, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolveUri(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function inlineCssUrls(cssText, cssUrl) {
    const resolvedBase = new URL(cssUrl, location.href);
    const matches = [...cssText.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)];
    const cache = new Map();
    for (const m of matches) {
      const rawRef = m[2].trim();
      if (!rawRef || rawRef.startsWith('data:') || rawRef.startsWith('http')) continue;
      if (cache.has(rawRef)) continue;
      try {
        const absUrl = new URL(rawRef, resolvedBase).href;
        cache.set(rawRef, await fetchDataUri(absUrl));
      } catch (_) {
        cache.set(rawRef, rawRef);
      }
    }
    return cssText.replace(/url\((['"]?)([^)'"]+)\1\)/g, (full, q, ref) => {
      const trimmed = ref.trim();
      return cache.has(trimmed) ? 'url("' + cache.get(trimmed) + '")' : full;
    });
  }

  async function downloadOfflineEditableHTML() {
    if (!downloadOfflineBtn) return;
    const origLabel = downloadOfflineBtn.textContent;
    downloadOfflineBtn.disabled = true;
    downloadOfflineBtn.textContent = '正在打包离线可批注版…';
    try {
      const katexCssUrl = baseUrl + '/vendor/katex/katex.min.css';
      const noteCssUrl = baseUrl + '/stylesheets/annotated-note.css';
      const [katexCssRaw, noteCss, markedJs, purifyJs, katexJs, noteMdJs, thisJs] = await Promise.all([
        fetchText(katexCssUrl),
        fetchText(noteCssUrl),
        fetchText(baseUrl + '/vendor/annotations/marked.umd.js'),
        fetchText(baseUrl + '/vendor/annotations/purify.min.js'),
        fetchText(baseUrl + '/vendor/katex/katex.js'),
        fetchText(baseUrl + '/vendor/annotations/note-markdown.js'),
        fetchText(baseUrl + '/javascripts/annotated-note.js'),
      ]);
      const katexCss = await inlineCssUrls(katexCssRaw, katexCssUrl);

      const clone = content.cloneNode(true);
      for (const img of clone.querySelectorAll('img[src]')) {
        const src = img.getAttribute('src');
        if (src && !src.startsWith('data:') && !src.startsWith('http')) {
          img.setAttribute('src', await fetchDataUri(new URL(src, location.href).href));
        }
      }
      for (const iframe of clone.querySelectorAll('iframe[src]')) {
        const src = iframe.getAttribute('src');
        if (src && !src.startsWith('http')) {
          const docText = await fetchText(new URL(src, location.href).href);
          iframe.setAttribute('srcdoc', docText);
          iframe.setAttribute('data-embedded-src', src);
          iframe.removeAttribute('src');
        }
      }

      const tocItems = [...clone.querySelectorAll('h2[id], h3[id]')].map((h) => {
        const label = h.textContent.replace('回顶部 ↑', '').trim();
        const cls = h.tagName === 'H3' ? 'toc-h3' : 'toc-h2';
        return '<a class="' + cls + '" href="#' + h.id + '">' + label.replace(/</g, '&lt;') + '</a>';
      }).join('');

      const offlineShellCss = `
        body{margin:0;background:#f6f7f0;color:#203344;font:15px/1.8 "Segoe UI","Microsoft YaHei",system-ui,sans-serif}
        .offline-layout{display:grid;grid-template-columns:250px minmax(0,920px);max-width:1240px;margin:0 auto;min-height:100vh}
        .offline-toc{position:sticky;top:0;height:100vh;overflow:auto;padding:24px 18px;border-right:1px solid #d5ddd6;background:#f1f3eb;font-size:13px}
        .offline-toc h2{font-size:15px;margin:0 0 12px;color:#203344}
        .offline-toc a{display:block;color:#355664;text-decoration:none;padding:4px 0}
        .offline-toc a:hover{color:#086c78;text-decoration:underline}
        .offline-toc .toc-h3{padding-left:14px;font-size:12.5px;color:#566b7b}
        .offline-article{background:#fbfcf8;padding:36px 52px 72px;min-width:0}
        .offline-article h1{font-size:1.85em;margin:0 0 1em}
        .offline-article h2{font-size:1.4em;margin:2em 0 .7em;padding-top:.5em;border-top:1px solid #d5ddd6}
        .offline-article h3{font-size:1.15em;margin:1.5em 0 .5em}
        .offline-article a{color:#086c78}
        .offline-article table{border-collapse:collapse;display:block;overflow:auto;font-size:13.5px;margin:1.2em auto}
        .offline-article th,.offline-article td{border:1px solid #d5ddd6;padding:8px 11px}
        .offline-article th{background:#edf2ee}
        .offline-article pre{background:#eff3ef;padding:12px;border-radius:5px;overflow:auto;font:12.5px/1.6 Consolas,monospace}
        .offline-article :not(pre)>code{background:#edf2ee;padding:1px 5px;border-radius:3px;font:13px Consolas,monospace}
        @media(max-width:920px){.offline-layout{display:block}.offline-toc{position:relative;height:auto;border-right:0;border-bottom:1px solid #d5ddd6}.offline-article{padding:24px 18px 60px}}
      `;

      const escScript = (code) => code.replace(/<\/script/gi, '<\\/script');
      const fullHtml = [
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        '<title>' + title.replace(/</g, '&lt;') + ' · 离线批注版</title>',
        '<style>' + katexCss + '\n' + offlineShellCss + '\n' + noteCss + '</style>',
        '</head><body>',
        '<div class="offline-layout">',
        '<aside class="offline-toc"><h2>目录</h2>' + tocItems + '</aside>',
        '<main class="offline-article md-content__inner"><div class="annotated-note-root" data-document-id="' + docId + '" data-reader-mode="offline">',
        clone.outerHTML,
        '<script id="reading-annotations" type="application/json">' + safeJson({ ...state, notes }) + '</script>',
        '</div></main></div>',
        '<script>' + escScript(markedJs) + '</script>',
        '<script>' + escScript(purifyJs) + '</script>',
        '<script>' + escScript(katexJs) + '</script>',
        '<script>' + escScript(noteMdJs) + '</script>',
        '<script>' + escScript(thisJs) + '</script>',
        '</body></html>',
      ].join('');

      triggerDownload(new Blob([fullHtml], { type: 'text/html;charset=utf-8' }), sanitizeName(title) + '_离线批注版.html');
      notify('已生成离线可批注版 HTML，双击即可离线高亮与批注。');
    } catch (err) {
      notify(err.message || '离线打包失败，请稍后重试。');
    } finally {
      downloadOfflineBtn.disabled = false;
      downloadOfflineBtn.textContent = origLabel;
    }
  }

  function saveUpdatedOfflineHTML() {
    persistOffline();
    const docClone = document.documentElement.cloneNode(true);
    docClone.querySelector('.note-ui')?.remove();
    docClone.querySelector('body')?.classList.remove('reading-notes-open');
    const htmlOut = '<!doctype html>\n' + docClone.outerHTML;
    triggerDownload(new Blob([htmlOut], { type: 'text/html;charset=utf-8' }), sanitizeName(title) + '_离线批注版.html');
    notify('已导出含最新 ' + notes.length + ' 条批注的离线 HTML。');
  }

  // Events
  document.addEventListener('pointerdown', (event) => {
    if (shareMode) return;
    if (content.contains(event.target)) {
      dragging = true;
      popup.hidden = true;
    } else if (!popup.contains(event.target)) {
      popup.hidden = true;
    }
  });

  document.addEventListener('pointerup', (event) => {
    if (shareMode) {
      hitNote(event);
      return;
    }
    const wasDragging = dragging;
    dragging = false;
    if (wasDragging) {
      showSelection();
      if (window.getSelection()?.isCollapsed) hitNote(event);
    }
  });

  document.addEventListener('selectionchange', () => {
    if (shareMode) return;
    clearTimeout(selectTimer);
    selectTimer = setTimeout(() => {
      if (!dragging) showSelection();
    }, 150);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      popup.hidden = true;
      closePanel();
    }
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(schedulePaint, 150);
  });
  window.addEventListener('scroll', () => {
    if (!popup.hidden) popup.hidden = true;
  }, { passive: true });
  content.addEventListener('toggle', schedulePaint, true);

  loadInitialState();
  buildIndex();
  render();
  document.fonts?.ready.then(schedulePaint);
})();
