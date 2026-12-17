const modal = document.querySelector("dialog");
const story = modal.querySelector(".story");
const copy = modal.querySelector(".copy");
const next = modal.querySelector(".next");
const projects = Array.from(document.querySelectorAll(".card"), card => card.hash);
const grid = document.querySelector("#project-grid");
const extra = grid.querySelectorAll(".extra");
const toggle = document.querySelector("#show-projects");
function setExpanded(expanded) {
  grid.classList.toggle("all", expanded);
  extra.forEach(card => {card.hidden = !expanded});
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.querySelector("span").textContent = expanded ? "Show featured" : "View all projects";
  document.querySelector(".work-heading span").textContent = expanded ? "All projects" : "Selected work";
}
toggle.hidden = !extra.length;
setExpanded(false);
toggle.addEventListener("click", () => setExpanded(!grid.classList.contains("all")));
let reset;

// Local previews should not copy a private filesystem path into a message.
if (location.protocol === "file:") {
  const resume = document.querySelector(".button");
  resume.firstChild.textContent = "View résumé ";
  resume.removeAttribute("download");
  resume.target = "_blank";
  resume.rel = "noopener";
  resume.querySelector("use").setAttribute("href", "#out");
  copy.hidden = true;
}

function showProject() {
  const index = projects.indexOf(location.hash);
  if (index < 0) {
    if (modal.open) modal.close();
    return;
  }
  const source = document.getElementById(location.hash.slice(1));
  if (!history.state?.fromGrid && Array.from(extra).some(card => card.hash === location.hash)) {
    setExpanded(true);
  }
  story.replaceChildren(source.content.cloneNode(true));
  const nextHash = projects[(index + 1) % projects.length];
  const nextTitle = document.getElementById(nextHash.slice(1)).content.querySelector("h2").textContent;
  next.textContent = "Next project · " + nextTitle + " →";
  next.onclick = () => {
    history.replaceState(history.state, "", nextHash);
    showProject();
  };
  copy.textContent = "Copy link";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector(".close").focus({preventScroll:true});
}

document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({fromGrid:true}, "", card.hash);
    showProject();
  });
});

function closeProject() {
  if (history.state?.fromGrid) history.back();
  else {
    history.replaceState(null, "", "#work");
    modal.close();
    document.querySelector("#work").scrollIntoView();
  }
}

modal.querySelector(".close").onclick = closeProject;
modal.addEventListener("cancel", event => {
  event.preventDefault();
  closeProject();
});
modal.addEventListener("click", event => {
  if (event.target !== modal) return;
  const b = modal.getBoundingClientRect();
  if (event.clientX < b.left || event.clientX > b.right ||
      event.clientY < b.top || event.clientY > b.bottom) closeProject();
});
copy.addEventListener("click", async () => {
  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    copy.textContent = "Link copied";
    clearTimeout(reset);
    reset = setTimeout(() => {copy.textContent = "Copy link"}, 2000);
  } catch {
    window.prompt("Copy this project link", url);
  }
});
window.addEventListener("hashchange", showProject);
showProject();
