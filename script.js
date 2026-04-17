const images = [
  { name: "boat", src: "boat.png.png" },
  { name: "canoe", src: "canoe.png.jpg" },
  { name: "doraemon", src: "doraemon.png" },
  { name: "kuromi", src: "kuromi.png" },
  { name: "pikachu", src: "pikachu.png" },
  { name: "ship", src: "ship.png.jpg" },
  { name: "snoopy", src: "snoopy.png" },
  { name: "speedboat", src: "speedboat.png.jpg" },
  { name: "spiderman", src: "spiderman.png" },
  { name: "submarine", src: "submarine.png.jpg" }
];

const board = document.querySelector("#gameBoard");
const restartButton = document.querySelector("#restartButton");
const matchCount = document.querySelector("#matchCount");
const moveCount = document.querySelector("#moveCount");
const previewStatus = document.querySelector("#previewStatus");
const teamOne = document.querySelector("#teamOne");
const teamTwo = document.querySelector("#teamTwo");
const teamOneScore = document.querySelector("#teamOneScore");
const teamTwoScore = document.querySelector("#teamTwoScore");
const correctSound = document.querySelector("#correctSound");
const wrongSound = document.querySelector("#wrongSound");

const previewSeconds = 10;
const teams = [
  { panel: teamOne, scoreElement: teamOneScore, score: 0 },
  { panel: teamTwo, scoreElement: teamTwoScore, score: 0 }
];

let flippedTiles = [];
let lockBoard = false;
let matches = 0;
let moves = 0;
let currentTeam = 0;
let previewTimer = null;

function shuffle(array) {
  const shuffled = [...array];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

function playSound(audioElement) {
  audioElement.currentTime = 0;
  audioElement.play().catch(() => {
    // Browsers can block audio until the first user interaction.
  });
}

function updateStatus() {
  matchCount.textContent = `${matches} / ${images.length} matches`;
  moveCount.textContent = `${moves} ${moves === 1 ? "move" : "moves"}`;
}

function updateTeams() {
  teams.forEach((team, index) => {
    team.panel.classList.toggle("active", index === currentTeam);
    team.scoreElement.textContent = team.score;
  });
}

function updateTurnMessage() {
  previewStatus.textContent = matches === images.length
    ? "Game complete"
    : `Team ${currentTeam + 1} turn`;
}

function createTile(card, tileNumber) {
  const tile = document.createElement("button");
  tile.className = "tile";
  tile.type = "button";
  tile.dataset.name = card.name;
  tile.dataset.number = tileNumber;
  tile.setAttribute("aria-label", `Tile ${tileNumber}`);

  tile.innerHTML = `
    <span class="tile-inner">
      <span class="tile-face tile-front">${tileNumber}</span>
      <span class="tile-face tile-back">
        <img src="${card.src}" alt="${card.name}">
      </span>
    </span>
  `;

  tile.addEventListener("click", () => flipTile(tile));
  return tile;
}

function setBoardDisabled(disabled) {
  document.querySelectorAll(".tile:not(.matched)").forEach((tile) => {
    tile.disabled = disabled;
  });
}

function switchTeam() {
  currentTeam = currentTeam === 0 ? 1 : 0;
  updateTeams();
}

function flipTile(tile) {
  if (lockBoard || tile.classList.contains("flipped") || tile.classList.contains("matched")) {
    return;
  }

  tile.classList.add("flipped");
  tile.setAttribute("aria-label", `Tile ${tile.dataset.number}, ${tile.dataset.name}`);
  flippedTiles.push(tile);

  if (flippedTiles.length !== 2) {
    return;
  }

  moves += 1;
  updateStatus();
  checkForMatch();
}

function checkForMatch() {
  const [firstTile, secondTile] = flippedTiles;
  const isMatch = firstTile.dataset.name === secondTile.dataset.name;

  if (isMatch) {
    firstTile.classList.add("matched");
    secondTile.classList.add("matched");
    firstTile.disabled = true;
    secondTile.disabled = true;
    flippedTiles = [];
    matches += 1;
    teams[currentTeam].score += 1;
    updateStatus();
    updateTeams();
    updateTurnMessage();
    playSound(correctSound);
    return;
  }

  lockBoard = true;
  setBoardDisabled(true);
  playSound(wrongSound);

  window.setTimeout(() => {
    firstTile.classList.remove("flipped");
    secondTile.classList.remove("flipped");
    firstTile.setAttribute("aria-label", `Tile ${firstTile.dataset.number}`);
    secondTile.setAttribute("aria-label", `Tile ${secondTile.dataset.number}`);
    flippedTiles = [];
    lockBoard = false;
    switchTeam();
    updateTurnMessage();
    setBoardDisabled(false);
  }, 1000);
}

function startPreview() {
  let secondsLeft = previewSeconds;

  lockBoard = true;
  setBoardDisabled(true);
  document.querySelectorAll(".tile").forEach((tile) => {
    tile.classList.add("preview");
    tile.setAttribute("aria-label", `Tile ${tile.dataset.number}, ${tile.dataset.name}`);
  });
  previewStatus.textContent = `Memorize: ${secondsLeft} seconds`;

  previewTimer = window.setInterval(() => {
    secondsLeft -= 1;
    previewStatus.textContent = secondsLeft > 0
      ? `Memorize: ${secondsLeft} ${secondsLeft === 1 ? "second" : "seconds"}`
      : "Team 1 turn";

    if (secondsLeft <= 0) {
      window.clearInterval(previewTimer);
      previewTimer = null;
      document.querySelectorAll(".tile").forEach((tile) => {
        tile.classList.remove("preview");
        tile.setAttribute("aria-label", `Tile ${tile.dataset.number}`);
      });
      lockBoard = false;
      setBoardDisabled(false);
    }
  }, 1000);
}

function startGame() {
  const pairedCards = images.flatMap((image) => [image, image]);
  const shuffledCards = shuffle(pairedCards);

  if (previewTimer) {
    window.clearInterval(previewTimer);
    previewTimer = null;
  }

  board.innerHTML = "";
  flippedTiles = [];
  lockBoard = false;
  matches = 0;
  moves = 0;
  currentTeam = 0;
  teams.forEach((team) => {
    team.score = 0;
  });
  updateStatus();
  updateTeams();
  previewStatus.textContent = `Memorize: ${previewSeconds} seconds`;

  shuffledCards.forEach((card, index) => {
    board.appendChild(createTile(card, index + 1));
  });

  startPreview();
}

restartButton.addEventListener("click", startGame);
startGame();
