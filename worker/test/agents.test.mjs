import test from "node:test";
import assert from "node:assert/strict";
import { runAgentOrchestration, isVilniusAgentRunTime, isAgentScheduledEvent, isAgentCatchUpEvent, shouldRunAgentOrchestration, isEligibleScheduledDailySuiteSnapshot, isEligibleControlCenterSnapshot, extractPublicPageEvidence, extractContentReviewEvidence, parseResult, extractResponseText, callModel, getEvents } from "../src/agents.mjs";
function mockEnv({ai=true,existingRun=false,reserveErrorAt=0,reserveErrorBeforeCommit=false,reserveReadbackError=false,invalidEventPayload=false,modelResponse=null,modelResponses=null,modelResponder=null}={}) {
 const state={inserted:false,aiCalls:0,updates:[],reservationErrorThrown:false};
 const env={FETCH:async()=>new Response("<html><body><p>Test content</p></body></html>",{status:200}),DB:{prepare(sql){return {
  bind(...values){return {
   run:async()=>{if(sql.includes("INSERT OR IGNORE INTO agent_runs")){if(state.inserted||existingRun)return{meta:{changes:0}};state.inserted=true;return{meta:{changes:1}};}state.updates.push({sql,values});return{meta:{changes:1}};},
   first:async()=>{if(sql.includes("UPDATE agent_runs SET ai_calls")){const next=state.aiCalls+1;if(reserveErrorAt===next&&!state.reservationErrorThrown){state.reservationErrorThrown=true;if(!reserveErrorBeforeCommit)state.aiCalls=next;throw new SyntaxError("Unexpected_end_of_JSON_input");}state.aiCalls=next;return state.aiCalls<=5?{ai_calls:state.aiCalls}:null;}if(sql.includes("SELECT ai_calls FROM agent_runs")){if(reserveReadbackError)throw new SyntaxError("Unexpected_end_of_JSON_input");return{ai_calls:state.aiCalls};}return null;},
   all:async()=>({results:invalidEventPayload&&values[0]==="analytics_snapshot"?[{kind:"analytics_snapshot",payload_json:"{truncated",created_at:new Date().toISOString()}]:[]}),
  };},
  all:async()=>({results:invalidEventPayload?[{kind:"analytics_snapshot",payload_json:"{truncated",created_at:"2026-11-13T00:00:00.000Z"}]:[]}),
 };}}};
 if(ai)env.AI={run:async(model,options)=>({response:typeof modelResponder==="function"?modelResponder(options,state):(Array.isArray(modelResponses)?(modelResponses[state.aiCalls-1]??JSON.stringify({status:"reviewed",findings:[],recommendations:[],evidence_gaps:[]})):(modelResponse??JSON.stringify({status:"reviewed",findings:[],recommendations:[],evidence_gaps:[]})))})};
 return{env,state};
}
test("public content evidence includes external source links beyond the opening text excerpt",()=>{
 const filler="<p>"+("Veterinarinė informacija ir simptomų aprašymas. ").repeat(40)+"</p>";
 const html="<html><body>"+filler+
  "<h2>Patikimi šaltiniai</h2><ul>"+
  '<li><a href="https://www.vet.cornell.edu/guide">Cornell Veterinary Medicine</a></li>'+
  '<li><a href="https://www.pdsa.org.uk/pet-help">PDSA Pet Advice</a></li>'+
  '<li><a href="https://pettraffic-ai.pages.dev/about.html">Internal page</a></li>'+
  "</ul></body></html>";
 const page=extractPublicPageEvidence(html,"/articles/test.html",200);
 assert.equal(page.status,200);
 assert.equal(page.text.length,700);
 assert.equal(page.source_count,2);
 assert.deepEqual(page.source_links.map(item=>item.title),["Cornell Veterinary Medicine","PDSA Pet Advice"]);
 assert.ok(page.source_links.every(item=>item.url.length<=140));
});

test("orchestrator performs five capped AI calls and stores a read-only report",async()=>{const{env,state}=mockEnv();const result=await runAgentOrchestration(env);assert.equal(result.completed,true);assert.equal(result.ai_calls,5);assert.equal(state.aiCalls,5);assert.ok(state.updates.some(x=>x.sql.includes("status='completed'")));});
test("orchestrator is idempotent per UTC day",async()=>{const{env,state}=mockEnv({existingRun:true});const result=await runAgentOrchestration(env);assert.equal(result.skipped,true);assert.equal(result.reason,"daily_run_already_started");assert.equal(state.aiCalls,0);});
test("orchestrator refuses to run without Workers AI binding",async()=>{const{env,state}=mockEnv({ai:false});const result=await runAgentOrchestration(env);assert.equal(result.skipped,true);assert.equal(result.reason,"ai_binding_missing");assert.equal(state.aiCalls,0);});

test("agent schedule stays at 13:20 Europe/Vilnius in winter and summer", () => {
 assert.equal(isVilniusAgentRunTime(new Date("2026-11-13T11:20:00.000Z")), true);
 assert.equal(isVilniusAgentRunTime(new Date("2026-06-13T10:20:00.000Z")), true);
 assert.equal(isVilniusAgentRunTime(new Date("2026-11-13T11:19:00.000Z")), false);
});

test("agent cron uses the correct winter UTC trigger for 13:20 Vilnius", () => {
 assert.equal(isAgentScheduledEvent({
  cron: "20 10,11 * * *",
  scheduledTime: Date.parse("2026-11-14T11:20:00.000Z"),
 }), true);
});

test("agent cron uses the correct summer UTC trigger for 13:20 Vilnius", () => {
 assert.equal(isAgentScheduledEvent({
  cron: "20 10,11 * * *",
  scheduledTime: Date.parse("2026-06-14T10:20:00.000Z"),
 }), true);
});

test("agent cron ignores the old 10:20 Vilnius winter trigger", () => {
 assert.equal(isAgentScheduledEvent({
  cron: "20 10,11 * * *",
  scheduledTime: Date.parse("2026-11-14T08:20:00.000Z"),
 }), false);
});

test("same-day owner-bridge fallback can satisfy the AI evidence gate", () => {
 const event = {
  kind: "analytics_snapshot",
  created_at: "2026-11-25T10:05:00.000Z",
  payload_json: JSON.stringify({
   run_id: "456789",
   provenance: {
    source_event: "owner_bridge_fallback",
    source_trigger_event: "workflow_dispatch",
    source_run_id: "456789",
    source_run_created_at: "2026-11-25T10:00:00.000Z",
    source_workflow_id: "418322987",
    owner_approved_fallback: true,
    owner_actor: "Pershore",
    owner_bridge_run_id: "456780",
    owner_bridge_comment_id: "1234567",
   },
  }),
 };
 assert.equal(isEligibleScheduledDailySuiteSnapshot(event, "2026-11-25", "2026-11-25T11:20:00.000Z"), true);
});

test("plain manual dispatch cannot satisfy the AI evidence gate", () => {
 const event = {
  kind: "analytics_snapshot",
  created_at: "2026-11-25T10:05:00.000Z",
  payload_json: JSON.stringify({
   run_id: "456789",
   provenance: {
    source_event: "workflow_dispatch",
    source_run_id: "456789",
    source_run_created_at: "2026-11-25T10:00:00.000Z",
    source_workflow_id: "418322987",
   },
  }),
 };
 assert.equal(isEligibleScheduledDailySuiteSnapshot(event, "2026-11-25", "2026-11-25T11:20:00.000Z"), false);
});

test("owner-bridge fallback without owner identity or bridge IDs is rejected", () => {
 const event = {
  kind: "topic_snapshot",
  created_at: "2026-11-25T10:05:00.000Z",
  payload_json: JSON.stringify({
   run_id: "456789",
   provenance: {
    source_event: "owner_bridge_fallback",
    source_trigger_event: "workflow_dispatch",
    source_run_id: "456789",
    source_run_created_at: "2026-11-25T10:00:00.000Z",
    source_workflow_id: "418322987",
    owner_approved_fallback: true,
    owner_actor: "not-owner",
    owner_bridge_run_id: "",
    owner_bridge_comment_id: "",
   },
  }),
 };
 assert.equal(isEligibleScheduledDailySuiteSnapshot(event, "2026-11-25", "2026-11-25T11:20:00.000Z"), false);
});


test("incomplete model JSON is converted to a bounded evidence gap",()=>{
 const result=parseResult('{"status":"reviewed"');
 assert.equal(result.status,"needs_evidence");
 assert.equal(result.partial_schema,true);
 assert.equal(result.json_repaired,true);
 assert.equal(result.requires_human_approval,true);
});

test("reservation reconciles a D1 response error after the counter was committed",async()=>{
 const{env,state}=mockEnv({reserveErrorAt:2});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 assert.equal(state.aiCalls,5);
 assert.ok(state.updates.some(x=>x.sql.includes("status='completed'")));
});

test("reservation retries once when D1 failed before committing the counter",async()=>{
 const{env,state}=mockEnv({reserveErrorAt:2,reserveErrorBeforeCommit:true});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 assert.equal(state.aiCalls,5);
 assert.ok(state.updates.some(x=>x.sql.includes("status='completed'")));
});

test("unrecoverable reservation readback preserves partial control memory",async()=>{
 const{env,state}=mockEnv({reserveErrorAt:2,reserveReadbackError:true});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,false);
 assert.match(result.error,/reserve_topics:reservation_readback_failed/);
 assert.equal(result.memory_persisted,true);
 const failure=state.updates.find(x=>x.sql.includes("status='failed'"));
 assert.match(failure.values[0],/^reserve_topics:/);
 const memory=state.updates.find(x=>x.sql.includes("control_core_memory"));
 assert.ok(memory,"partial failed run should still persist long-term memory");
 assert.match(memory.values[1],/partial/);
});

test("orchestrator skips malformed stored event JSON and preserves an evidence gap",async()=>{
 const{env,state}=mockEnv({invalidEventPayload:true});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 const completed=state.updates.find(x=>x.sql.includes("status='completed'"));
 const report=JSON.parse(completed.values[0]);
 assert.equal(report.data_quality.invalid_event_payload_count,1);
 assert.ok(report.coordinator.evidence_gaps.some(x=>x.includes("invalid stored event payload")));
});

test("parser repairs trailing commas only outside JSON strings",()=>{
 const repaired=parseResult('{"status":"reviewed","findings":["fact",],"recommendations":[],"evidence_gaps":[],}');
 assert.equal(repaired.status,"reviewed");
 assert.deepEqual(repaired.findings,["fact"]);
 const literal=parseResult(JSON.stringify({status:"reviewed",findings:["literal ,} and ,] text"],recommendations:[],evidence_gaps:[]}));
 assert.equal(literal.status,"reviewed");
 assert.deepEqual(literal.findings,["literal ,} and ,] text"]);
});

test("parser extracts a balanced JSON object from surrounding text and ignores braces in strings",()=>{
 const wrapped='Result: {"status":"reviewed","findings":["brace } inside text"],"recommendations":[],"evidence_gaps":[]} End.';
 const result=parseResult(wrapped);
 assert.equal(result.status,"reviewed");
 assert.deepEqual(result.findings,["brace } inside text"]);
});

test("one bounded structural repair closes complete JSON containers and marks the result",()=>{
 const raw='{"status":"reviewed","findings":["verified"],"recommendations":[],"evidence_gaps":[]}';
 const truncated=raw.slice(0,-1);
 const result=parseResult(truncated);
 assert.equal(result.status,"reviewed");
 assert.equal(result.json_repaired,true);
 assert.deepEqual(result.findings,["verified"]);
});

test("bounded repair preserves partial schema as needs_evidence",()=>{
 const result=parseResult('{"status":"reviewed"');
 assert.equal(result.status,"needs_evidence");
 assert.equal(result.partial_schema,true);
 assert.equal(result.json_repaired,true);
});

test("bounded repair refuses an unfinished string or incomplete value",()=>{
 const unfinished=parseResult('{"status":"reviewed","findings":["unfinished');
 assert.equal(unfinished.status,"invalid_json");
 const missingValue=parseResult('{"status":');
 assert.equal(missingValue.status,"invalid_json");
});

test("bounded repair refuses mismatched containers",()=>{
 const result=parseResult('{"status":"reviewed","findings":[]]');
 assert.equal(result.status,"invalid_json");
});

test("truncated model JSON remains invalid and is never partially trusted",()=>{
 const result=parseResult('{"status":"reviewed","findings":["unfinished');
 assert.equal(result.status,"invalid_json");
 assert.equal(result.requires_human_approval,true);
});

test("model JSON with missing required fields is preserved as needs_evidence",()=>{
 const partial=parseResult('{"status":"reviewed"}');
 assert.equal(partial.status,"needs_evidence");
 assert.equal(partial.partial_schema,true);
 assert.equal(parseResult('{"status":"reviewed","findings":[],"recommendations":[],"evidence_gaps":[]}').status,"reviewed");
});

test("model statuses are normalized to the control-core status contract",()=>{
 const noData=parseResult(JSON.stringify({status:"no data",findings:["There is no verified topic demand."],recommendations:[],evidence_gaps:["No search-volume evidence."]}));
 assert.equal(noData.status,"needs_evidence");
 assert.equal(noData.evidence_gaps[0],"No search-volume evidence.");
 const monitor=parseResult(JSON.stringify({status:"monitor",findings:[],recommendations:[],evidence_gaps:[]}));
 assert.equal(monitor.status,"needs_evidence");
 assert.match(monitor.evidence_gaps[0],/needs additional evidence/);
 const unknown=parseResult(JSON.stringify({status:"observe",findings:[],recommendations:[],evidence_gaps:[]}));
 assert.equal(unknown.status,"needs_evidence");
 assert.match(unknown.evidence_gaps[0],/unsupported status/);
 const completed=parseResult(JSON.stringify({status:"completed",findings:[],recommendations:[],evidence_gaps:[]}));
 assert.equal(completed.status,"reviewed");
});

test("model output is bounded to one short item per array",()=>{
 const result=parseResult(JSON.stringify({status:"reviewed",findings:["first","second"],recommendations:["first","second"],evidence_gaps:["first","second"],evidence_gap_codes:["technical_seo_issue","unsupported_veterinary_claim"]}));
 assert.deepEqual(result.findings,["first"]);
 assert.deepEqual(result.recommendations,["first"]);
 assert.deepEqual(result.evidence_gaps,["first"]);
 assert.deepEqual(result.evidence_gap_codes,["technical_seo_issue"]);
});

test("model evidence gap codes are allowlisted and unknown values become other",()=>{
 const valid=parseResult(JSON.stringify({status:"needs_evidence",findings:[],recommendations:[],evidence_gaps:["A private explanation."],evidence_gap_codes:["missing_veterinary_citation"]}));
 assert.deepEqual(valid.evidence_gap_codes,["missing_veterinary_citation"]);
 const unknown=parseResult(JSON.stringify({status:"needs_evidence",findings:[],recommendations:[],evidence_gaps:["A private explanation."],evidence_gap_codes:["arbitrary-model-value"]}));
 assert.deepEqual(unknown.evidence_gap_codes,["other"]);
 const absent=parseResult(JSON.stringify({status:"reviewed",findings:[],recommendations:[],evidence_gaps:[]}));
 assert.deepEqual(absent.evidence_gap_codes,[]);
});

test("invalid specialist output is retained as an evidence gap and does not stop the daily cycle",async()=>{
 const valid=JSON.stringify({status:"reviewed",findings:[],recommendations:[],evidence_gaps:[]});
 const{env,state}=mockEnv({modelResponses:[valid,valid,valid,'{"status":"reviewed","findings":["unfinished',valid]});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 assert.equal(state.aiCalls,5);
 const completed=state.updates.find(x=>x.sql.includes("status='completed'"));
 assert.ok(completed);
 const report=JSON.parse(completed.values[0]);
 assert.equal(report.specialists["content-review"].status,"invalid_json");
 assert.equal(report.data_quality.degraded_specialist_count,1);
 assert.ok(report.coordinator.evidence_gaps.some(x=>x.includes("content-review")));
 assert.ok(state.updates.some(x=>x.sql.includes("control_core_memory")));
});

test("invalid coordinator output uses deterministic read-only aggregation",async()=>{
 const valid=JSON.stringify({status:"reviewed",findings:["Patikrintas faktas"],recommendations:["Peržiūrėti įrodymus"],evidence_gaps:[]});
 const{env,state}=mockEnv({modelResponses:[valid,valid,valid,valid,'{"status":"reviewed","findings":["unfinished']});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 assert.equal(state.aiCalls,5);
 const completed=state.updates.find(x=>x.sql.includes("status='completed'"));
 const report=JSON.parse(completed.values[0]);
 assert.equal(report.coordinator.status,"fallback");
 assert.ok(report.coordinator.findings.includes("analytics: Patikrintas faktas"));
 assert.ok(report.coordinator.evidence_gaps.some(x=>x.includes("deterministic aggregation")));
});

test("repeated invalid model outputs use deterministic fallback and persist evidence-aware memory",async()=>{
 const{env,state}=mockEnv({modelResponse:'{"status":"reviewed","findings":["unfinished'});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 assert.equal(result.ai_calls,4,"return the actual reserved call count when coordinator is skipped");
 assert.equal(state.aiCalls,4,"skip the coordinator call when no specialist produced usable evidence");
 const completed=state.updates.find(x=>x.sql.includes("status='completed'"));
 assert.ok(completed);
 const report=JSON.parse(completed.values[0]);
 assert.equal(report.ai_calls,4);
 assert.equal(report.coordinator.status,"fallback");
 assert.ok(Object.values(report.specialists).every(item=>item.status==="invalid_json"));
 assert.ok(report.coordinator.evidence_gaps.length>0);
 assert.ok(state.updates.some(x=>x.sql.includes("control_core_memory")));
 assert.equal(state.updates.some(x=>x.sql.includes("status='failed'")),false);
});

test("Workers AI receives enough output budget for the complete JSON response",async()=>{
 let received;
 const env={AI:{run:async(model,options)=>{received={model,options};return{response:JSON.stringify({status:"reviewed",findings:[],recommendations:[],evidence_gaps:[]})};}}};
 const result=await callModel(env,"Return only compact JSON.","bounded test input");
 assert.equal(result.status,"reviewed");
 assert.equal(received.model,"@cf/openai/gpt-oss-20b");
 assert.equal(received.options.max_output_tokens,1024);
 assert.equal(received.options.reasoning.effort,"low");
});


test("agent cron uses Cloudflare scheduledTime even when invocation is delayed",()=>{
 const controller={cron:"20 10,11 * * *",scheduledTime:Date.parse("2026-11-14T11:20:00.000Z")};
 assert.equal(isAgentScheduledEvent(controller),true);
});
test("agent cron ignores the old 10:20 Vilnius winter trigger",()=>{
 const controller={cron:"20 10,11 * * *",scheduledTime:Date.parse("2026-11-14T08:20:00.000Z")};
 assert.equal(isAgentScheduledEvent(controller),false);
});
test("agent cron ignores heartbeat events and missing scheduled timestamps",()=>{
 assert.equal(isAgentScheduledEvent({cron:"*/15 * * * *",scheduledTime:Date.parse("2026-11-14T11:20:00.000Z")}),false);
 assert.equal(isAgentScheduledEvent({cron:"20 10,11 * * *"}),false);
});


test("model prompt constrains JSON size to reduce truncated specialist responses",async()=>{let prompt="";const env={AI:{run:async(model,options)=>{prompt=options.input[0].content;return{response:JSON.stringify({status:"reviewed",findings:[],recommendations:[],evidence_gaps:[]})};}}};await callModel(env,"Base role.","Short input");assert.match(prompt,/vieną JSON objektą be Markdown/);assert.match(prompt,/status \(tiksliai „reviewed“ arba „needs_evidence“\)/);assert.match(prompt,/daugiausia po 1 trumpą įrašą/);assert.match(prompt,/evidence_gap_codes/);assert.match(prompt,/missing_veterinary_citation/);assert.match(prompt,/iki 120 simbolių/);});


test("heartbeat catch-up opens at 13:20 Vilnius in both winter and summer", () => {
 const winter = { cron: "*/15 * * * *", scheduledTime: Date.parse("2026-11-14T11:30:00.000Z") };
 const summer = { cron: "*/15 * * * *", scheduledTime: Date.parse("2026-06-14T10:30:00.000Z") };
 const before = { cron: "*/15 * * * *", scheduledTime: Date.parse("2026-11-14T11:15:00.000Z") };
 assert.equal(isAgentCatchUpEvent(winter), true);
 assert.equal(isAgentCatchUpEvent(summer), true);
 assert.equal(isAgentCatchUpEvent(before), false);
 assert.equal(isAgentCatchUpEvent({ cron: "20 10,11 * * *", scheduledTime: winter.scheduledTime }), false);
});

test("daily orchestration waits for all four verified same-day snapshots", async () => {
 const controller = { cron: "*/15 * * * *", scheduledTime: Date.parse("2026-11-15T11:30:00.000Z") };
 const makeEnv = ({existingRun=null,rows=[]}={}) => ({
  DB: { prepare(sql) {
   return {
    bind(kind) { return {
     first: async () => sql.includes("FROM agent_runs") ? existingRun : null,
     all: async () => ({results: rows.filter(row => row.kind === kind)}),
    }; },
   };
  } },
 });
 const suiteProvenance = {
  source_event: "schedule",
  source_workflow_id: "418322987",
  source_run_id: "suite-today",
  source_run_created_at: "2026-11-15T11:24:00.000Z",
 };
 const ccProvenance = {
  source_event: "workflow_run",
  source_trigger_event: "workflow_run",
  source_workflow_id: "416336983",
  source_run_id: "cc-today",
  source_run_created_at: "2026-11-15T11:27:00.000Z",
 };
 const rows = [
  {kind:"analytics_snapshot",created_at:"2026-11-15T11:25:00.000Z",payload_json:JSON.stringify({run_id:"suite-today",provenance:suiteProvenance})},
  {kind:"topic_snapshot",created_at:"2026-11-15T11:25:30.000Z",payload_json:JSON.stringify({run_id:"suite-today",provenance:suiteProvenance})},
  {kind:"control_center_snapshot",created_at:"2026-11-15T11:28:00.000Z",payload_json:JSON.stringify({run_id:"cc-today",provenance:ccProvenance})},
  {kind:"recommendation_snapshot",created_at:"2026-11-15T11:28:01.000Z",payload_json:JSON.stringify({run_id:"cc-today",provenance:ccProvenance})},
 ];
 const complete = makeEnv({rows});
 const missingControl = makeEnv({rows:rows.filter(row => row.kind !== "control_center_snapshot")});
 const missingRecommendation = makeEnv({rows:rows.filter(row => row.kind !== "recommendation_snapshot")});
 const mismatchedControlRun = rows.map(row => row.kind === "recommendation_snapshot"
  ? {...row,payload_json:JSON.stringify({run_id:"different-cc",provenance:{...ccProvenance,source_run_id:"different-cc"}})}
  : row);
 const mismatchedPair = makeEnv({rows:mismatchedControlRun});
 const none = makeEnv();
 assert.equal(await shouldRunAgentOrchestration(complete,controller), true);
 assert.equal(await shouldRunAgentOrchestration(missingControl,controller), false);
 assert.equal(await shouldRunAgentOrchestration(missingRecommendation,controller), false);
 assert.equal(await shouldRunAgentOrchestration(mismatchedPair,controller), false);
 assert.equal(await shouldRunAgentOrchestration(none,controller), false);
});

test("Control Center evidence requires trusted same-day provenance", () => {
 const good = {
  kind:"control_center_snapshot",
  created_at:"2026-11-15T11:28:00.000Z",
  payload:{
   run_id:"cc-today",
   provenance:{
    source_event:"workflow_run",source_trigger_event:"workflow_run",
    source_workflow_id:"416336983",source_run_id:"cc-today",
    source_run_created_at:"2026-11-15T11:27:00.000Z",
   },
  },
 };
 const cutoff = Date.parse("2026-11-15T11:30:00.000Z");
 assert.equal(isEligibleControlCenterSnapshot(good,"2026-11-15",cutoff),true);
 const fallback = {
  ...good,
  payload: {
   run_id:"cc-today",
   provenance:{
    source_event:"owner_bridge_fallback",source_trigger_event:"workflow_dispatch",
    source_workflow_id:"416336983",source_run_id:"cc-today",
    source_run_created_at:"2026-11-15T11:27:00.000Z",
    owner_approved_fallback:true,owner_actor:"Pershore",
    owner_bridge_run_id:"123456",owner_bridge_comment_id:"987654",
   },
  },
 };
 assert.equal(isEligibleControlCenterSnapshot(fallback,"2026-11-15",cutoff),true);
 const incompleteFallback = {...fallback,payload:{...fallback.payload,provenance:{...fallback.payload.provenance,owner_bridge_comment_id:""}}};
 assert.equal(isEligibleControlCenterSnapshot(incompleteFallback,"2026-11-15",cutoff),false);
 const reject = (changes,day="2026-11-15",time=cutoff) => isEligibleControlCenterSnapshot({
  ...good,...changes,payload:{...good.payload,...changes.payload,
   provenance:{...good.payload.provenance,...(changes.payload?.provenance||{})}},
 } ,day,time);
 assert.equal(reject({payload:{provenance:{source_workflow_id:"999"}}}),false);
 assert.equal(reject({payload:{provenance:{source_event:"workflow_dispatch"}}}),false);
 assert.equal(reject({payload:{provenance:{source_run_id:"other"}}}),false);
 assert.equal(reject({created_at:"2026-11-15T11:26:00.000Z"}),false);
 assert.equal(reject({}, "2026-11-14"),false);
 assert.equal(reject({}, "2026-11-15", Date.parse("2026-11-15T11:26:00.000Z")),false);
});

test("daily orchestration never starts a second time after a run was reserved", async () => {
 const controller = { cron: "20 10,11 * * *", scheduledTime: Date.parse("2026-11-15T11:20:00.000Z") };
 const env = {
  DB: { prepare() { return { bind() { return {
   first: async () => ({run_date:"2026-11-15"}),
   all: async () => { throw new Error("snapshot lookup should not run after an existing daily run"); },
  }; } }; } },
 };
 assert.equal(await shouldRunAgentOrchestration(env,controller), false);
});


test("source selection uses scheduled analytics/topic snapshots and excludes newer manual rows",async()=>{
 const rows=[];
 for(let i=0;i<18;i++) {
  const stamp=new Date(Date.parse("2026-11-17T11:50:00.000Z")+i*1000).toISOString();
  const ccRunId="cc-"+i;
  const ccProvenance={source_event:"workflow_run",source_trigger_event:"workflow_run",source_workflow_id:"416336983",source_run_id:ccRunId,source_run_created_at:"2026-11-17T11:48:00.000Z"};
  rows.push({kind:"control_center_snapshot",created_at:stamp,payload_json:JSON.stringify({run_id:ccRunId,provenance:ccProvenance})});
  rows.push({kind:"recommendation_snapshot",created_at:stamp,payload_json:JSON.stringify({run_id:ccRunId,provenance:ccProvenance})});
 }
 const provenance=(runId,sourceEvent="schedule",createdAt="2026-11-17T11:48:00.000Z")=>({
  source_event:sourceEvent,source_workflow_id:"418322987",source_run_id:runId,source_run_created_at:createdAt,
 });
 rows.push({kind:"analytics_snapshot",created_at:"2026-11-17T11:49:00.000Z",payload_json:JSON.stringify({run_id:"analytics-scheduled",provenance:provenance("analytics-scheduled")})});
 rows.push({kind:"analytics_snapshot",created_at:"2026-11-17T11:49:23.651Z",payload_json:JSON.stringify({run_id:"analytics-manual",provenance:provenance("analytics-manual","workflow_dispatch")})});
 rows.push({kind:"topic_snapshot",created_at:"2026-11-17T11:49:24.352Z",payload_json:JSON.stringify({run_id:"topics-scheduled",provenance:provenance("topics-scheduled")})});
 const queried=[];
 const env={DB:{prepare(sql){assert.match(sql,/WHERE kind = \? AND created_at <= \?/);return{bind(kind,cutoff){queried.push(kind);return{all:async()=>({results:rows.filter(row=>row.kind===kind&&row.created_at<=cutoff).sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,100)})};}};}}};
 const data=await getEvents(env,"2026-11-17",new Date("2026-11-17T11:55:00.000Z"));
 assert.deepEqual(queried,["analytics_snapshot","topic_snapshot","control_center_snapshot","recommendation_snapshot"]);
 assert.deepEqual(data.events.map(row=>row.kind),["analytics_snapshot","topic_snapshot","control_center_snapshot","recommendation_snapshot"]);
 assert.equal(data.events[0].payload.run_id,"analytics-scheduled");
 assert.equal(data.events[1].payload.run_id,"topics-scheduled");
 assert.deepEqual(data.missingKinds,[]);
 assert.deepEqual(data.staleKinds,[]);
 assert.equal(data.invalidPayloadCount,0);
});

test("source selection excludes stale evidence and reports the stale kind",async()=>{
 const env={DB:{prepare(){return{bind(kind){return{all:async()=>({results:kind==="analytics_snapshot"?[{kind,created_at:"2026-11-16T11:49:23.651Z",payload_json:"{}"}]:[]})};}};}}};
 const data=await getEvents(env,"2026-11-17");
 assert.equal(data.events.length,0);
 assert.ok(data.staleKinds.includes("analytics_snapshot"));
 assert.ok(data.missingKinds.includes("topic_snapshot"));
});

test("coordinator evidence gaps are preserved when specialists also need evidence",async()=>{
 const specialist=(name)=>JSON.stringify({status:"needs_evidence",findings:[],recommendations:[],evidence_gaps:[name+" source evidence is incomplete."]});
 const responses=[specialist("analytics"),specialist("topics"),specialist("technical SEO"),specialist("content"),JSON.stringify({status:"needs_evidence",findings:[],recommendations:[],evidence_gaps:["Cross-specialist evidence conflict requires review."]})];
 const{env,state}=mockEnv({modelResponses:responses});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 const completed=state.updates.find(x=>x.sql.includes("status='completed'"));
 const report=JSON.parse(completed.values[0]);
 assert.ok(report.coordinator.evidence_gaps.includes("Cross-specialist evidence conflict requires review."));
 assert.ok(report.control_decision.evidence_gaps.some(x=>x.includes("Cross-specialist evidence conflict")));
});

test("only same-day successful Daily-suite schedule provenance can unlock an AI cycle", () => {
 const good = {
  kind: "analytics_snapshot",
  created_at: "2026-11-16T15:40:00.000Z",
  payload: {
   run_id: "suite-123",
   provenance: {
    source_event: "schedule",
    source_workflow_id: "418322987",
    source_run_id: "suite-123",
    source_run_created_at: "2026-11-16T15:34:13.000Z",
   },
  },
 };
 const cutoff = Date.parse("2026-11-16T15:45:00.000Z");
 assert.equal(isEligibleScheduledDailySuiteSnapshot(good, "2026-11-16", cutoff), true);
 const reject = (changes, day = "2026-11-16", time = cutoff) =>
  isEligibleScheduledDailySuiteSnapshot({
   ...good,
   ...changes,
   payload: { ...good.payload, ...changes.payload,
    provenance: { ...good.payload.provenance, ...(changes.payload?.provenance || {}) } },
  }, day, time);
 assert.equal(reject({payload:{provenance:{source_event:"push"}}}), false);
 assert.equal(reject({payload:{provenance:{source_event:"workflow_dispatch"}}}), false);
 assert.equal(reject({payload:{provenance:{source_workflow_id:"999"}}}), false);
 assert.equal(reject({payload:{provenance:{source_run_id:"other"}}}), false);
 assert.equal(reject({payload:{provenance:{source_run_created_at:"2026-11-15T15:34:13.000Z"}}}), false);
 assert.equal(reject({created_at:"2026-11-16T15:30:00.000Z"}), false);
 assert.equal(reject({}, "2026-11-15"), false);
 assert.equal(reject({}, "2026-11-16", Date.parse("2026-11-16T15:30:00.000Z")), false);
 assert.equal(isEligibleScheduledDailySuiteSnapshot({...good,payload_json:"{bad",payload:undefined},"2026-11-16",cutoff), false);
});

test("model JSON with missing required fields is preserved as needs_evidence",()=>{
 const partial=parseResult('{"status":"reviewed","findings":["A bounded finding"],"recommendations":[]}');
 assert.equal(partial.status,"needs_evidence");
 assert.equal(partial.partial_schema,true);
 assert.deepEqual(partial.findings,["A bounded finding"]);
 assert.match(partial.evidence_gaps[0],/evidence_gaps/);
 assert.equal(partial.requires_human_approval,true);
});

test("model JSON with non-string array items is never marked reviewed",()=>{
 const partial=parseResult(JSON.stringify({
  status:"reviewed",
  findings:["Valid bounded finding",{unexpected:"object"}],
  recommendations:[42],
  evidence_gaps:[false],
 }));
 assert.equal(partial.status,"needs_evidence");
 assert.equal(partial.partial_schema,true);
 assert.deepEqual(partial.findings,["Valid bounded finding"]);
 assert.deepEqual(partial.recommendations,[]);
 assert.match(partial.evidence_gaps[0],/recommendations, evidence_gaps/);
});

test("content review preserves substantive paragraphs, page path, full veterinary sources and disclaimer",()=>{
 const intro="Trumpa įžanga apie augintinio priežiūrą. ".repeat(20);
 const middle="Išsamus straipsnio tekstas apie simptomus, skubios pagalbos požymius ir saugius veiksmus. ".repeat(20);
 const html="<nav>NAVIGATION_NOISE</nav><main><h1>Katės sveikatos vadovas</h1><p>"+intro+"</p><h2>Skubios pagalbos požymiai</h2><p>"+middle+"</p><h2>Patikimi šaltiniai</h2><ul><li><a href='https://www.vet.cornell.edu/health'>Cornell Veterinary Medicine</a></li><li><a href='https://www.acvs.org/small-animal/'>American College of Veterinary Surgeons</a></li></ul><p>Šis straipsnis nepakeičia veterinarijos gydytojo apžiūros.</p></main><section>COOKIE_BANNER_NOISE</section>";
 const evidence=extractContentReviewEvidence(html,"/articles/kate-negali-pasislapinti-skubi-pagalba.html");
 assert.ok(evidence.length<=1300);
 assert.match(evidence,/kate-negali-pasislapinti-skubi-pagalba/);
 assert.match(evidence,/Katės sveikatos vadovas/);
 assert.match(evidence,/Skubios pagalbos požymiai/);
 assert.match(evidence,/Turinio ištraukos:.*Išsamus straipsnio tekstas/);
 assert.match(evidence,/Cornell Veterinary Medicine/);
 assert.match(evidence,/https:\/\/www\.vet\.cornell\.edu\/health/);
 assert.match(evidence,/American College of Veterinary Surgeons/);
 assert.match(evidence,/nepakeičia veterinarijos gydytojo apžiūros/);
 assert.doesNotMatch(evidence,/NAVIGATION_NOISE|COOKIE_BANNER_NOISE/);
});

test("four content-review summaries fit the existing model input budget",()=>{
 const headings=Array.from({length:20},(_,i)=>"<h2>Ilgas skyriaus pavadinimas "+i+" apie augintinio sveikatos požymius</h2>").join("");
 const sources=Array.from({length:4},(_,i)=>"<a href='https://source"+i+".example.org/veterinary'>Veterinarinės medicinos šaltinis "+i+"</a>").join("");
 const html="<main><h1>Gyvūno priežiūra</h1><p>"+"Įžanginis tekstas apie augintinio sveikatą. ".repeat(40)+"</p>"+headings+"<p>"+"Turinio dalis apie simptomus, rizikas ir saugius veiksmus. ".repeat(100)+"</p>"+sources+"<p>Informacija nepakeičia veterinaro apžiūros.</p></main>";
 const publicPages=Array.from({length:4},(_,i)=>({path:"/articles/guide-"+i+".html",status:200,text:extractContentReviewEvidence(html,"/articles/guide-"+i+".html")}));
 const input=JSON.stringify({task:"Peržiūrėk viešų puslapių tekstą ir struktūrą.",source:{expected_run_date:"2026-12-02",evidence_status:"available",requested_pages:4,available_pages:4,unavailable_pages:[],public_pages:publicPages}});
 assert.ok(input.length<=6000);
 assert.ok(publicPages.every(page=>page.text.length<=1300));
});

test("partial content-review schema is counted as degraded without discarding other specialist results",async()=>{
 const valid=JSON.stringify({status:"reviewed",findings:[],recommendations:[],evidence_gaps:[]});
 const partial='{"status":"reviewed","findings":["Bounded finding"],"recommendations":[]}';
 const{env,state}=mockEnv({modelResponder:options=>options.input?.some(item=>typeof item.content==="string"&&item.content.includes("Peržiūrėk viešų puslapių tekstą ir struktūrą."))?partial:valid});
 const result=await runAgentOrchestration(env);
 assert.equal(result.completed,true);
 assert.equal(result.ai_calls,5);
 const completed=state.updates.find(x=>x.sql.includes("status='completed'"));
 const report=JSON.parse(completed.values[0]);
 const specialist=report.specialists["content-review"];
 assert.equal(specialist.status,"needs_evidence");
 assert.equal(specialist.partial_schema,true);
 assert.match(specialist.evidence_gaps[0],/evidence_gaps/);
 assert.equal(report.data_quality.partial_schema_specialist_count,1);
 assert.equal(report.data_quality.degraded_specialist_count,1);
 assert.ok(report.coordinator.evidence_gaps.some(x=>x.includes("content-review")));
});

