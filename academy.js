// SolarIQ Academy — course list, lessons, quizzes, saved progress, practice designs and certificates.
// Progress lives in state.academy, which saves with the installer's account data.
(function () {
  const data = () => window.SIQ_ACADEMY;
  let view = { name: 'home' };          // home | course | lesson
  const answers = {};                   // lessonId -> { questionIndex: optionIndex } while on the page

  const progress = () => {
    state.academy = state.academy || {};
    state.academy.lessons = state.academy.lessons || {};
    return state.academy;
  };
  const lessonDone = id => !!(progress().lessons[id] && progress().lessons[id].passed);
  const courseStats = c => {
    const done = c.lessons.filter(l => lessonDone(l.id)).length;
    return { done, total: c.lessons.length, pct: Math.round(done / c.lessons.length * 100), complete: done === c.lessons.length };
  };
  const findCourse = id => data().courses.find(c => c.id === id);
  const bar = pct => `<div class="ac-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`;

  // Academy screens are history steps too, so back and swipe move lesson → course → all courses
  function go(next) {
    view = next;
    try { history.pushState({ siqPage: 'learn', ac: next }, '', '#learn'); _navDepth++; } catch (e) {}
    render();
    document.querySelector('.main')?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', e => {
    if (!e.state || e.state.siqPage !== 'learn') return;
    view = e.state.ac || { name: 'home' };
    render();
  });

  function renderHome(root) {
    const courses = data().courses;
    const all = courses.flatMap(c => c.lessons);
    const done = all.filter(l => lessonDone(l.id)).length;
    const pct = Math.round(done / all.length * 100);
    const certs = courses.filter(c => courseStats(c).complete).length;
    root.innerHTML = `
      <div class="card ac-summary">
        <div class="ac-summary-row"><strong>Your progress</strong><span>${done} of ${all.length} lessons · ${certs} certificate${certs === 1 ? '' : 's'}</span></div>
        ${bar(pct)}
      </div>
      <div class="ac-grid">${courses.map(c => {
        const s = courseStats(c);
        return `<button class="card ac-course" type="button" data-course="${c.id}">
          <span class="ac-course-top"><span class="ac-course-icon">${c.icon}</span><span class="badge">${c.level}</span></span>
          <span class="ac-course-title">${c.title}</span>
          <span class="ac-course-desc">${c.desc}</span>
          ${bar(s.pct)}
          <span class="ac-course-meta">${s.complete ? '✓ Completed' : `${s.done} of ${s.total} lessons`}</span>
        </button>`;
      }).join('')}</div>`;
    root.querySelectorAll('[data-course]').forEach(b => b.addEventListener('click', () => go({ name: 'course', course: b.dataset.course })));
  }

  function renderCourse(root) {
    const c = findCourse(view.course);
    if (!c) { view = { name: 'home' }; return render(); }
    const s = courseStats(c);
    const mins = c.lessons.reduce((n, l) => n + l.mins, 0);
    root.innerHTML = `
      <div class="card ac-summary">
        <div class="ac-lesson-kicker">${c.icon} ${c.level} · about ${mins} minutes</div>
        <h2 class="ac-title">${c.title}</h2>
        <p class="ac-course-desc">${c.desc}</p>
        ${bar(s.pct)}
        <div class="ac-course-meta">${s.done} of ${s.total} lessons complete</div>
      </div>
      <div class="ac-lessons">${c.lessons.map((l, i) => {
        const p = progress().lessons[l.id];
        return `<button class="card ac-lesson-row" type="button" data-lesson="${l.id}">
          <span class="ac-check ${lessonDone(l.id) ? 'done' : ''}">${lessonDone(l.id) ? '✓' : i + 1}</span>
          <span class="ac-lesson-name">${l.title}<small>${l.mins} min${p ? ` · best quiz ${p.score}/${p.total}` : ''}</small></span>
        </button>`;
      }).join('')}</div>
      <div class="card ac-cert">
        <div class="card-title">🎓 Certificate of Completion</div>
        ${s.complete ? `
          <label class="form-label" for="ac-cert-name">Name on certificate</label>
          <input class="form-input" id="ac-cert-name" type="text" maxlength="60" autocomplete="name" value="">
          <button class="btn btn-primary ac-cert-btn" type="button" id="ac-cert-download">Download certificate (PDF)</button>`
        : `<p class="ac-course-desc">Pass the quiz in every lesson to unlock your certificate.</p>`}
      </div>`;
    root.querySelectorAll('[data-lesson]').forEach(b => b.addEventListener('click', () => go({ name: 'lesson', course: c.id, lesson: b.dataset.lesson })));
    const nameEl = root.querySelector('#ac-cert-name');
    if (nameEl) {
      let name = progress().certName || '';
      try { name = name || getInstallerProfile().name || ''; } catch (e) {}
      nameEl.value = name;
      root.querySelector('#ac-cert-download').addEventListener('click', () => downloadCertificate(c, nameEl.value));
    }
  }

  function renderQuiz(l) {
    const picked = answers[l.id] || {};
    const graded = !!picked._graded;
    return l.quiz.map((q, qi) => `
      <fieldset class="ac-q">
        <legend>${qi + 1}. ${q.q}</legend>
        ${q.options.map((o, oi) => {
          const cls = !graded ? '' : (oi === q.answer ? 'right' : (picked[qi] === oi ? 'wrong' : ''));
          return `<label class="ac-opt ${cls}"><input type="radio" name="ac-q${qi}" value="${oi}" ${picked[qi] === oi ? 'checked' : ''} ${graded ? 'disabled' : ''}> <span>${o}</span></label>`;
        }).join('')}
        ${graded ? `<div class="ac-why ${picked[qi] === q.answer ? 'right' : 'wrong'}">${picked[qi] === q.answer ? '✓ Correct.' : '✗ Not quite.'} ${q.why}</div>` : ''}
      </fieldset>`).join('');
  }

  function renderLesson(root) {
    const c = findCourse(view.course);
    const idx = c ? c.lessons.findIndex(l => l.id === view.lesson) : -1;
    if (idx < 0) { view = { name: 'home' }; return render(); }
    const l = c.lessons[idx];
    const next = c.lessons[idx + 1];
    const picked = answers[l.id] || {};
    const graded = !!picked._graded;
    const score = graded ? l.quiz.filter((q, i) => picked[i] === q.answer).length : 0;
    const passed = graded && score / l.quiz.length >= data().passRatio;
    root.innerHTML = `
      <article class="card ac-lesson">
        <div class="ac-lesson-kicker">${c.title} · Lesson ${idx + 1} of ${c.lessons.length} · ${l.mins} min</div>
        <h2 class="ac-title">${l.title}</h2>
        <div class="ac-body">${l.body}</div>
        ${l.practice ? `<button class="btn btn-secondary ac-practice" type="button" id="ac-practice">🛠 ${l.practice.label}</button>` : ''}
      </article>
      <section class="card ac-quiz">
        <div class="card-title">Lesson quiz</div>
        ${renderQuiz(l)}
        ${graded ? `<div class="ac-result ${passed ? 'right' : 'wrong'}">${passed ? `🎉 Passed: ${score} of ${l.quiz.length}.` : `${score} of ${l.quiz.length}. You need ${Math.ceil(l.quiz.length * data().passRatio)} correct to pass. Review the lesson and try again.`}</div>` : ''}
        <div class="ac-actions">
          ${graded
            ? `<button class="btn btn-secondary" type="button" id="ac-retry">Try again</button>`
            : `<button class="btn btn-primary" type="button" id="ac-submit">Check answers</button>`}
          ${lessonDone(l.id) ? (next
            ? `<button class="btn btn-primary" type="button" id="ac-next">Next lesson →</button>`
            : `<button class="btn btn-primary" type="button" id="ac-finish">Back to course</button>`) : ''}
        </div>
      </section>`;

    root.querySelectorAll('input[type=radio]').forEach(r => r.addEventListener('change', () => {
      answers[l.id] = answers[l.id] || {};
      answers[l.id][parseInt(r.name.slice(4))] = parseInt(r.value);
    }));
    root.querySelector('#ac-practice')?.addEventListener('click', () => openPractice(l.practice));
    root.querySelector('#ac-submit')?.addEventListener('click', () => {
      const a = answers[l.id] || {};
      if (l.quiz.some((q, i) => a[i] === undefined)) { showToast('Answer every question first', 'warn'); return; }
      a._graded = true;
      const s = l.quiz.filter((q, i) => a[i] === q.answer).length;
      const prev = progress().lessons[l.id];
      const didPass = s / l.quiz.length >= data().passRatio;
      progress().lessons[l.id] = {
        passed: didPass || !!(prev && prev.passed), score: Math.max(s, (prev && prev.score) || 0),
        total: l.quiz.length, at: new Date().toISOString(),
      };
      saveToStorage();
      render();
      root.querySelector('.ac-result')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    root.querySelector('#ac-retry')?.addEventListener('click', () => { delete answers[l.id]; render(); root.querySelector('.ac-quiz')?.scrollIntoView({ block: 'start' }); });
    root.querySelector('#ac-next')?.addEventListener('click', () => go({ name: 'lesson', course: c.id, lesson: next.id }));
    root.querySelector('#ac-finish')?.addEventListener('click', () => go({ name: 'course', course: c.id }));
  }

  // Load a lesson's sample home into New Design
  function openPractice(p) {
    const inUse = Object.values(state.appliances || {}).some(a => a && a.qty > 0) || (state.customAppliances || []).length > 0;
    if (inUse && !confirm('This replaces the appliances in your current design. Save it first if you want to keep it. Continue?')) return;
    DEFAULT_APPLIANCES.forEach(a => { state.appliances[a.id] = { qty: 0, hours: a.defaultHours }; });
    state.customAppliances = [];
    Object.entries(p.appliances).forEach(([id, [qty, hours]]) => {
      state.appliances[id] = Object.assign({}, state.appliances[id], { qty, hours });
    });
    state.design = Object.assign({}, p.design);
    renderApplianceGrid();
    renderCustomList();
    Object.keys(state.appliances).forEach(id => updateRowCalc(id));
    showPage('new-audit');
    showToast('Sample home loaded. Try changing it!', 'info');
  }

  function downloadCertificate(course, rawName) {
    const name = String(rawName || '').trim();
    if (!name) { showToast('Enter the name for the certificate', 'warn'); return; }
    if (!window.jspdf) { showToast('The PDF tool is still loading. Try again in a moment.', 'warn'); return; }
    progress().certName = name;
    saveToStorage();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
    const W = 297, H = 210, ORANGE = [249, 115, 22];
    doc.setFillColor(...ORANGE); doc.rect(0, 0, W, 8, 'F'); doc.rect(0, H - 8, W, 8, 'F');
    doc.setDrawColor(...ORANGE); doc.setLineWidth(0.6); doc.rect(14, 18, W - 28, H - 36);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(...ORANGE);
    doc.text('SolarIQ Academy', W / 2, 38, { align: 'center' });
    doc.setFontSize(30); doc.setTextColor(25, 25, 30);
    doc.text('Certificate of Completion', W / 2, 62, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(90, 90, 95);
    doc.text('This certifies that', W / 2, 80, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(26); doc.setTextColor(25, 25, 30);
    doc.text(doc.splitTextToSize(name, W - 60), W / 2, 97, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(90, 90, 95);
    doc.text('has completed the online course', W / 2, 114, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(19); doc.setTextColor(...ORANGE);
    doc.text(course.title.replace('&', 'and'), W / 2, 128, { align: 'center' });
    const dateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const code = 'SIQ-' + course.id.slice(0, 3).toUpperCase() + '-' + Date.now().toString(36).toUpperCase();
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(90, 90, 95);
    doc.text('Completed ' + dateStr + '   |   Reference ' + code, W / 2, 146, { align: 'center' });
    doc.setFontSize(9); doc.setTextColor(120, 120, 125);
    doc.text('This confirms completion of an online training course. It is not a licence or professional qualification', W / 2, 172, { align: 'center' });
    doc.text('to carry out electrical work. All electrical work must comply with applicable regulations.', W / 2, 178, { align: 'center' });
    doc.save('SolarIQ-Certificate-' + course.id + '.pdf');
    showToast('🎓 Certificate downloaded');
  }

  function render() {
    const root = document.getElementById('academy-root');
    if (!root || !data()) return;
    if (view.name === 'course') renderCourse(root);
    else if (view.name === 'lesson') renderLesson(root);
    else renderHome(root);
    const lib = document.getElementById('academy-library');
    if (lib) lib.style.display = view.name === 'home' ? '' : 'none';
    const hdr = document.getElementById('academy-header');
    if (hdr) hdr.style.display = view.name === 'home' ? '' : 'none';
  }

  // Opening Academy from the menu starts at the course list; history restores the last screen
  window.renderAcademy = function (fromHistory) {
    if (!fromHistory) view = { name: 'home' };
    render();
  };
})();
