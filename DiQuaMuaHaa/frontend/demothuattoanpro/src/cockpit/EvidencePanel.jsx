import {useEffect,useRef,useState} from 'react';
import {AlertEvidenceManager} from '../dms/alertEvidence.js';
import {useLocale} from './useLocale.js';
const LABELS={PROLONGED_EYE_CLOSURE:'closure',SUSTAINED_PARTIAL_CLOSURE:'partial',HIGH_PERCLOS:'perclos',YAWNING:'yawn',DISTRACTED:'headAway',
  OBSERVATION_UNAVAILABLE:'observationUnavailable',IDENTITY_UNVERIFIED:'identityUnverified',PHONE_DISTRACTION:'phone'};
export default function EvidencePanel({runtime}){
  const {t}=useLocale(),latest=useRef(runtime),manager=useRef(new AlertEvidenceManager()),[state,setState]=useState({active:[],history:[]});
  latest.current=runtime;
  useEffect(()=>{const tick=()=>setState(manager.current.update(latest.current,performance.now()));tick();const timer=setInterval(tick,250);return()=>clearInterval(timer);},[]);
  const evidence=state.evidence;
  return <section className="cockpit-card v7-evidence" data-testid="fatigue-evidence"><div className="card-label">{t('evidence')}<span>{evidence?.state || 'UNKNOWN'}</span></div>
    <p>{t('noScore')}</p><dl><div><dt>{t('observed')}</dt><dd>{evidence?.observedSeconds ?? 'UNKNOWN'} / {evidence?.windowSeconds ?? 'UNKNOWN'} s</dd></div>
      <div><dt>{t('calibrated')}</dt><dd>{t(evidence?.calibrated?'ready':'unknown')}</dd></div></dl>
    {state.active.map(alert=><article className={`v7-alert tier-${alert.severity.toLowerCase()}`} key={alert.id} data-alert-type={alert.type}>
      <span>{t(`tier${alert.severity}`)}</span><strong>{t(LABELS[alert.type] || 'unknown')}</strong>
      <small>{alert.source} · {alert.quality}</small>
      <button className="button-secondary" disabled={alert.acknowledged} onClick={()=>{manager.current.acknowledge(alert.id);setState(manager.current.state(evidence));}}>{alert.acknowledged?'✓':'OK'}</button>
    </article>)}
    {!!state.active.length && <small>{t('ackNote')}</small>}
    {!!state.history.length && <details><summary>{t('recentAlerts')} · {state.history.length}</summary><small>{t('memoryOnly')}</small>
      {state.history.slice(0,5).map(alert=><p key={alert.id}>{t(LABELS[alert.type] || 'unknown')} · {t('resolved')} · {Math.max(0,(alert.resolvedAt-alert.timestamp)/1000).toFixed(1)} s</p>)}
    </details>}
  </section>;
}
