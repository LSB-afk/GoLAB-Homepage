// 모든 페이지 공통: 헤더/푸터 + 페이지별 렌더링. <body data-page="..."> 로 분기.
const L = window.LAB, N = window.NOTION;
const $ = (id) => document.getElementById(id);
// textContent only — data never injected as HTML
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  Object.assign(el, props);
  kids.flat().forEach((k) => k != null && k !== "" && el.append(k));
  return el;
}
const photo = (src, alt) => src ? h("img", { src, alt, loading: "lazy" }) : h("div", { className: "ph" });
const td = (c) => c instanceof Node ? h("td", {}, c) : h("td", { textContent: c ?? "" });
const table = (heads, rows) => h("table", {}, h("thead", {}, h("tr", {}, heads.map((t) => h("th", { textContent: t })))),
  h("tbody", {}, rows.map((r) => h("tr", {}, r.map(td)))));
const period = (a, b) => (a || "") + (b ? ` ~ ${b}` : "");
const dots = (d) => (d || "").replaceAll("-", ".");
const muted = (t) => t ? h("span", { className: "muted", textContent: t }) : null;
const link = (url, label) => h("a", { href: url, target: "_blank", rel: "noopener", textContent: label });
const band = (title, ...kids) => h("section", { className: "band" }, h("div", { className: "wrap" }, h("h2", { textContent: title }), ...kids));
const plain = (...kids) => h("section", { className: "plain" }, h("div", { className: "wrap" }, ...kids));
const empty = (t = "Coming soon.") => h("p", { className: "muted empty", textContent: t });
const year = (d) => (d || "").slice(0, 4);
const E = L.en || {};
const enName = (n) => E.names?.[n] || n;
const enRole = (r) => E.roles?.[r] || r;
const enText = (t) => E.text?.[(t || "").trim()] || t;

// ---------- 공통 헤더 (시립대 MoM Lab 메뉴 구조) ----------
const MENU = [
  ["home", "Home", "index.html"],
  ["supervisor", "Supervisor", "supervisor.html"],
  ["team", "Team Members", "students.html", [["students", "Students", "students.html"], ["alumni", "Alumni", "alumni.html"]]],
  ["publications", "Publications", "publications.html"],
  ["projects", "Projects", "projects.html"],
  ["lectures", "Lectures", "lectures.html"],
  ["events", "Event", "event.html", [["event", "Events", "event.html"], ["awards", "Awards", "awards.html"]]],
];
const page = document.body.dataset.page;
const isActive = (key, sub) => key === page || (sub || []).some(([k]) => k === page);
document.body.prepend(h("header", { className: "nav" },
  h("a", { className: "logo", href: "index.html" },
    h("b", { textContent: "G" }), "uidance & ", h("b", { textContent: "O" }), "perations Lab"),
  h("nav", {}, MENU.map(([key, label, href, sub]) => sub
    ? h("div", { className: "dropdown" + (isActive(key, sub) ? " active" : "") },
        h("a", { href, textContent: label + " ▾" }),
        h("div", { className: "menu" }, sub.map(([k, l, u]) => h("a", { href: u, textContent: l, className: k === page ? "active" : "" }))))
    : h("a", { href, textContent: label, className: isActive(key) ? "active" : "" })))));
document.body.append(h("footer", { textContent: `© ${new Date().getFullYear()} Go Lab, Hannam University` }));

const main = document.querySelector("main");
const title = (t) => main.append(h("h1", { className: "page-title", textContent: t }));

// ---------- 페이지별 ----------
const PAGES = {
  home() {
    main.append(h("section", { className: "hero" }, h("div", { className: "hero-inner" },
      h("img", { className: "hero-img", src: "img/main.jpg", alt: "Go Lab 구성원 단체 사진" }),
      h("h1", { className: "hero-title" }, h("b", { textContent: "G" }), "uidance", h("br"), "&", h("br"), h("b", { textContent: "O" }), "perations Lab"))));
    main.append(plain(h("div", { className: "two" },
      h("div", { className: "center" },
        h("p", { textContent: "If you wonder about our events and activities," }),
        h("p", { className: "big", textContent: L.welcome }),
        h("a", { className: "btn", href: "event.html", textContent: "Click here" })),
      h("div", {}, h("h2", { textContent: "Research Area" }),
        h("ul", { className: "areas" }, L.researchAreas.map((t) => h("li", { textContent: t })))))));
    main.append(plain(h("h2", { className: "center", textContent: "Lab Introduction" }),
      h("p", { className: "center slogan", textContent: L.slogan }),
      h("ul", { className: "about" }, L.about.map((t) => h("li", { textContent: t })))));
    const C = L.contact;
    main.append(plain(h("h2", { className: "center", textContent: "Contact" }), h("div", { className: "two" },
      h("iframe", { className: "map", loading: "lazy", title: "지도", src: `https://maps.google.com/maps?q=${encodeURIComponent(C.mapQuery)}&output=embed` }),
      h("div", {},
        h("h3", { textContent: "Address" }), h("p", { textContent: C.address }), h("p", { textContent: C.addressKo }),
        h("h3", { textContent: "E-mail" }), h("p", {}, h("a", { href: `mailto:${L.professor.email}`, textContent: L.professor.email })),
        h("h3", { textContent: "Tel" }), h("p", { textContent: L.professor.tel }),
        h("p", {}, C.links.flatMap((l, i) => [i ? " · " : "", link(l.url, l.label)]))))));
  },

  supervisor() {
    title("Supervisor");
    const P = L.professor, PN = N.members.find((m) => m.role === "교수") || {};
    const paras = [].concat(P.philosophy || []);
    main.append(plain(h("div", { className: "prof" }, photo(PN.photo, P.name), h("div", {},
      h("h2", { textContent: `Prof. ${P.name}` }),
      h("p", { className: "muted", textContent: P.title }),
      PN.interests ? h("p", {}, h("b", { textContent: "Research Interests  " }), enText(PN.interests)) : null,
      h("p", {}, "E-mail: ", h("a", { href: `mailto:${P.email}`, textContent: P.email }), " · Tel: ", P.tel,
        P.scholar ? [" · ", link(P.scholar, "Google Scholar")] : null),
      ...paras.map((t) => h("p", { className: "statement", textContent: t }))))));
    main.append(band("Experience", P.experience.length ? table(["Period", "Position", "Affiliation"], P.experience.map((e) => [e.period, e.position, e.affiliation])) : empty()));
    main.append(band("Education", P.education.length ? table(["Year", "Degree", "University"], P.education.map((e) => [e.year, e.degree, e.school])) : empty()));
  },

  students() {
    title("Students");
    const ORDER = ["석사과정 2년차", "석사과정 1년차", "연구원", "학부과정 4학년", "학부과정 3학년", "학부과정 2학년"];
    const list = N.members.filter((m) => ORDER.includes(m.role)).sort((a, b) => ORDER.indexOf(a.role) - ORDER.indexOf(b.role));
    const groups = [
      ["M.S. Students", list.filter((m) => m.role.startsWith("석사"))],
      ["Undergraduate Research Students", list.filter((m) => !m.role.startsWith("석사"))],
    ];
    for (const [name, people] of groups) {
      if (people.length) main.append(plain(h("h2", { className: "year", textContent: name }), h("div", { className: "people" }, people.map(person))));
    }
    if (!list.length) main.append(plain(empty()));
  },

  alumni() {
    title("Alumni");
    const known = ["교수", "석사과정 2년차", "석사과정 1년차", "연구원", "학부과정 4학년", "학부과정 3학년", "학부과정 2학년"];
    const list = N.members.filter((m) => !known.includes(m.role));
    main.append(plain(list.length ? h("div", { className: "people" }, list.map(person)) : empty("No alumni yet.")));
  },

  publications() {
    title("Publications");
    const GROUPS = [["SSCI/SCI(E)", ["SSCI", "SCIE"]], ["KCI", ["KCI", "국내전문학술지"]],
      ["International Conference", ["International Conference"]], ["Domestic Conference", ["Domestic Conference"]],
      ["Thesis", ["학위논문"]], ["Others", ["기타"]]];
    const known = GROUPS.flatMap(([, c]) => c);
    const rest = N.publications.filter((p) => !known.includes(p.category));
    for (const [name, cats] of [...GROUPS, ...(rest.length ? [["Etc.", [...new Set(rest.map((p) => p.category))]]] : [])]) {
      const list = N.publications.filter((p) => cats.includes(p.category));
      if (!list.length) continue;
      main.append(band(name, h("ul", { className: "pubs" }, list.map((p) => h("li", {},
        `${p.authors} (${year(p.date)}). ${p.title}. `, h("em", { textContent: p.venue }),
        p.pages ? `, ${p.pages}` : "", ". ", p.doi ? link(p.doi, "DOI") : null)))));
    }
  },

  projects() {
    title("Projects");
    const org = (p) => p.orgLogo ? h("img", { className: "org-logo", src: p.orgLogo, alt: "위탁기관" }) : (p.org || "");
    const name = (p) => h("div", {}, p.title, (p.role || p.status) ? h("div", { className: "small", textContent: [p.role, p.status].filter(Boolean).join(" · ") }) : null);
    main.append(band("", N.projects.length ? table(["Year", "Ordering Organization", "Title"],
      N.projects.map((p) => [period(year(p.start), year(p.end) !== year(p.start) ? year(p.end) : ""), org(p), name(p)])) : empty()));
  },

  lectures() {
    title("Lectures");
    main.append(band("Hannam University", L.lectures.length ? table(["Period", "Title"], L.lectures.map((l) => [l.period, l.title])) : empty()));
    main.append(band("Lab Seminar", table(["Date", "Presenter", "Topic"], N.seminars.map((s) => [dots(s.date), s.presenters, s.title]))));
  },

  event() {
    title("Event");
    const items = [
      ...N.events.map((e, i) => ({ ...e, href: `event-view.html?type=events&i=${i}` })),
      ...N.news.map((n, i) => ({ ...n, date: n.date.match(/\d{4}/) ? newsDate(n.date) : "", photos: [n.cover, ...n.photos].filter(Boolean), href: `event-view.html?type=news&i=${i}` })),
    ].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    for (const [y, list] of Object.entries(Object.groupBy(items, (x) => year(x.date) || "Others")).sort((a, b) => b[0].localeCompare(a[0]))) {
      main.append(plain(h("h2", { className: "year", textContent: y }), h("div", { className: "events" }, list.map((x) =>
        h("a", { className: "event-card", href: x.href }, photo(x.photos[0], enText(x.title)),
          h("strong", { textContent: enText(x.title) }), muted(period(dots(x.date), dots(x.dateEnd))))))));
    }
  },

  awards() {
    title("Awards");
    const names = (t) => (t || "").split(",").map((n) => enName(n.trim())).filter(Boolean).join(", ");
    main.append(plain(N.awards.length ? h("div", { className: "awards" }, N.awards.map((a) =>
      h("div", { className: "award" }, photo(a.photo, enText(a.title)),
        h("strong", { textContent: enText(a.title) }),
        a.prize ? h("span", { className: "prize", textContent: enText(a.prize) }) : null,
        muted(period(dots(a.date), dots(a.dateEnd))), muted(enText(a.place)), muted(names(a.members))))) : empty()));
  },

  eventView() {
    const q = new URLSearchParams(location.search);
    const x = (N[q.get("type")] || [])[Number(q.get("i"))];
    if (!x) { title("Event"); main.append(plain(empty("Item not found."))); return; }
    title(enText(x.title));
    const d = x.date && !/^\d{4}-/.test(x.date) ? newsDate(x.date) : x.date;
    main.append(plain(
      h("p", { className: "center muted", textContent: [period(dots(d), dots(x.dateEnd)), enText(x.place)].filter(Boolean).join(" · ") }),
      ...(x.body || []).map((t) => h("p", { textContent: enText(t) })),
      h("div", { className: "gallery" }, [x.cover, ...(x.photos || [])].filter(Boolean).map((src) => photo(src, enText(x.title)))),
      h("p", { className: "center" }, h("a", { className: "btn", href: "event.html", textContent: "← Back to Events" }))));
  },
};

function person(m) {
  return h("div", { className: "person" }, photo(m.photo, enName(m.name)),
    h("strong", { textContent: enName(m.name) }),
    h("span", { textContent: "Hannam University" }),
    muted(enRole(m.role)), muted(enText(m.interests)), muted(enText(m.history)),
    m.contact ? h("a", { className: "muted", href: `mailto:${m.contact}`, textContent: m.contact }) : null);
}

// "2026년 7월 17일 오후 3:37" → "2026-07-17"
function newsDate(t) {
  const m = t.match(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/);
  return m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : "";
}

PAGES[page]?.();
