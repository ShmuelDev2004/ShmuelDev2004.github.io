"use strict";

// יוצר רכיב HTML. טקסט נכנס תמיד כטקסט ולא כקוד.
function el(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) node.setAttribute(key, value);
  node.append(...children.filter((child) => child !== null && child !== undefined));
  return node;
}

function iconOf(app) {
  if (app.icon) return el("img", { class: "icon", src: app.icon, alt: "", width: 72, height: 72 });
  const letter = el("span", { class: "icon icon-letter", "aria-hidden": "true" }, app.name.trim().charAt(0));
  letter.style.backgroundColor = app.color || "";
  return letter;
}

function section(title, content) {
  return el("section", {}, el("h2", {}, title), content);
}

function list(items, tag = "ul") {
  return el(tag, {}, ...items.map((item) => el("li", {}, item)));
}

function downloadUrl(app) {
  const latest = `https://github.com/${app.repo}/releases/latest`;
  return app.file ? `${latest}/download/${encodeURIComponent(app.file)}` : latest;
}

function card(app) {
  const platform = PLATFORMS[app.platform];
  const meta = [app.requirements || (platform && platform.label), app.version && `גרסה ${app.version}`];
  return el("li", {},
    el("a", { class: "card", href: `app.html?id=${encodeURIComponent(app.id)}` },
      iconOf(app),
      el("div", { class: "card-text" },
        el("h3", {}, app.name),
        el("p", {}, app.tagline || ""),
        el("p", { class: "meta" }, ...meta.filter(Boolean).map((text) => el("span", {}, text))))));
}

function downloadBox(app) {
  const box = el("div", { class: "download" });
  if (app.released && app.repo) {
    const button = el("a", { class: "button", href: downloadUrl(app) }, "הורדה");
    button.style.backgroundColor = app.color || "";
    box.append(button, el("p", { class: "hint" }, "ההורדה מ-GitHub. לא נפתח אצלכם? כתבו לי ואעזור."));
  } else {
    box.append(el("p", { class: "soon" }, "הגרסה להורדה עוד לא פורסמה."));
  }
  return box;
}

function details(app) {
  const platform = PLATFORMS[app.platform];
  const rows = [
    ["גרסה", app.version],
    ["תאריך", app.date],
    ["גודל", app.size],
    ["דרישות", app.requirements || (platform && platform.label)],
  ].filter(([, value]) => value);
  return el("dl", { class: "facts" },
    ...rows.map(([name, value]) => el("div", {}, el("dt", {}, name), el("dd", {}, el("bdi", {}, value)))));
}

function shots(app) {
  return el("div", { class: "shots", tabindex: "0", role: "group", "aria-label": "תמונות מסך" },
    ...app.screenshots.map((shot) => el("img", { src: shot.src, alt: shot.alt || "" })));
}

function appPage(app) {
  const has = (items) => Array.isArray(items) && items.length > 0;
  const platform = PLATFORMS[app.platform];
  const page = document.createDocumentFragment();

  page.append(
    el("header", { class: "app-head" },
      iconOf(app),
      el("div", {}, el("h1", {}, app.name), el("p", {}, app.tagline || ""))),
    el("div", { class: "app-actions" }, downloadBox(app), details(app)));

  if (has(app.screenshots)) page.append(shots(app));
  if (has(app.description)) page.append(el("section", {}, ...app.description.map((text) => el("p", {}, text))));
  if (has(app.features)) page.append(section("מה אפשר לעשות", list(app.features)));
  if (has(app.whatsNew)) page.append(section(app.version ? `מה חדש בגרסה ${app.version}` : "מה חדש", list(app.whatsNew)));
  if (has(app.limits)) page.append(section("כדאי לדעת", list(app.limits)));
  if (platform && app.released) page.append(section("איך מתקינים", list(platform.install, "ol")));
  return page;
}

function start() {
  const home = document.getElementById("apps");
  const page = document.getElementById("app");

  // טעות הקלדה ב-apps.js מונעת מהקובץ כולו להיטען.
  if (typeof APPS === "undefined" || typeof PLATFORMS === "undefined") {
    (home || page).append(el("p", { class: "notice" }, "רשימת התוכנות לא נטענה. נסו לרענן את הדף."));
    console.error("apps.js לא נטען. כנראה חסר בו פסיק, גרשיים או סוגר.");
    return;
  }

  if (home) {
    home.append(...APPS.map(card));
    return;
  }

  const id = new URLSearchParams(location.search).get("id");
  const app = APPS.find((item) => item.id === id);
  if (!app) {
    page.append(el("div", { class: "notice" },
      el("h1", {}, "התוכנה לא נמצאה"),
      el("p", {}, "ייתכן שהקישור השתנה. ", el("a", { href: "index.html" }, "לכל התוכנות"))));
    return;
  }

  document.title = `${app.name} | יש עניין`;
  page.append(appPage(app));
  const mail = document.querySelector(".mail");
  mail.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(app.name)}`;
}

if (typeof CONTACT_EMAIL !== "undefined") {
  const mail = document.querySelector(".mail");
  mail.href = `mailto:${CONTACT_EMAIL}`;
  mail.firstElementChild.textContent = CONTACT_EMAIL;
}
start();
