"use strict";

const SIZE = 6;
const kinds = {
  commander: { name: "მხედართმთავარი", symbol: "♛", move: 1, range: 1, power: 2, health: 3 },
  infantry: { name: "მეომარი", symbol: "⚔", move: 1, range: 1, power: 1, health: 2 },
  archer: { name: "მშვილდოსანი", symbol: "➶", move: 1, range: 2, power: 1, health: 2 },
  cavalry: { name: "მხედარი", symbol: "♞", move: 2, range: 1, power: 2, health: 2 },
};

const initialUnits = () => [
  { id: "georgian-commander", side: "georgian", kind: "commander", x: 2, y: 5, hp: 3 },
  { id: "georgian-infantry", side: "georgian", kind: "infantry", x: 1, y: 4, hp: 2 },
  { id: "georgian-archer", side: "georgian", kind: "archer", x: 3, y: 4, hp: 2 },
  { id: "opponent-commander", side: "opponent", kind: "commander", x: 3, y: 0, hp: 3 },
  { id: "opponent-infantry", side: "opponent", kind: "infantry", x: 2, y: 1, hp: 2 },
  { id: "opponent-cavalry", side: "opponent", kind: "cavalry", x: 4, y: 1, hp: 2 },
];

const board = document.querySelector("#board");
const message = document.querySelector("#battle-message");
const endTurnButton = document.querySelector("#end-turn");
const turnLabel = document.querySelector("#turn-label");
const turnCount = document.querySelector("#turn-count");
const georgianCount = document.querySelector("#georgian-count");
const enemyCount = document.querySelector("#enemy-count");
let units;
let selectedId;
let acted;
let gameOver;
let turn;
let activeSide;

function resetGame() {
  units = initialUnits();
  selectedId = null;
  acted = new Set();
  gameOver = false;
  turn = 1;
  activeSide = "georgian";
  message.textContent = "აირჩიე ქართული რაზმი, შემდეგ გადააადგილე ან შეუტიე.";
  render();
}

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function unitAt(x, y) {
  return units.find((unit) => unit.x === x && unit.y === y);
}

function render() {
  board.replaceChildren();
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const cell = document.createElement("button");
      const unit = unitAt(x, y);
      cell.type = "button";
      cell.className = "cell";
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("aria-label", unit
        ? `${unit.side === "georgian" ? "ქართული ლაშქარი" : "მოწინააღმდეგე"}, ${kinds[unit.kind].name}, სიცოცხლე ${unit.hp}`
        : `ცარიელი უჯრა, სვეტი ${x + 1}, მწკრივი ${y + 1}`);
      cell.disabled = gameOver || activeSide !== "georgian";

      if (unit) {
        const piece = document.createElement("span");
        piece.className = `piece${unit.side === "opponent" ? " opponent" : ""}`;
        piece.setAttribute("aria-hidden", "true");
        const symbol = document.createElement("span");
        symbol.className = "piece-symbol";
        symbol.textContent = kinds[unit.kind].symbol;
        const health = document.createElement("span");
        health.className = "piece-health";
        health.textContent = "♥".repeat(unit.hp);
        piece.append(symbol, health);
        cell.append(piece);
        if (unit.id === selectedId) cell.classList.add("selected");
      }

      if (selectedId && !unit) {
        const selected = units.find((candidate) => candidate.id === selectedId);
        if (selected && distance(selected, { x, y }) <= kinds[selected.kind].move) {
          cell.classList.add("valid-move");
        }
      } else if (selectedId && unit?.side === "opponent") {
        const selected = units.find((candidate) => candidate.id === selectedId);
        if (selected && distance(selected, unit) <= kinds[selected.kind].range) {
          cell.classList.add("valid-attack");
        }
      }

      cell.addEventListener("click", () => handleCellClick(x, y));
      board.append(cell);
    }
  }

  const georgians = units.filter((unit) => unit.side === "georgian").length;
  const enemies = units.filter((unit) => unit.side === "opponent").length;
  georgianCount.textContent = `${georgians} მებრძოლი`;
  enemyCount.textContent = `${enemies} მებრძოლი`;
  turnCount.textContent = String(turn);
  turnLabel.textContent = gameOver ? (georgians ? "გამარჯვება!" : "მარცხი") :
    (activeSide === "georgian" ? "შენი სვლაა" : "მტრის სვლა");
  endTurnButton.disabled = gameOver || activeSide !== "georgian";
}

function handleCellClick(x, y) {
  if (gameOver || activeSide !== "georgian") return;
  const target = unitAt(x, y);
  if (!selectedId) {
    if (target?.side === "georgian" && !acted.has(target.id)) {
      selectedId = target.id;
      message.textContent = `${kinds[target.kind].name} არჩეულია. მონიშნული უჯრა შესაძლო სვლას აჩვენებს.`;
    } else {
      message.textContent = target?.side === "georgian"
        ? "ეს რაზმი ამ სვლაში უკვე მოქმედებდა."
        : "ჯერ ქართული რაზმი აირჩიე.";
    }
    render();
    return;
  }

  if (target?.side === "georgian") {
    if (!acted.has(target.id)) {
      selectedId = target.id;
      message.textContent = `${kinds[target.kind].name} არჩეულია.`;
    } else {
      message.textContent = "ეს რაზმი ამ სვლაში უკვე მოქმედებდა.";
    }
    render();
    return;
  }

  const attacker = units.find((unit) => unit.id === selectedId);
  if (target) {
    if (distance(attacker, target) > kinds[attacker.kind].range) {
      message.textContent = "მოწინააღმდეგე ძალიან შორსაა — აირჩიე მონიშნული წითელი უჯრა.";
      return;
    }
    target.hp -= kinds[attacker.kind].power;
    acted.add(attacker.id);
    if (target.hp <= 0) {
      message.textContent = `${kinds[target.kind].name} დამარცხდა.`;
      units = units.filter((unit) => unit.id !== target.id);
    } else {
      message.textContent = `${kinds[target.kind].name} დაზიანდა.`;
    }
    checkOutcome();
  } else {
    if (distance(attacker, { x, y }) > kinds[attacker.kind].move) {
      message.textContent = "ეს უჯრა ძალიან შორსაა — აირჩიე მწვანედ მონიშნული უჯრა.";
      return;
    }
    attacker.x = x;
    attacker.y = y;
    acted.add(attacker.id);
    message.textContent = `${kinds[attacker.kind].name} ახალ პოზიციაზე გადავიდა.`;
  }

  selectedId = null;
  render();
}

function checkOutcome() {
  if (!units.some((unit) => unit.side === "georgian")) {
    gameOver = true;
    message.textContent = "მარცხი — სცადე სხვა სტრატეგია.";
  } else if (!units.some((unit) => unit.side === "opponent")) {
    gameOver = true;
    message.textContent = "გამარჯვება! ქართული მხარე იმარჯვებს.";
  }
}

function nearestGeorgian(enemy) {
  return units
    .filter((unit) => unit.side === "georgian")
    .sort((a, b) => distance(enemy, a) - distance(enemy, b))[0];
}

function bestStep(enemy, target) {
  const options = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (!unitAt(x, y) && distance(enemy, { x, y }) > 0 &&
          distance(enemy, { x, y }) <= kinds[enemy.kind].move) {
        options.push({ x, y });
      }
    }
  }
  options.sort((a, b) => distance(a, target) - distance(b, target) || a.y - b.y || a.x - b.x);
  return options[0];
}

function runOpponentTurn() {
  activeSide = "opponent";
  selectedId = null;
  message.textContent = "მოწინააღმდეგე მოქმედებს...";
  render();

  const enemyIds = units.filter((unit) => unit.side === "opponent").map((unit) => unit.id);
  for (const id of enemyIds) {
    if (gameOver) break;
    const enemy = units.find((unit) => unit.id === id);
    if (!enemy) continue;
    const target = nearestGeorgian(enemy);
    if (!target) break;

    if (distance(enemy, target) <= kinds[enemy.kind].range) {
      target.hp -= kinds[enemy.kind].power;
      if (target.hp <= 0) units = units.filter((unit) => unit.id !== target.id);
      checkOutcome();
    } else {
      const destination = bestStep(enemy, target);
      if (destination) {
        enemy.x = destination.x;
        enemy.y = destination.y;
      }
    }
  }

  if (!gameOver) {
    activeSide = "georgian";
    turn += 1;
    acted = new Set();
    message.textContent = "შენი სვლაა. აირჩიე შემდეგი მოქმედება.";
  }
  render();
}

endTurnButton.addEventListener("click", runOpponentTurn);
document.querySelector("#restart").addEventListener("click", resetGame);
resetGame();
