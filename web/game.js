"use strict";

const STORAGE_KEY = "kartli-kingdom-campaign-v1";
const seasons = ["გაზაფხული", "ზაფხული", "შემოდგომა", "ზამთარი"];
const buildingTypes = {
  house: { name: "სახლი", icon: "⌂", cost: 12, limit: 6 },
  farm: { name: "ხორბლის ყანა", icon: "✳", cost: 15, limit: 4 },
  vineyard: { name: "ვენახი", icon: "●", cost: 18, limit: 3 },
  mill: { name: "წისქვილი", icon: "⚙", cost: 25, limit: 1 },
  fort: { name: "გალავანი", icon: "▦", cost: 30, limit: 1 },
  granary: { name: "ბეღელი", icon: "▤", cost: 18, wood: 3, limit: 1 },
  watchtower: { name: "საგუშაგო კოშკი", icon: "♜", cost: 22, wood: 4, limit: 1 },
  smithy: { name: "სამჭედლო", icon: "⚒", cost: 24, stone: 3, limit: 1 },
  road: { name: "გზა", icon: "⌁", cost: 12, stone: 2, limit: 3 },
  market: { name: "ბაზარი", icon: "⚖", cost: 20, wood: 2, limit: 1 },
};

const regions = {
  kartli: {
    name: "ქართლი", description: "სამეფოს გული — მტკვრის ხეობა, გზების შესაყარი და პირველი სამეფო კარი.",
    trait: "მტკვრის გზაჯვარედინი: ყოველ სეზონზე ხაზინა +2.", neighbors: ["kakheti", "imereti", "samtskhe", "racha"], defense: 1, population: 12, goldYield: 2,
  },
  kakheti: {
    name: "კახეთი", description: "ნაყოფიერი ველები და ვენახები. აქაური ღვინო ვაჭრობასა და სამეფო ხაზინას გააძლიერებს.",
    trait: "ნაყოფიერი ველები: ყანები აქ 2 დამატებით ხორბალს იძლევა.", neighbors: ["kartli", "racha"], defense: 1, population: 7, farmYield: 2,
  },
  imereti: {
    name: "იმერეთი", description: "დასავლეთის ნოყიერი მიწები და ტყეები — კარგი ადგილი მეურნეობისა და გზების გასავითარებლად.",
    trait: "ტყიანი მხარე: ყოველ სეზონზე ხე +2.", neighbors: ["kartli", "racha", "guria", "samtskhe", "svaneti", "samegrelo"], defense: 1, population: 8, woodYield: 2,
  },
  samtskhe: {
    name: "სამცხე-ჯავახეთი", description: "სამხრეთის მთიანი მისადგომები. რთული რელიეფი მცველებს თავდაცვით უპირატესობას აძლევს.",
    trait: "მთის ქვის საბადო: ყოველ სეზონზე ქვა +2; თავდაცვა +2.", neighbors: ["kartli", "imereti", "ajara"], defense: 5, population: 6, stoneYield: 2,
  },
  racha: {
    name: "რაჭა-ლეჩხუმი", description: "მთის ვიწრო გზები და ხეობები — მცირე ლაშქარსაც შეუძლია გზის დაცვა.",
    trait: "ვიწრო გადასასვლელები: თავდაცვა +2.", neighbors: ["kartli", "kakheti", "imereti", "svaneti"], defense: 5, population: 4,
  },
  guria: {
    name: "გურია", description: "დასავლეთის მწვანე მხარე, სადაც ბაღები და სანაპიროსკენ მიმავალი გზები ვითარდება.",
    trait: "ტყისა და ბაღების მხარე: ყოველ სეზონზე ხე +1.", neighbors: ["imereti", "ajara", "samegrelo"], defense: 1, population: 4, woodYield: 1,
  },
  samegrelo: {
    name: "სამეგრელო", description: "ნაყოფიერი დაბლობები და დასავლეთის სავაჭრო გზები.",
    trait: "სავაჭრო გზები: ყოველ სეზონზე ხაზინა +2.", neighbors: ["imereti", "guria", "svaneti", "abkhazia"], defense: 1, population: 6, goldYield: 2,
  },
  svaneti: {
    name: "სვანეთი", description: "მაღალმთიანი ციხე-სოფლები — ბუნებრივი სიმაგრე და უსაფრთხო თავშესაფარი.",
    trait: "მაღალმთიანი საბადო: ყოველ სეზონზე ქვა +2; თავდაცვა +3.", neighbors: ["racha", "imereti", "samegrelo"], defense: 7, population: 3, stoneYield: 2,
  },
  ajara: {
    name: "აჭარა", description: "სამხრეთ-დასავლეთის მთიანი ბილიკები და ზღვისკენ მიმავალი გასასვლელები.",
    trait: "სანაპიროს გასასვლელი: ყოველ სეზონზე ხაზინა +3.", neighbors: ["samtskhe", "guria"], defense: 2, population: 4, goldYield: 3,
  },
  abkhazia: {
    name: "აფხაზეთი", description: "დასავლეთის ზღვისპირა მხარე, რომლის ნავსადგურები ვაჭრობის ახალ გზებს ხსნის.",
    trait: "სანავსადგურო ვაჭრობა: ყოველ სეზონზე ხაზინა +4.", neighbors: ["samegrelo"], defense: 2, population: 5, goldYield: 4,
  },
};

const regionForms = {
  kartli: { toward: "ქართლისკენ", with: "ქართლთან", accusative: "ქართლს" },
  kakheti: { toward: "კახეთისკენ", with: "კახეთთან", accusative: "კახეთს" },
  imereti: { toward: "იმერეთისკენ", with: "იმერეთთან", accusative: "იმერეთს" },
  samtskhe: { toward: "სამცხე-ჯავახეთისკენ", with: "სამცხე-ჯავახეთთან", accusative: "სამცხე-ჯავახეთს" },
  racha: { toward: "რაჭა-ლეჩხუმისკენ", with: "რაჭა-ლეჩხუმთან", accusative: "რაჭა-ლეჩხუმს" },
  guria: { toward: "გურიისკენ", with: "გურიასთან", accusative: "გურიას" },
  samegrelo: { toward: "სამეგრელოსკენ", with: "სამეგრელოსთან", accusative: "სამეგრელოს" },
  svaneti: { toward: "სვანეთისკენ", with: "სვანეთთან", accusative: "სვანეთს" },
  ajara: { toward: "აჭარისკენ", with: "აჭარასთან", accusative: "აჭარას" },
  abkhazia: { toward: "აფხაზეთისკენ", with: "აფხაზეთთან", accusative: "აფხაზეთს" },
};

const initialState = () => ({
  gold: 70,
  wheat: 24,
  grapes: 4,
  wood: 12,
  stone: 10,
  unity: 55,
  army: 6,
  season: 0,
  year: 1,
  yearEvent: "normal",
  turns: 0,
  forecastId: null,
  selected: "kartli",
  log: ["ქართლის დარბაზმა ახალი სამეფოს აღმშენებლობა დაიწყო."],
  relations: Object.fromEntries(Object.keys(regions).map((id) => [id, id === "kartli" ? 100 : 25])),
  allies: [],
  tradeRoutes: [],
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
      for (const resource of ["gold", "wheat", "grapes", "wood", "stone", "army"]) {
        restored[resource] = Number.isFinite(saved[resource]) ? Math.max(0, saved[resource]) : fresh[resource];
      }
      restored.unity = Number.isFinite(saved.unity) ? Math.min(100, Math.max(0, saved.unity)) : fresh.unity;
      restored.relations = Object.fromEntries(Object.keys(regions).map((id) => [
        id,
        Number.isFinite(saved.relations?.[id]) ? Math.min(100, Math.max(0, saved.relations[id])) : fresh.relations[id],
      ]));
      restored.allies = Array.isArray(saved.allies) ? [...new Set(saved.allies.filter((id) => regions[id] && id !== "kartli"))] : [];
      restored.tradeRoutes = Array.isArray(saved.tradeRoutes) ? [...new Set(saved.tradeRoutes.filter((id) => regions[id] && id !== "kartli"))] : [];
      restored.season = Number.isInteger(saved.season) ? ((saved.season % seasons.length) + seasons.length) % seasons.length : 0;
      restored.year = Number.isInteger(saved.year) && saved.year > 0 ? saved.year : 1;
      restored.yearEvent = ["normal", "abundant", "drought", "fair"].includes(saved.yearEvent) ? saved.yearEvent : "normal";
      restored.turns = Number.isInteger(saved.turns) && saved.turns >= 0 ? saved.turns : 0;
      restored.forecastId = regions[saved.forecastId] && saved.forecastId !== "kartli" ? saved.forecastId : null;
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

function regionDefense(id) {
  const buildings = state.regions[id].buildings;
  const alliedSupport = regions[id].neighbors.filter((neighbor) => state.allies.includes(neighbor)).length * 2;
  return regions[id].defense
    + buildings.filter((building) => building === "fort").length * 4
    + buildings.filter((building) => building === "watchtower").length * 3
    + alliedSupport;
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

function armyPower() {
  return state.army + buildingTotal("smithy") * 2;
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

function renderSettlement(region) {
  if (!region) return;
  const isOwned = region.status.owned;
  const underThreat = state.raid?.targetId === region.id || state.forecastId === region.id;
  $("#settlement-region-label").textContent = region.name;
  $("#settlement-banner-title").textContent = region.name;
  $("#settlement-banner-subtitle").textContent = `${isOwned ? "შენი მხარე" : "მეზობელი მხარე"} · ${seasons[state.season]}`;
  $("#management-region-label").textContent = region.name;
  $("#scene-status").textContent = underThreat ? "შემოსევის საფრთხე" : isOwned ? "შენი დასახლება" : "მხარის წინასწარი ხედი";
  $("#settlement-map").setAttribute(
    "aria-label",
    `${region.name} — ${isOwned ? "შენი" : "მეზობელი"} შუა საუკუნეების დასახლების ზედხედის რუკა`,
  );
  $("#settlement-map").classList.toggle("under-threat", Boolean(underThreat));

  const buildingCounts = Object.fromEntries(Object.keys(buildingTypes).map((type) => [
    type,
    isOwned ? region.status.buildings.filter((building) => building === type).length : 0,
  ]));
  for (const slot of document.querySelectorAll("[data-settlement-building]")) {
    const type = slot.dataset.settlementBuilding;
    const index = Number(slot.dataset.slot);
    slot.classList.toggle("built", index < (buildingCounts[type] || 0));
    if (type === "farm" || type === "vineyard") continue;
    slot.setAttribute("aria-label", buildingTypes[type].name);
  }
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
  $("#wood-value").textContent = state.wood;
  $("#stone-value").textContent = state.stone;
  $("#people-value").textContent = totalPopulation();
  $("#unity-value").textContent = state.unity;
  $("#threat-value").textContent = state.raid ? "შემოსევა!" : state.forecastId ? "მტრის კვალი" : "მშვიდობა";
  $("#threat-value").classList.toggle("danger-text", Boolean(state.raid || state.forecastId));
  $("#army-size").textContent = state.army;
  $("#army-copy").textContent = `ლაშქარი ${state.army} მეომრისგან შედგება. რთული რელიეფი და გამაგრებული მხარე თავდაცვას აძლიერებს.`;
  $("#unification-progress").textContent = `${claimed.length} / ${Object.keys(regions).length} მხარე`;
  $("#region-drawer-label").textContent = `${claimed.length} / ${Object.keys(regions).length}`;
  $("#progress-fill").style.width = `${claimed.length / Object.keys(regions).length * 100}%`;
  $("#chapter-title").textContent = claimed.length === Object.keys(regions).length
    ? "ფინალი · ერთიანი სამეფო"
    : `თავი ${["I", "II", "III", "IV"][Math.min(claimed.length - 1, 3)]} · ${claimed.length === 1 ? "ქართლის დარბაზი" : "სამეფოს საზღვრები"}`;
  $("#story-text").textContent = claimed.length === Object.keys(regions).length
    ? `ქართლიდან დაწყებული კამპანია ყველა მხარის გაერთიანებით დასრულდა. შეინარჩუნე მშვიდობა და მარაგი — ხალხის ერთიანობა ${state.unity}/100-ია.`
    : state.forecastId
      ? `მზვერავებმა ${regionForms[state.forecastId].toward} მომავალი მტრის კვალი შენიშნეს. მოიმარაგე ხორბალი, გაამაგრე მხარე ან მოიხმე მოკავშირე.`
    : claimed.length === 1
      ? "მტკვრის ხეობაში ახალი მმართველი სამეფოს აღდგენას იწყებს. გააძლიერე ქართლი, მოიმარაგე ლაშქრისა და ხალხისთვის ხორბალი და დაამყარე კავშირი მეზობლებთან."
      : `${claimed.length} მხარე უკვე გაერთიანდა. გაამაგრე საზღვრები, გაანაწილე მოსავალი და აირჩიე დიპლომატია თუ ლაშქრობა.`;

  for (const shape of map.querySelectorAll("[data-region]")) {
    const id = shape.dataset.region;
    shape.classList.toggle("owned", state.regions[id].owned);
    shape.classList.toggle("neighbor", canClaim(id));
    shape.classList.toggle("locked", !state.regions[id].owned && !canClaim(id));
    shape.classList.toggle("selected", id === state.selected);
    shape.classList.toggle("threatened", Boolean((state.raid && state.raid.targetId === id) || state.forecastId === id));
    shape.setAttribute("role", "button");
    shape.setAttribute("tabindex", "0");
    shape.setAttribute("aria-label", `${regions[id].name}${state.regions[id].owned ? ", სამეფოს მხარე" : canClaim(id) ? ", მეზობელი მხარე, შესაძლებელია მიერთება" : ", ჯერ მიუწვდომელი"}`);
    shape.setAttribute("aria-pressed", String(id === state.selected));
  }

  if (selected) {
    renderSettlement(selected);
    $("#region-name").textContent = selected.name;
    $("#region-description").textContent = selected.description;
    $("#region-trait").textContent = selected.trait;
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
    const details = [];
    if (state.allies.includes(region.id)) details.push("მოკავშირე");
    if (state.tradeRoutes.includes(region.id)) details.push("სავაჭრო გზა");
    note.textContent = `მხარე შენს სამეფოს ეკუთვნის.${details.length ? ` აქტიური კავშირი: ${details.join(" · ")}.` : ""}`;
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

  const military = document.createElement("button");
  military.className = "capture-button";
  military.type = "button";
  military.disabled = state.gold < 25 || state.wheat < 8 || state.army < 3 || Boolean(state.raid);
  military.textContent = "ლაშქრობით შემოიერთე · ◈ 25 · ✳ 8 · 3 მეომარი";
  military.title = state.gold < 25 ? "ხაზინა არ კმარა."
    : state.wheat < 8 ? "ხორბალი არ კმარა."
      : state.army < 3 ? "საჭიროა მინიმუმ 3 მეომარი." : "";
  military.addEventListener("click", () => claimRegion(region.id));
  action.append(military);

  const relation = state.relations[region.id];
  const trade = document.createElement("button");
  trade.className = "diplomacy-button";
  trade.type = "button";
  trade.disabled = state.tradeRoutes.includes(region.id) || state.gold < 8 || state.grapes < 2 || Boolean(state.raid);
  trade.textContent = state.tradeRoutes.includes(region.id) ? "სავაჭრო გზა მოქმედებს · +◈ 4/სეზონი" : "სავაჭრო გზა · ◈ 8 · ● 2";
  trade.title = state.tradeRoutes.includes(region.id) ? "სავაჭრო გზა უკვე მოქმედებს."
    : state.gold < 8 ? "ხაზინა არ კმარა." : state.grapes < 2 ? "ყურძენი არ კმარა." : "";
  trade.addEventListener("click", () => establishTrade(region.id));
  action.append(trade);

  const alliance = document.createElement("button");
  alliance.className = "diplomacy-button";
  alliance.type = "button";
  alliance.disabled = state.allies.includes(region.id) || state.gold < 12 || state.grapes < 2 || Boolean(state.raid);
  alliance.textContent = state.allies.includes(region.id) ? "მოკავშირე გვეხმარება · თავდაცვა +2" : "კავშირი დაამყარე · ◈ 12 · ● 2";
  alliance.title = state.allies.includes(region.id) ? "მოკავშირეობა უკვე ძალაშია."
    : state.gold < 12 ? "ხაზინა არ კმარა." : state.grapes < 2 ? "ყურძენი არ კმარა." : "";
  alliance.addEventListener("click", () => formAlliance(region.id));
  action.append(alliance);

  if (relation >= 35) {
    const treaty = document.createElement("button");
    treaty.className = "diplomacy-button treaty-button";
    treaty.type = "button";
    treaty.disabled = state.gold < 20 || state.grapes < 3 || state.unity < 40 || Boolean(state.raid);
    treaty.textContent = "შეთანხმებით შემოიერთე · ◈ 20 · ● 3";
    treaty.title = state.gold < 20 ? "ხაზინა არ კმარა."
      : state.grapes < 3 ? "ყურძენი არ კმარა."
        : state.unity < 40 ? "ხალხის ნდობა უნდა იყოს მინიმუმ 40." : "";
    treaty.addEventListener("click", () => negotiateRegion(region.id));
    action.append(treaty);
  } else {
    const note = document.createElement("span");
    note.className = "region-action-note";
    note.textContent = `შეთანხმებისთვის საჭიროა ურთიერთობა 35. ახლანდელი: ${relation} — ვაჭრობა ან კავშირი გააუმჯობესებს მას.`;
    action.append(note);
  }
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
    const hasMaterials = state.wood >= (definition.wood || 0) && state.stone >= (definition.stone || 0);
    button.disabled = !owned || Boolean(state.raid) || state.gold < definition.cost || !hasMaterials
      || count >= definition.limit || (type === "mill" && !hasFarm);
    if (type === "mill" && !hasFarm) {
      button.title = "წისქვილის ასაშენებლად ჯერ ხორბლის ყანა ააშენე.";
    } else if (state.gold < definition.cost) {
      button.title = "ხაზინა არ კმარა.";
    } else if (!hasMaterials) {
      button.title = "ხე ან ქვა არ კმარა.";
    } else if (count >= definition.limit) {
      button.title = "ამ მხარეში შენობის ლიმიტი მიღწეულია.";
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
  if (!region?.status.owned || !definition || state.gold < definition.cost
    || state.wood < (definition.wood || 0) || state.stone < (definition.stone || 0) || state.raid) return;
  if (region.status.buildings.filter((building) => building === type).length >= definition.limit) return;
  if (type === "mill" && !region.status.buildings.includes("farm")) {
    $("#action-hint").textContent = "წისქვილის ასაშენებლად ჯერ ხორბლის ყანა ააშენე.";
    return;
  }

  state.gold -= definition.cost;
  state.wood -= definition.wood || 0;
  state.stone -= definition.stone || 0;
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
  state.unity = Math.max(0, state.unity - 3);
  state.regions[id].owned = true;
  state.selected = id;
  addEvent(`${regions[id].name} ლაშქრობის შემდეგ სამეფოს შეუერთდა. ერთიანობა 3-ით შემცირდა.`);
  if (ownedRegionIds().length === Object.keys(regions).length) {
    addEvent("საქართველოს ყველა მხარე გაერთიანდა — კამპანიის მთავარი მიზანი შესრულდა!");
  }
  render();
  save();
}

function establishTrade(id) {
  if (!canClaim(id) || state.tradeRoutes.includes(id) || state.gold < 8 || state.grapes < 2 || state.raid) return;
  state.gold -= 8;
  state.grapes -= 2;
  state.tradeRoutes.push(id);
  state.relations[id] = Math.min(100, state.relations[id] + 15);
  addEvent(`${regionForms[id].with} სავაჭრო გზა გაიხსნა. ყოველ სეზონზე ხაზინა 4-ით ივსება.`);
  render();
  save();
}

function formAlliance(id) {
  if (!canClaim(id) || state.allies.includes(id) || state.gold < 12 || state.grapes < 2 || state.raid) return;
  state.gold -= 12;
  state.grapes -= 2;
  state.allies.push(id);
  state.relations[id] = Math.min(100, state.relations[id] + 20);
  state.unity = Math.min(100, state.unity + 3);
  addEvent(`${regionForms[id].with} თავდაცვითი კავშირი შეიქმნა. მოკავშირე საზღვრის დაცვაში +2 ძალით გეხმარება.`);
  render();
  save();
}

function negotiateRegion(id) {
  if (!canClaim(id) || state.relations[id] < 35 || state.gold < 20 || state.grapes < 3 || state.unity < 40 || state.raid) return;
  state.gold -= 20;
  state.grapes -= 3;
  state.unity = Math.min(100, state.unity + 5);
  state.regions[id].owned = true;
  state.selected = id;
  addEvent(`${regions[id].name} შეთანხმებით შეუერთდა სამეფოს. მოსახლეობამ მშვიდობიანი გაერთიანება მიიღო.`);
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
  const markets = buildingTotal("market");
  const roads = buildingTotal("road");
  const granaries = buildingTotal("granary");
  const wheatCapacity = 40 + granaries * 30;
  state.gold += land.length * 4
    + land.reduce((total, id) => total + regions[id].goldYield, 0)
    + vineyards * 2 + markets * 5 + roads * 2 + state.tradeRoutes.length * 4;
  state.wood += land.reduce((total, id) => total + (regions[id].woodYield || 0), 0);
  state.stone += land.reduce((total, id) => total + (regions[id].stoneYield || 0), 0);
  state.unity = Math.min(100, state.unity + 1);

  if (state.season === 1 || state.season === 2) {
    const fertileBonus = ownedRegionIds().reduce(
      (total, id) => total + (state.regions[id].buildings.includes("farm") ? regions[id].farmYield || 0 : 0),
      0,
    );
    let crop = farms * 8 + Math.floor(farms * mills * 4) + (farms ? fertileBonus : 0);
    if (state.yearEvent === "abundant") crop = Math.ceil(crop * 1.5);
    if (state.yearEvent === "drought") crop = Math.floor(crop * 0.5);
    const fruit = vineyards * 5;
    state.wheat = Math.min(wheatCapacity, state.wheat + crop);
    state.grapes += fruit;
    if (fruit) state.gold += fruit * 2;
    if (crop || fruit) {
      addEvent(`მოსავალი: ✳ ${crop} ხორბალი${fruit ? ` · ● ${fruit} ყურძენი` : ""}.`);
    }
    if (state.yearEvent === "drought" && state.season === 1) {
      state.unity = Math.max(0, state.unity - 4);
      addEvent("გვალვამ მოსავალი შეამცირა და ხალხის ნდობა შეარყია.");
    }
    if (state.yearEvent === "fair" && state.season === 1) {
      state.gold += state.tradeRoutes.length * 5 + vineyards * 3;
      addEvent("სავაჭრო დღესასწაულმა ვაჭრობა გააცოცხლა.");
    }
  }

  if (state.season === 3) {
    const upkeep = state.army * 2 + Math.ceil(totalPopulation() / 8);
    if (state.wheat >= upkeep) {
      state.wheat -= upkeep;
      addEvent(`ზამთრის მარაგმა ლაშქარი გამოკვება (✳ ${upkeep}).`);
    } else {
      const missing = upkeep - state.wheat;
      const lost = Math.min(state.army, Math.ceil(Math.min(missing, state.army * 2) / 2));
      state.wheat = 0;
      state.army -= lost;
      const remainingShortage = Math.max(0, missing - lost * 2);
      if (remainingShortage > 0) {
        const poorestRegion = ownedRegionIds().sort((a, b) => state.regions[b].population - state.regions[a].population)[0];
        if (poorestRegion) state.regions[poorestRegion].population = Math.max(0, state.regions[poorestRegion].population - 1);
        state.unity = Math.max(0, state.unity - 8);
        addEvent(`ხორბალი არ ეყო: ${lost} მეომარი დაიშალა, მოსახლეობამ ზარალი ნახა და ერთიანობა 8-ით დაეცა.`);
      } else {
        addEvent(`ხორბალი არ ეყო: ${lost} მეომარი დაიშალა. მომდევნო ზამთრამდე მეტი ყანა მოაშენე.`);
      }
    }
  }
}

function nextSeason() {
  if (state.raid) return;
  collectIncome();
  state.turns += 1;
  state.season = (state.season + 1) % seasons.length;
  if (state.season === 0) {
    state.year += 1;
    const annualEvents = ["abundant", "drought", "fair"];
    state.yearEvent = annualEvents[(state.year - 2) % annualEvents.length];
    const eventNames = {
      abundant: "უხვი მოსავლის წელი იწყება.",
      drought: "გვალვის წელი იწყება — ხორბლის მოსავალი შემცირდება.",
      fair: "სავაჭრო დღესასწაულის წელი იწყება — ვენახი და სავაჭრო გზები მეტ შემოსავალს მოიტანს.",
    };
    addEvent(eventNames[state.yearEvent]);
  }
  addEvent(`ახალი სეზონი დადგა — ${seasons[state.season]}.`);
  render();

  if (state.turns % 4 === 0 && ownedRegionIds().length > 0) {
    openRaid();
  } else {
    const hasWatchtower = buildingTotal("watchtower") > 0;
    const warningDue = state.turns % 4 === 3 || (hasWatchtower && state.turns % 4 === 2);
    if (warningDue && !state.forecastId) {
      state.forecastId = frontierTarget();
        addEvent(`მზვერავებმა ${regionForms[state.forecastId].with} მტრის კვალი შენიშნეს. შემოსევა ახლოვდება.`);
      render();
    }
    save();
  }
}

function frontierTarget() {
  const frontier = ownedRegionIds().filter((id) => regions[id].neighbors.some((neighbor) => !state.regions[neighbor].owned));
  return frontier.includes(state.selected) ? state.selected : frontier[0] || state.selected || "kartli";
}

function openRaid() {
  const targetId = state.forecastId || frontierTarget();
  const enemyStrength = 6 + Math.floor(state.turns / 3) + Math.max(0, ownedRegionIds().length - 1);
  state.raid = { targetId, enemyStrength };
  showRaid();
}

function showRaid() {
  if (!state.raid) return;
  const { targetId, enemyStrength } = state.raid;
  $("#raid-region-name").textContent = regions[targetId].name;
  $("#raid-strength").textContent = enemyStrength;
  $("#raid-army-strength").textContent = armyPower() + regionDefense(targetId) + (state.raid.support || 0);
  $("#raid-description").textContent = `მტრის რაზმი ${regionForms[targetId].accusative} მოადგა. შეგიძლია ლაშქრით დახვდე, მოკავშირე მოიხმო ან ხაზინიდან გამოსასყიდი გადაიხადო. ${regionDefense(targetId) > regions[targetId].defense ? "რელიეფი, მოკავშირეები და სიმაგრეები შენს დაცვას აძლიერებს." : ""}`;
  $("#ally-button").disabled = Boolean(state.raid.support) || state.allies.length === 0 || state.grapes < 2;
  $("#ally-button").textContent = state.raid.support ? "მოკავშირე გზაშია · +2" : "მოკავშირე მოიწვიე · ● 2";
  $("#ally-button").title = state.raid.support ? "მოკავშირე უკვე გზაშია."
    : state.allies.length === 0 ? "ჯერ მეზობელ მხარესთან კავშირი დაამყარე."
    : state.grapes < 2 ? "მოკავშირის მოსახმობად ყურძენი არ კმარა." : "";
  $("#pay-ransom-button").disabled = state.gold < 20;
  render();
  save();
  if (!raidDialog.open) raidDialog.showModal();
}

function defendRaid() {
  if (!state.raid) return;
  const { targetId, enemyStrength } = state.raid;
  const defense = armyPower() + regionDefense(targetId) + (state.raid.support || 0);
  if (defense >= enemyStrength) {
    state.gold += 12;
    state.wheat += 5;
    state.unity = Math.min(100, state.unity + 3);
    addEvent(`${regionForms[targetId].with} შემოსევა მოიგერიე. ტყვეები და მარაგი ხაზინას შეემატა.`);
  } else {
    const losses = Math.min(state.army, Math.max(1, Math.ceil((enemyStrength - defense) / 2)));
    state.army -= losses;
    const stolenGold = Math.min(state.gold, 12);
    const stolenWheat = Math.min(state.wheat, 6);
    state.gold -= stolenGold;
    state.wheat -= stolenWheat;
    state.unity = Math.max(0, state.unity - 6);
    const damagedBuildingIndex = state.regions[targetId].buildings.findIndex((building) => ["fort", "watchtower", "market"].includes(building));
    const damagedBuilding = damagedBuildingIndex >= 0 ? state.regions[targetId].buildings.splice(damagedBuildingIndex, 1)[0] : null;
    addEvent(`${regionForms[targetId].with} ბრძოლა მძიმე გამოდგა: ${losses} მეომარი დაეცა, მარაგი დაიკარგა${damagedBuilding ? ` და ${buildingTypes[damagedBuilding].name} დაინგრა` : ""}. ერთიანობა 6-ით დაეცა.`);
  }
  closeRaid();
}

function callAllies() {
  if (!state.raid || state.raid.support || state.allies.length === 0 || state.grapes < 2) return;
  state.grapes -= 2;
  state.raid.support = 2;
  addEvent("მოკავშირეებმა დამხმარე რაზმი გამოგზავნეს: თავდაცვა +2.");
  render();
  $("#raid-army-strength").textContent = armyPower() + regionDefense(state.raid.targetId) + 2;
  $("#ally-button").disabled = true;
  $("#ally-button").textContent = "მოკავშირე გზაშია · +2";
  save();
}

function payRansom() {
  if (!state.raid || state.gold < 20) return;
  state.gold -= 20;
  const loss = Math.min(state.wheat, 4);
  state.wheat -= loss;
  state.unity = Math.max(0, state.unity - 2);
  addEvent(`მოლაპარაკებით ${regionForms[state.raid.targetId].accusative} დაიცავი. გამოსასყიდი: ◈ 20 · ✳ ${loss}.`);
  closeRaid();
}

function closeRaid() {
  state.raid = null;
  state.forecastId = null;
  raidDialog.close();
  render();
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
$("#ally-button").addEventListener("click", callAllies);
$("#pay-ransom-button").addEventListener("click", payRansom);

render();
if (state.raid) showRaid();
