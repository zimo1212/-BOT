const $=s=>document.querySelector(s);
let me=null,guilds=[],guildId=null,config=null,active="welcome";
const labels={welcome:"Welcome & Goodbye",autoresponder:"Auto Responder",leveling:"Leveling System",autoroles:"Auto Roles",colors:"Colors",selfRoles:"Self-Assignable Roles",starboard:"Starboard",tempChannels:"Temporary Channels",tempLinks:"Temporary Links",statistics:"Statistics",tickets:"Tickets",moderation:"Moderation",logs:"Logs",automod:"Automod",antiRaid:"Anti-Raid",vipProtection:"VIP Protection",notifications:"Notifications",panelLogs:"Control Panel Logs",modActions:"Mod Actions"};
const schemas={
welcome:[["enabled","Enable welcome messages","check"],["channelId","Welcome channel ID","text"],["message","Welcome message ({user}, {server})","area"],["goodbyeEnabled","Enable goodbye messages","check"],["goodbyeChannelId","Goodbye channel ID","text"],["goodbyeMessage","Goodbye message","area"]],
autoresponder:[["enabled","Enable auto responder","check"],["items","Trigger and response (one per line: trigger|response)","lines"]],
leveling:[["enabled","Enable leveling","check"],["announceChannelId","Announcement channel ID","text"],["xpMin","Minimum XP per message","number"],["xpMax","Maximum XP per message","number"]],
autoroles:[["enabled","Enable auto roles","check"],["roleIds","Role IDs (comma separated)","text"]],
colors:[["enabled","Enable color roles section","check"],["roleIds","Color role IDs (comma separated)","text"]],
selfRoles:[["enabled","Enable self roles","check"],["channelId","Self-role channel ID","text"],["roleIds","Available role IDs (comma separated)","text"]],
starboard:[["enabled","Enable starboard","check"],["channelId","Starboard channel ID","text"],["threshold","Star threshold","number"]],
tempChannels:[["enabled","Enable temporary voice channels","check"],["lobbyVoiceId","Voice lobby channel ID","text"],["categoryId","Category ID (optional)","text"]],
tempLinks:[["enabled","Enable temporary invite links","check"],["maxAge","Invite lifetime in seconds","number"]],
tickets:[["enabled","Enable ticket system","check"],["categoryId","Ticket category ID","text"],["supportRoleId","Support role ID","text"],["welcomeMessage","Ticket opening message","area"]],
logs:[["enabled","Enable event logs","check"],["channelId","Logs channel ID","text"]],
automod:[["enabled","Enable AutoMod","check"],["blockInvites","Block Discord invites","check"],["mentionLimit","Maximum mentions per message","number"],["badWords","Blocked words (comma separated)","text"]],
antiRaid:[["enabled","Enable Anti-Raid alerts","check"],["joinLimit","Join threshold","number"],["windowSeconds","Time window in seconds","number"]],
vipProtection:[["enabled","Enable VIP protection settings","check"],["roleIds","Protected role IDs (comma separated)","text"]],
notifications:[["twitch","Enable Twitch notifications","check"],["youtube","Enable YouTube notifications","check"],["kick","Enable Kick notifications","check"],["reddit","Enable Reddit notifications","check"]]
};
function render(){ $("#heading").textContent=labels[active]||active; document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===active));
 const fields=schemas[active]; if(!fields){$("#panel").innerHTML=`<h3 class="cardtitle">${labels[active]}</h3><p class="muted">${active==="moderation"?"Use slash commands /ban, /kick, /timeout, /warn and /clear.":active==="statistics"?"Live server statistics are planned for the next dashboard update.": "This section is reserved for audit history and moderation records. The bot logs configured events in your selected log channel."}</p>`;return}
 const obj=config?.[active]||{}; let html=`<h3 class="cardtitle">Configure ${labels[active]}</h3><div class="formgrid">`;
 for(const [key,label,type] of fields){let val=obj[key]; if(type==="check")html+=`<div class="field full"><label class="toggle"><input type="checkbox" data-key="${key}" ${val?"checked":""}><span>${label}</span></label></div>`;
 else if(type==="area")html+=`<div class="field full"><label>${label}</label><textarea data-key="${key}">${val||""}</textarea></div>`;
 else if(type==="lines")html+=`<div class="field full"><label>${label}</label><textarea data-key="${key}">${(val||[]).map(x=>x.trigger+"|"+x.response).join("\n")}</textarea></div>`;
 else html+=`<div class="field"><label>${label}</label><input data-key="${key}" type="${type==="number"?"number":"text"}" value="${Array.isArray(val)?val.join(","):val??""}"></div>`}
 html+=`</div><div class="actions"><button class="primary" id="save">Save changes</button></div>`;$("#panel").innerHTML=html;
 $("#save").onclick=save;
}
async function save(){if(!guildId)return;const next={...config};const obj={...(config[active]||{})};for(const el of document.querySelectorAll("[data-key]")){let k=el.dataset.key,v;if(el.type==="checkbox")v=el.checked;else if(el.type==="number")v=Number(el.value);else v=el.value;if(k==="roleIds")v=v.split(",").map(x=>x.trim()).filter(Boolean);if(k==="items")v=v.split("\n").map(line=>{const [trigger,...r]=line.split("|");return {trigger:trigger.trim(),response:r.join("|").trim()}}).filter(x=>x.trigger&&x.response);obj[k]=v;}next[active]=obj;
 const r=await fetch(`/api/guild/${guildId}/config`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(next)});if(r.ok){config=(await r.json()).config;$("#notice").textContent="Settings saved successfully.";$("#notice").style.borderColor="#287c61"}else $("#notice").textContent="Could not save. Confirm you have Manage Server permission and the bot is in this server."}
async function loadGuild(){guildId=$("#guild").value;if(!guildId)return;const r=await fetch(`/api/guild/${guildId}/config`);if(!r.ok){$("#notice").textContent="The bot must be added to this server, and you need Manage Server permission.";return}const d=await r.json();config=d.config;$("#notice").textContent="Connected. Choose a module from the left menu.";render()}
async function init(){document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{active=b.dataset.tab;render()});$("#login").onclick=$("#login2").onclick=()=>location.href="/auth/login";$("#guild").onchange=loadGuild;const r=await fetch("/api/me");const d=await r.json();me=d.user;guilds=d.guilds||[];if(me){$("#user").textContent=me.username;$("#login").style.display="none";$("#guild").innerHTML='<option value="">Choose a server…</option>'+guilds.map(g=>`<option value="${g.id}">${g.name}</option>`).join("");$("#notice").textContent="Signed in. Select a server where you have Manage Server permission."}render()}
init();
