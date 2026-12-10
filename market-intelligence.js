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

/* Server-collected external market indicators — market-data.json */
async function loadExternalMarketData(){
 const root=$("liveDataGrid"),stamp=$("dataRefresh");
 if(!root||!stamp)return;
 const names={lmi:"Maritime activity index",rate_moves:"Freight-rate movements",lanes:"Global trade lanes",overview:"Port activity overview",freshness:"Source freshness"};
 function flatten(value,out=[],prefix=""){
  if(out.length>=7||value===null||value===undefined)return out;
  if(Array.isArray(value)){value.slice(0,4).forEach((v,i)=>flatten(v,out,prefix?prefix+" "+(i+1):"Item "+(i+1)));return out}
  if(typeof value==="object"){Object.entries(value).slice(0,10).forEach(([k,v])=>{if(v===null||v===undefined)return;if(typeof v==="object")flatten(v,out,prefix?prefix+" · "+k:k);else out.push([prefix?prefix+" · "+k:k,String(v).slice(0,100)])});return out}
  out.push([prefix||"Value",String(value).slice(0,100)]);return out;
 }
 root.innerHTML='<div class="loading-card">Loading the latest collected market data…</div>';
 try{
  const response=await fetch("market-data.json?ts="+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("Market data file returned HTTP "+response.status);
  const payload=await response.json();
  const datasets=Array.isArray(payload.datasets)?payload.datasets:[];
  root.innerHTML="";
  datasets.forEach(item=>{
   const card=document.createElement("article");card.className="live-data-card";
   const title=document.createElement("h3");title.textContent=names[item.id]||item.name||"Market dataset";
   const desc=document.createElement("p");desc.className="data-desc";desc.textContent=item.description||"External market indicator.";
   const body=document.createElement("div");body.className="live-data-values";
   if(item.status==="available"){
    const rows=flatten(item.data);
    if(rows.length){rows.forEach(([label,value])=>{const row=document.createElement("div");row.className="data-value-row";const l=document.createElement("span");l.textContent=label;const v=document.createElement("b");v.textContent=value;row.append(l,v);body.append(row)})}
    else body.textContent="Provider responded, but returned no displayable values.";
   }else{
    const state=document.createElement("div");state.className="data-state";state.textContent=item.message||("Dataset unavailable"+(item.http_status?" (HTTP "+item.http_status+")":"")+". No value has been estimated.");body.append(state);
   }
   const foot=document.createElement("div");foot.className="data-card-foot";
   const source=document.createElement("span");source.textContent="Source: "+(item.source||"LinerIndex");
   const link=document.createElement("a");link.href="https://linerindex.com"+(item.path||"");link.target="_blank";link.rel="noopener noreferrer";link.textContent="Source details ↗";foot.append(source,link);
   card.append(title,desc,body,foot);root.append(card);
  });
  const available=datasets.filter(d=>d.status==="available").length;
  const checked=payload.updated_at?new Date(payload.updated_at).toLocaleString():"timestamp unavailable";
  stamp.textContent=available+" of "+datasets.length+" datasets available · last server check "+checked;
 }catch(error){
  root.innerHTML='<div class="loading-card">Market data is temporarily unavailable. The dashboard will retry after the next scheduled collection.</div>';
  stamp.textContent="Could not load market-data.json: "+error.message;
 }
}
loadExternalMarketData();
