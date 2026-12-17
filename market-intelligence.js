const state={articles:[],filter:"All",query:""};
const $=id=>document.getElementById(id);
const metrics=$("marketMetrics"),themes=$("themeGrid"),articlesEl=$("miArticles"),empty=$("miEmpty");
const definitions=[
 {id:"Shipping",label:"Ocean freight & ports",category:"Shipping",terms:/shipping|maritime|container|vessel|port|tanker|ocean freight|liner|canal/i,note:"Shipping and port coverage"},
 {id:"Aviation",label:"Air cargo",category:"Aviation",terms:/air cargo|air freight|aviation|airport|airline|belly capacity/i,note:"Air cargo and aviation coverage"},
 {id:"Road",label:"Road freight",category:"Road",terms:/road freight|truck|trucking|road transport|haulage|last mile/i,note:"Road transport coverage"},
 {id:"Rail",label:"Rail logistics",category:"Rail",terms:/rail freight|railway|rail cargo|locomotive|intermodal rail/i,note:"Rail and intermodal coverage"},
 {id:"Supply Chain",label:"Supply chain & technology",category:"Supply Chain",terms:/supply chain|logistics|warehouse|procurement|distribution|automation|artificial intelligence|\bAI\b/i,note:"Supply chain and technology coverage"},
 {id:"Trade Routes",label:"Trade routes & disruption",category:"All",terms:/route|canal|arctic|red sea|suez|panama|rerout|geopolit|sanction|trade lane|corridor|disruption/i,note:"Trade route and disruption coverage"}
];
function safeLink(url){return typeof url==="string"&&/^https?:\/\//i.test(url)?url:"#"}
function renderMetrics(){
 metrics.innerHTML="";
 definitions.forEach(d=>{
  const count=state.articles.filter(a=>d.id==="Trade Routes"?d.terms.test([a.title,a.description].join(" ")):a.category===d.category).length;
  const card=document.createElement("div");card.className="mi-metric";
  const label=document.createElement("div");label.className="mi-metric-label";label.textContent=d.label;
  const value=document.createElement("div");value.className="mi-metric-value";value.textContent=count;
  const note=document.createElement("div");note.className="mi-metric-note";note.textContent="stories in current feed";
  card.append(label,value,note);metrics.append(card);
 });
}
function renderThemes(){
 themes.innerHTML="";
 definitions.forEach((d,i)=>{
  const matches=state.articles.filter(a=>d.id==="Trade Routes"?d.terms.test([a.title,a.description].join(" ")):a.category===d.category);
  const card=document.createElement("article");card.className="mi-theme";
  const top=document.createElement("div");top.className="mi-theme-top";
  const index=document.createElement("span");index.textContent="0"+(i+1)+" / MARKET WATCH";
  const count=document.createElement("span");count.textContent=matches.length+" stories";top.append(index,count);
  const title=document.createElement("h3");title.textContent=d.label;
  const desc=document.createElement("p");desc.textContent=matches.length?matches.slice(0,2).map(a=>a.title).join(" · "):"No matching stories in the current feed. Coverage will appear when publishers report on this area.";
  const link=document.createElement("a");link.href="#market-coverage";link.textContent="Explore coverage ↓";link.addEventListener("click",()=>{state.filter=d.category;syncFilters();renderArticles()});
  card.append(top,title,desc,link);themes.append(card);
 });
}
function renderArticles(){
 const list=state.articles.filter(a=>(state.filter==="All"||a.category===state.filter)&&[a.title,a.description,a.source,a.category].join(" ").toLowerCase().includes(state.query));
 articlesEl.innerHTML="";empty.hidden=list.length>0;
 list.slice(0,40).forEach(a=>{
  const card=document.createElement("article");card.className="mi-article";
  const meta=document.createElement("div");meta.className="mi-article-meta";
  const tag=document.createElement("span");tag.className="tag";tag.textContent=a.category||"Logistics";
  const date=document.createElement("span");date.className="date";date.textContent=a.date||"Recent";meta.append(tag,date);
  const title=document.createElement("h3");title.textContent=a.title;
  const desc=document.createElement("p");desc.textContent=a.description||"Open the original report for full details.";
  const foot=document.createElement("div");foot.className="mi-article-foot";
  const source=document.createElement("span");source.textContent=a.source||"Publisher";
  const link=document.createElement("a");link.href=safeLink(a.url);link.target="_blank";link.rel="noopener noreferrer";link.textContent="Read original ↗";
  foot.append(source,link);card.append(meta,title,desc,foot);articlesEl.append(card);
 });
}
function syncFilters(){document.querySelectorAll("#miFilters .filter").forEach(b=>b.classList.toggle("active",b.dataset.filter===state.filter))}
$("miFilters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;state.filter=b.dataset.filter;syncFilters();renderArticles()});
$("miSearch").addEventListener("input",e=>{state.query=e.target.value.trim().toLowerCase();renderArticles()});
const nav=$("mainNav"),menu=$("menuToggle");menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
$("year").textContent=new Date().getFullYear();$("todayLabel").textContent=new Intl.DateTimeFormat("en",{dateStyle:"full"}).format(new Date()).toUpperCase();
async function load(){
 try{
  const response=await fetch("news.json?ts="+Date.now(),{cache:"no-store"});if(!response.ok)throw new Error("Feed unavailable");
  const data=await response.json();state.articles=Array.isArray(data.articles)?data.articles:[];
  const updated=data.updated_at?new Date(data.updated_at):null;
  $("miUpdated").textContent=updated&&!Number.isNaN(updated.valueOf())?"Feed updated "+updated.toLocaleString():"Feed timestamp unavailable";
  $("miFeedStatus").textContent=state.articles.length+" stories · "+new Set(state.articles.map(a=>a.source).filter(Boolean)).size+" publishers";
 }catch(error){state.articles=[];$("miUpdated").textContent="News feed unavailable";$("miFeedStatus").textContent="Could not load news.json"}
 renderMetrics();renderThemes();renderArticles();document.dispatchEvent(new Event("wlm-news-loaded"));
}
load();

/* Interactive global port and shipping lane intelligence */
async function loadExternalMarketData(){
 const portSelect=$("portSelect"),laneSelect=$("laneSelect"),portPanel=$("portPanel"),lanePanel=$("lanePanel"),movesEl=$("rateMovesTable"),stamp=$("dataRefresh");
 if(!portSelect||!laneSelect||!portPanel||!lanePanel)return;
 const fmt=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:1});
 const safe=(v,fallback="Not available")=>v===null||v===undefined||v===""?fallback:v;
 const addStat=(parent,label,value,sub="")=>{
  const box=document.createElement("div");box.className="intel-stat";
  const l=document.createElement("span");l.textContent=label;
  const v=document.createElement("b");v.textContent=value;
  box.append(l,v);
  if(sub){const s=document.createElement("small");s.textContent=sub;box.append(s)}
  parent.append(box);
 };
 const addNote=(parent,text)=>{const p=document.createElement("p");p.className="intel-note";p.textContent=text;parent.append(p)};
 const portName=p=>p.name+(p.country_name?", "+p.country_name:"");
 let portRows=[],laneRows=[],moveRows=[];
 function renderPort(){
  const p=portRows.find(x=>String(x.port_id)===portSelect.value)||portRows[0];
  portPanel.innerHTML='<div class="panel-kicker">PORT ACTIVITY · LAST 12 MONTHS</div>';
  if(!p){addNote(portPanel,"Port activity data is not currently available.");return}
  const title=document.createElement("h3");title.className="intel-title";title.textContent=portName(p);portPanel.append(title);
  const period=document.createElement("div");period.className="intel-period";period.textContent="Reporting period: "+(p.window?.from||"")+(p.window?.to?" to "+p.window.to:"");portPanel.append(period);
  const grid=document.createElement("div");grid.className="intel-stat-grid";
  addStat(grid,"Vessel calls",fmt(p.calls_12m),"over the reported 12-month period");
  addStat(grid,"Change vs previous year",(p.change_pct>0?"+":"")+fmt(p.change_pct)+"%","compared with previous 12 months");
  addStat(grid,"Previous 12 months",fmt(p.calls_prev_12m),"vessel calls");
  portPanel.append(grid);
  addNote(portPanel,"What this means: vessel calls show how many ship visits were recorded. A rise or fall in calls does not, by itself, prove congestion or shorter waiting times.");
  const source=document.createElement("div");source.className="intel-source";source.textContent="Data origin: IMF PortWatch · accessed through LinerIndex. Port activity data is periodically updated, not a live feed.";
  portPanel.append(source);
 }
 function renderLane(){
  const lane=laneRows.find(x=>String(x.trade_lane)===laneSelect.value)||laneRows[0];
  lanePanel.innerHTML='<div class="panel-kicker">CONTAINER FREIGHT BENCHMARK</div>';
  if(!lane){addNote(lanePanel,"Trade-lane benchmark data is not currently available.");return}
  const title=document.createElement("h3");title.className="intel-title";title.textContent=safe(lane.fbx_name,lane.trade_lane);lanePanel.append(title);
  const period=document.createElement("div");period.className="intel-period";period.textContent="Benchmark date: "+safe(lane.rate_date);lanePanel.append(period);
  const grid=document.createElement("div");grid.className="intel-stat-grid";
  addStat(grid,"Benchmark rate",lane.rate_usd===null||lane.rate_usd===undefined?"Not available":"US$"+fmt(lane.rate_usd),"per 40-foot container (FEU), as reported");
  addStat(grid,"Published movement",safe(lane.rate_change),"provider-supplied change");
  addStat(grid,"Observed transits",lane.n_transits_ais===undefined?"Not available":fmt(lane.n_transits_ais),"AIS observations in this dataset");
  if(lane.avg_transit_time_h!==undefined&&lane.avg_transit_time_h!==null)addStat(grid,"Average observed transit",fmt(lane.avg_transit_time_h/24)+" days","based on observed transits; not a schedule promise");
  lanePanel.append(grid);
  addNote(lanePanel,"This is a benchmark index, not a carrier quotation or the price any particular shipper will pay. Transit observations are not schedule-reliability scores.");
  const source=document.createElement("div");source.className="intel-source";source.textContent="Data origin: Freightos Baltic Index (FBX), accessed through LinerIndex. Reproduction of public FBX data requires full credit and a link to Freightos Terminal.";
  lanePanel.append(source);
 }
 function renderMoves(){
  movesEl.innerHTML="";
  if(!moveRows.length){movesEl.textContent="No rate-movement data is currently available.";return}
  const table=document.createElement("table");table.className="rate-table";
  const thead=document.createElement("thead"),tr=document.createElement("tr");
  ["Trade lane","Latest benchmark","Change","Comparison period"].forEach(x=>{const th=document.createElement("th");th.textContent=x;tr.append(th)});
  thead.append(tr);table.append(thead);
  const tbody=document.createElement("tbody");
  moveRows.slice(0,10).forEach(item=>{
   const r=document.createElement("tr");
   [safe(item.name||item.lane),item.latest_usd===undefined?"Not available":"US$"+fmt(item.latest_usd),safe(item.pct_change)=== "Not available"?"Not available":(item.pct_change>0?"+":"")+fmt(item.pct_change)+"%",WLMMarketData.formatComparisonPeriod(item.base_date,item.latest_date)].forEach(v=>{const td=document.createElement("td");td.textContent=v;r.append(td)});
   tbody.append(r);
  });
  table.append(tbody);movesEl.append(table);
 }
 try{
  const response=await fetch("market-data.json?ts="+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("Market data file returned HTTP "+response.status);
  const payload=await response.json(),datasets=Array.isArray(payload.datasets)?payload.datasets:[];
  const get=id=>datasets.find(d=>d.id===id&&d.status==="available")?.data;
  const overview=get("overview"),lanes=get("lanes"),moves=get("rate_moves"),fresh=get("freshness");
  portRows=Array.isArray(overview?.ranking)?overview.ranking.filter(p=>p.name&&p.calls_12m!==undefined):[];
  laneRows=Array.isArray(lanes?.data)?lanes.data.filter(x=>x.fbx_name||x.trade_lane):[];
  moveRows=WLMMarketData.normalizeRateMoves(moves);
  portSelect.innerHTML="";portRows.forEach(p=>{const o=document.createElement("option");o.value=p.port_id;o.textContent=portName(p);portSelect.append(o)});
  laneSelect.innerHTML="";laneRows.forEach(l=>{const o=document.createElement("option");o.value=l.trade_lane;o.textContent=l.fbx_name||l.trade_lane;laneSelect.append(o)});
  if(!portRows.length){portSelect.innerHTML='<option value="">No port data available</option>'}
  if(!laneRows.length){laneSelect.innerHTML='<option value="">No lane data available</option>'}
  portSelect.addEventListener("change",renderPort);laneSelect.addEventListener("change",renderLane);
  renderPort();renderLane();renderMoves();
  const available=datasets.filter(d=>d.status==="available").length;
  const sources=fresh?.sources||{};
  const portDate=sources.portwatch?.last_complete_month||"not reported";
  const rateDate=sources.fbx?.last_rate_date||"not reported";
  const lmiEur=sources.lmi?.EUR||"not reported";
  const lmiUsa=sources.lmi?.USA||"not reported";
  const teuDate=sources.teu?.last_quarter||"not reported";
  const checked=payload.updated_at?new Date(payload.updated_at).toLocaleString():"timestamp unavailable";
  const warning=$("historicalDataWarning");
  const usaDate=sources.lmi?.USA||"";
  const ageDays=usaDate?Math.floor((Date.now()-new Date(usaDate+"T00:00:00Z").getTime())/86400000):null;
  if(warning&&Number.isFinite(ageDays)&&ageDays>365){warning.hidden=false;warning.innerHTML="";const heading=document.createElement("strong");heading.textContent="Historical indicator · not current activity";const detail=document.createElement("span");detail.textContent="USA Maritime Activity Index: latest underlying observation "+usaDate+" ("+Math.floor(ageDays/365)+" years old). The collection endpoint responded, but this observation is historical and should not be interpreted as a current market reading.";warning.append(heading,detail)}
  else if(warning){warning.hidden=true;warning.textContent=""}
  stamp.textContent=available+" of "+datasets.length+" endpoints responded · IMF PortWatch complete month "+portDate+" · FBX benchmark date "+rateDate+" · LinerIndex EUR activity "+lmiEur+" · USA activity "+(usaDate||lmiUsa)+" · TEU dataset latest quarter "+teuDate+" · collected "+checked;
 }catch(error){
  portPanel.innerHTML='<div class="panel-kicker">PORT ACTIVITY</div><p class="intel-note">Port intelligence is temporarily unavailable. Please check again after the next scheduled update.</p>';
  lanePanel.innerHTML='<div class="panel-kicker">SHIPPING LANE</div><p class="intel-note">Lane intelligence is temporarily unavailable. Please check again after the next scheduled update.</p>';
  movesEl.textContent="Market movement data could not be loaded.";
  stamp.textContent="Could not load the market data file: "+error.message;
 }
}
loadExternalMarketData();

/* Global maritime disruption tracker: editorial monitoring, not live security alerts */
async function loadDisruptionTracker(){
 const mapEl=$("disruptionMap"),listEl=$("chokepointList"),newsEl=$("disruptionNews"),countEl=$("disruptionCount");
 if(!mapEl||!listEl||!newsEl)return;
 const locations=[
  {id:"suez",name:"Suez Canal & Red Sea",region:"Egypt · Red Sea corridor",lat:29.9,lng:32.55,terms:/suez|red sea|bab.?el.?mandeb|houthi/i,context:"A key Asia–Europe corridor. Rerouting around the Cape of Good Hope can lengthen voyages and increase fuel use."},
  {id:"hormuz",name:"Strait of Hormuz",region:"Persian Gulf · Gulf of Oman",lat:26.56,lng:56.25,terms:/hormuz|persian gulf|gulf of oman/i,context:"A strategic energy and commodity chokepoint connecting the Persian Gulf with global shipping routes."},
  {id:"panama",name:"Panama Canal",region:"Panama · Central America",lat:9.08,lng:-79.68,terms:/panama canal|panama waterway/i,context:"A major shortcut between the Atlantic and Pacific. Water availability and transit restrictions can affect capacity."},
  {id:"blacksea",name:"Black Sea",region:"Eastern Europe",lat:43.2,lng:34.5,terms:/black sea|ukraine.*grain|grain.*ukraine|odesa|odessa/i,context:"Important for grain, agricultural commodities and regional industrial trade."},
  {id:"cape",name:"Cape of Good Hope",region:"South Africa · Southern Africa",lat:-34.35,lng:18.5,terms:/cape of good hope|cape route|around africa|africa rerout/i,context:"An alternative route for vessels avoiding the Red Sea and Suez Canal, adding distance to some voyages."}
 ];
 const matchFor=loc=>state.articles.filter(a=>loc.terms.test([a.title,a.description,a.source].join(" "))).sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
 function safeUrl(url){return typeof url==="string"&&/^https?:\/\//i.test(url)?url:"#"}
 function renderList(){
  listEl.innerHTML="";
  locations.forEach(loc=>{
   const matches=matchFor(loc),card=document.createElement("article");card.className="chokepoint-card";
   const top=document.createElement("div");top.className="chokepoint-card-top";
   const region=document.createElement("span");region.textContent=loc.region;
   const status=document.createElement("span");status.className="monitoring-label";status.textContent="REFERENCE AREA";
   top.append(region,status);
   const title=document.createElement("h3");title.textContent=loc.name;
   const desc=document.createElement("p");desc.textContent=loc.context;
   const coverage=document.createElement("div");coverage.className="chokepoint-coverage";coverage.textContent=matches.length?matches.length+" related WLM report"+(matches.length===1?"":"s"):"No matching report in current feed";
   card.append(top,title,desc,coverage);
   if(matches[0]){const a=document.createElement("a");a.href=safeUrl(matches[0].url);a.target="_blank";a.rel="noopener noreferrer";a.className="chokepoint-latest";a.textContent="Latest: "+matches[0].title+" ↗";card.append(a)}
   listEl.append(card);
  });
 }

 function verificationStatus(article,location){
  const hostOf=item=>{try{return new URL(item.url).hostname.replace(/^www\./,"")}catch(e){return ""}};
  const host=hostOf(article);
  const words=t=>new Set((t||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>3&&!["shipping","report","says","supply","chain","global","update"].includes(w)));
  const base=words(article.title),time=Date.parse(article.date||"");
  const peers=state.articles.filter(other=>{
   if(other.url===article.url||!location.terms.test([other.title,other.description].join(" ")))return false;
   const otherHost=hostOf(other);
   if(!otherHost||otherHost===host)return false;
   const otherTime=Date.parse(other.date||"");
   if(Number.isFinite(time)&&Number.isFinite(otherTime)&&Math.abs(time-otherTime)>7*86400000)return false;
   const candidate=words(other.title);let common=0;base.forEach(w=>{if(candidate.has(w))common++});
   return common>=Math.min(2,Math.max(1,Math.ceil(Math.min(base.size,candidate.size)*.25)));
  });
  const domains=new Set([host,...peers.map(hostOf)].filter(Boolean));
  if(domains.size>=2)return {label:"Potential cross-publisher match · "+domains.size+" domains · editor review required",className:"status-corroborated"};
  return {label:"Reported · editorial review required",className:"status-reported"};
 }
function renderNews(){
  newsEl.innerHTML="";
  const relevant=[];
  locations.forEach(loc=>matchFor(loc).slice(0,3).forEach(a=>relevant.push({loc,a})));
  const seen=new Set(),unique=relevant.filter(x=>{const key=x.a.url||x.a.title;if(seen.has(key))return false;seen.add(key);return true}).sort((a,b)=>new Date(b.a.date||0)-new Date(a.a.date||0)).slice(0,8);
  if(countEl)countEl.textContent=unique.length+" matched reports";
  if(!unique.length){newsEl.innerHTML='<div class="loading-card">No route-specific reports matched the current WLM news feed. This does not mean the routes are disruption-free.</div>';return}
  unique.forEach(({loc,a})=>{
   const card=document.createElement("article");card.className="disruption-news-card";
   const meta=document.createElement("div");meta.className="disruption-news-meta";
   const route=document.createElement("span");route.textContent=loc.name;
   const date=document.createElement("span");date.textContent=a.date||"Recent";
   meta.append(route,date);
   const status=verificationStatus(a,loc);
   const badge=document.createElement("span");badge.className="incident-status "+status.className;badge.textContent=status.label;
   meta.append(badge);
   const title=document.createElement("h4");title.textContent=a.title;
   const desc=document.createElement("p");desc.textContent=a.description||"Open the publisher report for details.";
   const foot=document.createElement("div");foot.className="disruption-news-foot";
   const source=document.createElement("span");source.textContent=a.source||"Publisher";
   const link=document.createElement("a");link.href=safeUrl(a.url);link.target="_blank";link.rel="noopener noreferrer";link.textContent="Read source ↗";
   foot.append(source,link);card.append(meta,title,desc,foot);newsEl.append(card);
  });
 }
 renderList();renderNews();document.addEventListener("wlm-news-loaded",()=>{renderList();renderNews()});
 if(!window.L||!window.L.map){mapEl.innerHTML='<div class="loading-card">The map library could not be loaded. Route summaries remain available beside it.</div>';return}
 const map=L.map(mapEl,{scrollWheelZoom:false,worldCopyJump:true}).setView([19,15],2);
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:8}).addTo(map);
 locations.forEach(loc=>{
  const matches=matchFor(loc);
  const marker=L.circleMarker([loc.lat,loc.lng],{radius:8,color:"#9b783f",weight:2,fillColor:"#d8b16b",fillOpacity:.9}).addTo(map);
  const popup=document.createElement("div");
  const title=document.createElement("strong");title.textContent=loc.name;
  const desc=document.createElement("p");desc.textContent=loc.context;
  const stateLabel=document.createElement("small");stateLabel.textContent=matches.length?matches.length+" related WLM reports":"No matching WLM reports";
  popup.append(title,desc,stateLabel);marker.bindPopup(popup);
 });
}
loadDisruptionTracker();
