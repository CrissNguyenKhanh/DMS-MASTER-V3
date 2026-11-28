import {useEffect,useMemo,useRef,useState} from 'react';
import {dmsAuthHeaders} from '../utils/authApi.js';
import {requestIdentityJson} from '../utils/identityEnrollmentApi.js';
import {normalizeSession,filterSessions,sessionSummary,sessionsCsv} from './sessionReport.js';
import {useLocale} from './useLocale.js';
export default function SessionReports({apiBase,driverId,onAuthExpired,view='sessions'}){
  const {t,localeTag}=useLocale(),[retry,setRetry]=useState(0),[query,setQuery]=useState(''),[status,setStatus]=useState('ALL');
  const [result,setResult]=useState({state:'LOADING',items:[]}),[detail,setDetail]=useState(null),requestRef=useRef(null);
  useEffect(()=>{
    const abort=new AbortController();setResult({state:'LOADING',items:[]});setDetail(null);setQuery('');
    const query=new URLSearchParams({limit:'100',driver_id:String(driverId)});
    void requestIdentityJson(`${apiBase}/api/driving/sessions?${query}`,{headers:dmsAuthHeaders()},{signal:abort.signal,timeoutMs:5000})
      .then(response=>{
        if(abort.signal.aborted)return;
        if(response.status===401 || response.status===403 && response.data?.code==='auth_session_required'){onAuthExpired();return;}
        setResult(response.ok && Array.isArray(response.data?.sessions)?{state:'READY',items:response.data.sessions.map(normalizeSession).filter(Boolean)}:{state:'UNAVAILABLE',items:[]});
      }).catch(()=>{if(!abort.signal.aborted)setResult({state:'UNAVAILABLE',items:[]});});
    return()=>{abort.abort();requestRef.current?.abort();};
  },[apiBase,driverId,onAuthExpired,retry]);
  const filtered=useMemo(()=>filterSessions(result.items,{query,status}),[result.items,query,status]);
  const summary=useMemo(()=>sessionSummary(filtered),[filtered]);
  const date=stamp=>stamp===null?'UNKNOWN':new Intl.DateTimeFormat(localeTag,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(stamp)+' UTC';
  async function inspect(id){
    requestRef.current?.abort();const abort=new AbortController();requestRef.current=abort;setDetail({state:'LOADING'});
    try{
      const response=await requestIdentityJson(`${apiBase}/api/driving/session/${id}`,{headers:dmsAuthHeaders()},{signal:abort.signal,timeoutMs:5000});
      if(abort.signal.aborted)return;
      if(response.status===401){onAuthExpired();return;}
      const item=response.ok && normalizeSession(response.data);setDetail(item?{state:'READY',item}:{state:'UNAVAILABLE'});
    }catch{if(!abort.signal.aborted)setDetail({state:'UNAVAILABLE'});}
  }
  function exportCsv(){
    const url=URL.createObjectURL(new Blob([sessionsCsv(filtered)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
    a.href=url;a.download='dms-session-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="cockpit-card v7-history" data-testid="v7-reports"><h2>{t(view)}</h2>
    {result.state==='LOADING' && <p role="status">{t('loading')}</p>}
    {result.state==='UNAVAILABLE' && <p role="status">{t('historyUnavailable')}</p>}
    {result.state==='READY' && <>
      <div className="v7-report-filters"><label>{t('search')}<input aria-label={t('search')} value={query} onChange={e=>setQuery(e.target.value)} /></label>
        <label>{t('filter')}<select aria-label={t('filter')} value={status} onChange={e=>setStatus(e.target.value)}>{[['ALL','all'],['ENDED','completed'],['OPEN','openSession']].map(([v,k])=><option key={v} value={v}>{t(k)}</option>)}</select></label></div>
      {view==='analytics' && <div data-testid="session-analytics" className="v7-analytics"><div><span>{t('sessions')}</span><strong>{summary.sessions}</strong></div>
        <div><span>{t('durationKnown')}</span><strong>{summary.durationSeconds===null?'UNKNOWN':`${(summary.durationSeconds/60).toFixed(1)} min`}</strong></div>
        <div><span>{t('confirmedCounts')}</span><strong>{Object.keys(summary.alerts).length?Object.values(summary.alerts).reduce((a,b)=>a+b,0):'UNKNOWN'}</strong></div><p>{t('qualityUnknown')}</p>
        {Object.entries(summary.days).sort(([a],[b])=>a.localeCompare(b)).map(([day,n])=><p key={day}><time>{day}</time> · {n} {t('savedAlerts')}</p>)}
      </div>}
      {filtered.length?<div className="session-history-table"><table><thead><tr><th>{t('session')}</th><th>{t('started')}</th><th>{t('filter')}</th><th>{t('savedAlerts')}</th><th>{t('detail')}</th></tr></thead><tbody>
        {filtered.map(item=><tr key={item.id}><td>#{item.id}</td><td>{date(item.started)}</td><td>{t(item.status==='ENDED'?'completed':'openSession')}</td><td>{Object.entries(item.alerts).map(([kind,n])=>`${kind}: ${n}`).join(' · ') || 'UNKNOWN'}</td><td><button className="button-secondary" onClick={()=>inspect(item.id)}>{t('detail')} #{item.id}</button></td></tr>)}
      </tbody></table></div>:<p>{t('empty')}</p>}
      <div className="v7-actions"><button className="button-secondary" disabled={!filtered.length} onClick={exportCsv}>{t('exportCsv')}</button><button className="button-secondary" disabled={!filtered.length} onClick={()=>window.print()}>{t('print')}</button></div>
      <small>{t('recentOnly',{count:result.items.length})}</small><small>{t('reportPrivacy')}</small><p>{t('noQualityHistory')}</p>
    </>}
    {detail && <section aria-live="polite" className="v7-session-detail" data-testid="session-detail"><h3>{t('detail')}</h3>
      {detail.state==='READY'?<><p>#{detail.item.id} · {date(detail.item.started)} → {date(detail.item.ended)}</p><p>{Object.entries(detail.item.alerts).map(([k,n])=>`${k}: ${n}`).join(' · ') || 'UNKNOWN'}</p><small>{t('noQualityHistory')}</small></>:<p>{t(detail.state==='LOADING'?'loading':'unavailable')}</p>}
    </section>}
    <button className="button-secondary" onClick={()=>setRetry(n=>n+1)}>{t('loadHistory')}</button>
  </section>;
}
