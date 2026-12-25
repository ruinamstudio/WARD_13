(function () {
  'use strict';

  const app = document.getElementById('arg-app');
  const engine = window.WARD13_ARG;
  const content = window.WARD13_ARG_CONTENT;
  const publicContent = window.WARD13_ARG_PUBLIC_2016;
  const departmentContent = window.WARD13_ARG_DEPARTMENT_DETAIL_2016;
  if (!app || !engine || !content) throw new Error('WARD_13 ARG runtime could not initialize');

  let state = engine.loadState();
  let textSize = state.textSize;
  const view = document.body.dataset.view || 'portal';
  const publicViews = new Set(['portal', 'about', 'news', 'cooperation', 'outpatient', 'departments', 'department', 'doctors', 'floor', 'access', ...Object.keys(window.W13_SITE || {})]);
  const isPublicView = publicViews.has(view);

  function getStoryDecayInfo() {
    let endingsObj = {};
    try { endingsObj = JSON.parse(localStorage.getItem('ward13_endings') || '{}') || {}; } catch { endingsObj = {}; }
    const unlockedKeys = Object.keys(endingsObj).filter(k => endingsObj[k]);
    const endingsCount = unlockedKeys.length;
    const hasTrueEnd = Boolean(endingsObj.end_rinbaku_good_mother);
    let read = new Set(); try { read = new Set(JSON.parse(localStorage.getItem('ward13_read') || '[]')); } catch { }
    const has = id => read.has(id), level = endingsCount >= 7 || hasTrueEnd ? 6 : endingsCount ? 5 : has('p4_1') || has('p4_linen') ? 4 : has('p3_1') || has('p3_rehearsal') ? 3 : has('p2_1') ? 2 : has('p1_2') ? 1 : 0;
    if (level >= 5) { try { localStorage.setItem('ward13_hospital_collapsed', '1'); } catch { } }
    return { level, endingsCount, hasTrueEnd };
  }

  let storyDecay = getStoryDecayInfo();
  let clockTimer = null;

  const departmentGroups = [
    { id: 'internal', title: 'departments.internalTitle', list: 'departments.internalList', slugs: ['general-internal', 'cardiology', 'respiratory-medicine', 'gastroenterology', 'nephrology', 'endocrinology', 'neurology', 'hematology'] },
    { id: 'surgical', title: 'departments.surgicalTitle', list: 'departments.surgicalList', slugs: ['gastrointestinal-surgery', 'thoracic-surgery', 'cardiovascular-surgery', 'orthopedics', 'neurosurgery', 'plastic-surgery', 'urology', 'breast-surgery'] },
    { id: 'specialty', title: 'departments.specialtyTitle', list: 'departments.specialtyList', slugs: ['pediatrics', 'obstetrics', 'dermatology', 'ophthalmology', 'otolaryngology', 'psychiatry', 'oral-surgery', 'anesthesia'] },
    { id: 'centers', title: 'departments.centersTitle', list: 'departments.centersList', slugs: ['emergency', 'endoscopy-center', 'diagnostic-imaging', 'perinatal-center', 'rehabilitation', 'clinical-laboratory', 'patient-support', 'regional-liaison'] },
    { id: 'clinics', title: 'departments.clinicsTitle', list: 'departments.clinicsList', slugs: ['arrhythmia', 'sleep-apnea', 'memory', 'womens-mental', 'child-adolescent', 'stress-disorders', 'smoking-cessation', 'second-opinion'] }
  ];
  function departmentEntry(slug) {
    for (const group of departmentGroups) {
      const index = group.slugs.indexOf(slug);
      if (index >= 0) return { slug, group, index, name: splitItems(group.list)[index] || slug };
    }
    return null;
  }

  const requestedDepartment = new URLSearchParams(window.location.search).get('id') || '';
  let activeDepartment = view === 'department' ? departmentEntry(requestedDepartment) : null;

  const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);

  function dig(root, path) {
    return path.split('.').reduce((value, key) => value && value[key], root);
  }

  function resolve(path) {
    return dig(departmentContent?.locales?.[state.locale], path) ?? dig(publicContent?.locales?.[state.locale], path) ?? dig(content.locales[state.locale], path);
  }

  function t(path) {
    const value = resolve(path);
    return typeof value === 'string' ? value : `[${path}]`;
  }

  function nav() {
    const items = engine.manifest.views.filter(item => item.navigation === true);
    return `<nav class="arg-nav" aria-label="ARG navigation">${items.map(item => `<a href="${item.file}"${item.id === view ? ' aria-current="page"' : ''}>${escapeHtml(t(`nav.${item.id}`))}</a>`).join('')}</nav>`;
  }

  function splitItems(path) {
    return t(path).split('｜').map(item => item.trim()).filter(Boolean);
  }

  function publicHeading(section, label) {
    return `<div class="breadcrumb"><a href="index.html">${escapeHtml(t('nav.portal'))}</a><span aria-hidden="true">&gt;</span><span>${escapeHtml(t(`${section}.title`))}</span></div><div class="page-heading public-heading"><p class="system-label">${escapeHtml(label)}</p><h1>${escapeHtml(t(`${section}.title`))}</h1><p>${escapeHtml(t(`${section}.lead`))}</p></div>`;
  }

  function localeOptions() {
    const order = Array.isArray(content.localeOrder) ? content.localeOrder : Object.keys(content.locales);
    return order.filter(locale => content.locales[locale]).map(locale => {
      const selected = locale === state.locale ? ' selected' : '';
      return `<option value="${escapeHtml(locale)}"${selected}>${escapeHtml(content.localeLabels?.[locale] || locale)}</option>`;
    }).join('');
  }

  function applyDocumentLocale() {
    document.documentElement.lang = content.htmlLang?.[state.locale] || state.locale || 'ja';
  }

  function applyTextSize() {
    document.documentElement.dataset.siteText = textSize;
  }

  function utilityLink(file, id) {
    return `<a href="${file}"${id === view ? ' aria-current="page"' : ''}>${escapeHtml(t(`nav.${id}`))}</a>`;
  }

  function header() {
    const markChar = '潮';
    const homeHref = window.location.pathname.includes('/old/') ? new URL('../../index.html', window.location.href).href : 'index.html';
    return `<header class="site-header">
      ${isPublicView ? '' : `<div class="archive-ribbon">${escapeHtml(t('global.workLabel'))}</div>`}
      <div class="site-topline"><span>${escapeHtml(t('global.region'))}</span><div class="topline-tools"><span id="arg-dead-clock" class="arg-dead-clock" aria-hidden="true">2016/07/15</span>${isPublicView ? `<nav class="utility-nav">${utilityLink('about.html', 'about')}${utilityLink('news.html', 'news')}${utilityLink('cooperation.html', 'cooperation')}<a href="#footer-nav">${escapeHtml(t('ui.siteMap'))}</a></nav>` : ''}<label class="locale-picker"><span>${escapeHtml(t('global.language'))}</span><select data-action="locale" aria-label="${escapeHtml(t('global.language'))}">${localeOptions()}</select></label></div></div>
      <div class="brand-row"><a class="institution-lockup" href="${homeHref}" aria-label="${escapeHtml(t('global.institution'))}　回首頁"><span class="corporate-mark" aria-hidden="true">${markChar}</span><div><p class="institution">${escapeHtml(t('global.institution'))}</p></div></a>
      <div class="header-actions">${isPublicView ? `<span class="site-updated">${escapeHtml(t('ui.updated'))}</span><div class="text-controls"><span>${escapeHtml(t('ui.textSize'))}</span>${['small', 'standard', 'large'].map(size => `<button type="button" data-action="text-size" data-size="${size}" aria-pressed="${textSize === size}">${escapeHtml(t(`ui.${size}`))}</button>`).join('')}</div><button type="button" class="print-button" data-action="print">${escapeHtml(t('ui.print'))}</button>` : ''}</div></div>
      ${nav()}
    </header>`;
  }

  function footer() {
    const links = engine.manifest.views.filter(item => item.public === true && item.footer !== false).map(item => `<a href="${item.file}">${escapeHtml(t(`nav.${item.id}`))}</a>`).join('') + Object.entries(window.W13_SITE || {}).map(([id, x]) => `<a href="${id}.html">${x.title}</a>`).join('');
    const storyHref = storyDecay.level >= 5 ? '../index.html?story=1&breach=1' : '../index.html?story=1';
    return `<footer class="site-footer"><a class="page-top" href="${escapeHtml(location.pathname + location.search)}#arg-app">▲ 回到頁首</a><div class="footer-brand"><span class="footer-mark" aria-hidden="true">潮</span><strong>${escapeHtml(t('global.institution'))}</strong></div><nav class="footer-nav" id="footer-nav">${links}</nav><div class="footer-meta"><p>${escapeHtml(t('global.fictionNotice'))}</p><a href="${storyHref}">${escapeHtml(t('global.backToGame'))}</a></div></footer>`;
  }

  function renderPortal() {
    const seen = localStorage.getItem('ward13_visited') === '1';
    const n = storyDecay.endingsCount;
    const stage = storyDecay.hasTrueEnd ? 4 : n >= 7 ? 3 : n >= 3 ? 2 : (n || seen) ? 1 : 0;
    const card = [
      ['有人在等您', '您有一位親友正在本院住院。她指名要見您。', '本院沒有 13 樓。'],
      ['她問您怎麼還沒來', '您昨晚已經來過了。她說她沒有看到您。', '本院沒有 13 樓。'],
      ['她今天有乖', '她把飯吃完了。她把別人的飯也吃完了。', '13 樓的電梯，請勿理會。'],
      ['請快一點', '她不肯閉上眼睛。我們已經幫她閉了三次。', '13 樓今日沒有值班人員。'],
      ['不用再來了', '病床是空的。床單還是溫的。', '她應該已經到您那邊了。']
    ][stage];
    const news = [
      ['02:13', ['夜間探病開始受理。', '夜間探病開始受理。', '夜間探病開始受理。請不要兩個人搭一台電梯。', '電梯裡的那位不是工作人員。', '夜間探病開始受理。'][stage]],
      ['03:13', ['走廊的燈會自動熄滅，屬正常現象。', '走廊的燈會自動熄滅，屬正常現象。', '走廊的燈會自動熄滅。站著的那位也是。', '請勿觸摸牆壁。牆壁會癢。', '走廊的燈都亮著。'][stage]],
      ['05:13', ['請於此時間前離開。', '請於此時間前離開。昨天有一位沒有離開。', '請於此時間前離開。', '現在離開已經來不及了。', '請於此時間前離開。門是從外面鎖的。'][stage]]
    ];
    return `<main class="page public-page simple-portal" data-stage="${stage}">
      <section class="sp-hero"><img src="assets/img/hospital/${storyDecay.level >= 4 ? 'h02' : 'h01'}.webp" alt="台場臨海紀念病院外觀" width="1536" height="1024"><button type="button" class="sp-lit" aria-label="亮著的窗戶"></button><h1>台場臨海紀念病院</h1></section>
      <section class="night-visit" aria-label="探病通知">
        <div>
          <h2>${card[0]}</h2>
          <p>${card[1]}</p>
          <dl><dt>病患</dt><dd>秋葉蒔</dd><dt>病房</dt><dd>13 樓</dd><dt>時間</dt><dd>02:13 至 05:13</dd></dl>
          <p class="sp-odd">※ ${card[2]}</p>
        </div>
        <div class="sp-go"><button type="button" data-visit>去看她</button><a class="skip" href="../index.html?story=1${stage ? '&amp;breach=1' : ''}">不去，直接進入故事</a></div>
        <p class="sp-notice"><b>等候看診期間，推薦您戴上耳機，聆聽本院專屬音樂。</b><b>院內環境有時較為吵雜，敬請多多包涵。</b></p>
      </section>
      <section class="sp-purpose" aria-label="依目的查詢"><a href="outpatient.html"><b>初診・複診</b>掛號與看診流程</a><a href="departments.html"><b>診療科別</b>24 個科別</a><a href="doctors.html"><b>醫師介紹</b>${stage >= 3 ? '全部都在看您' : '看診醫師'}</a><a href="access.html"><b>交通・探病</b>探病時間與路線</a></section>
      ${window.W13_KIDS ? window.W13_KIDS() : ''}
      <section class="sp-give" aria-label="愛心募款"><div><h2>愛心募款</h2><p>本院設有募款箱一座。受益人：秋葉蒔，一名。</p></div><a href="donate.html">查看募款箱</a></section>
      <div class="sp-cols"><section class="sp-news"><h2>最新消息</h2><ul>${news.map(([a, b]) => `<li><time>${a}</time>${b}</li>`).join('')}</ul>
        <ul class="sp-old"><li><time>2016/07/15</time><a href="news.html">電子病歷系統定期維護通知</a></li><li><time>2016/07/08</time><a href="news.html">夏季門診休診與代診異動</a></li><li><time>2013/09/13</time><a href="news.html">舊臨海觀察棟關閉通知</a></li></ul></section>
      <aside class="sp-side"><h2>門診時間</h2><table><thead><tr><th></th>${['一', '二', '三', '四', '五', '六'].map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">上午<br>8:30–11:30</th>${'○○○○○○'.split('').map(x => `<td>${x}</td>`).join('')}</tr><tr><th scope="row">下午<br>13:00–16:00</th>${'○○－○○－'.split('').map(x => `<td>${x}</td>`).join('')}</tr><tr class="sp-night"><th scope="row">夜間探病<br>2:13–5:13</th>${(stage >= 2 ? '她她她她她她' : '●●●●●●').split('').map(x => `<td>${x}</td>`).join('')}</tr></tbody></table>
        <p>休診：週日、國定假日、12/29 至 1/3</p><h2>樓層</h2><ol class="sp-floors"><li>14F　設備・屋頂</li><li class="gone">${stage ? '　　她在這裡' : '　'}</li><li>12F　恢復期病房・家屬面談室</li><li>3–11F　一般病房</li><li>1–2F　門診・掛號・藥局</li></ol><a href="floor.html">看完整樓層</a></aside></div>
    </main>`;
  }

  function renderOutpatient() {
    const steps = ['step1', 'step2', 'step3', 'step4', 'step5'];
    return `<main class="page public-page outpatient-page">${publicHeading('outpatient', 'OUTPATIENT GUIDE')}
      <section class="schedule-banner"><div><span>${escapeHtml(t('outpatient.receptionLabel'))}</span><strong>${escapeHtml(t('outpatient.receptionTime'))}</strong></div><div><span>${escapeHtml(t('outpatient.consultationLabel'))}</span><strong>${escapeHtml(t('outpatient.consultationTime'))}</strong></div><div><span>${escapeHtml(t('outpatient.closedLabel'))}</span><strong>${escapeHtml(t('outpatient.closedDays'))}</strong></div></section>
      <section class="notice"><h2>${escapeHtml(t('outpatient.emergencyTitle'))}</h2><p>${escapeHtml(t('outpatient.emergencyBody'))}</p></section>
      <div class="content-columns"><section class="info-card"><h2>${escapeHtml(t('outpatient.firstTitle'))}</h2><p>${escapeHtml(t('outpatient.firstBody'))}</p><h3>${escapeHtml(t('outpatient.referralTitle'))}</h3><p>${escapeHtml(t('outpatient.referralBody'))}</p></section><section class="info-card"><h2>${escapeHtml(t('outpatient.returnTitle'))}</h2><p>${escapeHtml(t('outpatient.returnBody'))}</p><h3>${escapeHtml(t('outpatient.bringTitle'))}</h3><p>${escapeHtml(t('outpatient.bringBody'))}</p></section></div>
      <section class="visit-flow"><h2>${escapeHtml(t('outpatient.flowTitle'))}</h2><ol>${steps.map((step, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span><p>${escapeHtml(t(`outpatient.${step}`))}</p></li>`).join('')}</ol></section>
      <p class="page-note">${escapeHtml(t('outpatient.note'))}</p>
    </main>`;
  }

  function renderDepartments() {
    return `<main class="page public-page departments-page">${publicHeading('departments', 'DEPARTMENTS & CENTERS')}<div class="department-grid">${departmentGroups.map(group => `<section class="department-card"><h2>${escapeHtml(t(group.title))}</h2><ul>${splitItems(group.list).map((item, index) => {
      const slug = group.slugs[index];
      return `<li><a href="department.html?id=${escapeHtml(slug)}"><strong>${escapeHtml(item)}</strong><span aria-hidden="true">›</span></a></li>`;
    }).join('')}</ul></section>`).join('')}</div><section class="notice department-note"><h2>${escapeHtml(t('departments.reservationTitle'))}</h2><p>${escapeHtml(t('departments.reservationBody'))}</p></section><p class="page-note">${escapeHtml(t('departments.note'))}</p></main>`;
  }

  function departmentBreadcrumb(entry) {
    return `<div class="breadcrumb"><a href="index.html">${escapeHtml(t('nav.portal'))}</a><span aria-hidden="true">&gt;</span><a href="departments.html">${escapeHtml(t('nav.departments'))}</a><span aria-hidden="true">&gt;</span><span>${escapeHtml(entry.name)}</span></div>`;
  }

  function renderDepartment() {
    if (!activeDepartment) {
      return `<main class="page public-page department-detail-page">${publicHeading('departments', 'DEPARTMENTS & CENTERS')}<section class="notice"><h2>${escapeHtml(t('detail.notFoundTitle'))}</h2><p>${escapeHtml(t('detail.notFoundBody'))}</p></section><a class="primary-link" href="departments.html">${escapeHtml(t('detail.back'))}</a></main>`;
    }
    const entry = activeDepartment;
    const services = splitItems(`groups.${entry.group.id}.services`);
    const serial = `DRMH-${String(departmentGroups.indexOf(entry.group) + 1).padStart(2, '0')}${String(entry.index + 1).padStart(2, '0')}`;
    return `<main class="page public-page department-detail-page">${departmentBreadcrumb(entry)}
      <div class="page-heading public-heading department-heading"><p class="system-label">${escapeHtml(t('detail.open'))} / ${escapeHtml(serial)}</p><h1>${escapeHtml(entry.name)}</h1><p>${escapeHtml(t(`groups.${entry.group.id}.summary`))}</p></div>
      <div class="department-detail-layout"><section class="department-clinical"><h2>${escapeHtml(t('detail.clinicalTitle'))}</h2><p>${escapeHtml(t(`groups.${entry.group.id}.clinical`))}</p><h3>${escapeHtml(t('detail.servicesTitle'))}</h3><ul>${services.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section><aside class="department-practical"><h2>${escapeHtml(t('detail.scheduleTitle'))}</h2><p>${escapeHtml(t('detail.scheduleBody'))}</p><h2>${escapeHtml(t('detail.firstVisitTitle'))}</h2><p>${escapeHtml(t('detail.firstVisitBody'))}</p><dl><dt>${escapeHtml(t('detail.codeLabel'))}</dt><dd>${escapeHtml(serial)}</dd><dt>${escapeHtml(t('detail.updated'))}</dt><dd>2016/07/15</dd></dl></aside></div>
      <section class="department-related"><h2>${escapeHtml(t('detail.relatedTitle'))}</h2><div><a href="outpatient.html">${escapeHtml(t('detail.relatedOutpatient'))}</a><a href="doctors.html">${escapeHtml(t('detail.relatedDoctors'))}</a><a href="floor.html">${escapeHtml(t('detail.relatedFloor'))}</a></div></section>
      <a class="department-back" href="departments.html">‹ ${escapeHtml(t('detail.back'))}</a>
    </main>`;
  }

  const LEAVE = [16, 5, 12, 9, 3, 7, 14, 1, 10, 6, 2, 11, 4, 8, 13, 15], LEFT = [0, 0, 1, 4, 8, 13, 16];
  const WHY = ['2016 年 6 月 30 日離職', '長期休假中', '調職', '停止看診', '本人來電表示不會再來', '查無此人', '沒有這位醫師'];
  function renderDoctors() {
    const photoIds = ['d01', 'd02', 'd03', 'd04', 'd05', 'd06', 'd07', 'd08'];
    const all = photoIds.map((photo, i) => ({ photo, dept: t(`doctors.d${i + 1}Department`), name: t(`doctors.d${i + 1}Name`), role: t(`doctors.d${i + 1}Role`), field: t(`doctors.d${i + 1}Field`), time: t(`doctors.d${i + 1}Schedule`) }))
      .concat((window.W13_DOCTORS || []).map(([photo, dept, name, role, field, time]) => ({ photo, dept, name, role, field, time })));
    const cards = all.map((d, i) => {
      if (LEAVE[i] <= LEFT[storyDecay.level]) return `<article class="doctor-card gone"><figure class="doctor-photo"><span class="photo-mark" aria-hidden="true"></span></figure><div class="doctor-profile"><p class="doctor-department">${escapeHtml(d.dept)}</p><h2>${storyDecay.level >= 5 ? '　' : `<s>${escapeHtml(d.name)}</s>`}</h2><p class="doctor-role">${storyDecay.level >= 6 ? '' : WHY[Math.min(6, Math.floor(LEAVE[i] / 2.4))]}</p></div></article>`;
      return `<article class="doctor-card"><figure class="doctor-photo"><img src="assets/img/doctors/${d.photo}.webp" alt="" width="240" height="320" decoding="async"></figure><div class="doctor-profile"><p class="doctor-department">${escapeHtml(d.dept)}</p><h2>${escapeHtml(d.name)}</h2><p class="doctor-role">${escapeHtml(d.role)}</p><dl><dt>${escapeHtml(t('doctors.fieldLabel'))}</dt><dd>${escapeHtml(d.field)}</dd><dt>${escapeHtml(t('doctors.scheduleLabel'))}</dt><dd>${escapeHtml(d.time)}</dd></dl></div></article>`;
    }).join('');
    return `<main class="page public-page doctors-page">${publicHeading('doctors', 'MEDICAL STAFF')}<div class="staff-update"><span>${escapeHtml(t('doctors.updatedLabel'))}</span><strong>${escapeHtml(t('doctors.updated'))}</strong></div><section class="doctor-grid">${cards}</section><p class="page-note">${escapeHtml(t('doctors.note'))}</p></main>`;
  }

  function renderFloor() {
    const floors = ['f14', 'gap', 'f12', 'f11', 'f10', 'f9', 'f8', 'f7', 'f6', 'f5', 'f4', 'f3', 'f2', 'f1', 'b1', 'b2'];
    return `<main class="page public-page floor-page">${publicHeading('floor', 'FLOOR DIRECTORY')}<p class="directory-note">${escapeHtml(t('floor.publicNote'))}</p><div class="floor-directory">${floors.map(id => {
      return `<section class="floor-row${id === 'gap' ? ' omitted' : ''}"><strong>${escapeHtml(t(`floor.${id}Label`))}</strong><div><h2>${escapeHtml(t(`floor.${id}Title`))}</h2><p>${escapeHtml(t(`floor.${id}Body`))}</p></div></section>`;
    }).join('')}</div><p class="page-note">${escapeHtml(t('floor.note'))}</p></main>`;
  }

  function renderAccess() {
    return `<main class="page public-page access-page">${publicHeading('access', 'ACCESS & VISITING')}<div class="access-layout"><section class="map-panel" aria-label="${escapeHtml(t('access.mapLabel'))}"><div class="water-line"></div><span class="map-station station-one">${escapeHtml(t('access.station1Short'))}</span><span class="map-station station-two">${escapeHtml(t('access.station2Short'))}</span><strong class="map-hospital">${escapeHtml(t('global.institution'))}</strong><p>${escapeHtml(t('access.mapNotice'))}</p></section><section class="access-details"><h2>${escapeHtml(t('access.locationTitle'))}</h2><p>${escapeHtml(t('access.address'))}</p><dl><dt>${escapeHtml(t('access.railTitle'))}</dt><dd>${escapeHtml(t('access.railBody'))}</dd><dt>${escapeHtml(t('access.busTitle'))}</dt><dd>${escapeHtml(t('access.busBody'))}</dd><dt>${escapeHtml(t('access.carTitle'))}</dt><dd>${escapeHtml(t('access.carBody'))}</dd></dl></section></div><div class="content-columns"><section class="info-card"><h2>${escapeHtml(t('access.visitTitle'))}</h2><p>${escapeHtml(t('access.visitBody'))}</p><h3>${escapeHtml(t('access.entryTitle'))}</h3><p>${escapeHtml(t('access.entryBody'))}</p></section><section class="info-card"><h2>${escapeHtml(t('access.contactTitle'))}</h2><p>${escapeHtml(t('access.contactBody'))}</p><h3>${escapeHtml(t('access.barrierTitle'))}</h3><p>${escapeHtml(t('access.barrierBody'))}</p></section></div><p class="page-note">${escapeHtml(t('access.note'))}</p></main>`;
  }

  function renderAbout() {
    const overview = [
      ['about.operatorLabel', t('about.operatorValue')],
      ['about.openedLabel', '1998/04/01'],
      ['about.bedsLabel', '412'],
      ['about.departmentsLabel', '24'],
      ['about.directorLabel', t('doctors.d1Name')],
      ['about.locationLabel', t('global.region')]
    ];
    const stats = [
      ['about.outpatientStatLabel', '827'],
      ['about.emergencyStatLabel', '9,642'],
      ['about.ambulanceStatLabel', '4,108']
    ];
    return `<main class="page public-page about-page">${publicHeading('about', 'HOSPITAL PROFILE')}
      <section class="mission-panel"><h2>${escapeHtml(t('about.principleTitle'))}</h2><p>${escapeHtml(t('about.principleBody'))}</p></section>
      <div class="about-layout"><section><h2 class="lined-heading">${escapeHtml(t('about.overviewTitle'))}</h2><dl class="hospital-overview">${overview.map(([label, value]) => `<div><dt>${escapeHtml(t(label))}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl></section><section><h2 class="lined-heading">${escapeHtml(t('about.designationTitle'))}</h2><ul class="designation-list">${splitItems('about.designationList').map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section></div>
      <section class="activity-panel"><h2>${escapeHtml(t('about.statsTitle'))}</h2><div>${stats.map(([label, value]) => `<article><strong>${escapeHtml(value)}</strong><span>${escapeHtml(t(label))}</span></article>`).join('')}</div></section>
      <section class="history-panel"><h2>${escapeHtml(t('about.historyTitle'))}</h2><p>${escapeHtml(t('about.historyBody'))}</p></section>
      <p class="page-note">${escapeHtml(t('about.note'))}</p>
    </main>`;
  }

  function renderCooperation() {
    const steps = ['step1', 'step2', 'step3', 'step4'];
    return `<main class="page public-page cooperation-page">${publicHeading('cooperation', 'REGIONAL MEDICAL LIAISON')}
      <p class="professional-notice">${escapeHtml(t('cooperation.audienceNote'))}</p>
      <section class="liaison-desk"><div><p class="system-label">REGIONAL MEDICAL LIAISON OFFICE</p><h2>${escapeHtml(t('cooperation.deskTitle'))}</h2><p>${escapeHtml(t('cooperation.deskBody'))}</p></div><strong>${escapeHtml(t('cooperation.deskHours'))}</strong></section>
      <section class="referral-process"><h2 class="lined-heading">${escapeHtml(t('cooperation.referralTitle'))}</h2><p>${escapeHtml(t('cooperation.referralBody'))}</p><ol>${steps.map((step, index) => `<li><b>${index + 1}</b><span>${escapeHtml(t(`cooperation.${step}`))}</span></li>`).join('')}</ol></section>
      <div class="content-columns"><section class="info-card"><h2>${escapeHtml(t('cooperation.documentsTitle'))}</h2><ul class="document-list">${splitItems('cooperation.documentsList').map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul><h3>${escapeHtml(t('cooperation.urgentTitle'))}</h3><p>${escapeHtml(t('cooperation.urgentBody'))}</p></section><section class="info-card"><h2>${escapeHtml(t('cooperation.returnTitle'))}</h2><p>${escapeHtml(t('cooperation.returnBody'))}</p><a class="text-link" href="departments.html">${escapeHtml(t('nav.departments'))}</a></section></div>
      <p class="page-note">${escapeHtml(t('cooperation.note'))}</p>
    </main>`;
  }

  function renderNews() {
    const rows = [
      { date: t('portal.news1Date'), category: t('news.categoryFacility'), title: t('portal.news1Title'), body: t('portal.news1Body') },
      { date: t('news.n2Date'), category: t('news.categoryPatient'), title: t('news.n2Title'), body: t('news.n2Body') },
      { date: t('news.n3Date'), category: t('news.categoryEvent'), title: t('news.n3Title'), body: t('news.n3Body') },
      { date: t('news.n4Date'), category: t('news.categoryMedical'), title: t('news.n4Title'), body: t('news.n4Body') },
      { date: t('news.n5Date'), category: t('news.categoryFacility'), title: t('news.n5Title'), body: t('news.n5Body') },
      { date: t('portal.news2Date'), category: t('news.categoryAdmin'), title: t('portal.news2Title'), body: t('portal.news2Body') }
    ].concat((window.W13_NEWS || []).map(([date, category, title, body, odd]) => ({ date, category, title, body, odd }))).sort((a, b) => a.date < b.date ? 1 : -1);
    return `<main class="page public-page news-page">${publicHeading('news', 'NEWS & INFORMATION')}<section class="news-archive">${rows.map(row => `<article><div class="news-meta"><time>${escapeHtml(row.date)}</time><span>${escapeHtml(row.category)}</span></div><div><h2>${escapeHtml(row.title)}</h2><p>${escapeHtml(row.body)}</p>${row.odd ? '<div data-odd-shoe></div>' : ''}</div></article>`).join('')}</section><p class="page-note">${escapeHtml(t('news.note'))}</p></main>`;
  }

  function wallOpen() { try { return Object.keys(JSON.parse(localStorage.getItem('ward13_odd') || '{}')).length >= 7; } catch { return false; } }
  function renderBeauty() {
    if (!wallOpen()) return `<main class="beauty-locked"><p class="error-code">403</p><h1>${escapeHtml(t('beauty.lockedTitle'))}</h1><p>${escapeHtml(t('beauty.lockedBody'))}</p><a href="index.html#mai">${escapeHtml(t('beauty.return'))}</a></main>`;
    const phrase = t('beauty.phrase');
    const notes = Array.from({ length: 112 }, (_, index) => {
      const x = (index * 37 + index % 7 * 11) % 97;
      const y = (index * 23 + index % 5 * 17) % 96;
      const rotation = (index * 17 % 31) - 15;
      const scale = 76 + (index * 13 % 54);
      const delay = -(index * 71 % 900);
      return `<span class="beauty-note" aria-hidden="true" style="--note-x:${x}%;--note-y:${y}%;--note-r:${rotation}deg;--note-s:${scale}%;--note-delay:${delay}ms">${escapeHtml(phrase)}</span>`;
    }).join('');
    return `<main class="beauty-wall"><h1 class="visually-hidden">${escapeHtml(t('beauty.screenReader'))}</h1><div class="beauty-notes">${notes}</div><a class="beauty-exit" href="index.html#mai">${escapeHtml(t('beauty.return'))}</a></main>`;
  }

  function renderLost() {
    const requested = window.location.pathname.replace(/\/$/, '') || '/';
    return `<main class="page lost-page"><div class="error-heading"><p class="error-code">404</p><div><p class="system-label">PAGE NOT FOUND</p><h1>${escapeHtml(t('lost.title'))}</h1></div></div><p class="lost-lead">${escapeHtml(t('lost.body'))}</p><section class="error-help"><h2>${escapeHtml(t('lost.reasonTitle'))}</h2><ul><li>${escapeHtml(t('lost.reason1'))}</li><li>${escapeHtml(t('lost.reason2'))}</li><li>${escapeHtml(t('lost.reason3'))}</li></ul><p><strong>${escapeHtml(t('lost.requestedLabel'))}</strong> <code>${escapeHtml(requested)}</code></p></section><div class="lost-actions"><a class="primary-link" href="index.html">${escapeHtml(t('lost.home'))}</a></div><details class="legacy-check" data-action="legacy-check"><summary>${escapeHtml(t('lost.legacySummary'))}</summary><p>${escapeHtml(t('lost.legacyBody'))}</p><code>${escapeHtml(t('lost.marker'))}</code></details></main>`;
  }

  function sidebar() {
    const item = (file, name) => `<li><a href="${file}"${file === `${view}.html` ? ' aria-current="page"' : ''}>${name}</a></li>`, q = new URLSearchParams(location.search).get('q') || '';
    return `<aside class="st-side" aria-label="院內導覽">
      <form class="st-search" action="search.html" role="search"><input name="q" value="${escapeHtml(q)}" aria-label="站內搜尋" placeholder="站內搜尋" autocomplete="off"><button type="submit">搜尋</button></form>
      <h2>來院病患・家屬</h2><ul>${item('outpatient.html', '看診流程')}${item('schedule.html', '外來看診醫師表')}${item('admission.html', '住院須知')}${item('access.html', '交通・探視')}${item('guide.html', '常見問題')}${item('rights.html', '病患的權利與義務')}</ul>
      <h2>關於本院</h2><ul>${item('about.html', '醫院概要')}${item('nursing.html', '護理部')}${item('magazine.html', '院刊《潮騷》')}${item('recruit.html', '徵才資訊')}</ul>
      <div class="st-tel"><b>代表電話</b><strong>03-0000-0413</strong><span>平日 8:30－17:00<br>夜間請撥打後，不要出聲</span></div>
      <a class="st-ban b1" href="kids.html"><b>兒童候診區</b>一次只能玩一個</a><a class="st-ban b2" href="donate.html"><b>愛心募款</b>募款箱設置中</a><a class="st-ban b3" href="apply.html"><b>社會福利補助</b>線上申請</a>
    </aside>`;
  }

  function renderSite() {
    const page = window.W13_SITE[view];
    return `<main class="page public-page st-page"><div class="breadcrumb"><a href="index.html">${escapeHtml(t('nav.portal'))}</a><span aria-hidden="true">&gt;</span><span>${page.title}</span></div><div class="page-heading public-heading"><p class="system-label">${page.label}</p><h1>${page.title}</h1><p>${page.lead}</p></div>${page.body()}</main>`;
  }

  function hang() {
    const shots = window.W13_PHOTOS?.[view], after = app.querySelector('main .page-heading'); if (shots && after) after.insertAdjacentHTML('afterend', `<div class="st-photos">${shots.map(([file, later, from, cap]) => `<figure><img src="assets/img/hospital/${later && storyDecay.level >= from ? later : file}.webp" alt="${cap}" width="1200" height="800" decoding="async"><figcaption>${cap}</figcaption></figure>`).join('')}</div>`);
  }

  function fillSearch() {
    const box = document.getElementById('st-results'); if (!box) return; const q = (new URLSearchParams(location.search).get('q') || '').trim(), data = window.W13_SEARCH;
    if (!q) { box.innerHTML = '<p>請輸入關鍵字。</p>'; return; }
    const odd = data.odd.find(([k]) => k === q), hits = data.pages.filter(([name, , keys]) => name.includes(q) || keys.split(' ').some(k => k.includes(q) || q.includes(k)));
    box.innerHTML = `<p class="st-q">「<b>${escapeHtml(q)}</b>」的搜尋結果　${odd ? odd[1] : `${hits.length} 筆。`}</p>${odd ? `<p class="st-odd">${odd[2]}</p>` : ''}${hits.length ? `<ol class="st-hits">${hits.map(([name, file]) => `<li><a href="${file}">${name}</a><span>${location.host}/arg/${file}</span></li>`).join('')}</ol>` : odd ? '' : `<p>${storyDecay.level >= 4 ? '您要找的人，已經不在這裡了。' : '沒有符合的內容。請更換關鍵字。'}</p>`}`;
  }

  const renderers = { ...Object.fromEntries(Object.keys(window.W13_SITE || {}).map(id => [id, renderSite])), portal: renderPortal, about: renderAbout, news: renderNews, cooperation: renderCooperation, outpatient: renderOutpatient, departments: renderDepartments, department: renderDepartment, doctors: renderDoctors, floor: renderFloor, access: renderAccess, beauty: renderBeauty, lost: renderLost };

  function startDeadClock() {
    if (clockTimer) window.clearInterval(clockTimer);
    const updateClock = () => {
      const el = document.getElementById('arg-dead-clock');
      if (!el) return;
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const liveText = `2016/07/15 ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const stopped = storyDecay.level >= 4; el.textContent = stopped ? '2016/07/15 02:13:07' : liveText; el.classList.toggle('clock-dead', stopped);
    };
    updateClock();
    clockTimer = window.setInterval(updateClock, 1000);
  }

  function render() {
    storyDecay = getStoryDecayInfo();
    if (view === 'department') activeDepartment = departmentEntry(requestedDepartment);
    if (view === 'beauty' && wallOpen() && !state.beautySeen) {
      state.beautySeen = true; engine.addClue(state, 'beautiful_note'); engine.saveState(state);
      state = engine.loadState();
    }
    applyDocumentLocale();
    applyTextSize();
    const pageTitle = window.W13_SITE?.[view] ? window.W13_SITE[view].title : view === 'department' ? (activeDepartment?.name || t('departments.title')) : t(view === 'portal' ? 'portal.title' : `${view}.title`);
    document.title = view === 'beauty' ? pageTitle : `${pageTitle}｜${t('global.institution')}`;
    app.innerHTML = view === 'beauty' ? `${renderBeauty()}<div id="arg-toast" class="arg-toast" role="status"></div>` : `${header()}${isPublicView && window.W13_SITE ? `<div class="st-wrap">${sidebar()}${(renderers[view] || renderPortal)()}</div>` : (renderers[view] || renderPortal)()}${footer()}<div id="arg-toast" class="arg-toast" role="status"></div>`;
    hang();
    fillSearch();
    window.W13Odd?.mount(app, view, storyDecay.level);
    bindEvents();
    window.W13Ruin?.(app, storyDecay.level, { end: storyDecay.hasTrueEnd, view, toast: showToast });
    startDeadClock();
  }

  function showToast(message) {
    const toast = document.getElementById('arg-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    window.setTimeout(() => toast.classList.remove('visible'), 1800);
  }

  function bindEvents() {
    app.querySelector('[data-action="locale"]')?.addEventListener('change', event => {
      const nextLocale = event.currentTarget.value;
      if (!content.locales[nextLocale]) return;
      window.W13Lang?.go(nextLocale);
    });
    app.querySelectorAll('[data-action="text-size"]').forEach(button => button.addEventListener('click', () => {
      const nextSize = button.dataset.size;
      if (!['small', 'standard', 'large'].includes(nextSize)) return;
      textSize = nextSize;
      state.textSize = nextSize;
      engine.saveState(state);
      render();
    }));
    app.querySelector('[data-action="print"]')?.addEventListener('click', () => window.print());
    app.querySelectorAll('[data-dead]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); showToast(storyDecay.level >= 3 ? '檔案已遺失。' : '找不到檔案。請洽總務課。'); }));
  }

  console.info(['2016/07/15　首頁更新完成。', '2016/07/15　首頁更新完成。', '有一張海報被撕走了。明天再貼。', '總務課沒有人接電話。', '要改公告的人，今天也沒有來。', '這台主機還開著。我不知道是誰在付電費。', '……還有人在看嗎？'][storyDecay.level]);

  applyDocumentLocale();
  render();

  function reportPreviewMetrics() {
    if (window.parent === window || !window.location.pathname.includes('/preview/')) return;
    window.requestAnimationFrame(() => {
      const controls = [...document.querySelectorAll('button, a, input, select')].map(element => element.getBoundingClientRect()).filter(rect => rect.width > 0 && rect.height > 0);
      window.parent.postMessage({
        type: 'ward13-arg-preview-metrics',
        width: window.innerWidth,
        height: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        minControlHeight: controls.length ? Math.min(...controls.map(rect => Math.round(rect.height))) : 0,
        controlsOutsideViewport: controls.filter(rect => rect.left < 0 || rect.right > window.innerWidth + 1).length,
        locale: state.locale,
        view
      }, '*');
    });
  }

  window.addEventListener('load', reportPreviewMetrics);
  window.addEventListener('resize', reportPreviewMetrics);
  reportPreviewMetrics();
})();
