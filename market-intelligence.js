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
 renderMetrics();renderThemes();renderArticles();
}
load();

/* Human-readable market data cards with clear source attribution */
async function loadExternalMarketData(){
 const root=$("liveDataGrid"),stamp=$("dataRefresh");
 if(!root||!stamp)return;
 const specs={
  lmi:{title:"Maritime activity",meaning:"An activity index based on observed vessel activity. It is an indicator, not a measure of port waiting time or freight prices.",source:"LinerIndex · derived maritime activity dataset",url:"https://linerindex.com/",note:"The available USA series currently ends 31 Dec 2024. Treat it as historical context, not a live reading."},
  rate_moves:{title:"Container freight rate movements",meaning:"Week-on-week changes in published container freight benchmarks across selected trade lanes.",source:"Freightos Baltic Index (FBX), delivered through LinerIndex",url:"https://terminal.freightos.com/",note:"FBX is a benchmark index, not a quote for an individual shipment. Data access and reuse are subject to Freightos terms."},
  lanes:{title:"Global shipping lanes",meaning:"Selected trade-lane benchmark rates and recent movements. Transit observations are separate from schedule reliability.",source:"Freightos Baltic Index (FBX) via LinerIndex",url:"https://terminal.freightos.com/",note:"Schedule reliability is under review by the data provider and is intentionally not displayed."},
  overview:{title:"Global port activity",meaning:"Vessel calls and activity across ports, aggregated over the latest available 12-month window.",source:"IMF PortWatch · maritime trade activity data, accessed through LinerIndex",url:"https://portwatch.imf.org/",note:"Port calls indicate maritime activity; they do not directly measure queue length, berth waiting time or congestion."},
  freshness:{title:"When was the data updated?",meaning:"The most recent observation date reported by each underlying dataset.",source:"Dataset freshness information supplied by LinerIndex",url:"https://linerindex.com/",note:"A recent collection check does not mean every underlying dataset contains recent observations."}
 };
 const fmt=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:1});
 const row=(label,value)=>[label,String(value)];
 function addRows(body,rows){
  rows.filter(x=>x[1]!==undefined&&x[1]!==null&&x[1]!=="").forEach(([label,value])=>{
   const r=document.createElement("div");r.className="data-value-row";
   const l=document.createElement("span");l.textContent=label;
   const v=document.createElement("b");v.textContent=value;
   r.append(l,v);body.append(r);
  });
 }
 function rowsFor(item){
  const d=item.data||{};
  if(item.id==="lmi"){
   const latest=d.latest||{};
   return [row("Geographic coverage",d.geo||"Not specified"),row("Index value",latest.lmi??"Unavailable"),row("Year-on-year change",d.yoy===undefined?"Unavailable":fmt(d.yoy)+"%"),row("Observation date",latest.date||"Unavailable"),row("Vessels in port",latest.n_vessels_inport===undefined?null:fmt(latest.n_vessels_inport))];
  }
  if(item.id==="rate_moves"){
   const entries=Array.isArray(d.data)?d.data.slice(0,4):[];
   return entries.map(x=>row(x.name||x.lane||"Trade lane",(x.latest_usd!==undefined?"$"+fmt(x.latest_usd)+" / FEU · ":"")+(x.pct_change!==undefined?fmt(x.pct_change)+"%":"Rate movement")));
  }
  if(item.id==="lanes"){
   return (Array.isArray(d.data)?d.data.slice(0,5):[]).map(x=>row(x.fbx_name||x.trade_lane,(x.rate_usd!==undefined?"$"+fmt(x.rate_usd)+" / FEU":"Rate unavailable")+(x.rate_change?" · "+x.rate_change:"")));
  }
  if(item.id==="overview"){
   const t=d.totals||{},top=Array.isArray(d.ranking)?d.ranking.slice(0,4):[];
   return [row("Ports with activity data",fmt(t.ports_with_12m_activity||0)),row("Vessel calls (12 months)",fmt(t.calls_12m||0)),...top.map(x=>row(x.name+" · "+x.country_name,fmt(x.calls_12m)+" calls"))];
  }
  if(item.id==="freshness"){
   const s=d.sources||{};
   return [row("Container rate benchmark",s.fbx?.last_rate_date||"Not reported"),row("Port activity · latest complete month",s.portwatch?.last_complete_month||"Not reported"),row("Port activity · last data date",s.portwatch?.last_data_date||"Not reported"),row("Maritime activity · USA",s.lmi?.USA||"Not reported"),row("Maritime activity · Europe",s.lmi?.EUR||"Not reported"),row("Port calls · last observed departure",s.own_port_calls?.last_departure||"Not reported")];
  }
  return [];
 }
 root.innerHTML='<div class="loading-card">Loading the latest collected market data…</div>';
 try{
  const response=await fetch("market-data.json?ts="+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("Market data file returned HTTP "+response.status);
  const payload=await response.json(),datasets=Array.isArray(payload.datasets)?payload.datasets:[];
  root.innerHTML="";
  datasets.forEach(item=>{
   const s=specs[item.id]||{title:item.name||"Market data",meaning:item.description||"",source:"Data provider",url:"https://linerindex.com/",note:""};
   const card=document.createElement("article");card.className="live-data-card";
   const title=document.createElement("h3");title.textContent=s.title;
   const desc=document.createElement("p");desc.className="data-desc";desc.textContent=s.meaning;
   const body=document.createElement("div");body.className="live-data-values";
   if(item.status==="available"){
    addRows(body,rowsFor(item));
    if(!body.children.length){const state=document.createElement("div");state.className="data-state";state.textContent="The source responded, but no usable observations were supplied.";body.append(state)}
   }else{
    const state=document.createElement("div");state.className="data-state";state.textContent="Currently unavailable"+(item.http_status?" (source response "+item.http_status+")":"")+". No value has been estimated.";body.append(state);
   }
   const note=document.createElement("p");note.className="data-desc data-method-note";note.textContent=s.note;
   const provenance=document.createElement("div");provenance.className="data-provenance";provenance.textContent="Data origin: "+s.source;
   const foot=document.createElement("div");foot.className="data-card-foot";
   const source=document.createElement("span");source.textContent="Source & methodology";
   const link=document.createElement("a");link.href=s.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Visit original source ↗";foot.append(source,link);
   card.append(title,desc,body,note,provenance,foot);root.append(card);
  });
  const available=datasets.filter(d=>d.status==="available").length;
  const checked=payload.updated_at?new Date(payload.updated_at).toLocaleString():"timestamp unavailable";
  stamp.textContent=available+" of "+datasets.length+" datasets responded · collected "+checked+" · observation dates vary by dataset";
 }catch(error){
  root.innerHTML='<div class="loading-card">Market data is temporarily unavailable. The dashboard will retry after the next scheduled collection.</div>';
  stamp.textContent="Could not load the market data file: "+error.message;
 }
}
loadExternalMarketData();
