"use strict";

const categories = [
  [
    "Nature & Adventure",
    "Reconnect with nature. Explore new places. Get outside.",
  ],
  [
    "Social & Connection",
    "Make time for people. Share moments. Build connections.",
  ],
  ["Body & Health", "Move your body. Feel stronger. Find your energy."],
  ["Self-care & Wellbeing", "Slow down. Recharge. Make time for yourself."],
  [
    "Culture & Entertainment",
    "Stay curious. Get inspired. Experience something new.",
  ],
  ["Food & Seasonal Flavours", "Taste the season. Enjoy the little pleasures."],
];
const seasons = {
  Winter: {
    start: "01-01",
    ideas: [
      "Take a winter hike",
      "Host a board game night",
      "Go ice skating",
      "Enjoy a sauna",
      "Visit a museum",
      "Make a hearty soup",
    ],
  },
  Spring: {
    start: "04-01",
    ideas: [
      "Take a cherry blossom walk",
      "Have an outdoor picnic",
      "Go on a cycling trip",
      "Plant balcony flowers",
      "Visit an open-air market",
      "Try white asparagus",
    ],
  },
  Summer: {
    start: "06-01",
    ideas: [
      "Spend a day by a lake",
      "Have a picnic with friends",
      "Go for a morning swim",
      "Read outdoors in the shade",
      "Visit a music festival",
      "Shop for local berries",
    ],
  },
  Fall: {
    start: "10-01",
    ideas: [
      "Take a woodland walk",
      "Meet a friend for tea",
      "Go on a brisk afternoon walk",
      "Enjoy a quiet evening with a book",
      "Visit a seasonal market",
      "Bake an apple pie",
    ],
  },
};
const moods = ["Low", "Okay", "Good"];
const energyLevels = ["Quiet", "Steady", "Lively"];
const storageKey = "seasonal-living-v10";
const activityTypes = ["Recurring", "Seasonal"];
const seasonNames = Object.keys(seasons);
const defaultStarts = Object.fromEntries(
  seasonNames.map((name) => [name, seasons[name].start]),
);
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeZone: "UTC",
});
const shortDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  timeZone: "UTC",
});
const monthNames = Array.from({ length: 12 }, (_, i) =>
  monthFormat.format(new Date(Date.UTC(2001, i, 1))),
);
const get = (id) => document.getElementById(id);
const newId = () => crypto.randomUUID();

function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part, i) => String(part).padStart(i === 0 ? 4 : 2, "0"))
    .join("-");
}

function seasonCalendar(day, starts = state.profile?.starts ?? defaultStarts) {
  const year = Number(day.slice(0, 4));
  const all = [year - 1, year, year + 1]
    .flatMap((y) =>
      seasonNames.map((name) => ({
        name,
        start: String(y).padStart(4, "0") + "-" + starts[name],
      })),
    )
    .sort((a, b) => a.start.localeCompare(b.start));
  const next = all.findIndex((entry) => entry.start > day);
  return all.slice(next - 1, next + 3).map((entry, i) => ({
    ...entry,
    end: all[next + i].start,
  }));
}

function currentSeason() {
  return seasonCalendar(localDay())[0].name;
}

function validStarts(starts) {
  if (!starts || typeof starts !== "object") return false;
  const days = seasonNames.map((name) => starts[name]);
  return (
    new Set(days).size === seasonNames.length &&
    days.every((day) => typeof day === "string" && validDate("2001-" + day))
  );
}

function offsetDay(day, offset) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function validDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  )
    return false;
  const date = new Date(value + "T00:00:00Z");
  return (
    !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}

const validId = (value) =>
  typeof value === "string" && /^[a-z0-9-]{1,80}$/i.test(value);
const nonempty = (value) => typeof value === "string" && Boolean(value.trim());
const validPhotos = (value) =>
  Array.isArray(value) &&
  value.every(
    (photo) =>
      typeof photo === "string" &&
      /^data:image\/(?:jpeg|png|gif|webp);base64,[A-Za-z0-9+/]+=*$/.test(photo),
  );
const uniqueRecords = (items) =>
  new Set(items.map(({ id }) => id)).size === items.length;

function starterState() {
  return {
    version: 10,
    activities: seasonNames.flatMap((season) =>
      seasons[season].ideas.map((title, category) => ({
        id: newId(),
        season,
        category,
        title,
        type: category === 1 || category === 2 ? "Recurring" : "Seasonal",
      })),
    ),
    plans: [],
    memories: [],
    reflections: [],
  };
}

function migrateLegacy(lists) {
  const migrated = {
    version: 10,
    activities: [],
    plans: [],
    memories: [],
    reflections: [],
  };
  // The older palette had one wellness group. Preserve those ideas under Self-care.
  const legacyCategories = [0, 4, 1, 5, 3];
  for (const season of seasonNames) {
    if (!Array.isArray(lists?.[season]))
      throw new Error("Missing seasonal list.");
    for (const row of lists[season]) {
      if (
        !nonempty(row?.n) ||
        !Number.isInteger(row.c) ||
        legacyCategories[row.c] === undefined ||
        (row.photos !== undefined && !validPhotos(row.photos))
      ) {
        throw new Error("Invalid legacy activity.");
      }
      const activity = {
        id: newId(),
        season,
        category: legacyCategories[row.c],
        title: row.n,
        type: row.k === "Seasonal" ? "Seasonal" : "Recurring",
      };
      migrated.activities.push(activity);
      if (row.done || row.note || row.photos?.length) {
        migrated.memories.push({
          id: newId(),
          activityId: activity.id,
          title: activity.title,
          date: null,
          note: typeof row.note === "string" ? row.note : "",
          photos: row.photos ?? [],
        });
      }
    }
  }
  return migrated;
}

function readBackup(value) {
  if (value?.version === undefined) return migrateLegacy(value);
  if (
    value.version !== 10 ||
    !Array.isArray(value.activities) ||
    !Array.isArray(value.plans) ||
    !Array.isArray(value.memories) ||
    !Array.isArray(value.reflections)
  ) {
    throw new Error("Unknown backup format.");
  }
  const validEntry = (entry) => validId(entry?.id) && nonempty(entry.title);
  const hasValidActivity = (item) =>
    item.activityId === undefined || validId(item.activityId);
  if (
    (value.profile !== undefined &&
      (typeof value.profile?.name !== "string" ||
        value.profile.name.length > 60 ||
        !validStarts(value.profile.starts))) ||
    !value.activities.every(
      (item) =>
        validEntry(item) &&
        seasonNames.includes(item.season) &&
        Number.isInteger(item.category) &&
        item.category >= 0 &&
        item.category < categories.length &&
        activityTypes.includes(item.type),
    ) ||
    !value.plans.every(
      (item) =>
        validEntry(item) &&
        hasValidActivity(item) &&
        validDate(item.date) &&
        item.date <= "9999-12-30",
    ) ||
    !value.memories.every(
      (item) =>
        validEntry(item) &&
        hasValidActivity(item) &&
        (item.plannedDate === undefined || validDate(item.plannedDate)) &&
        (item.date === null || validDate(item.date)) &&
        typeof item.note === "string" &&
        validPhotos(item.photos),
    ) ||
    !value.reflections.every(
      (item) =>
        item &&
        validDate(item.date) &&
        ["", ...moods].includes(item.mood) &&
        ["", ...energyLevels].includes(item.energy) &&
        Array.isArray(item.pride) &&
        item.pride.length <= 3 &&
        item.pride.every((note) => typeof note === "string"),
    ) ||
    ![value.activities, value.plans, value.memories].every(uniqueRecords) ||
    new Set(value.reflections.map(({ date }) => date)).size !==
      value.reflections.length
  ) {
    throw new Error("Invalid backup records.");
  }
  return value;
}

let state = starterState();
let stored = null;
let view = "welcome";
let season;
let exploreSort = "category";
let journalSort = "recent";
let dashboardPeriod = "month";
let dashboardDay;
let profileDraft = "";
let returningView = "today";
let pendingPride;
let prideTimer;
let renderedDay;
const main = get("screen");
const dialog = get("dialog");

function announce(message = "") {
  const target = dialog.open ? get("dialog-status") : get("status");
  if (target) target.textContent = message;
}

function commit(nextState) {
  try {
    if (localStorage.getItem(storageKey) !== stored) {
      announce("This preview changed in another tab. Reload before saving.");
      return false;
    }
    const snapshot = JSON.stringify(nextState);
    localStorage.setItem(storageKey, snapshot);
    stored = snapshot;
    state = nextState;
    return true;
  } catch {
    announce(
      "Could not save. Storage is full or unavailable. Your previous data is still available.",
    );
    return false;
  }
}

function build(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, onClick, className = "") {
  const element = build("button", text, className);
  element.type = "button";
  element.addEventListener("click", onClick);
  return element;
}

function submit(text, className = "primary") {
  const element = build("button", text, className);
  element.type = "submit";
  return element;
}

function field(label, input) {
  const wrapper = build("label", "", "field");
  wrapper.append(build("span", label), input);
  return wrapper;
}

function inputOf(type, value = "", required = true) {
  const input = document.createElement("input");
  input.type = type;
  input.value = value;
  input.required = required;
  return input;
}

function setView(nextView) {
  flushPride();
  if (
    nextView === "settings" &&
    ["today", "explore", "plan", "journal"].includes(view)
  ) {
    returningView = view;
  }
  view = nextView;
  render();
  main.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function render() {
  renderedDay = localDay();
  const views = {
    welcome: ["What should we call you?", showWelcome],
    seasons: ["When do your seasons start?", showSeasonSetup],
    today: ["Today", showToday],
    explore: ["Explore", showExplore],
    plan: ["Plan", showPlans],
    journal: ["Journal", showJournal],
    settings: ["Settings", showSettings],
    profile: ["Name and seasons", showSeasonSetup],
    dashboard: ["Your dashboard", showDashboard],
    privacy: ["Data & privacy", showInformation],
    impressum: ["Impressum", showInformation],
    about: ["About Seasonal Living", showInformation],
    feedback: ["Leave feedback", showInformation],
  };
  const [titleText, show] = views[view];
  const setup = view === "welcome" || view === "seasons";
  const activeSeason = view === "explore" ? season : currentSeason();
  document.body.dataset.season = activeSeason;
  document.body.dataset.view = ["today", "explore", "plan", "journal"].includes(
    view,
  )
    ? view
    : "utility";
  get("settings").hidden = setup || view === "settings";
  get("main-navigation").hidden = setup;
  get("season-label").textContent = currentSeason() + " · Germany";
  for (const tab of document.querySelectorAll("[data-view]")) {
    if (tab.dataset.view === view) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
  announce();
  main.replaceChildren();
  const title = build("h1", titleText);
  title.tabIndex = -1;
  main.append(title);
  show();
}

function refreshDay() {
  if (
    document.hidden ||
    dialog.open ||
    localDay() === renderedDay ||
    !["today", "explore", "plan", "journal", "dashboard"].includes(view)
  )
    return;
  flushPride();
  if (season === seasonCalendar(renderedDay)[0].name) season = currentSeason();
  render();
}

function formDialog(title, content, saveLabel, onSave, theme = "") {
  const heading = build("h2", title);
  heading.id = "dialog-title";
  const form = document.createElement("form");
  const status = build("p", "", "status");
  status.id = "dialog-status";
  status.setAttribute("role", "status");
  const actions = build("div", "", "actions");
  actions.append(
    submit(saveLabel),
    button("Cancel", () => dialog.close()),
  );
  form.append(...content, actions, status);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = onSave();
    if (typeof message !== "string") return;
    dialog.close();
    render();
    announce(message);
  });
  dialog.dataset.theme = theme;
  dialog.replaceChildren(heading, form);
  if (!dialog.open) dialog.showModal();
  return form;
}

function reflection(day) {
  return (
    state.reflections.find(({ date }) => date === day) ?? {
      date: day,
      mood: "",
      energy: "",
      pride: [],
    }
  );
}

function saveReflection(entry) {
  const reflections = state.reflections.filter(
    ({ date }) => date !== entry.date,
  );
  if (entry.mood || entry.energy || entry.pride.some(Boolean))
    reflections.push(entry);
  return commit({ ...state, reflections });
}

function showWelcome() {
  const name = inputOf("text", profileDraft, false);
  name.autocomplete = "given-name";
  name.maxLength = 60;
  const form = build("form", "", "card settings-form");
  form.append(
    build("p", "Use the name you’d like to see in your daily greeting."),
    field("Your name", name),
    submit("Continue"),
    button("Skip name", () => {
      profileDraft = "";
      setView("seasons");
    }),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    profileDraft = name.value.trim();
    setView("seasons");
  });
  main.append(form);
}

function seasonFields(starts) {
  const group = build("div", "", "date-settings");
  const controls = seasonNames.map((name) => {
    const [monthValue, dayValue] = starts[name].split("-").map(Number);
    const month = document.createElement("select");
    const day = document.createElement("select");
    month.setAttribute("aria-label", name + " month");
    day.setAttribute("aria-label", name + " day");
    monthNames.forEach((label, index) =>
      month.add(new Option(label, index + 1)),
    );
    month.value = monthValue;
    function populateDays(selectedDay) {
      const count = new Date(
        Date.UTC(2001, Number(month.value), 0),
      ).getUTCDate();
      day.replaceChildren(
        ...Array.from({ length: count }, (_, i) => new Option(i + 1, i + 1)),
      );
      day.value = Math.min(selectedDay, count);
    }
    populateDays(dayValue);
    month.addEventListener("change", () => populateDays(Number(day.value)));
    const dates = build("fieldset");
    dates.append(
      build("legend", name),
      field("Month", month),
      field("Day", day),
    );
    group.append(dates);
    return { name, month, day };
  });
  return {
    group,
    read: () =>
      Object.fromEntries(
        controls.map(({ name, month, day }) => [
          name,
          [month.value, day.value]
            .map((part) => part.padStart(2, "0"))
            .join("-"),
        ]),
      ),
  };
}

function showSeasonSetup() {
  const editing = view === "profile";
  const name = inputOf("text", state.profile?.name ?? profileDraft, false);
  name.autocomplete = "given-name";
  name.maxLength = 60;
  const { group, read } = seasonFields(state.profile?.starts ?? defaultStarts);
  const form = build("form", "", "card settings-form");
  if (editing) form.append(field("Your name", name));
  const status = build("p", "", "status");
  status.setAttribute("role", "status");
  form.append(
    build(
      "p",
      "Choose a month and day for each season. The dates repeat every year.",
      "muted",
    ),
    group,
    submit(editing ? "Save settings" : "Start using Seasonal Living"),
    button("Back", () => setView(editing ? "settings" : "welcome")),
    status,
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const starts = read();
    if (!validStarts(starts)) {
      status.textContent = "Choose a different start date for each season.";
      return;
    }
    if (commit({ ...state, profile: { name: name.value.trim(), starts } })) {
      season = currentSeason();
      setView(editing ? "settings" : "today");
      if (editing) announce("Settings saved.");
    }
  });
  main.append(form);
}

function showSettings() {
  const links = build("section", "", "card settings-list");
  for (const [label, target] of [
    ["Name and seasons", "profile"],
    ["Dashboard", "dashboard"],
    ["Data & privacy", "privacy"],
    ["Impressum", "impressum"],
    ["About the project", "about"],
    ["Leave feedback", "feedback"],
  ])
    links.append(button(label, () => setView(target)));
  main.append(
    links,
    button("Back to " + returningView, () => setView(returningView)),
  );
}

function showInformation() {
  const card = build("section", "", "card");
  if (view === "privacy") {
    const actions = build("div", "", "actions");
    actions.append(
      button("Export backup", () =>
        download(
          JSON.stringify(state),
          "application/json",
          "seasonal-backup.json",
        ),
      ),
      button("Import backup", () => get("backup-file").click()),
    );
    card.append(
      build(
        "p",
        "This preview saves your name, season dates, check-ins, plans and memories in this browser.",
      ),
      build(
        "p",
        "Backups contain this personal data, including notes and photos. Opening Google Calendar shares a plan’s title and date with Google.",
      ),
      actions,
    );
  } else {
    const copies = {
      impressum: "Publisher details will be added before public launch.",
      about:
        "Seasonal Living helps you find, plan and remember everyday experiences in Germany.",
      feedback: "The feedback form will be added in a later preview.",
    };
    card.append(build("p", copies[view]));
  }
  main.append(
    card,
    button("Back to settings", () => setView("settings")),
  );
}

function dashboardRange(day, period) {
  const year = day.slice(0, 4);
  if (period === "year") {
    return {
      start: year + "-01-01",
      end: Number(year) + 1 + "-01-01",
      label: year,
    };
  }
  if (period === "season") {
    const { name, start, end } = seasonCalendar(day)[0];
    const last = offsetDay(end, -1);
    const years =
      start.slice(0, 4) +
      (start.slice(0, 4) === last.slice(0, 4) ? "" : "–" + last.slice(0, 4));
    return { start, end, label: name + " " + years };
  }
  const start = day.slice(0, 7) + "-01";
  const next = new Date(start + "T00:00:00Z");
  next.setUTCMonth(next.getUTCMonth() + 1);
  return {
    start,
    end: next.toISOString().slice(0, 10),
    label: monthFormat.format(new Date(start)) + " " + year,
  };
}

function showDashboard() {
  const controls = build("div", "", "scale");
  for (const [period, label] of [
    ["month", "Month"],
    ["season", "Season"],
    ["year", "Year"],
  ]) {
    const choice = button(label, () => {
      dashboardPeriod = period;
      render();
      main.querySelector('.scale [aria-pressed="true"]').focus();
    });
    choice.setAttribute("aria-pressed", String(period === dashboardPeriod));
    controls.append(choice);
  }
  const { start, end, label } = dashboardRange(
    dashboardDay ?? localDay(),
    dashboardPeriod,
  );
  const inDateRange = (day) => day && day >= start && day < end;
  const inRange = (entry) => inDateRange(entry.date);
  const reflections = state.reflections.filter(inRange);
  const metrics = build("div", "", "metrics");
  for (const [name, value] of [
    ["Experiences logged", state.memories.filter(inRange).length],
    [
      "Plans saved",
      state.plans.filter(inRange).length +
        state.memories.filter(({ plannedDate }) => inDateRange(plannedDate))
          .length,
    ],
    [
      "Check-in days",
      reflections.filter((entry) => entry.mood || entry.energy).length,
    ],
    [
      "Pride notes",
      reflections.flatMap((entry) => entry.pride.filter(Boolean)).length,
    ],
  ]) {
    const tile = build("div", "", "card");
    tile.append(build("strong", String(value)), build("span", name));
    metrics.append(tile);
  }
  const heading = build("h2", label);
  const periodNav = build("div", "", "actions");
  for (const [label, day] of [
    ["Previous period", offsetDay(start, -1)],
    ["Next period", end],
  ]) {
    periodNav.append(
      button(label, () => {
        dashboardDay = day;
        render();
        main.querySelector("h2").tabIndex = -1;
        main.querySelector("h2").focus();
      }),
    );
  }
  const dates = build(
    "p",
    dayFormat.format(new Date(start)) +
      " – " +
      dayFormat.format(new Date(offsetDay(end, -1))),
    "muted",
  );
  main.append(
    controls,
    heading,
    dates,
    periodNav,
    metrics,
    button("Back to settings", () => setView("settings"), "back"),
  );
}

function flushPride() {
  clearTimeout(prideTimer);
  const save = pendingPride;
  pendingPride = undefined;
  if (save) save();
}

function showToday() {
  const day = localDay();
  const activeSeason = currentSeason();
  const name = state.profile?.name;
  main.append(build("p", dayFormat.format(new Date(day)), "muted"));

  const checkIn = build("section", "", "card check-in");
  checkIn.append(
    build(
      "h2",
      name ? "How do you feel today, " + name + "?" : "How do you feel today?",
    ),
  );
  for (const [key, label, values] of [
    ["mood", "Mood", moods],
    ["energy", "Energy", energyLevels],
  ]) {
    const title = build("h3", label);
    const scale = build("div", "", "scale");
    scale.setAttribute("role", "group");
    scale.setAttribute("aria-label", label);
    for (const value of values) {
      const choice = button(value, () => {
        flushPride();
        const entry = reflection(day);
        const selected = entry[key] === value ? "" : value;
        if (saveReflection({ ...entry, [key]: selected })) {
          for (const option of scale.children)
            option.setAttribute(
              "aria-pressed",
              String(option.textContent === selected),
            );
          announce(label + (selected ? " saved for today." : " cleared."));
        }
      });
      choice.setAttribute(
        "aria-pressed",
        String(reflection(day)[key] === value),
      );
      scale.append(choice);
    }
    checkIn.append(title, scale);
  }

  const pride = build("section", "", "card");
  const inputs = build("div", "", "pride-fields");
  for (let index = 0; index < 3; index++) {
    const thought = inputOf("text", reflection(day).pride[index] ?? "", false);
    thought.placeholder = "Note " + (index + 1);
    thought.setAttribute("aria-label", "Pride note " + (index + 1));
    thought.maxLength = 200;
    thought.addEventListener("input", () => {
      clearTimeout(prideTimer);
      pendingPride = () => {
        const entry = reflection(day);
        const notes = Array.from(inputs.children, (field) =>
          field.value.trim(),
        );
        if (notes.every((note, i) => note === (entry.pride[i] ?? ""))) return;
        if (saveReflection({ ...entry, pride: notes }))
          announce("Pride notes saved.");
      };
      prideTimer = setTimeout(flushPride, 300);
    });
    thought.addEventListener("change", flushPride);
    inputs.append(thought);
  }
  pride.append(build("h2", "Three things I’m proud of"), inputs);

  const hero = build("section", "", "hero");
  const art = new Image();
  art.src = "art/" + activeSeason.toLowerCase() + ".png";
  art.alt = "";
  const inspiration = state.activities.find(
    (idea) => idea.season === activeSeason,
  );
  hero.append(
    art,
    build("p", "From the " + activeSeason + " list", "eyebrow"),
    build("h2", inspiration?.title ?? "Find something you’d enjoy"),
    button(
      "Explore seasonal ideas",
      () => {
        season = activeSeason;
        setView("explore");
      },
      "primary wide",
    ),
  );
  main.append(
    checkIn,
    pride,
    button("View dashboard", () => setView("dashboard"), "wide"),
    hero,
  );
}

function showExplore() {
  main.append(
    build("p", "Seasonal ideas for wherever you are in Germany.", "muted"),
  );
  const seasonPicker = build("div", "", "seasons");
  const calendar = seasonCalendar(localDay());
  const selected = calendar.find(({ name }) => name === season);
  for (const { name } of calendar) {
    const choice = button(name, () => {
      season = name;
      render();
      main.querySelector('[aria-pressed="true"]').focus();
    });
    choice.setAttribute("aria-pressed", String(name === season));
    seasonPicker.append(choice);
  }
  const hero = build("section", "", "hero");
  hero.append(
    build(
      "p",
      season === calendar[0].name ? "Current season" : "Season",
      "eyebrow",
    ),
    build("h2", season),
    build(
      "p",
      shortDay.format(new Date(selected.start)) +
        " – " +
        shortDay.format(new Date(offsetDay(selected.end, -1))),
      "muted",
    ),
  );
  const toolbar = build("div", "", "section-header");
  toolbar.append(
    build("h2", "Activities"),
    sortField(
      "Sort activities",
      [
        ["category", "List order"],
        ["title", "A–Z"],
        ["todo", "To do first"],
      ],
      exploreSort,
      (value) => {
        exploreSort = value;
      },
    ),
  );
  const grid = build("div", "", "categories");
  categories.forEach(([name, subtitle], category) => {
    const card = build("section", "", "card");
    card.append(build("h2", name), build("p", subtitle, "muted"));
    const activities = state.activities.filter(
      (item) => item.season === season && item.category === category,
    );
    if (exploreSort === "title")
      activities.sort((a, b) => a.title.localeCompare(b.title));
    if (exploreSort === "todo")
      activities.sort(
        (a, b) =>
          Number(Boolean(latestMemory(a))) - Number(Boolean(latestMemory(b))),
      );
    for (const activity of activities) card.append(ideaRow(activity));
    const form = build("form", "", "inline-add");
    const input = inputOf("text");
    input.placeholder = "Add an activity";
    input.setAttribute("aria-label", "Add activity to " + name);
    input.maxLength = 180;
    form.append(input, submit("Add"));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const title = input.value.trim();
      if (!title) return;
      const activity = {
        id: newId(),
        title,
        season,
        category,
        type: "Recurring",
      };
      if (commit({ ...state, activities: [...state.activities, activity] })) {
        render();
        main.querySelectorAll(".inline-add input")[category].focus();
        announce("Activity added.");
      }
    });
    card.append(form);
    grid.append(card);
  });
  main.append(seasonPicker, hero, toolbar, grid);
}

function sortField(label, options, selected, update) {
  const select = document.createElement("select");
  select.setAttribute("aria-label", label);
  for (const [value, name] of options) select.add(new Option(name, value));
  select.value = selected;
  select.addEventListener("change", () => {
    update(select.value);
    render();
    main.querySelector("select").focus();
  });
  return select;
}

function relatedTo(entry, activity) {
  if (entry.activityId) return entry.activityId === activity.id;
  return (
    entry.title === activity.title &&
    state.activities.filter((item) => item.title === entry.title).length === 1
  );
}

function latestMemory(activity) {
  return state.memories
    .filter((memory) => relatedTo(memory, activity))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))[0];
}

function ideaRow(activity) {
  const row = build("div", "", "idea");
  const memory = latestMemory(activity);
  const plan = state.plans.find((entry) => relatedTo(entry, activity));
  const mark = document.createElement("input");
  mark.type = "checkbox";
  mark.checked = Boolean(memory);
  mark.id = "activity-" + activity.id;
  mark.setAttribute(
    "aria-label",
    (memory ? "View memory for " : "Mark complete: ") + activity.title,
  );
  mark.addEventListener("change", () => {
    mark.checked = Boolean(memory);
    editMemory(
      memory ?? { title: activity.title, activityId: activity.id },
      memory ? undefined : plan?.id,
    );
  });
  const label = build("label", activity.title);
  label.htmlFor = mark.id;
  const title = build("div", "", "idea-title");
  title.append(mark, label);
  const summary = build("div");
  summary.append(
    title,
    build(
      "small",
      plan
        ? "Planned · " + shortDay.format(new Date(plan.date))
        : activity.type,
    ),
  );
  const actions = build("div", "", "actions");
  if (memory)
    actions.append(
      button("Log again", () =>
        editMemory({ title: activity.title, activityId: activity.id }),
      ),
    );
  else if (plan) actions.append(button("Calendar", () => exportPlan(plan)));
  else
    actions.append(
      button(
        "Plan",
        () => choosePlanDate(activity.title, { activityId: activity.id }),
        "primary",
      ),
    );
  const edit = button("Edit", () => editIdea(activity, row));
  edit.setAttribute("aria-label", "Edit " + activity.title);
  actions.append(edit);
  row.append(summary, actions);
  return row;
}

function editIdea(activity, row) {
  const form = build("form", "", "inline-add");
  const title = inputOf("text", activity.title);
  title.setAttribute("aria-label", "Activity name");
  title.maxLength = Math.max(180, activity.title.length);
  const kind = document.createElement("select");
  kind.setAttribute("aria-label", "Activity type");
  for (const value of activityTypes) kind.add(new Option(value));
  kind.value = activity.type;
  const restoreRow = () => row.replaceWith(ideaRow(activity));
  form.append(
    title,
    kind,
    submit("Save"),
    button("Cancel", restoreRow),
    button("Delete", () => {
      if (
        confirm(
          "Delete this activity from Explore? Its plans and memories are kept.",
        ) &&
        commit({
          ...state,
          activities: state.activities.filter(({ id }) => id !== activity.id),
        })
      ) {
        render();
        announce("Activity deleted.");
      }
    }),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!title.value.trim()) return;
    const updated = {
      ...activity,
      title: title.value.trim(),
      type: kind.value,
    };
    const activities = state.activities.map((item) =>
      item.id === activity.id ? updated : item,
    );
    if (commit({ ...state, activities })) {
      row.replaceWith(ideaRow(updated));
      announce("Activity saved.");
    }
  });
  row.replaceChildren(form);
  title.focus();
  title.select();
}

function choosePlanDate(title, existing) {
  const date = inputOf("date", existing?.date ?? localDay());
  date.min =
    existing?.date && existing.date < localDay() ? existing.date : localDay();
  date.max = "9999-12-30";
  formDialog(
    "Choose a date",
    [build("p", title), field("Planned date", date)],
    "Review plan",
    () => {
      if (!validDate(date.value)) return;
      const plan = {
        id: existing?.id ?? newId(),
        activityId: existing?.activityId,
        title,
        date: date.value,
      };
      const review = formDialog(
        "Review your plan",
        [
          build("p", plan.title),
          build("p", dayFormat.format(new Date(plan.date))),
          button("Change date", () => choosePlanDate(title, plan)),
        ],
        "Save plan",
        () => {
          const plans = [
            ...state.plans.filter(({ id }) => id !== plan.id),
            plan,
          ];
          if (commit({ ...state, plans })) {
            view = "plan";
            return "Plan saved.";
          }
        },
        "plan",
      );
      review.querySelector('button[type="submit"]').focus();
    },
    "plan",
  );
  date.focus();
}

function showPlans() {
  main.append(
    build("p", "Keep a little time for something you’d enjoy.", "muted"),
  );
  const plans = [...state.plans].sort((a, b) => a.date.localeCompare(b.date));
  if (!plans.length) {
    const empty = build("section", "", "card");
    empty.append(
      build("h2", "No plans yet"),
      build("p", "Choose an activity from Explore and pick a day.", "muted"),
    );
    main.append(empty);
  }
  for (const plan of plans) {
    const card = build("article", "", "card");
    const date = build("time", dayFormat.format(new Date(plan.date)));
    date.dateTime = plan.date;
    const actions = build("div", "", "actions");
    actions.append(
      button("Add to calendar", () => exportPlan(plan), "primary"),
      button("Log experience", () =>
        editMemory({ title: plan.title, activityId: plan.activityId }, plan.id),
      ),
      button("Change date", () => choosePlanDate(plan.title, plan)),
      button("Remove", () => {
        if (
          confirm("Remove this plan?") &&
          commit({
            ...state,
            plans: state.plans.filter(({ id }) => id !== plan.id),
          })
        ) {
          render();
          announce("Plan removed.");
        }
      }),
    );
    card.append(date, build("h2", plan.title), actions);
    main.append(card);
  }
  main.append(
    button("Find an idea to plan", () => setView("explore"), "primary wide"),
  );
}

function download(contents, type, filename) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([contents], { type }));
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function compactDate(day, offset = 0) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function calendarFile(plan) {
  const summary = plan.title
    .replace(/[\\,;]/g, "\\$&")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/[\x00-\x08\x0b-\x1f\x7f]/g, "");
  const encoder = new TextEncoder();
  function fold(line) {
    let remaining = 75;
    let result = "";
    for (const character of line) {
      const bytes = encoder.encode(character).length;
      if (bytes > remaining) {
        result += "\r\n ";
        remaining = 74;
      }
      result += character;
      remaining -= bytes;
    }
    return result;
  }
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Seasonal Living//Plan//EN",
    "BEGIN:VEVENT",
    "UID:" + plan.id + "@seasonal-living.local",
    "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ""),
    "DTSTART;VALUE=DATE:" + compactDate(plan.date),
    "DTEND;VALUE=DATE:" + compactDate(plan.date, 1),
    "SUMMARY:" + summary,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}

function exportPlan(plan) {
  const google = build("a", "Open Google Calendar", "button primary");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: plan.title,
    dates: compactDate(plan.date) + "/" + compactDate(plan.date, 1),
  });
  google.href = "https://calendar.google.com/calendar/render?" + params;
  google.target = "_blank";
  google.rel = "noopener noreferrer";
  const heading = build("h2", "Add to calendar");
  heading.id = "dialog-title";
  const actions = build("div", "", "actions");
  actions.append(
    google,
    button("Download .ics", () => {
      download(
        calendarFile(plan),
        "text/calendar;charset=utf-8",
        "seasonal-plan.ics",
      );
    }),
    button("Close", () => dialog.close()),
  );
  dialog.dataset.theme = "plan";
  dialog.replaceChildren(
    heading,
    build("p", plan.title + " · " + dayFormat.format(new Date(plan.date))),
    build(
      "p",
      "Opening Google Calendar shares the activity title and date with Google.",
    ),
    actions,
  );
  dialog.showModal();
}

function showJournal() {
  main.append(
    build(
      "p",
      "Revisit what you did and keep the details you want to remember.",
      "muted",
    ),
  );
  const toolbar = build("div", "", "actions");
  toolbar.append(
    button("Log an experience", () => editMemory({ title: "" }), "primary"),
    sortField(
      "Sort memories",
      [
        ["recent", "Newest first"],
        ["oldest", "Oldest first"],
      ],
      journalSort,
      (value) => {
        journalSort = value;
      },
    ),
  );
  main.append(toolbar);
  const dated = state.memories
    .filter(({ date }) => date)
    .sort((a, b) =>
      journalSort === "recent"
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date),
    );
  const memories = [...dated, ...state.memories.filter(({ date }) => !date)];
  if (!memories.length) {
    const empty = build("section", "", "card");
    empty.append(
      build("h2", "No memories yet"),
      build("p", "A short note or a photo is enough.", "muted"),
    );
    main.append(empty);
    return;
  }
  const list = build("section", "", "card memory-list");
  list.append(build("h2", "Memories"));
  for (const memory of memories) {
    const item = build("details");
    const summary = build("summary");
    const date = memory.date
      ? dayFormat.format(new Date(memory.date))
      : "Date missing · Imported from an earlier version";
    const meta = [
      date,
      memory.photos.length ? memory.photos.length + " photos" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    summary.append(
      build("strong", memory.title),
      build("br"),
      build("small", meta),
    );
    item.append(summary);
    if (memory.note) item.append(build("p", memory.note, "note"));
    if (memory.plannedDate)
      item.append(
        build(
          "p",
          "Planned for " + dayFormat.format(new Date(memory.plannedDate)),
          "muted",
        ),
      );
    if (memory.photos.length) {
      const gallery = build("div", "", "gallery");
      memory.photos.forEach((src, index) => {
        const photo = new Image();
        photo.src = src;
        photo.alt = "Memory photo " + (index + 1);
        photo.loading = "lazy";
        gallery.append(photo);
      });
      item.append(gallery);
    }
    item.append(button("Edit memory", () => editMemory(memory)));
    list.append(item);
  }
  main.append(list);
}

async function compressPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(
      1,
      1000 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.65);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function editMemory(memory, planId) {
  const title = inputOf("text", memory.title);
  title.maxLength = Math.max(180, memory.title.length);
  const savedWithoutDate = memory.date === null;
  const date = inputOf(
    "date",
    savedWithoutDate ? "" : (memory.date ?? localDay()),
    !savedWithoutDate,
  );
  date.max = localDay();
  const note = build("textarea", "");
  note.value = memory.note ?? "";
  note.rows = 3;
  const photos = [...(memory.photos ?? [])];
  const gallery = build("div", "", "gallery");
  function drawPhotos() {
    gallery.replaceChildren();
    photos.forEach((source, index) => {
      const tile = build("div");
      const image = new Image();
      image.src = source;
      image.alt = "Memory photo " + (index + 1);
      const remove = button("×", () => {
        photos.splice(index, 1);
        drawPhotos();
      });
      remove.setAttribute("aria-label", "Remove photo " + (index + 1));
      tile.append(image, remove);
      gallery.append(tile);
    });
  }
  drawPhotos();
  const picker = inputOf("file", "", false);
  picker.accept = "image/*";
  picker.multiple = true;
  picker.hidden = true;
  const add = button("Add photos", () => picker.click());
  const fields = [
    field("Experience", title),
    field("Actual date", date),
    field("Notes", note),
    gallery,
    add,
    picker,
  ];
  if (memory.id) {
    fields.push(
      button("Delete memory", () => {
        if (
          confirm("Delete this memory and its photos?") &&
          commit({
            ...state,
            memories: state.memories.filter(({ id }) => id !== memory.id),
          })
        ) {
          dialog.close();
          render();
          announce("Memory deleted.");
        }
      }),
    );
  }
  let readingPhotos = false;
  const form = formDialog(
    memory.id ? "Edit memory" : "Log an experience",
    fields,
    "Save memory",
    () => {
      if (readingPhotos || !title.value.trim()) return;
      const entry = {
        id: memory.id ?? newId(),
        activityId: memory.activityId,
        plannedDate:
          memory.plannedDate ??
          state.plans.find(({ id }) => id === planId)?.date,
        title: title.value.trim(),
        date: date.value || null,
        note: note.value,
        photos,
      };
      const plans = state.plans.filter(({ id }) => id !== planId);
      const memories = [
        ...state.memories.filter(({ id }) => id !== entry.id),
        entry,
      ];
      if (commit({ ...state, plans, memories })) {
        if (view === "plan") view = "journal";
        return "Memory saved.";
      }
    },
  );
  picker.addEventListener("change", async () => {
    const save = form.querySelector('button[type="submit"]');
    let failed = false;
    readingPhotos = save.disabled = add.disabled = true;
    for (const file of Array.from(picker.files)) {
      try {
        photos.push(await compressPhoto(file));
      } catch {
        failed = true;
      }
      if (!dialog.open || !form.isConnected) return;
    }
    readingPhotos = save.disabled = add.disabled = false;
    picker.value = "";
    drawPhotos();
    announce(failed ? "Some photos could not be opened. Try JPEG or PNG." : "");
  });
}

for (const tab of document.querySelectorAll("[data-view]")) {
  tab.addEventListener("click", () => setView(tab.dataset.view));
}
get("settings").addEventListener("click", () => setView("settings"));
window.addEventListener("pagehide", flushPride);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flushPride();
  else refreshDay();
});
window.addEventListener("focus", refreshDay);
setInterval(refreshDay, 30_000);
get("backup-file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  let imported;
  try {
    imported = readBackup(JSON.parse(await file.text()));
  } catch {
    announce(
      "Could not read this Seasonal Living backup. Your current data was kept.",
    );
    return;
  }
  if (
    confirm("Replace all current Seasonal Living data with this backup?") &&
    commit({ ...imported, profile: imported.profile ?? state.profile })
  ) {
    season = currentSeason();
    render();
    announce("Backup restored.");
  }
});

let openingMessage = "";
try {
  stored = localStorage.getItem(storageKey);
  const previous = stored ?? localStorage.getItem("seasonal-v1");
  if (previous !== null) state = readBackup(JSON.parse(previous));
} catch {
  openingMessage = "Could not read saved data. You can try importing a backup.";
}
view = state.profile ? "today" : "welcome";
season = currentSeason();
render();
announce(openingMessage);
