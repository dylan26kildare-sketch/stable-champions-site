const horses = {
  comet: { name: "Midnight Comet", fitness: 72, energy: 85, wins: 0, rating: 68 },
  willow: { name: "Willow Grace", fitness: 84, energy: 68, wins: 0, rating: 74 }
};
let selected = "comet";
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
  selected = button.dataset.manage;
  $("feedback").textContent = horses[selected].name + " selected. Your next decision is yours.";
  render();
  $("racecourse").scrollIntoView({ behavior: "smooth", block: "center" });
}));
$("train-button").addEventListener("click", () => {
  const horse = horses[selected];
  if (horse.energy < 15) {
    $("feedback").textContent = horse.name + " is too tired to train. Let them recover first.";
    return;
  }
  horse.fitness = Math.min(100, horse.fitness + 7);
  horse.energy = Math.max(0, horse.energy - 15);
  $("feedback").textContent = "Good work! " + horse.name + " gained fitness. Training used 15 energy.";
  render();
});
$("race-button").addEventListener("click", () => {
  const horse = horses[selected];
  if (horse.energy < 20) {
    $("feedback").textContent = horse.name + " needs at least 20 energy before entering a race.";
    return;
  }
  const form = horse.fitness * 0.55 + horse.energy * 0.3 + horse.rating * 0.15;
  const roll = Math.random() * 35;
  const score = form + roll;
  horse.energy = Math.max(0, horse.energy - 25);
  if (score >= 85) {
    horse.wins += 1;
    horse.rating = Math.min(99, horse.rating + 2);
    $("feedback").textContent = "🏆 VICTORY! " + horse.name + " has won the maiden race. Rating +2. A brilliant start!";
  } else if (score >= 68) {
    $("feedback").textContent = "A strong effort from " + horse.name + ", finishing in the places. Keep training for the next meeting.";
  } else {
    $("feedback").textContent = horse.name + " gave it a go but couldn't quite get there today. Rest and training will help.";
  }
  render();
});
render();