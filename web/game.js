"use strict";

const STORAGE_KEY = "kartli-kingdom-campaign-v1";
const seasons = ["გაზაფხული", "ზაფხული", "შემოდგომა", "ზამთარი"];
const buildingTypes = {
  house: { name: "სახლი", icon: "⌂", cost: 12, limit: 6 },
  farm: { name: "ხორბლის ყანა", icon: "✳", cost: 15, limit: 4 },
  vineyard: { name: "ვენახი", icon: "●", cost: 18, limit: 3 },
  mill: { name: "წისქვილი", icon: "⚙", cost: 25, limit: 1 },
  fort: { name: "გალავანი", icon: "▦", cost: 30, limit: 1 },
};

const regions = {
  kartli: {
    name: "ქართლი", description: "სამეფოს გული — მტკვრის ხეობა, გზების შესაყარი და პირველი სამეფო კარი.",
    neighbors: ["kakheti", "imereti", "samtskhe", "racha"], defense: 1, population: 12,
  },
  kakheti: {
    name: "კახეთი", description: "ნაყოფიერი ველები და ვენახები. აქაური ღვინო ვაჭრობასა და სამეფო ხაზინას გააძლიერებს.",
    neighbors: ["kartli", "racha"], defense: 1, population: 7,
  },
  imereti: {
    name: "იმერეთი", description: "დასავლეთის ნოყიერი მიწები და ტყეები — კარგი ადგილი მეურნეობისა და გზების გასავითარებლად.",
    neighbors: ["kartli", "racha", "guria", "samtskhe", "svaneti", "samegrelo"], defense: 1, population: 8,
  },
  samtskhe: {
    name: "სამცხე-ჯავახეთი", description: "სამხრეთის მთიანი მისადგომები. რთული რელიეფი მცველებს თავდაცვით უპირატესობას აძლევს.",
    neighbors: ["kartli", "imereti", "ajara"], defense: 3, population: 6,
  },
  racha: {
    name: "რაჭა-ლეჩხუმი", description: "მთის ვიწრო გზები და ხეობები — მცირე ლაშქარსაც შეუძლია გზის დაცვა.",
    neighbors: ["kartli", "kakheti", "imereti", "svaneti"], defense: 3, population: 4,
  },
  guria: {
    name: "გურია", description: "დასავლეთის მწვანე მხარე, სადაც ბაღები და სანაპიროსკენ მიმავალი გზები ვითარდება.",
    neighbors: ["imereti", "ajara", "samegrelo"], defense: 1, population: 4,
  },
  samegrelo: {
    name: "სამეგრელო", description: "ნაყოფიერი დაბლობები და დასავლეთის სავაჭრო გზები.",
    neighbors: ["imereti", "guria", "svaneti", "abkhazia"], defense: 1, population: 6,
  },
  svaneti: {
    name: "სვანეთი", description: "მაღალმთიანი ციხე-სოფლები — ბუნებრივი სიმაგრე და უსაფრთხო თავშესაფარი.",
    neighbors: ["racha", "imereti", "samegrelo"], defense: 4, population: 3,
  },
  ajara: {
    name: "აჭარა", description: "სამხრეთ-დასავლეთის მთიანი ბილიკები და ზღვისკენ მიმავალი გასასვლელები.",
    neighbors: ["samtskhe", "guria"], defense: 2, population: 4,
  },
  abkhazia: {
    name: "აფხაზეთი", description: "დასავლეთის ზღვისპირა მხარე, რომლის ნავსადგურები ვაჭრობის ახალ გზებს ხსნის.",
    neighbors: ["samegrelo"], defense: 2, population: 5,
  },
};

const initialState = () => ({
  gold: 70,
  wheat: 24,
  grapes: 4,
  army: 6,
  season: 0,
  year: 1,
  turns: 0,
  selected: "kartli",
  log: ["ქართლის დარბაზმა ახალი სამეფოს აღმშენებლობა დაიწყო."],
  regions: Object.fromEntries(Object.keys(regions).map((id) => [
    id,
    {
      owned: id === "kartli",
      population: id === "kartli" ? 12 : regions[id].population,
      buildings: id === "kartli" ? ["house", "farm"] : [],
    },
  ])),
  raid: null,
});

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.regions?.kartli && Array.isArray(saved.log)) {
      const fresh = initialState();
      const restored = { ...fresh, ...saved };
      restored.regions = Object.fromEntries(Object.keys(regions).map((id) => {
        const region = saved.regions[id];
        if (!region || !Array.isArray(region.buildings)) return [id, fresh.regions[id]];
        return [id, {
          owned: Boolean(region.owned),
          population: Number.isFinite(region.population) ? Math.max(0, region.population) : fresh.regions[id].population,
          buildings: region.buildings.filter((building) => buildingTypes[building]),
        }];
      }));
      for (const resource of ["gold", "wheat", "grapes", "army"]) {
        restored[resource] = Number.isFinite(saved[resource]) ? Math.max(0, saved[resource]) : fresh[resource];
      }
      restored.season = Number.isInteger(saved.season) ? ((saved.season % seasons.length) + seasons.length) % seasons.length : 0;
      restored.year = Number.isInteger(saved.year) && saved.year > 0 ? saved.year : 1;
      restored.turns = Number.isInteger(saved.turns) && saved.turns >= 0 ? saved.turns : 0;
      restored.selected = regions[saved.selected] ? saved.selected : "kartli";
      restored.log = saved.log.filter((entry) => typeof entry === "string" || (entry && typeof entry.text === "string")).slice(0, 12);
      restored.raid = saved.raid && regions[saved.raid.targetId] && Number.isFinite(saved.raid.enemyStrength)
        ? saved.raid : null;
      return restored;
    }
  } catch {
    // Ignore unavailable storage or invalid saved data and start a fresh campaign.
  }
  return initialState();
}

let state = loadState();

const $ = (selector) => document.querySelector(selector);
const map = $("#campaign-map");
const raidDialog = $("#raid-dialog");
const eventLog = $("#event-log");

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    addEvent("შენახვა მიუწვდომელია — პროგრესი ამ ჩანართში დარჩება.");
  }
}

function addEvent(text) {
  const label = `${seasons[state.season]} · ${state.year}`;
  state.log.unshift({ label, text });
  state.log = state.log.slice(0, 12);
}

function ownedRegionIds() {
  return Object.keys(regions).filter((id) => state.regions[id].owned);
}

function ownedBuildingCount(id) {
  return state.regions[id].buildings.length;
}

function buildingTotal(type) {
  return ownedRegionIds().reduce(
    (total, id) => total + state.regions[id].buildings.filter((building) => building === type).length,
    0,
  );
}

function totalPopulation() {
  return ownedRegionIds().reduce((total, id) => total + state.regions[id].population, 0);
}

function neighborsOwned(id) {
  return regions[id].neighbors.some((neighbor) => state.regions[neighbor].owned);
}

function canClaim(id) {
  return !state.regions[id].owned && neighborsOwned(id);
}

function selectedRegion() {
  const id = state.selected;
  return regions[id] ? { id, ...regions[id], status: state.regions[id] } : null;
}

function render() {
  const selected = selectedRegion();
  const claimed = ownedRegionIds();
  const season = seasons[state.season];

  $("#season-name").textContent = season;
  $("#year-label").textContent = `წელი ${state.year}`;
  $("#gold-value").textContent = state.gold;
  $("#wheat-value").textContent = state.wheat;
  $("#grapes-value").textContent = state.grapes;
  $("#people-value").textContent = totalPopulation();
  $("#threat-value").textContent = state.raid ? "შემოსევა!" : "მშვიდობა";
  $("#threat-value").classList.toggle("danger-text", Boolean(state.raid));
  $("#army-size").textContent = state.army;
  $("#army-copy").textContent = `ლაშქარი ${state.army} მეომრისგან შედგება. რთული რელიეფი და გამაგრებული მხარე თავდაცვას აძლიერებს.`;
  $("#unification-progress").textContent = `${claimed.length} / ${Object.keys(regions).length} მხარე`;
  $("#progress-fill").style.width = `${claimed.length / Object.keys(regions).length * 100}%`;
  $("#chapter-title").textContent = claimed.length === Object.keys(regions).length
    ? "ფინალი · ერთიანი სამეფო"
    : `თავი ${["I", "II", "III", "IV"][Math.min(claimed.length - 1, 3)]} · ${claimed.length === 1 ? "ქართლის დარბაზი" : "სამეფოს საზღვრები"}`;
  $("#story-text").textContent = claimed.length === Object.keys(regions).length
    ? "ქართლიდან დაწყებული კამპანია ყველა მხარის გაერთიანებით დასრულდა. სამეფო ახლა შენს მიერ აშენებულ გზებს, სოფლებსა და საერთო თავდაცვას ეყრდნობა."
    : claimed.length === 1
      ? "მტკვრის ხეობაში ახალი მმართველი სამეფოს აღდგენას იწყებს. გააძლიერე ქართლი, მოიმარაგე ლაშქრისთვის ხორბალი და დაიცავი ხალხი შემოსევებისგან."
      : `${claimed.length} მხარე უკვე გაერთიანდა. გაამაგრე საზღვრები, გაანაწილე მოსავალი და მოამზადე შემდეგი ლაშქრობა.`;

  for (const shape of map.querySelectorAll("[data-region]")) {
    const id = shape.dataset.region;
    shape.classList.toggle("owned", state.regions[id].owned);
    shape.classList.toggle("neighbor", canClaim(id));
    shape.classList.toggle("locked", !state.regions[id].owned && !canClaim(id));
    shape.classList.toggle("selected", id === state.selected);
    shape.setAttribute("role", "button");
    shape.setAttribute("tabindex", "0");
    shape.setAttribute("aria-label", `${regions[id].name}${state.regions[id].owned ? ", სამეფოს მხარე" : canClaim(id) ? ", მეზობელი მხარე, შესაძლებელია მიერთება" : ", ჯერ მიუწვდომელი"}`);
    shape.setAttribute("aria-pressed", String(id === state.selected));
  }

  if (selected) {
    $("#region-name").textContent = selected.name;
    $("#region-description").textContent = selected.description;
    $("#region-population").textContent = selected.status.population;
    $("#building-count").textContent = ownedBuildingCount(selected.id);
    $("#region-status").textContent = selected.status.owned ? (selected.id === "kartli" ? "სამეფოს გული" : "სამეფოს მხარე") : canClaim(selected.id) ? "საზღვრის მიღმა" : "ჯერ მიუწვდომელი";
    $("#region-seal").textContent = selected.id === "kartli" ? "♜" : selected.status.owned ? "✦" : "◇";

    const buildingList = $("#region-buildings");
    buildingList.replaceChildren();
    for (const building of selected.status.buildings) {
      const chip = document.createElement("span");
      chip.className = "building-chip";
      chip.textContent = `${buildingTypes[building].icon} ${buildingTypes[building].name}`;
      buildingList.append(chip);
    }
    if (selected.status.buildings.length === 0 && selected.status.owned) {
      const note = document.createElement("span");
      note.className = "region-action-note";
      note.textContent = "აქ ჯერ შენობა არ არის.";
      buildingList.append(note);
    }
    renderRegionAction(selected);
  }

  renderBuildingButtons(selected);
  $("#recruit-button").disabled = state.gold < 8 || state.wheat < 4 || Boolean(state.raid);
  $("#recruit-button").textContent = state.army >= 30 ? "ლაშქარი უკვე სრულადაა" : "+ მოიწვიე 2 მეომარი";
  $("#recruit-button").disabled ||= state.army >= 30;
  $("#next-season").disabled = Boolean(state.raid);
  renderLog();
}

function renderRegionAction(region) {
  const action = $("#region-action");
  action.replaceChildren();
  if (region.status.owned) {
    const note = document.createElement("span");
    note.className = "region-action-note";
    note.textContent = "მხარე შენს სამეფოს ეკუთვნის.";
    action.append(note);
    return;
  }
  if (!canClaim(region.id)) {
    const note = document.createElement("span");
    note.className = "region-action-note";
    note.textContent = "ჯერ მეზობელი მხარე უნდა შემოიერთო.";
    action.append(note);
    return;
  }

  const button = document.createElement("button");
  button.className = "capture-button";
  button.type = "button";
  button.disabled = state.gold < 25 || state.wheat < 8 || state.army < 3 || Boolean(state.raid);
  button.textContent = "მოამზადე ლაშქრობა · ◈ 25 · ✳ 8";
  button.textContent = "გაილაშქრე და შემოიერთე · ◈ 25 · ✳ 8";
  button.addEventListener("click", () => claimRegion(region.id));
  action.append(button);
}

function renderBuildingButtons(region) {
  const owned = region?.status.owned;
  $("#action-hint").textContent = owned
    ? `მშენებლობა: ${region.name}. აირჩიე პროექტი და გადაიხადე ხაზინიდან.`
    : "შენობების ასაშენებლად აირჩიე შენი სამეფოს მხარე.";
  for (const button of document.querySelectorAll("[data-build]")) {
    const type = button.dataset.build;
    const definition = buildingTypes[type];
    const count = owned ? region.status.buildings.filter((building) => building === type).length : 0;
    const hasFarm = owned && region.status.buildings.includes("farm");
    button.disabled = !owned || Boolean(state.raid) || state.gold < definition.cost
      || count >= definition.limit || (type === "mill" && !hasFarm);
    if (type === "mill" && !hasFarm) {
      button.title = "წისქვილის ასაშენებლად ჯერ ხორბლის ყანა ააშენე.";
    } else {
      button.title = "";
    }
  }
}

function renderLog() {
  eventLog.replaceChildren();
  for (const entry of state.log.slice(0, 7)) {
    const item = document.createElement("li");
    const date = document.createElement("time");
    date.textContent = typeof entry === "string" ? `წელი ${state.year}` : entry.label;
    const text = document.createElement("span");
    text.textContent = typeof entry === "string" ? entry : entry.text;
    item.append(date, text);
    eventLog.append(item);
  }
}

function selectRegion(id) {
  if (!regions[id]) return;
  state.selected = id;
  render();
}

function build(type) {
  const region = selectedRegion();
  const definition = buildingTypes[type];
  if (!region?.status.owned || !definition || state.gold < definition.cost || state.raid) return;
  if (region.status.buildings.filter((building) => building === type).length >= definition.limit) return;
  if (type === "mill" && !region.status.buildings.includes("farm")) {
    $("#action-hint").textContent = "წისქვილის ასაშენებლად ჯერ ხორბლის ყანა ააშენე.";
    return;
  }

  state.gold -= definition.cost;
  region.status.buildings.push(type);
  if (type === "house") region.status.population += 2;
  addEvent(`${region.name}-ში ${definition.name} აშენდა.`);
  render();
  save();
}

function claimRegion(id) {
  if (!canClaim(id) || state.gold < 25 || state.wheat < 8 || state.army < 3 || state.raid) return;
  state.gold -= 25;
  state.wheat -= 8;
  state.regions[id].owned = true;
  state.selected = id;
  addEvent(`${regions[id].name} სამეფოს შეუერთდა. მისი გზები და რესურსები ახლა შენს ხელშია.`);
  if (ownedRegionIds().length === Object.keys(regions).length) {
    addEvent("საქართველოს ყველა მხარე გაერთიანდა — კამპანიის მთავარი მიზანი შესრულდა!");
  }
  render();
  save();
}

function recruit() {
  if (state.gold < 8 || state.wheat < 4 || state.army >= 30 || state.raid) return;
  state.gold -= 8;
  state.wheat -= 4;
  state.army += 2;
  addEvent("ლაშქარს ორი ახალი მეომარი შეუერთდა.");
  render();
  save();
}

function collectIncome() {
  const land = ownedRegionIds();
  const farms = buildingTotal("farm");
  const mills = buildingTotal("mill");
  const vineyards = buildingTotal("vineyard");

  state.gold += land.length * 4 + vineyards * 2;
  if (state.season === 1 || state.season === 2) {
    const crop = farms * 8 + Math.floor(farms * mills * 4);
    const fruit = vineyards * 5;
    state.wheat += crop;
    state.grapes += fruit;
    if (fruit) state.gold += fruit * 2;
    if (crop || fruit) {
      addEvent(`მოსავალი: ✳ ${crop} ხორბალი${fruit ? ` · ● ${fruit} ყურძენი` : ""}.`);
    }
  }

  if (state.season === 3) {
    const upkeep = state.army * 2;
    if (state.wheat >= upkeep) {
      state.wheat -= upkeep;
      addEvent(`ზამთრის მარაგმა ლაშქარი გამოკვება (✳ ${upkeep}).`);
    } else {
      const missing = upkeep - state.wheat;
      const lost = Math.min(state.army, Math.ceil(missing / 2));
      state.wheat = 0;
      state.army -= lost;
      addEvent(`ხორბალი არ ეყო: ${lost} მეომარი დაიშალა. მომდევნო ზამთრამდე მეტი ყანა მოაშენე.`);
    }
  }
}

function nextSeason() {
  if (state.raid) return;
  collectIncome();
  state.turns += 1;
  state.season = (state.season + 1) % seasons.length;
  if (state.season === 0) state.year += 1;
  addEvent(`ახალი სეზონი დადგა — ${seasons[state.season]}.`);
  render();

  if (state.turns % 4 === 0 && ownedRegionIds().length > 0) {
    openRaid();
  } else {
    save();
  }
}

function openRaid() {
  const frontier = ownedRegionIds().filter((id) => regions[id].neighbors.some((neighbor) => !state.regions[neighbor].owned));
  const targetId = frontier.includes(state.selected) ? state.selected : frontier[0] || "kartli";
  const enemyStrength = 6 + Math.floor(state.turns / 3) + Math.max(0, ownedRegionIds().length - 1);
  state.raid = { targetId, enemyStrength };
  $("#raid-region-name").textContent = regions[targetId].name;
  $("#raid-strength").textContent = enemyStrength;
  $("#raid-army-strength").textContent = state.army + regions[targetId].defense;
  $("#raid-description").textContent = `მტრის რაზმი ${regions[targetId].name}-ს მოადგა. შეგიძლია ლაშქრით დახვდე ან ხაზინიდან გამოსასყიდი გადაიხადო. ${regions[targetId].defense > 1 ? "მთიანი რელიეფი შენს დაცვას აძლიერებს." : ""}`;
  $("#pay-ransom-button").disabled = state.gold < 20;
  render();
  save();
  raidDialog.showModal();
}

function defendRaid() {
  if (!state.raid) return;
  const { targetId, enemyStrength } = state.raid;
  const defense = state.army + regions[targetId].defense + state.regions[targetId].buildings.filter((building) => building === "fort").length * 4;
  if (defense >= enemyStrength) {
    state.gold += 12;
    state.wheat += 5;
    addEvent(`${regions[targetId].name}-თან შემოსევა მოიგერიე. ტყვეები და მარაგი ხაზინას შეემატა.`);
  } else {
    const losses = Math.min(state.army, Math.max(1, Math.ceil((enemyStrength - defense) / 2)));
    state.army -= losses;
    const stolenGold = Math.min(state.gold, 12);
    const stolenWheat = Math.min(state.wheat, 6);
    state.gold -= stolenGold;
    state.wheat -= stolenWheat;
    addEvent(`${regions[targetId].name}-თან ბრძოლა მძიმე გამოდგა: ${losses} მეომარი დაეცა და მტერმა მარაგი წაიღო.`);
  }
  closeRaid();
}

function payRansom() {
  if (!state.raid || state.gold < 20) return;
  state.gold -= 20;
  const loss = Math.min(state.wheat, 4);
  state.wheat -= loss;
  addEvent(`მოლაპარაკებით ${regions[state.raid.targetId].name} დაიცავი. გამოსასყიდი: ◈ 20 · ✳ ${loss}.`);
  closeRaid();
}

function closeRaid() {
  state.raid = null;
  raidDialog.close();
  render();
  if (state.raid) {
    const { targetId, enemyStrength } = state.raid;
    $("#raid-region-name").textContent = regions[targetId].name;
    $("#raid-strength").textContent = enemyStrength;
    $("#raid-army-strength").textContent = state.army + regions[targetId].defense
      + state.regions[targetId].buildings.filter((building) => building === "fort").length * 4;
    $("#raid-description").textContent = `მტრის რაზმი ${regions[targetId].name}-ს მოადგა. შეგიძლია ლაშქრით დახვდე ან ხაზინიდან გამოსასყიდი გადაიხადო. ${regions[targetId].defense > 1 ? "მთიანი რელიეფი შენს დაცვას აძლიერებს." : ""}`;
    $("#pay-ransom-button").disabled = state.gold < 20;
    raidDialog.showModal();
  }
  save();
}

function resetCampaign() {
  if (!window.confirm("ახალი კამპანია დაიწყოს? შენახული პროგრესი წაიშლება.")) return;
  state = initialState();
  save();
  render();
}

map.addEventListener("click", (event) => {
  const shape = event.target.closest("[data-region]");
  if (shape) selectRegion(shape.dataset.region);
});
map.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-region]")) {
    event.preventDefault();
    selectRegion(event.target.dataset.region);
  }
});
document.querySelectorAll("[data-build]").forEach((button) => {
  button.addEventListener("click", () => build(button.dataset.build));
});
$("#recruit-button").addEventListener("click", recruit);
$("#next-season").addEventListener("click", nextSeason);
$("#restart").addEventListener("click", resetCampaign);
$("#defend-button").addEventListener("click", defendRaid);
$("#pay-ransom-button").addEventListener("click", payRansom);

render();
