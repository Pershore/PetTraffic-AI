const AGENT_CRON = "20 10,11 * * *";

export function isVilniusAgentRunTime(date = new Date()) {
  const localTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Vilnius", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  return localTime === "13:20";
}

const HEARTBEAT_CRON = "*/15 * * * *";

export function isAgentScheduledEvent(controller) {
  if (controller?.cron !== AGENT_CRON || !Number.isFinite(controller.scheduledTime)) return false;
  // Cloudflare may deliver a cron event after its nominal minute. Evaluate the
  // event's scheduled timestamp, not the wall-clock time when this handler runs.
  return isVilniusAgentRunTime(new Date(controller.scheduledTime));
}

function vilniusDateKey(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Vilnius",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
}

function vilniusMinutes(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Vilnius",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
  return values.hour * 60 + values.minute;
}

// A delayed daily-suite sync must not strand the AI cycle until the next day.
// Heartbeats after 13:20 Vilnius time may recover the run once today's data lands.
export function isAgentCatchUpEvent(controller) {
  if (controller?.cron !== HEARTBEAT_CRON || !Number.isFinite(controller.scheduledTime)) return false;
  return vilniusMinutes(new Date(controller.scheduledTime)) >= 13 * 60 + 20;
}

export function isEligibleScheduledDailySuiteSnapshot(event, localDay, evidenceCutoff) {
 const payload=event?.payload&&typeof event.payload==="object" ? event.payload : (()=>{
  if(typeof event?.payload_json!=="string") return null;
  try { const parsed=JSON.parse(event.payload_json); return parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:null; }
  catch { return null; }
 })();
 if(!payload || !["analytics_snapshot","topic_snapshot"].includes(event?.kind)) return false;
 const provenance=payload.provenance;
 if(!provenance || String(provenance.source_workflow_id)!=="418322987") return false;
 const scheduledSource=provenance.source_event==="schedule";
 const ownerBridgeFallback=provenance.source_event==="owner_bridge_fallback" &&
  provenance.source_trigger_event==="workflow_dispatch" &&
  provenance.owner_approved_fallback===true &&
  provenance.owner_actor==="Pershore" &&
  /^\d+$/.test(String(provenance.owner_bridge_run_id||"")) &&
  /^\d+$/.test(String(provenance.owner_bridge_comment_id||""));
 if(!scheduledSource&&!ownerBridgeFallback) return false;
 const sourceRunId=String(provenance.source_run_id||"");
 if(!sourceRunId || String(payload.run_id||"")!==sourceRunId) return false;
 if(typeof provenance.source_run_created_at!=="string") return false;
 const sourceCreatedAt=new Date(provenance.source_run_created_at);
 const persistedAt=new Date(event.created_at);
 const cutoff=new Date(evidenceCutoff);
 return Number.isFinite(sourceCreatedAt.getTime()) && Number.isFinite(persistedAt.getTime()) &&
  Number.isFinite(cutoff.getTime()) && persistedAt.getTime()>=sourceCreatedAt.getTime() &&
  sourceCreatedAt.getTime()<=cutoff.getTime() &&
  persistedAt.getTime()<=cutoff.getTime() && vilniusDateKey(sourceCreatedAt)===localDay;
}

export function isEligibleControlCenterSnapshot(event, localDay, evidenceCutoff) {
  const payload = event?.payload && typeof event.payload === "object" ? event.payload : (() => {
    if (typeof event?.payload_json !== "string") return null;
    try {
      const parsed = JSON.parse(event.payload_json);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  })();
  if (!payload || !["control_center_snapshot", "recommendation_snapshot"].includes(event?.kind)) return false;

  const provenance = payload.provenance;
  if (!provenance || String(provenance.source_workflow_id) !== "416336983") return false;
  const ownerBridgeFallback = provenance.source_event === "owner_bridge_fallback" &&
    provenance.source_trigger_event === "workflow_dispatch" &&
    provenance.owner_approved_fallback === true &&
    provenance.owner_actor === "Pershore" &&
    /^\d+$/.test(String(provenance.owner_bridge_run_id || "")) &&
    /^\d+$/.test(String(provenance.owner_bridge_comment_id || ""));
  // Control Center snapshots arrive through the authenticated workflow_run
  // sync path. A manual dispatch is accepted only with the verified owner bridge.
  if (provenance.source_event === "owner_bridge_fallback") {
    if (!ownerBridgeFallback) return false;
  } else if (!["push", "schedule", "workflow_run"].includes(provenance.source_event)) {
    return false;
  }

  const sourceRunId = String(provenance.source_run_id || "");
  if (!sourceRunId || String(payload.run_id || "") !== sourceRunId) return false;
  if (typeof provenance.source_run_created_at !== "string") return false;
  const sourceCreatedAt = new Date(provenance.source_run_created_at);
  const persistedAt = new Date(event.created_at);
  const cutoff = new Date(evidenceCutoff);
  return Number.isFinite(sourceCreatedAt.getTime()) && Number.isFinite(persistedAt.getTime()) &&
    Number.isFinite(cutoff.getTime()) && persistedAt.getTime() >= sourceCreatedAt.getTime() &&
    sourceCreatedAt.getTime() <= cutoff.getTime() && persistedAt.getTime() <= cutoff.getTime() &&
    vilniusDateKey(sourceCreatedAt) === localDay;
}

export async function shouldRunAgentOrchestration(env, controller) {
  if (!env?.DB || !(isAgentScheduledEvent(controller) || isAgentCatchUpEvent(controller))) return false;

  const scheduledAt = new Date(controller.scheduledTime);
  if (!Number.isFinite(scheduledAt.getTime())) return false;

  // The orchestrator's run_date is UTC. The 13:20 Vilnius window is on the
  // same UTC calendar date in both Lithuanian summer and winter time.
  const runDate = scheduledAt.toISOString().slice(0, 10);
  const existingRun = await env.DB.prepare(
    "SELECT run_date FROM agent_runs WHERE run_date = ? LIMIT 1"
  ).bind(runDate).first();
  if (existingRun) return false;

  // Do not spend the one daily AI cycle on a partial snapshot set. The
  // heartbeat cron will retry this gate after 13:20 until all four verified
  // same-day snapshots have been persisted and read back from D1.
  const eventData = await getEvents(env, runDate, scheduledAt);
  if (eventData.missingKinds.length || eventData.staleKinds.length) return false;

  const control = eventData.events.find(event => event.kind === "control_center_snapshot");
  const recommendations = eventData.events.find(event => event.kind === "recommendation_snapshot");
  if (!control || !recommendations) return false;

  const controlProvenance = control.payload.provenance || {};
  const recommendationProvenance = recommendations.payload.provenance || {};
  return String(control.payload.run_id || "") === String(recommendations.payload.run_id || "") &&
    String(controlProvenance.source_run_id || "") === String(recommendationProvenance.source_run_id || "") &&
    String(controlProvenance.source_run_created_at || "") === String(recommendationProvenance.source_run_created_at || "") &&
    String(controlProvenance.source_workflow_id || "") === String(recommendationProvenance.source_workflow_id || "");
}

import { buildControlDecision, persistControlDecision } from "./control-core.mjs";
const MODEL = "@cf/openai/gpt-oss-20b";
const MAX_DAILY_CALLS = 5;
const MAX_INPUT_CHARS = 6000;
// GPT-OSS reasoning tokens count against this budget; 256 can truncate the final JSON payload.
const MAX_OUTPUT_TOKENS = 1024;
const EVIDENCE_GAP_CODES = new Set([
 "source_unavailable","insufficient_evidence","search_console_data_missing",
 "search_volume_not_available","analytics_data_missing","analytics_snapshot_missing",
 "topic_snapshot_missing","control_center_snapshot_missing","recommendation_snapshot_missing",
 "missing_veterinary_citation","unsupported_veterinary_claim","technical_seo_issue",
 "stale_or_mismatched_data","other",
]);
const SITE = "https://pettraffic-ai.pages.dev";
const CONTENT_PATHS = ["/articles/kada-kreiptis-i-veterinara.html", "/articles/kate-negali-pasislapinti-skubi-pagalba.html", "/articles/kate-viduriuoja-ka-daryti.html", "/articles/suo-viduriuoja-ka-daryti.html"];
const AGENTS = [
 { id:"analytics", label:"Analitikos agentas", kinds:["analytics_snapshot"], task:"Įvertink tik GA4 ir Search Console suvestines. Atskirk faktus nuo prielaidų, nurodyk duomenų trūkumus ir tik palyginamais laikotarpiais pagrįstas tendencijas." },
 { id:"topics", label:"Temų agentas", kinds:["topic_snapshot"], task:"Įvertink temų radaro išvestį. Nelaikyk temų patvirtinta paklausa be skaičių ir šaltinių. Atrink daugiausia tris temas papildomam tyrimui." },
 { id:"technical-seo", label:"Techninio SEO agentas", kinds:["control_center_snapshot","recommendation_snapshot"], task:"Įvertink kontrolės centro ir rekomendacijų suvestines. Ieškok tik konkrečių, patikrinamų techninių problemų. Nekeisk kodo, DNS ar infrastruktūros." },
 { id:"content-review", label:"Turinio peržiūros agentas", kinds:[], task:"Peržiūrėk viešų puslapių tekstą ir struktūrą. Pažymėk galimai neparemtus veterinarinius teiginius, trūkstamas autoritetingas nuorodas ir aiškumo problemas. Netvirtink medicininių faktų be šaltinių." },
];
function invalidResult(status, gap) {
 return {status,findings:[],recommendations:[],evidence_gaps:[gap],requires_human_approval:true};
}
function normalizeEvidenceGapCodes(value) {
 if(!Array.isArray(value)) return [];
 const codes=[];
 for(const raw of value) {
  if(typeof raw!=="string"||!raw.trim()) continue;
  const code=raw.trim().toLowerCase();
  const normalized=EVIDENCE_GAP_CODES.has(code)?code:"other";
  if(!codes.includes(normalized)) codes.push(normalized);
  if(codes.length===1) break;
 }
 return codes;
}
export function extractResponseText(result) {
 if(typeof result?.output_text==="string") return result.output_text;
 if(Array.isArray(result?.output)) {
  const text=result.output.flatMap(item=>Array.isArray(item?.content)?item.content:[])
   .filter(part=>part&&["output_text","text"].includes(part.type)&&typeof part.text==="string")
   .map(part=>part.text).join("\n");
  if(text) return text;
 }
 if(typeof result?.response==="string") return result.response;
 if(Array.isArray(result?.choices)) {
  const content=result.choices[0]?.message?.content;
  if(typeof content==="string") return content;
  if(Array.isArray(content)) return content.filter(part=>typeof part?.text==="string").map(part=>part.text).join("\n");
 }
 if(typeof result?.message?.content==="string") return result.message.content;
 return "";
}
function removeTrailingCommasOutsideStrings(input) {
 let output = "";
 let inString = false;
 let escaped = false;
 for (let index = 0; index < input.length; index++) {
  const character = input[index];
  if (inString) {
   output += character;
   if (escaped) escaped = false;
   else if (character === "\\") escaped = true;
   else if (character === '"') inString = false;
   continue;
  }
  if (character === '"') {
   inString = true;
   output += character;
   continue;
  }
  if (character === ",") {
   let next = index + 1;
   while (next < input.length && /\s/.test(input[next])) next++;
   if (next >= input.length || input[next] === "}" || input[next] === "]") continue;
  }
  output += character;
 }
 return output;
}

function extractFirstJsonObject(input) {
 let start = -1;
 let depth = 0;
 let inString = false;
 let escaped = false;
 for (let index = 0; index < input.length; index++) {
  const character = input[index];
  if (inString) {
   if (escaped) escaped = false;
   else if (character === "\\") escaped = true;
   else if (character === '"') inString = false;
   continue;
  }
  if (character === '"') {
   inString = true;
   continue;
  }
  if (character === "{") {
   if (depth === 0) start = index;
   depth++;
  } else if (character === "}" && depth > 0) {
   depth--;
   if (depth === 0) return input.slice(start, index + 1);
  }
 }
 return "";
}

function repairJsonStructure(input) {
 // One deterministic repair only: remove trailing commas, then close containers
 // that are structurally open after a complete token. Never guess an unfinished string/value.
 let candidate=removeTrailingCommasOutsideStrings(input);
 const stack=[];
 let inString=false;
 let escaped=false;
 for(let index=0;index<candidate.length;index++) {
  const character=candidate[index];
  if(inString) {
   if(escaped) escaped=false;
   else if(character==="\\") escaped=true;
   else if(character==='"') inString=false;
   continue;
  }
  if(character==='"') { inString=true; continue; }
  if(character==="{"||character==="[") stack.push(character);
  else if(character==="}"||character==="]") {
   const expected=character==="}"?"{":"[";
   if(stack.pop()!==expected) return "";
  }
 }
 if(inString||!stack.length) return candidate;
 const last=candidate.trimEnd().slice(-1);
 if(!last||last===":"||last===","||last==="["||last==="{") return "";
 return candidate+stack.reverse().map(open=>open==="{"?"}":"]").join("");
}

export function parseResult(raw) {
 if(typeof raw!=="string"||!raw.trim()) return invalidResult("invalid_response","Model returned no text output; this specialist result was not used.");
 const cleaned=raw.trim().replace(/^\x60{3}(?:json)?\s*/i,"").replace(/\s*\x60{3}$/i,"");
 const extracted=extractFirstJsonObject(cleaned);
 const candidate=extracted||cleaned;
 let value;
 let jsonRepaired=false;
 try {
  value=JSON.parse(candidate);
 } catch {
  // At most one local, deterministic repair; no extra Workers AI call is made.
  const repaired=repairJsonStructure(candidate);
  if(!repaired||repaired===candidate) {
   const message=extracted
    ? "Model response was not valid JSON; this specialist result was not used."
    : "Model response was incomplete JSON; this specialist result was not used.";
   return invalidResult("invalid_json",message);
  }
  try {
   value=JSON.parse(repaired);
   jsonRepaired=true;
  } catch {
   return invalidResult("invalid_json","Model response remained invalid after one bounded JSON repair; this specialist result was not used.");
  }
 }
 if(!value||typeof value!=="object"||Array.isArray(value)) return invalidResult("invalid_json","Model response did not match the expected JSON object.");
 const required=["status","findings","recommendations","evidence_gaps"];
 const missingFields=required.filter(key=>key==="status"
  ? typeof value[key]!=="string"
  : !Array.isArray(value[key]));
 const invalidArrayItems=["findings","recommendations","evidence_gaps"].filter(key=>
  Array.isArray(value[key])&&value[key].some(item=>typeof item!=="string"));
 const schemaIssues=[...new Set([...missingFields,...invalidArrayItems])];
 if(schemaIssues.length) {
  const safeStrings=key=>Array.isArray(value[key])
   ? value[key].filter(item=>typeof item==="string").slice(0,1).map(item=>item.slice(0,120))
   : [];
  const gap="Model JSON schema incomplete; missing or invalid required fields: "+schemaIssues.join(", ")+". Result marked needs_evidence.";
  return {status:"needs_evidence",findings:safeStrings("findings"),recommendations:safeStrings("recommendations"),
   evidence_gaps:[gap,...safeStrings("evidence_gaps")].slice(0,2),partial_schema:true,json_repaired:jsonRepaired,requires_human_approval:true};
 }
 const rawStatus=value.status.trim().toLowerCase().replace(/[\s-]+/g,"_");
 const statusAliases={reviewed:"reviewed",ok:"reviewed",complete:"reviewed",completed:"reviewed",needs_evidence:"needs_evidence",no_data:"needs_evidence",error:"needs_evidence",monitor:"needs_evidence"};
 const status=statusAliases[rawStatus]||"needs_evidence";
 const strings=k=>value[k].filter(x=>typeof x==="string").slice(0,1).map(x=>x.slice(0,120));
 const evidence_gaps=strings("evidence_gaps");
 if(!statusAliases[rawStatus]) evidence_gaps.unshift("Model returned an unsupported status; normalized to needs_evidence.");
 if(status==="needs_evidence"&&evidence_gaps.length===0) evidence_gaps.push("Specialist needs additional evidence; no specific gap was returned.");
 return {status,findings:strings("findings"),recommendations:strings("recommendations"),evidence_gaps:evidence_gaps.slice(0,2),evidence_gap_codes:normalizeEvidenceGapCodes(value.evidence_gap_codes),json_repaired:jsonRepaired,requires_human_approval:true};
}
function isUsableModelResult(result) {
 return Boolean(result && typeof result.status==="string" &&
  !["unavailable","invalid_response","invalid_json"].includes(result.status));
}

function buildFallbackCoordinator(specialists, reason) {
 const entries=Object.entries(specialists);
 const findings=entries.flatMap(([id,result])=>(result.findings||[]).map(item=>`${id}: ${item}`)).slice(0,5);
 const recommendations=entries.flatMap(([id,result])=>(result.recommendations||[]).map(item=>`${id}: ${item}`)).slice(0,5);
 const evidence_gaps=[
  `Coordinator model output unavailable; deterministic aggregation used (${reason}).`,
  ...entries.filter(([,result])=>!isUsableModelResult(result)).flatMap(([id,result])=>(result.evidence_gaps||[]).map(gap=>`${id}: ${gap}`)),
 ];
 return {status:"fallback",findings,recommendations,evidence_gaps:evidence_gaps.slice(0,5),requires_human_approval:true};
}

export async function callModel(env,system,input) {
 try {
  // GPT-OSS on Workers AI supports the Responses API on the Worker binding.
  // Low reasoning effort leaves more of the bounded output budget for the JSON result.
  const result=await env.AI.run(MODEL,{
   input:[{role:"system",content:system+"\n\nIšvesties ribos: grąžink vieną JSON objektą be Markdown ir be papildomo teksto. Privalomi laukai: status (tiksliai „reviewed“ arba „needs_evidence“), findings (masyvas), recommendations (masyvas), evidence_gaps (masyvas). Privalomas laukas evidence_gap_codes – daugiausia 1 kodas, atitinkantis spragą; leidžiami tik: source_unavailable, insufficient_evidence, search_console_data_missing, search_volume_not_available, analytics_data_missing, analytics_snapshot_missing, topic_snapshot_missing, control_center_snapshot_missing, recommendation_snapshot_missing, missing_veterinary_citation, unsupported_veterinary_claim, technical_seo_issue, stale_or_mismatched_data, other. Jei evidence_gaps tuščias, evidence_gap_codes turi būti []. Kiekviename masyve daugiausia po 1 trumpą įrašą iki 120 simbolių. Jei duomenų nepakanka, naudok needs_evidence ir aiškiai nurodyk spragą. Jei nėra faktų, naudok tuščius masyvus. Neįtrauk ilgų paaiškinimų."},{role:"user",content:input.slice(0,MAX_INPUT_CHARS)}],
   reasoning:{effort:"low"},
   max_output_tokens:MAX_OUTPUT_TOKENS,
  });
  return parseResult(extractResponseText(result));
 } catch {
  return invalidResult("unavailable","Workers AI request failed; this specialist result was not used.");
 }
}
const EVENT_KINDS = ["analytics_snapshot","topic_snapshot","control_center_snapshot","recommendation_snapshot"];

// Select the newest row independently for each source kind. A global LIMIT
// lets repeated Control Center snapshots evict the daily analytics/topic rows.
export async function getEvents(env, expectedRunDate = new Date().toISOString().slice(0,10), evidenceCutoff = new Date()) {
 const events=[];
 const missingKinds=[];
 const staleKinds=[];
 let invalidPayloadCount=0;
 const cutoff=new Date(evidenceCutoff);
 if(!Number.isFinite(cutoff.getTime())) {
  return {events,invalidPayloadCount,missingKinds:EVENT_KINDS.slice(),staleKinds};
 }
 const localDay=vilniusDateKey(cutoff);
 for(const kind of EVENT_KINDS) {
  const result=await env.DB.prepare(
   "SELECT kind,payload_json,created_at FROM events WHERE kind = ? AND created_at <= ? ORDER BY created_at DESC LIMIT 100"
  ).bind(kind,cutoff.toISOString()).all();
  const rows=result.results||[];
  if(!rows.length) {
   missingKinds.push(kind);
   continue;
  }
  let selected=null;
  let sawStale=false;
  for(const row of rows) {
   const createdAt=typeof row.created_at==="string"?new Date(row.created_at):null;
   if(!createdAt||!Number.isFinite(createdAt.getTime())) {
    invalidPayloadCount++;
    continue;
   }
   if(createdAt.toISOString().slice(0,10)!==expectedRunDate) {
    sawStale=true;
    continue;
   }
   let payload;
   try {
    payload=JSON.parse(row.payload_json);
   } catch {
    invalidPayloadCount++;
    continue;
   }
   if(!payload||typeof payload!=="object"||Array.isArray(payload)) {
    invalidPayloadCount++;
    continue;
   }
   const event = {kind,created_at:row.created_at,payload};
   if((kind==="analytics_snapshot"||kind==="topic_snapshot") &&
      !isEligibleScheduledDailySuiteSnapshot(event,localDay,cutoff)) {
    sawStale=true;
    continue;
   }
   if((kind==="control_center_snapshot"||kind==="recommendation_snapshot") &&
      !isEligibleControlCenterSnapshot(event,localDay,cutoff)) {
    sawStale=true;
    continue;
   }
   selected={kind,created_at:row.created_at,payload};
   break;
  }
  if(selected) events.push(selected);
  else if(sawStale) staleKinds.push(kind);
  else missingKinds.push(kind);
 }
 return {events,invalidPayloadCount,missingKinds,staleKinds};
}
export function extractPublicPageEvidence(html, path, status = 200) {
 const text=String(html||"").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ")
  .replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">")
  .replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/\s+/g," ").trim();
 const seen=new Set();
 const sourceLinks=[];
 for(const match of String(html||"").matchAll(/<a\b[^>]*href\s*=\s*(["'])(https?:\/\/[^"']+)\1[^>]*>([\s\S]*?)<\/a>/gi)) {
  try {
   const parsed=new URL(match[2]);
   if(!["http:","https:"].includes(parsed.protocol)||parsed.hostname==="pettraffic-ai.pages.dev") continue;
   const url=(parsed.origin+parsed.pathname).slice(0,140);
   if(seen.has(url)) continue;
   seen.add(url);
   const title=match[3].replace(/<[^>]+>/g," ").replace(/&amp;/gi,"&").replace(/&nbsp;/gi," ").replace(/\s+/g," ").trim().slice(0,60);
   sourceLinks.push({title,url});
  } catch {}
 }
 return {path,status,text:text.slice(0,700),source_count:sourceLinks.length,source_links:sourceLinks.slice(0,3)};
}


const CONTENT_REVIEW_TEXT_LIMIT = 1300;

function cleanContentReviewText(html) {
 return String(html||"").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ")
  .replace(/<br\b[^>]*>/gi," ").replace(/<\/(?:p|li|h[1-6]|div|section|blockquote)>/gi," ")
  .replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&")
  .replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"')
  .replace(/&#39;/gi,"'").replace(/\s+/g," ").trim();
}

export function extractContentReviewEvidence(html, path = "") {
 const raw=String(html||"");
 const main=(raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)||[])[1]||raw;
 const body=main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ");
 const headings=[...body.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
  .map(match=>cleanContentReviewText(match[1])).filter(Boolean).slice(0,5);
 const paragraphs=[...body.matchAll(/<(?:p|li|blockquote)\b[^>]*>([\s\S]*?)<\/(?:p|li|blockquote)>/gi)]
  .map(match=>cleanContentReviewText(match[1])).filter(text=>text.length>=35);
 const medicalTerms=/veterinar|simptom|požym|skub|nedels|šlap|viduri|vėm|krauj|apsinuod|gydym|vaist|temperat|dehidrat|neėd|neger|skausm|kvėp|dus|pavoj|rizik|traukul|negal|apžiūr|kliniko|pagalb/gi;
 const ranked=paragraphs.map((text,index)=>({text,index,score:[...text.matchAll(medicalTerms)].length}))
  .sort((a,b)=>b.score-a.score||a.index-b.index);
 let selected=ranked.filter(item=>item.score>0).slice(0,3);
 if(!selected.length&&paragraphs.length) {
  const indexes=[0,Math.floor((paragraphs.length-1)/2),paragraphs.length-1];
  selected=[...new Set(indexes)].map(index=>({text:paragraphs[index],index})).filter(item=>item.text);
 }
 selected.sort((a,b)=>a.index-b.index);
 const excerpts=selected.map(item=>item.text.slice(0,165)).join(" | ").slice(0,450);
 const seen=new Set();
 const sources=[];
 for(const match of body.matchAll(/<a\b[^>]*href\s*=\s*(["'])(https?:\/\/[^"']+)\1[^>]*>([\s\S]*?)<\/a>/gi)) {
  try {
   const url=new URL(match[2]);
   if(!["http:","https:"].includes(url.protocol)||url.hostname===new URL(SITE).hostname) continue;
   const href=match[2];
   if(seen.has(href)) continue;
   seen.add(href);
   const label=cleanContentReviewText(match[3]).slice(0,45)||url.hostname;
   sources.push(label+" ("+href.slice(0,130)+")");
   if(sources.length===2) break;
  } catch {}
 }
 const sourceText=sources.length?sources.join("; "):"Nerasta išorinių šaltinių nuorodų.";
 const disclaimer=paragraphs.slice(-5).find(text=>/nepakeičia|nepakeis|kreipkitės|skubiai|veterinarijos gydytojo apžiūr/i.test(text))||"";
 const sections=[
  path?"Puslapis: "+path:"",
  headings.length?"Antraštės: "+headings.join(" | ").slice(0,190):"",
  excerpts?"Turinio ištraukos: "+excerpts:"",
  "Veterinariniai šaltiniai: "+sourceText.slice(0,330),
  disclaimer?"Pabaigos perspėjimas: "+disclaimer.slice(0,140):"",
 ].filter(Boolean);
 return sections.join("\n").slice(0,CONTENT_REVIEW_TEXT_LIMIT);
}
async function getPublicContent(env) {
 const pages=[]; const fetcher=env.FETCH||fetch;
 for(const path of CONTENT_PATHS) {
  try {
   const response=await fetcher(SITE+path,{headers:{"user-agent":"PetTraffic-AgentContentReview/1.0"},redirect:"follow"});
   if(!response.ok){pages.push({path,status:response.status,text:"",source_count:0,source_links:[]});continue;}
   pages.push({path,status:response.status,text:extractContentReviewEvidence(await response.text(),path)});
  } catch { pages.push({path,status:0,text:"",source_count:0,source_links:[]}); }
 }
 return pages;
}
async function reserveCall(env,date,expectedCall) {
 const reserve=()=>env.DB.prepare("UPDATE agent_runs SET ai_calls=ai_calls+1 WHERE run_date=? AND ai_calls<? RETURNING ai_calls").bind(date,MAX_DAILY_CALLS).first();
 const readCount=async()=>{
  const row=await env.DB.prepare("SELECT ai_calls FROM agent_runs WHERE run_date=?").bind(date).first();
  const count=Number(row?.ai_calls);
  if(!Number.isInteger(count))throw new Error("reservation_counter_unavailable");
  return count;
 };
 try {
  return Boolean(await reserve());
 } catch {
  // D1 may commit UPDATE ... RETURNING but lose/truncate the response. Reconcile
  // the counter before retrying so a committed reservation is never counted twice.
  let count;
  try { count=await readCount(); }
  catch { throw new Error("reservation_readback_failed"); }
  if(count>=expectedCall)return true;
  if(count!==expectedCall-1)throw new Error("reservation_counter_unexpected");
  try {
   return Boolean(await reserve());
  } catch {
   try { count=await readCount(); }
   catch { throw new Error("reservation_retry_readback_failed"); }
   if(count>=expectedCall)return true;
   throw new Error("reservation_retry_failed");
  }
 }
}
export async function runAgentOrchestration(env, scheduledTime = new Date()) {
 if(!env.DB||!env.AI)return {skipped:true,reason:!env.DB?"database_not_bound":"ai_binding_missing"};
 const scheduledAt=new Date(scheduledTime);
 if(!Number.isFinite(scheduledAt.getTime()))return {skipped:true,reason:"invalid_scheduled_time"};
 const date=scheduledAt.toISOString().slice(0,10);
 const inserted=await env.DB.prepare("INSERT OR IGNORE INTO agent_runs (run_date,status,ai_calls,started_at) VALUES (?,'running',0,?)").bind(date,new Date().toISOString()).run();
 if(!inserted.meta?.changes)return {skipped:true,reason:"daily_run_already_started"};
 let stage="load_events";
 const specialists={};
 let reservedCalls=0;
 const reserveNextCall=async()=>{
  const expectedCall=reservedCalls+1;
  const reserved=await reserveCall(env,date,expectedCall);
  if(reserved)reservedCalls=expectedCall;
  return reserved;
 };
 try {
  const eventData=await getEvents(env,date,scheduledAt);
  stage="fetch_public_content";
  const pages=await getPublicContent(env);
  for(const agent of AGENTS) {
   const selectedSnapshots=eventData.events.filter(e=>agent.kinds.includes(e.kind));
   const missingOrStaleKinds=agent.kinds.filter(kind=>!selectedSnapshots.some(e=>e.kind===kind));
   const source=agent.id==="content-review"?{
    expected_run_date:date,
    evidence_status:pages.every(page=>page.status===200&&page.text)? "available":"partial",
    requested_pages:CONTENT_PATHS.length,
    available_pages:pages.filter(page=>page.status===200&&page.text).length,
    unavailable_pages:pages.filter(page=>page.status!==200||!page.text).map(page=>page.path),
    public_pages:pages,
   }:{
    expected_run_date:date,
    evidence_status:selectedSnapshots.length===agent.kinds.length?"available":selectedSnapshots.length?"partial":"missing_or_stale",
    missing_or_stale_kinds:missingOrStaleKinds,
    verified_snapshots:selectedSnapshots,
   };
   stage="reserve_"+agent.id;
   if(!(await reserveNextCall()))throw new Error("daily_ai_call_cap_reached");
   stage="model_"+agent.id;
   const result=await callModel(env,`Tu esi Pet traffic projekto read-only specialistas. Atsakyk tik validžiu JSON: {status:"reviewed"|"needs_evidence",findings:string[],recommendations:string[],evidence_gaps:string[]}. Statusą rinkis tik iš šių dviejų reikšmių. Naudok tik pateiktus duomenis. Nekeisk svetainės ir neprašyk publikuoti. Jei duomenų nepakanka, aiškiai pasakyk.`,JSON.stringify({task:agent.task,source}));
   specialists[agent.id]={label:agent.label,...result};
   // One malformed specialist response must not discard the other reviews or
   // prevent the coordinator from persisting a bounded, evidence-aware result.
  }
  const degradedSpecialistIds=Object.entries(specialists)
   .filter(([,result])=>!isUsableModelResult(result)||result.partial_schema===true)
   .map(([id])=>id);
  const degradedSpecialists=degradedSpecialistIds.flatMap(id=>(specialists[id].evidence_gaps||[]).map(gap=>`${id}: ${gap}`));
  let coordinator;
  if(Object.values(specialists).some(isUsableModelResult)) {
   stage="reserve_coordinator";
   if(!(await reserveNextCall()))throw new Error("daily_ai_call_cap_reached");
   stage="model_coordinator";
   const coordinatorResult=await callModel(env,`Tu esi Pet traffic centrinis koordinatorius. Sujunk keturių specialistų rezultatus į trumpą prioritetinę ataskaitą. Atsakyk tik validžiu JSON: {status:"reviewed"|"needs_evidence",findings:string[],recommendations:string[],evidence_gaps:string[]}. Statusą rinkis tik iš šių dviejų reikšmių. Nespėliok. Jokio publikavimo, kodo keitimo ar infrastruktūros veiksmų; rekomendacijoms būtinas žmogaus patvirtinimas.`,JSON.stringify({date_utc:date,specialist_results:specialists}));
   coordinator=isUsableModelResult(coordinatorResult)
    ? coordinatorResult
    : buildFallbackCoordinator(specialists,coordinatorResult.status||"invalid_model_output");
  } else {
   // If every specialist is unavailable, do not spend the fifth daily AI call
   // on a coordinator that has no validated evidence to synthesize.
   coordinator=buildFallbackCoordinator(specialists,"all_specialists_unavailable");
  }
  coordinator.evidence_gaps=[...(coordinator.evidence_gaps||[]),...degradedSpecialists].slice(0,5);
  if(eventData.invalidPayloadCount>0) {
   coordinator.evidence_gaps=[...(coordinator.evidence_gaps||[]),`Skipped ${eventData.invalidPayloadCount} invalid stored event payload(s); source data requires review.`].slice(0,5);
  }
  const report={date_utc:date,generated_at:new Date().toISOString(),model:MODEL,ai_calls:reservedCalls,specialists,coordinator,data_quality:{invalid_event_payload_count:eventData.invalidPayloadCount,degraded_specialist_count:degradedSpecialistIds.length,partial_schema_specialist_count:Object.values(specialists).filter(result=>result.partial_schema===true).length,missing_source_kinds:eventData.missingKinds,stale_source_kinds:eventData.staleKinds},read_only:true,publication_enabled:false};
  stage="build_control_decision";
  const decision=buildControlDecision(report);
  stage="persist_control_decision";
  await persistControlDecision(env,decision);
  stage="save_agent_report";
  await env.DB.prepare("UPDATE agent_runs SET status='completed',report_json=?,completed_at=? WHERE run_date=?").bind(JSON.stringify({...report,control_decision:decision}),new Date().toISOString(),date).run();
  return {completed:true,run_date:date,ai_calls:reservedCalls,control_core_version:decision.core_version};
 } catch(error) {
  const cause=(stage+":"+String(error?.message||"agent_run_failed")).replace(/[^A-Za-z0-9_.:-]/g,"_").slice(0,100);
  // Preserve partial operational knowledge even when a specialist reservation or model call fails.
  // A failed run must never be reported as completed, but it should still leave a durable memory entry.
  const failureReport={
   date_utc:date,
   generated_at:new Date().toISOString(),
   model:MODEL,
   specialists,
   coordinator:{
    status:"partial",
    findings:[],
    recommendations:[],
    evidence_gaps:[`Orchestration stopped at ${stage}; partial specialist output was retained. Cause: ${cause}`],
    requires_human_approval:true,
   },
   read_only:true,
   publication_enabled:false,
  };
  let recoveryError=null;
  try {
   const failureDecision=buildControlDecision(failureReport);
   await persistControlDecision(env,failureDecision);
   failureReport.control_decision=failureDecision;
  } catch(recovery) {
   recoveryError=("memory_recovery:"+String(recovery?.message||"failed")).replace(/[^A-Za-z0-9_.:-]/g,"_").slice(0,100);
  }
  const errorCode=(cause+(recoveryError?":"+recoveryError:"")).slice(0,120);
  await env.DB.prepare("UPDATE agent_runs SET status='failed',error_code=?,report_json=?,completed_at=? WHERE run_date=?").bind(errorCode,JSON.stringify(failureReport),new Date().toISOString(),date).run();
  return {completed:false,run_date:date,error:errorCode,memory_persisted:!recoveryError};
 }
}
