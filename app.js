const horses = {
  comet: { name: "Midnight Comet", fitness: 72, energy: 85, wins: 0, rating: 68 },
  willow: { name: "Willow Grace", fitness: 84, energy: 68, wins: 0, rating: 74 }
};
let selected = "comet";
let trainingInProgress = false;
const $ = id => document.getElementById(id);

function render() {
  const horse = horses[selected];
  $("selected-name").textContent = horse.name;
  $("selected-energy").textContent = horse.energy;
  $("selected-fitness").textContent = horse.fitness;
  $("selected-description").textContent = horse.energy < 25
    ? "Your horse needs a rest before its next challenge. Give it time to recover."
    : "Build fitness with a training session, or take a chance on the racecourse.";
  for (const [key, item] of Object.entries(horses)) {
    $(key + "-fitness").textContent = item.fitness;
    $(key + "-energy").textContent = item.energy;
    $(key + "-bar").style.width = item.fitness + "%";
    $(key + "-energy-bar").style.width = item.energy + "%";
    document.querySelector('[data-horse="' + key + '"]').classList.toggle("selected", key === selected);
  }
  $("career-wins").textContent = Object.values(horses).reduce((sum, h) => sum + h.wins, 0);
}

document.querySelectorAll("[data-manage]").forEach(button => button.addEventListener("click", () => {
  if (trainingInProgress) return;
  selected = button.dataset.manage;
  $("feedback").textContent = horses[selected].name + " selected. Your next decision is yours.";
  render();
  $("racecourse").scrollIntoView({ behavior: "smooth", block: "center" });
}));

function showTraining(horseName) {
  let panel = $("training-viewer");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "training-viewer";
    panel.className = "training-viewer";
    $("racecourse").insertAdjacentElement("afterend", panel);
  }
  panel.innerHTML = `
    <div class="training-heading">
      <div><p class="eyebrow">DAILY WORKOUT</p><h2>Training ground</h2><p class="training-subtitle">${horseName} · Conditioning session</p></div>
      <span class="training-status" id="training-status">WARMING UP</span>
    </div>
    <div class="training-scene">
      <div class="training-sky"></div><div class="training-hill"></div>
      <div class="training-track"><span class="training-marker">🏁</span><span class="training-horse" id="training-horse">🏇</span></div>
      <div class="training-ground-line"></div>
    </div>
    <div class="training-commentary" id="training-commentary">The exercise rider brings ${horseName} onto the track for a gentle warm-up.</div>
    <div class="training-progress"><span id="training-progress"></span></div>
    <div class="training-result" id="training-result" hidden></div>
  `;
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
  const phases = [
    [500, "WARMING UP", "A relaxed trot to loosen the muscles and get the blood flowing."],
    [2100, "BUILDING PACE", "The rider asks for more. ${horseName} lengthens the stride and finds a rhythm."],
    [3900, "STRONG GALLOP", "${horseName} stretches out into a strong gallop down the training track!"],
    [5900, "COOLING DOWN", "The pace eases. A steady cool-down brings the session to a close."]
  ];
  phases.forEach(([delay, status, message]) => window.setTimeout(() => {
    if (!$("training-status")) return;
    $("training-status").textContent = status;
    $("training-commentary").textContent = message.replaceAll("${horseName}", horseName);
    $("training-progress").style.width = Math.min(100, delay / 59) + "%";
    if (delay === 500) {
      const trainingHorse = $("training-horse");
      if (trainingHorse._trainingAnimation) trainingHorse._trainingAnimation.cancel();
      trainingHorse._trainingAnimation = trainingHorse.animate(
        [{ left: "7%" }, { left: "73%" }],
        { duration: 6500, easing: "ease-in-out", fill: "forwards" }
      );
    }
  }, delay));
  window.setTimeout(() => {
    if (!$("training-result")) return;
    const horse = horses[selected];
    horse.fitness = Math.min(100, horse.fitness + 7);
    horse.energy = Math.max(0, horse.energy - 15);
    trainingInProgress = false;
    $("train-button").disabled = false;
    $("race-button").disabled = false;
    $("training-status").textContent = "SESSION COMPLETE";
    $("training-progress").style.width = "100%";
    $("training-commentary").textContent = "That's the session done. The horse is walked back to the stable to recover.";
    $("training-result").hidden = false;
    $("training-result").innerHTML = "<strong>Workout complete</strong><p>Fitness +7 · Energy -15</p><span>Recovery is important. Give " + horse.name + " time to rest before the next hard effort.</span>";
    $("feedback").textContent = "Training complete! " + horse.name + " gained 7 fitness and used 15 energy.";
    render();
  }, 7600);
}

$("train-button").addEventListener("click", () => {
  const horse = horses[selected];
  if (trainingInProgress) return;
  if (horse.energy < 15) {
    $("feedback").textContent = horse.name + " is too tired to train. Let them recover first.";
    return;
  }
  trainingInProgress = true;
  $("train-button").disabled = true;
  $("race-button").disabled = true;
  $("feedback").textContent = horse.name + " has started a training session…";
  showTraining(horse.name);
});

function showRace(runners, playerName) {
  const laneRunners = [...runners].sort(() => Math.random() - 0.5);
  const lowestScore = Math.min(...runners.map(r => r.score));
  const finishTimes = new Map();
  runners.forEach(runner => {
    finishTimes.set(runner.name, 12500 - (runner.score - lowestScore) * 35 + Math.random() * 300);
  });
  const officialOrder = [...runners].sort((a, b) => finishTimes.get(a.name) - finishTimes.get(b.name));
  const longestRace = Math.max(...finishTimes.values());
  let panel = $("race-viewer");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "race-viewer";
    panel.className = "race-viewer";
    $("racecourse").insertAdjacentElement("afterend", panel);
  }
  panel.innerHTML = `
    <div class="race-heading">
      <div><p class="eyebrow">LIVE FROM NEWMARKET</p><h2>The Maiden Stakes</h2><p class="race-subtitle">6 furlongs · Good to firm · Hold your nerve — it's a long way home</p></div>
      <span class="race-status" id="race-status">UNDER STARTER'S ORDERS</span>
    </div>
    <div class="race-track" id="race-track">
      <div class="track-labels"><span>START</span><span>HOME STRAIGHT</span><span>FINISH</span></div>
      ${laneRunners.map((runner, index) => `
        <div class="race-lane">
          <span class="lane-number">${index + 1}</span>
          <span class="lane-name">${runner.name}</span>
          <div class="lane-running"><span class="runner" id="runner-${index}">🏇</span></div>
        </div>`).join("")}
    </div>
    <div class="race-commentary" id="race-commentary">The jockeys settle their mounts. The starter checks the field…</div>
    <div class="race-results" id="race-results" hidden></div>
  `;
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => {
    if (!$("race-status")) return;
    $("race-status").textContent = "AND THEY'RE OFF!";
    $("race-commentary").textContent = "A clean break! The field surges away — but there's a long way to go.";
    laneRunners.forEach((runner, index) => {
      const element = $("runner-" + index);
      element.style.left = "0%";
      if (element._raceAnimation) element._raceAnimation.cancel();
      const duration = finishTimes.get(runner.name);
      // Each horse has a different pace through the race. Early leaders can tire
      // while closers make ground, so the pack can change order before the line.
      const pace = Array.from({ length: 6 }, () => 0.72 + Math.random() * 0.62);
      const total = pace.reduce((sum, value) => sum + value, 0);
      let distance = 0;
      const keyframes = [{ left: "0%", offset: 0 }];
      pace.forEach((segment, i) => {
        distance += segment / total;
        keyframes.push({ left: (distance * 86).toFixed(2) + "%", offset: (i + 1) / pace.length });
      });
      keyframes[keyframes.length - 1].left = "86%";
      element._raceAnimation = element.animate(keyframes, {
        duration,
        easing: "linear",
        fill: "forwards"
      });
    });
  }, 500);
  window.setTimeout(() => {
    if (!$("race-results")) return;
    $("race-status").textContent = "PHOTO FINISH";
    const winner = officialOrder[0];
    $("race-commentary").textContent = winner.name + " gets up to win! What a finish!";
    $("race-results").hidden = false;
    $("race-results").innerHTML = `
      <h3>Official finishing order</h3>
      <ol>${officialOrder.map((runner, index) => `<li class="${runner.name === playerName ? "your-runner" : ""}"><span>${index + 1}. ${runner.name}</span><b>${index === 0 ? "WINNER" : index === 1 ? "2ND" : index === 2 ? "3RD" : "FINISHED"}</b></li>`).join("")}</ol>
      <p>${winner.name === playerName ? "🏆 Your horse has won the Maiden Stakes! A fantastic performance." : playerName + (officialOrder.findIndex(r => r.name === playerName) < 3 ? " has finished in the places. A promising run!" : " has finished outside the places. There's always another race.")}</p>
      <button class="secondary-button replay-button" id="replay-race">WATCH RACE AGAIN ↻</button>`;
    $("replay-race").addEventListener("click", () => showRace(runners, playerName));
  }, longestRace + 900);
  window.setTimeout(() => {
    if ($("race-status")) $("race-commentary").textContent = "Into the final furlong! They're tiring, but a late challenger is flying!";
  }, 8500);
  window.setTimeout(() => {
    if ($("race-status")) $("race-commentary").textContent = "Here comes the line — a late surge! It's too close to call!";
  }, 10500);
}
$("race-button").addEventListener("click", () => {
  const horse = horses[selected];
  if (trainingInProgress) return;
  if (horse.energy < 20) {
    $("feedback").textContent = horse.name + " needs at least 20 energy before entering a race.";
    return;
  }
  const form = horse.fitness * 0.55 + horse.energy * 0.3 + horse.rating * 0.15;
  const playerScore = form + Math.random() * 35;
  const field = [
    { name: horse.name, score: playerScore, player: true },
    { name: "Silver Thunder", score: 57 + Math.random() * 38 },
    { name: "Autumn Belle", score: 57 + Math.random() * 38 },
    { name: "Royal Venture", score: 57 + Math.random() * 38 },
    { name: "Golden Promise", score: 57 + Math.random() * 38 }
  ].sort((a, b) => b.score - a.score);
  horse.energy = Math.max(0, horse.energy - 25);
  const position = field.findIndex(runner => runner.player) + 1;
  if (position === 1) {
    horse.wins += 1;
    horse.rating = Math.min(99, horse.rating + 2);
    $("feedback").textContent = "🏆 VICTORY! " + horse.name + " wins the Maiden Stakes. Rating +2!";
  } else if (position <= 3) {
    $("feedback").textContent = "A strong effort! " + horse.name + " finishes " + (position === 2 ? "second" : "third") + " in the Maiden Stakes.";
  } else {
    $("feedback").textContent = horse.name + " finishes " + position + "th today. Rest and training will help for next time.";
  }
  render();
  showRace(field, horse.name);
});

render();
