const DATA = [];
const state = { class: "ALL", status: "ALL", sort: "ID", search: "" };
DATA.forEach(entry => { entry.initialStatus = entry.status; });

const cardGrid = document.getElementById("cardGrid");
const bdFeaturedGrid = document.getElementById("bdFeaturedGrid");
const resultCount = document.getElementById("resultCount");
const observedCounter = document.getElementById("observedCounter");
const latestEntry = document.getElementById("latestEntry");
const metricCreator = document.getElementById("metricCreator");
const metricEmblem = document.getElementById("metricEmblem");
const metricOrigin = document.getElementById("metricOrigin");
const metricBD = document.getElementById("metricBD");
const modalWrap = document.getElementById("detailModal");
const modalContent = document.getElementById("modalContent");
const modalCard = modalWrap.querySelector(".modal-card");

function isBD(entry){ return entry.className === "BD"; }
function isObjectEntry(entry){ return isBD(entry) && entry.entityType === "OBJECT"; }
function escapeHTML(value){ return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char])); }

function countObserved(){
  const observed = DATA.filter(x => x.status === "OBSERVED").length;
  observedCounter.textContent = `${String(observed).padStart(2, "0")} / ${String(DATA.length).padStart(2, "0")}`;
}
function updateMetrics(){
  metricCreator.textContent = DATA.filter(x => x.className === "CREATOR").length;
  metricEmblem.textContent = DATA.filter(x => x.className === "EMBLEM").length;
  metricOrigin.textContent = DATA.filter(x => x.className === "ORIGIN").length;
  metricBD.textContent = DATA.filter(x => x.className === "BD").length;
  const latestObserved = [...DATA].reverse().find(x => x.status === "OBSERVED");
  latestEntry.textContent = latestObserved ? `${latestObserved.id} / ${latestObserved.name}` : "—";
}
function classPill(cls){ return `<span class="pill ${cls.toLowerCase()}">${cls}</span>`; }
function statusPill(status){ return `<span class="pill ${status.toLowerCase()}">${status}</span>`; }
function placeholder(label){ return `<div class="placeholder-visual placeholder-404"><span class="placeholder-label">${label}</span></div>`; }
function isPartiallyOpenBD(entry){ return isBD(entry) && entry.status === "UNOBSERVED"; }
function displayVisual(entry){
  if(entry.status === "UNOBSERVED"){
    if(entry.catalogManaged && entry.displayImage){
      return `<div class="locked-silhouette"><img src="${entry.displayImage}" alt="" aria-hidden="true" /></div>`;
    }
    return placeholder("404");
  }
  if(entry.displayImage) return `<img src="${entry.displayImage}" alt="${entry.name}" />`;
  return placeholder(entry.className);
}
function lockedCode(){ return "ERR-404"; }
function lockedName(){ return "UNRELEASED"; }
function lockedDescription(){ return "This record is currently unavailable."; }
function metaRows(entry){
  if(entry.status === "UNOBSERVED" && !isPartiallyOpenBD(entry)){
    const rows = [`<div class="meta-row"><div class="meta-key">Class</div><div class="meta-val">${lockedCode()}</div></div>`];
    if(entry.className === "CREATOR"){
      rows.push(`<div class="meta-row"><div class="meta-key">Creator</div><div class="meta-val">${lockedCode()}</div></div>`);
      rows.push(`<div class="meta-row"><div class="meta-key">MBTI</div><div class="meta-val">${lockedCode()}</div></div>`);
    }
    if(entry.className === "BD"){
      if(entry.entityType) rows.push(`<div class="meta-row"><div class="meta-key">Type</div><div class="meta-val">${lockedCode()}</div></div>`);
      if(entry.role) rows.push(`<div class="meta-row"><div class="meta-key">Role</div><div class="meta-val">${lockedCode()}</div></div>`);
      if(entry.team) rows.push(`<div class="meta-row"><div class="meta-key">Team</div><div class="meta-val">${lockedCode()}</div></div>`);
      if(entry.mbti) rows.push(`<div class="meta-row"><div class="meta-key">MBTI</div><div class="meta-val">${lockedCode()}</div></div>`);
    }
    return rows.join("");
  }
  const rows = [`<div class="meta-row"><div class="meta-key">Class</div><div class="meta-val">${entry.className}</div></div>`];
  if(entry.className === "CREATOR"){
    rows.push(`<div class="meta-row"><div class="meta-key">Creator</div><div class="meta-val">${entry.creator}</div></div>`);
    rows.push(`<div class="meta-row"><div class="meta-key">MBTI</div><div class="meta-val">${entry.mbti || "—"}</div></div>`);
  }
  if(entry.className === "BD"){
    if(entry.entityType) rows.push(`<div class="meta-row"><div class="meta-key">Type</div><div class="meta-val">${entry.entityType}</div></div>`);
    if(entry.role) rows.push(`<div class="meta-row"><div class="meta-key">Role</div><div class="meta-val">${entry.role}</div></div>`);
    if(entry.team) rows.push(`<div class="meta-row"><div class="meta-key">Team</div><div class="meta-val">${entry.team}</div></div>`);
    if(entry.mbti) rows.push(`<div class="meta-row"><div class="meta-key">MBTI</div><div class="meta-val">${entry.mbti || "—"}</div></div>`);
  }
  return rows.join("");
}
function sortList(list){
  if(state.sort === "NAME") list.sort((a,b) => a.name.localeCompare(b.name, "ja"));
  else list.sort((a,b) => compareCatalogOrder(a,b));
  return list;
}
function renderBDSection(){
  const list = DATA.filter(isBD).sort((a,b) => compareCatalogOrder(a,b));
  bdFeaturedGrid.innerHTML = list.map(entry => {
    const locked = entry.status === "UNOBSERVED";
    const objectClass = isObjectEntry(entry) ? ' bd-feature-card object-unit' : ' bd-feature-card';
    const label = isObjectEntry(entry) ? 'OBJECT' : 'UNIT';
    if(locked){
      return `
        <article class="${objectClass.trim()}">
          <div class="bd-feature-top">
            <span>BD PRIORITY</span>
            <strong>${entry.id}</strong>
          </div>
          <button class="bd-feature-btn" data-id="${entry.id}">
            <div class="bd-feature-visual ${isObjectEntry(entry) ? 'object-visual' : ''}">${displayVisual(entry)}</div>
            <div class="bd-feature-copy">
              <div class="bd-feature-line">
                <div>
                  <div class="entry-id">${entry.id}</div>
                  <h3 class="entry-name">${lockedName()}</h3>
                </div>
                <div class="entry-badges"><span class="special-flag">${label}</span>${statusPill(entry.status)}</div>
              </div>
              <div class="bd-mini-specs">
                <span>${entry.role || 'Special Record'}</span>
                <span>${entry.team || 'BD'}</span>
                <span>${entry.mbti || 'Observer'}</span>
              </div>
              <p class="bd-feature-desc">${lockedDescription()}</p>
            </div>
          </button>
        </article>
      `;
    }
    return `
      <article class="${objectClass.trim()}">
        <div class="bd-feature-top">
          <span>BD PRIORITY</span>
          <strong>${entry.id}</strong>
        </div>
        <button class="bd-feature-btn" data-id="${entry.id}">
          <div class="bd-feature-visual ${isObjectEntry(entry) ? 'object-visual' : ''}">${displayVisual(entry)}</div>
          <div class="bd-feature-copy">
            <div class="bd-feature-line">
              <div>
                <div class="entry-id">${entry.id}</div>
                <h3 class="entry-name">${entry.name}</h3>
              </div>
              <div class="entry-badges"><span class="special-flag">${label}</span>${statusPill(entry.status)}</div>
            </div>
            <div class="bd-mini-specs">
              <span>${entry.role || 'Special Record'}</span>
              <span>${entry.team || 'BD'}</span>
              <span>${entry.mbti || 'Observer'}</span>
            </div>
            <p class="bd-feature-desc">${entry.description.split('\n')[0]}</p>
          </div>
        </button>
      </article>
    `;
  }).join("");
  bdFeaturedGrid.querySelectorAll('.bd-feature-btn').forEach(btn => btn.addEventListener('click', () => openDetail(btn.dataset.id)));
}
function render(){
  let list = [...DATA];
  if(state.class !== "ALL") list = list.filter(x => x.className === state.class);
  else list = list.filter(x => x.className !== "BD");
  if(state.status !== "ALL") list = list.filter(x => x.status === state.status);
  if(state.search.trim()){
    const q = state.search.trim().toLowerCase();
    list = list.filter(x => (x.status === "UNOBSERVED" && !isPartiallyOpenBD(x)
      ? "err-404 unreleased unobserved"
      : isPartiallyOpenBD(x)
        ? `${x.id} unreleased ${x.className} ${x.creator || ""} ${x.team || ""} ${x.role || ""} ${x.entityType || ""} ${x.mbti || ""}`
      : `${x.id} ${x.name} ${x.className} ${x.creator || ""} ${x.team || ""} ${x.role || ""}`
    ).toLowerCase().includes(q));
  }
  list = sortList(list);
  resultCount.textContent = `${list.length} RECORDS`;
  cardGrid.innerHTML = list.map(entry => {
    const locked = entry.status === "UNOBSERVED";
    const bdClass = isBD(entry) ? ' is-bd' : '';
    const objectClass = isObjectEntry(entry) ? ' is-object' : '';
    const cardClass = `entry-card${bdClass}${objectClass}`;
    const bdHeader = isBD(entry) ? `<div class="bd-card-head"><span>${isObjectEntry(entry) ? 'BLACK DRAGON OBJECT' : 'BLACK DRAGON'}</span><strong>${entry.id}</strong></div>` : "";
    const specialFlag = isBD(entry) ? `<span class="special-flag">${isObjectEntry(entry) ? 'OBJECT' : 'BD SPECIAL'}</span>` : "";
    if(locked){
      const partialBD = isPartiallyOpenBD(entry);
      return `
        <article class="${cardClass}">
          ${bdHeader}
          <button class="entry-btn" data-id="${entry.id}">
            <div class="entry-visual ${isObjectEntry(entry) ? 'object-visual' : ''}">${displayVisual(entry)}</div>
            <div class="entry-copy ${isBD(entry) ? 'bd-copy' : ''}">
              <div class="entry-top">
                <div>
                  <div class="entry-id">${partialBD ? entry.id : lockedCode()}</div>
                  <h3 class="entry-name">${lockedName()}</h3>
                </div>
                <div class="entry-badges">${specialFlag}${statusPill(entry.status)}</div>
              </div>
              <div class="entry-meta">${metaRows(entry)}</div>
            </div>
          </button>
        </article>
      `;
    }
    return `
      <article class="${cardClass}">
        ${bdHeader}
        <button class="entry-btn" data-id="${entry.id}">
          <div class="entry-visual ${isObjectEntry(entry) ? 'object-visual' : ''}">${displayVisual(entry)}</div>
          <div class="entry-copy ${isBD(entry) ? 'bd-copy' : ''}">
            <div class="entry-top">
              <div>
                <div class="entry-id">${entry.id}</div>
                <h3 class="entry-name">${entry.name}</h3>
              </div>
              <div class="entry-badges">${specialFlag}${statusPill(entry.status)}</div>
            </div>
            <div class="entry-meta">${metaRows(entry)}</div>
          </div>
        </button>
      </article>
    `;
  }).join("");
  document.querySelectorAll(".entry-btn").forEach(btn => btn.addEventListener("click", () => openDetail(btn.dataset.id)));
}
function buildSpriteTabs(entry, isLocked){
  if(!entry.sprites || isLocked || Object.keys(entry.sprites).length < 2) return "";
  const spriteOrder = entry.spriteOrder || Object.keys(entry.sprites);
  const labels = entry.spriteLabels || {};
  const modeClass = isBD(entry) ? "sprite-tabs bd-sprite-tabs" : "sprite-tabs";
  const tabs = spriteOrder.map((key, idx) => `<button type="button" class="sprite-tab ${idx === 0 ? "active" : ""}" data-sprite="${key}" aria-pressed="${idx === 0}">${labels[key] || key.toUpperCase()}</button>`).join("");
  let note = "This entry includes multiple sprite states.";
  if(entry.className === "CREATOR" && entry.sourceImage) note = "This CREATOR entry includes multiple sprite states and source / master data.";
  if(isBD(entry) && isObjectEntry(entry)) note = "This BD object entry uses an observer-oriented layout and signal-based sprite set.";
  else if(isBD(entry)) note = "This BD entry uses a dedicated special layout and an extended sprite set.";
  return `<div class="${modeClass}" aria-label="Pose selection">${tabs}</div>`;
}
function buildSourceBlock(entry){
  if(!entry.sourceImage || entry.status === "UNOBSERVED") return "";
  return `
    <div class="source-box">
      <div class="source-head">${entry.sourceTitle || "SOURCE"}</div>
      <p>${entry.sourceDescription || "Original reference / master data."}</p>
      <div class="source-visual"><img src="${entry.sourceImage}" alt="${entry.name} source" /></div>
    </div>
  `;
}
function buildDetailRows(entry, shownName, shownClass, isLocked = false){
  const lockedVal = value => isLocked ? lockedCode() : value;
  const rows = [
    `<div class="detail-row"><div class="detail-key">ID</div><div class="detail-value">${isLocked ? lockedCode() : entry.id}</div></div>`,
    `<div class="detail-row"><div class="detail-key">Name</div><div class="detail-value">${shownName}</div></div>`,
    `<div class="detail-row"><div class="detail-key">Class</div><div class="detail-value">${shownClass}</div></div>`,
    `<div class="detail-row"><div class="detail-key">Status</div><div class="detail-value">${entry.status}</div></div>`
  ];
  if(entry.creator) rows.push(`<div class="detail-row"><div class="detail-key">Creator</div><div class="detail-value">${lockedVal(entry.creator)}</div></div>`);
  if(entry.entityType) rows.push(`<div class="detail-row"><div class="detail-key">Type</div><div class="detail-value">${lockedVal(entry.entityType)}</div></div>`);
  if(entry.role) rows.push(`<div class="detail-row"><div class="detail-key">Role</div><div class="detail-value">${lockedVal(entry.role)}</div></div>`);
  if(entry.team) rows.push(`<div class="detail-row"><div class="detail-key">Team</div><div class="detail-value">${lockedVal(entry.team)}</div></div>`);
  if(!isLocked && entry.characterMbti) rows.push(`<div class="detail-row"><div class="detail-key">MBTI</div><div class="detail-value">${entry.characterMbti}</div></div>`);
  return rows.join("");
}
function buildSpecialDetail(entry){
  if(!isBD(entry)) return "";
  const type = entry.entityType || 'UNIT';
  const modeLabel = isObjectEntry(entry) ? 'OBSERVATION LINK' : 'TARGET LOCK';
  return `
    <div class="bd-feature-box ${isObjectEntry(entry) ? 'object-box' : ''}">
      <div class="bd-feature-head">${isObjectEntry(entry) ? 'BD OBJECT MODULE' : 'BD SPECIAL UNIT'}</div>
      <div class="bd-feature-grid">
        <div class="bd-feature-cell"><span>ROLE</span><strong>${entry.role || "Special Record"}</strong></div>
        <div class="bd-feature-cell"><span>TEAM</span><strong>${entry.team || "BD"}</strong></div>
        <div class="bd-feature-cell"><span>TYPE</span><strong>${type}</strong></div>
        <div class="bd-feature-cell"><span>MODE</span><strong>${modeLabel}</strong></div>
      </div>
    </div>
  `;
}
let detailEntryId = null;
function openDetail(id){
  const entry = DATA.find(x => x.id === id);
  if(!entry) return;
  detailEntryId = id;
  const locked = entry.status === "UNOBSERVED";
  modalCard.classList.toggle("bd-card", isBD(entry));
  modalCard.classList.toggle("object-mode", isObjectEntry(entry));

  if(locked){
    const specialBand = isBD(entry)
      ? `<div class="detail-special-band">${isObjectEntry(entry) ? 'BLACK DRAGON / OBSERVER OBJECT' : 'BLACK DRAGON / SPECIAL ACCESS'}</div>`
      : "";
    const layoutClass = isBD(entry) ? `detail-layout bd-mode ${isObjectEntry(entry) ? 'object-mode' : ''}` : "detail-layout";
    modalContent.innerHTML = `
      <div class="${layoutClass} locked-detail">
        <div>
          <div class="detail-visual ${isBD(entry) ? 'bd-visual' : ''} ${isObjectEntry(entry) ? 'object-visual' : ''}">${displayVisual(entry)}</div>
        </div>
        <div>
          ${specialBand}
          <div class="detail-head-id">${lockedCode()}</div>
          <h3 class="detail-head-name locked-name">${lockedName()}</h3>
          <div class="detail-pills">${classPill(lockedCode())}${statusPill(entry.status)}</div>
          ${!isBD(entry) ? '' : buildSpecialDetail({...entry, role: lockedCode(), team: lockedCode(), entityType: lockedCode()})}
          <div class="detail-info">${buildDetailRows(entry, lockedName(), lockedCode(), true)}</div>
          
          <div class="description-box"><span class="detail-key">Description</span><p>${lockedDescription()}</p></div>
        </div>
      </div>
    `;
    modalWrap.classList.add("open");
    modalWrap.setAttribute("aria-hidden", "false");
    modalCard.scrollTop = 0;
    return;
  }

  const detailVisual = entry.displayImage ? `<img id="detailSpriteImage" src="${entry.displayImage}" alt="${entry.name}" />` : placeholder(entry.className);
  const specialBand = isBD(entry)
    ? `<div class="detail-special-band">${isObjectEntry(entry) ? 'BLACK DRAGON / OBSERVER OBJECT' : 'BLACK DRAGON / SPECIAL ACCESS'}</div>`
    : "";
  const layoutClass = isBD(entry) ? `detail-layout bd-mode ${isObjectEntry(entry) ? 'object-mode' : ''}` : "detail-layout";
  modalContent.innerHTML = `
    <div class="${layoutClass}">
      <div>
        <div class="detail-visual ${isBD(entry) ? 'bd-visual' : ''} ${isObjectEntry(entry) ? 'object-visual' : ''}">${detailVisual}</div>
        ${buildSpriteTabs(entry, false)}
        ${buildSourceBlock(entry)}
      </div>
      <div>
        ${specialBand}
        <div class="detail-head-id">${entry.id}</div>
        <h3 class="detail-head-name">${entry.name}</h3>
        <div class="detail-pills">${classPill(entry.className)}${statusPill(entry.status)}</div>
        ${buildSpecialDetail(entry)}
        <div class="detail-info">${buildDetailRows(entry, entry.name, entry.className)}</div>
        
        <div class="description-box"><span class="detail-key">Description</span><p>${entry.description.replaceAll("\n", "<br>")}</p></div>
      </div>
    </div>
  `;
  if(entry.sprites){
    const tabs = modalContent.querySelectorAll(".sprite-tab");
    const detailImg = modalContent.querySelector("#detailSpriteImage");
    if(detailImg) tabs.forEach(tab => tab.addEventListener("click", () => {
      const src=entry.sprites[tab.dataset.sprite];
      if(!src) return;
      tabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-pressed","false"); });
      tab.classList.add("active");
      tab.setAttribute("aria-pressed","true");
      detailImg.src = src;
    }));
  }
  modalWrap.classList.add("open");
  modalWrap.setAttribute("aria-hidden", "false");
    modalCard.scrollTop = 0;
}
function closeDetail(){
  detailEntryId = null;
  modalCard.classList.remove("bd-card","object-mode");
  modalWrap.classList.remove("open");
  modalWrap.setAttribute("aria-hidden", "true");
}
document.querySelectorAll("[data-class]").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll("[data-class]").forEach(x => x.classList.remove("active"));
  btn.classList.add("active");
  state.class = btn.dataset.class;
  render();
}));
document.querySelectorAll("[data-status]").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll("[data-status]").forEach(x => x.classList.remove("active"));
  btn.classList.add("active");
  state.status = btn.dataset.status;
  render();
}));
document.getElementById("sortSelect").addEventListener("change", e => { state.sort = e.target.value; render(); });
document.getElementById("searchInput").addEventListener("input", e => { state.search = e.target.value; render(); });
document.getElementById("modalClose").addEventListener("click", closeDetail);
modalWrap.addEventListener("click", e => { if(e.target.id === "detailModal") closeDetail(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closeDetail(); });
countObserved();
updateMetrics();
renderBDSection();
render();


let lastCatalog = "";
function compareCatalogOrder(a,b) {
  return a.catalogOrder - b.catalogOrder || a.id.localeCompare(b.id);
}
async function refreshCatalog() {
  try {
    const reply = await fetch("./catalog.json", {cache:"no-store"});
    if (!reply.ok) return;
    const raw = await reply.text();
    if (raw === lastCatalog) return;
    const payload = JSON.parse(raw);
    if (payload.schemaVersion !== 1 || !Array.isArray(payload.entries)) return;
    const publicImage = value => /^\.\/assets\/[a-f0-9]{32}\.png$/.test(value || "") ? value : "";
    function publicSprites(row) {
      if(row.status!=="OBSERVED" || !row.sprites || typeof row.sprites!=="object") return null;
      const normal=publicImage(row.sprites.normal), result={};
      if(!normal || normal!==publicImage(row.displayImage)) return null;
      result.normal=normal;
      for(const key of ["jump","action"]){
        const image=publicImage(row.sprites[key]);
        if(image&&!Object.values(result).includes(image)) result[key]=image;
      }
      return Object.keys(result).length>1?result:null;
    }
    const entries = payload.entries.filter(row => /^(?:(?:BD|C|E|O)-[0-9]{1,8}|LOCKED-[0-9]{1,6})$/.test(row.id) && ["BD","CREATOR","EMBLEM","ORIGIN"].includes(row.className)).map(row => ({
      id:row.id,
      name:row.status === "OBSERVED" ? escapeHTML(row.name) : "UNRELEASED",
      catalogOrder:Number.isSafeInteger(row.catalogOrder) && row.catalogOrder >= 0 ? row.catalogOrder : Number.MAX_SAFE_INTEGER,
      className:row.className,
      status:row.status === "OBSERVED" ? "OBSERVED" : "UNOBSERVED",
      description:row.status === "OBSERVED" ? escapeHTML(row.description) : "",
      displayImage:publicImage(row.status === "OBSERVED" ? row.displayImage : row.silhouetteImage),
      catalogManaged:row.status !== "OBSERVED" && !!publicImage(row.silhouetteImage),
      sprites:publicSprites(row),
      spriteOrder:["normal","jump","action"].filter(key=>!!publicSprites(row)?.[key]),
      spriteLabels:{normal:"NORMAL",jump:"JUMP",action:"ACTION"},
      creator:row.status === "OBSERVED" && row.className === "CREATOR" ? escapeHTML(row.name) : "",
      mbti:row.status === "OBSERVED" && typeof row.mbti === "string" && /^[EI][NS][TF][JP]$/.test(row.mbti) ? row.mbti : "",
      characterMbti:row.status === "OBSERVED" && typeof row.mbti === "string" && /^[EI][NS][TF][JP]$/.test(row.mbti) ? row.mbti : ""
    }));
    if (!entries.length) return;
    if (detailEntryId && !entries.some(entry => entry.id === detailEntryId)) closeDetail();
    DATA.splice(0, DATA.length, ...entries);
    lastCatalog = raw;
    countObserved(); updateMetrics(); renderBDSection(); render();
  } catch (_) {}
}
refreshCatalog();
setInterval(refreshCatalog, 30000);
