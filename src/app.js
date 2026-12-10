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
    period: "January–March",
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
    period: "April–May",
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
    period: "June–September",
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
    period: "October–December",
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
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeZone: "UTC",
});
const get = (id) => document.getElementById(id);
const newId = () => crypto.randomUUID();

function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part, i) => String(part).padStart(i === 0 ? 4 : 2, "0"))
    .join("-");
}

function currentSeason() {
  const month = new Date().getMonth() + 1;
  return month <= 3
    ? "Winter"
    : month <= 5
      ? "Spring"
      : month <= 9
        ? "Summer"
        : "Fall";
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
  if (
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
        validEntry(item) && validDate(item.date) && item.date <= "9999-12-30",
    ) ||
    !value.memories.every(
      (item) =>
        validEntry(item) &&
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
        item.pride.every(nonempty),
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
let view = "today";
let season = currentSeason();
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
  view = nextView;
  render();
  main.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function render() {
  const activeSeason = view === "explore" ? season : currentSeason();
  document.body.dataset.season = activeSeason;
  document.body.dataset.view = view;
  get("season-label").textContent = currentSeason() + " · Germany";
  for (const tab of document.querySelectorAll("[data-view]")) {
    if (tab.dataset.view === view) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
  announce();
  main.replaceChildren();
  const title = build("h1", view[0].toUpperCase() + view.slice(1));
  title.tabIndex = -1;
  main.append(title);
  ({
    today: showToday,
    explore: showExplore,
    plan: showPlans,
    journal: showJournal,
  })[view]();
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
  if (entry.mood || entry.energy || entry.pride.length) reflections.push(entry);
  return commit({ ...state, reflections });
}

function showToday() {
  const day = localDay();
  const activeSeason = currentSeason();
  const entry = reflection(day);
  main.append(build("p", dayFormat.format(new Date(day)), "muted"));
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
  const checkIn = build("section", "", "card check-in");
  const choices = [
    entry.mood && "Mood: " + entry.mood,
    entry.energy && "Energy: " + entry.energy,
  ].filter(Boolean);
  checkIn.append(
    build("h2", "How are you feeling?"),
    build(
      "p",
      choices.join(" · ") || "A quick, optional mood and energy check-in.",
      "muted",
    ),
    button(
      choices.length ? "Edit check-in" : "Check in",
      () => editCheckIn(entry),
      "wide",
    ),
  );
  const pride = build("section", "", "card");
  pride.append(build("h2", "Small things to be proud of"));
  entry.pride.forEach((value, index) => {
    const row = build("p", value + " ");
    const remove = button("Remove", () => {
      if (
        saveReflection({
          ...entry,
          pride: entry.pride.filter((_, i) => i !== index),
        })
      )
        render();
    });
    remove.setAttribute("aria-label", "Remove pride entry " + (index + 1));
    row.append(remove);
    pride.append(row);
  });
  if (entry.pride.length < 3) {
    const form = build("form", "", "inline-add");
    const thought = inputOf("text");
    thought.placeholder = "Something from today";
    thought.setAttribute("aria-label", "A pride entry");
    thought.maxLength = 200;
    form.append(thought, submit("Add"));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (
        thought.value.trim() &&
        saveReflection({
          ...entry,
          pride: [...entry.pride, thought.value.trim()],
        })
      ) {
        render();
        announce("Pride entry saved for today.");
      }
    });
    pride.append(form);
  }
  main.append(hero, checkIn, pride);
}

function editCheckIn(entry) {
  function choices(label, values, current) {
    const group = document.createElement("fieldset");
    group.append(build("legend", label + " (optional)"));
    for (const value of ["", ...values]) {
      const option = inputOf("radio", value, false);
      option.name = label.toLowerCase();
      option.checked = current === value;
      const labelElement = document.createElement("label");
      labelElement.append(option, value || "Skip");
      group.append(labelElement);
    }
    return group;
  }
  const form = formDialog(
    "How are you feeling?",
    [
      choices("Mood", moods, entry.mood),
      choices("Energy", energyLevels, entry.energy),
    ],
    "Save check-in",
    () => {
      const values = new FormData(form);
      const mood = values.get("mood");
      const energy = values.get("energy");
      if (saveReflection({ ...entry, mood, energy })) {
        return mood || energy
          ? "Check-in saved for today."
          : "Check-in cleared.";
      }
    },
    "mood",
  );
}

function showExplore() {
  main.append(
    build("p", "Seasonal ideas for wherever you are in Germany.", "muted"),
  );
  const seasonPicker = build("div", "", "seasons");
  const ordered = [...seasonNames];
  const current = currentSeason();
  ordered.push(...ordered.splice(0, ordered.indexOf(current)));
  for (const name of ordered) {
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
    build("p", season === current ? "Current season" : "Season", "eyebrow"),
    build("h2", season),
    build("p", seasons[season].period, "muted"),
  );
  const grid = build("div", "", "categories");
  categories.forEach(([name, subtitle], category) => {
    const card = build("section", "", "card");
    card.append(build("h2", name), build("p", subtitle, "muted"));
    for (const activity of state.activities) {
      if (activity.season === season && activity.category === category)
        card.append(ideaRow(activity));
    }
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
  main.append(seasonPicker, hero, grid);
}

function ideaRow(activity) {
  const row = build("div", "", "idea");
  const actions = build("div", "", "actions");
  actions.append(
    button("Plan", () => choosePlanDate(activity.title), "primary"),
    button("Log", () => editMemory({ title: activity.title })),
    button("Edit", () => editIdea(activity, row)),
  );
  row.append(
    build("h3", activity.title),
    build("p", activity.type, "muted"),
    actions,
  );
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
      const plan = { id: existing?.id ?? newId(), title, date: date.value };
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
        editMemory({ title: plan.title }, plan.id),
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
      "Keep a memory of the things you did, planned or spontaneous.",
      "muted",
    ),
    button(
      "Log an experience",
      () => editMemory({ title: "" }),
      "primary wide",
    ),
  );
  const memories = [...state.memories].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? ""),
  );
  if (!memories.length) {
    const empty = build("section", "", "card");
    empty.append(
      build("h2", "No memories yet"),
      build("p", "A short note or a photo is enough.", "muted"),
    );
    main.append(empty);
  }
  for (const memory of memories) {
    const card = build("article", "", "card");
    const date = memory.date
      ? dayFormat.format(new Date(memory.date))
      : "Date missing · Imported from an earlier version";
    card.append(build("p", date, "muted"), build("h2", memory.title));
    if (memory.note) card.append(build("p", memory.note, "note"));
    if (memory.photos.length) {
      const gallery = build("div", "", "gallery");
      for (const [index, src] of memory.photos.entries()) {
        const photo = new Image();
        photo.src = src;
        photo.alt = "Memory photo " + (index + 1);
        photo.loading = "lazy";
        gallery.append(photo);
      }
      card.append(gallery);
    }
    card.append(button("Edit memory", () => editMemory(memory)));
    main.append(card);
  }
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
        view = "journal";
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
get("export").addEventListener("click", () => {
  download(JSON.stringify(state), "application/json", "seasonal-backup.json");
});
get("restore").addEventListener("click", () => get("backup-file").click());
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
    commit(imported)
  ) {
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
render();
announce(openingMessage);
