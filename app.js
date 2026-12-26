const KEY = "etudianet-notes";
const KINDS = { all: "Everything", ask: "Needs help", offer: "Offers help", group: "Study groups" };
const EXAMPLES = [
  { id: "e1", kind: "ask", course: "Algorithms", text: "I get lost with dynamic programming. Can someone go through the knapsack problem with me?", who: "Sami" },
  { id: "e2", kind: "offer", course: "Databases", text: "I can help with SQL joins and normal forms, Tuesday after class.", who: "Ines" },
  { id: "e3", kind: "group", course: "Networks", text: "Three of us are revising for the exam in the library. Room for two more.", who: "Yasmine" },
  { id: "e4", kind: "offer", course: "Linear algebra", text: "Happy to explain eigenvalues. I still have all my notes and solved exercises.", who: "Karim" },
  { id: "e5", kind: "ask", course: "Java", text: "My servlet works in Eclipse but not when I deploy it. Any ideas?", who: "Nour" },
  { id: "e6", kind: "group", course: "Machine learning", text: "Looking for two people for the course project. We have the dataset already.", who: "Omar" },
];
const $ = s => document.querySelector(s);
let kind = "all";
let notes = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || EXAMPLES; } catch { return EXAMPLES; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch { /* private mode: notes last until the page closes */ }
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function draw() {
  $("#kinds").replaceChildren(...Object.entries(KINDS).map(([id, label]) => {
    const b = el("button", { textContent: label, onclick: () => { kind = id; draw(); $(`#kinds [data-id=${id}]`).focus(); } });
    b.dataset.id = id;
    b.setAttribute("aria-pressed", String(id === kind));
    return b;
  }));
  const q = $("#search").value.trim().toLowerCase();
  const shown = notes.filter(n => (kind === "all" || n.kind === kind) && `${n.course} ${n.text} ${n.who}`.toLowerCase().includes(q));
  $("#count").textContent = shown.length ? `${shown.length} ${shown.length === 1 ? "note" : "notes"}` : "No notes here yet. Pin the first one.";
  $("#board").replaceChildren(...shown.map((n, i) => {
    const remove = el("button", { textContent: "Take down", ariaLabel: `Take down the note about ${n.course}`, onclick: () => { notes = notes.filter(x => x !== n); save(); draw(); } });
    const li = el("li", { className: `note ${n.kind}` }, el("small", { textContent: KINDS[n.kind] }), el("h2", { textContent: n.course }),
      el("p", { textContent: n.text }), el("div", { className: "foot" }, el("small", { textContent: n.who }), remove));
    li.style.setProperty("--r", `${[-1.6, 1.1, -0.6, 1.8, -1.2][i % 5]}deg`);
    return li;
  }));
}

$("#search").oninput = draw;
$("#new").onclick = () => $("#dialog").showModal();
$("#cancel").onclick = () => $("#dialog").close();
$("#form").onsubmit = e => {
  e.preventDefault();
  const note = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  if (!note.course || !note.text || !note.who) return;
  notes = [{ id: String(Date.now()), ...note }, ...notes];
  save();
  e.target.reset();
  $("#dialog").close();
  kind = "all";
  $("#search").value = "";
  draw();
};
draw();
