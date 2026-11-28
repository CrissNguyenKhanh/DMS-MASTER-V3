export const SESSION_ALERT_TYPES=Object.freeze([
  'drowsy','yawning','distraction','phone','smoking','high_risk','identity_lock','landmark_risk','other',
]);
export function serverDate(value){
  if(typeof value!=='string' || value.length>40 || !/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/.test(value))return null;
  const [year,month,day]=value.slice(0,10).split('-').map(Number);
  const calendar=new Date(Date.UTC(year,month-1,day));
  if(calendar.getUTCFullYear()!==year || calendar.getUTCMonth()!==month-1 || calendar.getUTCDate()!==day)return null;
  const iso=value.replace(' ','T'),stamp=Date.parse(/[Zz]|[+-]\d{2}:\d{2}$/.test(iso)?iso:iso+'Z');
  return Number.isFinite(stamp)?stamp:null;
}
export function normalizeSession(item){
  if(!item || !Number.isSafeInteger(item.session_id) || item.session_id<=0)return null;
  const alerts={};
  for(const key of SESSION_ALERT_TYPES){const n=item.alerts?.[key];if(Number.isSafeInteger(n) && n>=0)alerts[key]=n;}
  const started=serverDate(item.started_at),ended=serverDate(item.ended_at);
  return {id:item.session_id,started,ended,status:item.ended_at?'ENDED':'OPEN',alerts,
    durationSeconds:started!==null && ended!==null && ended>=started?(ended-started)/1000:null};
}
export function filterSessions(items,{query='',status='ALL'}={}){
  const text=query.trim().toLowerCase();
  return items.filter(v=>(status==='ALL' || v.status===status) && (!text ||
    `${v.id} ${v.started!==null?new Date(v.started).toISOString():''}`.toLowerCase().includes(text)));
}
export function sessionSummary(items){
  const alerts={},days={};let duration=0,knownDurations=0;
  for(const row of items){
    if(row.durationSeconds!==null){duration+=row.durationSeconds;knownDurations++;}
    for(const [type,n] of Object.entries(row.alerts))alerts[type]=(alerts[type] || 0)+n;
    if(row.started!==null && Object.keys(row.alerts).length){const day=new Date(row.started).toISOString().slice(0,10);days[day]=(days[day] || 0)+Object.values(row.alerts).reduce((a,b)=>a+b,0);}
  }
  return {sessions:items.length,ended:items.filter(v=>v.status==='ENDED').length,durationSeconds:knownDurations?duration:null,
    knownDurations,alerts,days,coverage:null,safetyScore:null};
}
export function csvCell(value){
  const text=value===null || value===undefined?'':String(value);
  const safe=/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)?"'"+text:text;
  return '"'+safe.replaceAll('"','""')+'"';
}
export function sessionsCsv(items){
  const columns=['session','started_utc','ended_utc','duration_seconds',...SESSION_ALERT_TYPES];
  const rows=items.map(row=>[row.id,row.started!==null?new Date(row.started).toISOString():null,row.ended!==null?new Date(row.ended).toISOString():null,
    row.durationSeconds,...SESSION_ALERT_TYPES.map(type=>row.alerts[type] ?? null)]);
  return '\uFEFF'+[columns,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
