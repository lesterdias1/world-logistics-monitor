const state={articles:[],category:"All",query:""};
const container=document.getElementById("newsContainer"),empty=document.getElementById("noResults"),status=document.getElementById("feedStatus"),topStories=document.getElementById("topStories");
const fallback=[
{category:"Shipping",title:"Global maritime trade continues to reshape shipping networks",description:"Follow the latest developments in ports, vessel operations and international maritime trade.",source:"WLM briefing",date:"Latest coverage",url:"https://www.freightwaves.com/",image:"https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=900&q=80"},
{category:"Aviation",title:"Air cargo keeps global supply chains connected",description:"News and analysis on air freight capacity, airport operations and the aviation logistics market.",source:"WLM briefing",date:"Latest coverage",url:"https://www.aircargonews.net/",image:"https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80"},
{category:"Road",title:"Road freight remains central to regional distribution",description:"Track road transportation, fleet operations and the networks that connect businesses to customers.",source:"WLM briefing",date:"Latest coverage",url:"https://www.freightwaves.com/",image:"https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=900&q=80"},
{category:"Rail",title:"Rail logistics and the future of freight corridors",description:"Developments in rail freight, intermodal transport and cross-border connectivity.",source:"WLM briefing",date:"Latest coverage",url:"https://www.railfreight.com/",image:"https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80"},
{category:"Supply Chain",title:"Building more resilient global supply chains",description:"Explore the technology, planning and operational decisions shaping modern supply networks.",source:"WLM briefing",date:"Latest coverage",url:"https://www.supplychaindive.com/",image:"https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80"},
{category:"Shipping",title:"Ports and container networks: the pulse of global trade",description:"Understand the infrastructure and market forces behind the movement of containerised goods.",source:"WLM briefing",date:"Latest coverage",url:"https://splash247.com/",image:"https://images.unsplash.com/photo-1578575437130-527046d7eacd?auto=format&fit=crop&w=900&q=80"}];
function safeExternalUrl(url){try{const parsed=new URL(url);return ["https:","http:"].includes(parsed.protocol)?parsed.href:"#"}catch(e){return "#"}}
function safeImage(url){return typeof url==="string"&&/^https:\/\//i.test(url)?url:"https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=900&q=80"}
const intelSignals=document.getElementById("intelSignals"),coveragePulse=document.getElementById("coveragePulse");
const signalTopics=[
 {title:"Trade routes & disruption",terms:/route|canal|arctic|red sea|suez|panama|rerout|geopolit|sanction|port congestion|disruption/i,copy:"Watch for changes to corridors, transit patterns and the reliability of key trade lanes."},
 {title:"Capacity & freight markets",terms:/capacity|rate|freight market|charter|spot market|demand|oversupply|fleet|tonnage|container volume/i,copy:"Capacity, demand and fleet deployment remain useful indicators of pressure across freight networks."},
 {title:"Technology & automation",terms:/artificial intelligence|\bAI\b|automation|digital|platform|robot|software|data|cyber/i,copy:"Technology coverage points to ongoing efforts to improve visibility, planning and operating efficiency."},
 {title:"Infrastructure & investment",terms:/investment|terminal|infrastructure|railway|airport|expansion|newbuild|shipyard|warehouse|corridor/i,copy:"Infrastructure decisions can shape network capacity and connectivity well beyond a single market."}
];
function renderIntelligence(){
 if(!intelSignals||!coveragePulse)return;
 const articles=state.articles;
 const matches=signalTopics.map(t=>({...t,count:articles.filter(a=>t.terms.test([a.title,a.description].join(" "))).length,examples:articles.filter(a=>t.terms.test([a.title,a.description].join(" "))).slice(0,2)})).sort((a,b)=>b.count-a.count);
 intelSignals.innerHTML="";
 const active=matches.filter(x=>x.count>0).slice(0,3);
 if(!active.length){intelSignals.innerHTML='<div class="loading-card">Signals will appear as relevant stories enter the feed.</div>'}
 active.forEach((item,i)=>{
  const card=document.createElement("article");card.className="signal-card";
  const top=document.createElement("div");top.className="signal-top";
  const number=document.createElement("span");number.className="signal-number";number.textContent=String(i+1).padStart(2,"0");
  const count=document.createElement("span");count.className="signal-count";count.textContent=item.count+" "+(item.count===1?"story":"stories")+" in feed";
  top.append(number,count);
  const title=document.createElement("h3");title.textContent=item.title;
  const copy=document.createElement("p");copy.textContent=item.copy;
  const refs=document.createElement("div");refs.className="signal-examples";
  item.examples.forEach(a=>{const link=document.createElement("a");link.href=safeExternalUrl(a.url);link.target="_blank";link.rel="noopener noreferrer";link.textContent=a.title+" ↗";refs.append(link)});
  card.append(top,title,copy,refs);intelSignals.append(card);
 });
 const sectors=["Shipping","Aviation","Road","Rail","Supply Chain"];
 const counts=sectors.map(name=>({name,count:articles.filter(a=>a.category===name).length})).sort((a,b)=>b.count-a.count);
 coveragePulse.innerHTML="";
 counts.forEach(item=>{
  const row=document.createElement("div");row.className="pulse-row";
  const label=document.createElement("span");label.textContent=item.name;
  const track=document.createElement("span");track.className="pulse-track";
  const fill=document.createElement("span");fill.className="pulse-fill";fill.style.width=(articles.length?Math.max(3,item.count/articles.length*100):0)+"%";track.append(fill);
  const value=document.createElement("b");value.textContent=item.count;
  row.append(label,track,value);coveragePulse.append(row);
 });
 const sources=new Set(articles.map(a=>a.source).filter(Boolean)).size;
 const footer=document.createElement("div");footer.className="pulse-summary";footer.textContent=articles.length+" stories · "+sources+" publishers";coveragePulse.append(footer);
}
function renderTopStories(){
  if(!topStories)return;
  const international=state.articles.filter(a=>!String(a.source||"").startsWith("ET Infra"));
  const pool=international.length>=3?international:state.articles;
  const sorted=[...pool].sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
  const picked=[],sources=new Set();
  for(const article of sorted){
    const source=article.source||"Industry source";
    if(sources.has(source))continue;
    picked.push(article);sources.add(source);
    if(picked.length===3)break;
  }
  topStories.innerHTML="";
  if(!picked.length){topStories.innerHTML='<div class="loading-card">Global headlines will appear as publisher feeds update.</div>';return}
  picked.forEach((a,i)=>{
    const card=document.createElement("article");card.className="top-story"+(i===0?" top-story-lead":"");
    const img=document.createElement("img");img.className="top-story-image";img.loading="lazy";img.alt="";img.src=safeImage(a.image);img.onerror=()=>{img.style.display="none"};
    const body=document.createElement("div");body.className="top-story-body";
    const meta=document.createElement("div");meta.className="top-story-meta";
    const category=document.createElement("span");category.textContent=a.category||"Logistics";category.className="tag";
    const date=document.createElement("span");date.textContent=a.date||"Latest";date.className="date";meta.append(category,date);
    const headline=document.createElement("h3");headline.textContent=a.title;
    const desc=document.createElement("p");desc.textContent=a.description||"Read the original report from the publisher.";
    const foot=document.createElement("div");foot.className="top-story-foot";
    const source=document.createElement("span");source.textContent=a.source||"Industry source";
    const link=document.createElement("a");link.href=safeExternalUrl(a.url);link.target="_blank";link.rel="noopener noreferrer";link.textContent="Read story ↗";
    foot.append(source,link);body.append(meta,headline,desc,foot);card.append(img,body);topStories.append(card);
  });
}
function render(){const list=state.articles.filter(a=>(state.category==="All"||a.category===state.category)&&[a.title,a.description,a.category,a.source].join(" ").toLowerCase().includes(state.query));container.innerHTML="";empty.hidden=list.length!==0;if(!list.length)return;list.slice(0,36).forEach(a=>{const card=document.createElement("article");card.className="news-card";const image=document.createElement("div");image.className="card-image";const img=document.createElement("img");img.loading="lazy";img.alt="";img.src=safeImage(a.image);img.onerror=()=>{img.src=safeImage("")};image.append(img);const body=document.createElement("div");body.className="card-body";const meta=document.createElement("div");meta.className="card-meta";const tag=document.createElement("span");tag.className="tag";tag.textContent=a.category||"Logistics";const date=document.createElement("span");date.className="date";date.textContent=a.date||"";meta.append(tag,date);const title=document.createElement("h3");title.textContent=a.title;const desc=document.createElement("p");desc.textContent=a.description||"Read the latest update from the original publisher.";const foot=document.createElement("div");foot.className="card-foot";const source=document.createElement("span");source.className="source";source.textContent=a.source||"Industry source";const link=document.createElement("a");link.className="read-link";link.href=safeExternalUrl(a.url);link.target="_blank";link.rel="noopener noreferrer";link.textContent="Read source ↗";foot.append(source,link);body.append(meta,title,desc,foot);card.append(image,body);container.append(card)})}
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;state.category=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
document.getElementById("searchInput").addEventListener("input",e=>{state.query=e.target.value.trim().toLowerCase();render()});
document.querySelectorAll(".sector-grid a").forEach(a=>a.addEventListener("click",()=>{state.category=a.dataset.sector;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.category===state.category));setTimeout(render,0)}));
const menu=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();document.getElementById("todayLabel").textContent=new Intl.DateTimeFormat("en",{dateStyle:"full"}).format(new Date()).toUpperCase();
async function loadNews(){try{const res=await fetch("news.json?ts="+Date.now(),{cache:"no-store"});if(!res.ok)throw new Error("Feed not ready");const data=await res.json();if(!Array.isArray(data.articles)||!data.articles.length)throw new Error("No articles yet");state.articles=data.articles;status.textContent="Updated "+(data.updated_at?new Date(data.updated_at).toLocaleString():"recently")}catch(err){state.articles=fallback;status.textContent="Preview coverage · automated feed pending"}renderTopStories();renderIntelligence();render()}
loadNews();