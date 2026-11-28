import { useEffect, useRef, useState } from "react";
import { VirtualHandController, VIRTUAL_APPS } from "../dms/virtualHand.js";
import {HAND_ACTIONS} from "../dms/handControl.js";

const APPS = {maps:["↗","Bản đồ"], music:["♫","Nhạc"], phonecall:["☎","Điện thoại"]};

export default function VirtualHandScreen({hand, handsRef, getContext, active}) {
  const latest=useRef(null), machine=useRef(new VirtualHandController());
  const [view,setView]=useState({state:"HAND DETECTED",pointer:null});
  useEffect(()=>{latest.current={hand,handsRef,getContext,active};});
  useEffect(()=>{
    const controller=machine.current;
    const timer=setInterval(()=>{
      const v=latest.current; if(!v?.hand)return;
      const now=performance.now(),context=JSON.stringify(v.getContext()),gesture=v.hand.gesture;
      const next=controller.update({observation:v.handsRef?.current, context,
        now,enabled:v.active && v.hand.settings.enabled && v.hand.settings.tracking,
        qualified:gesture?.context===context && Number.isFinite(gesture.timestampMs) && gesture.timestampMs<=now && now-gesture.timestampMs<=750 &&
          Number.isFinite(gesture.prob) && gesture.prob>=v.hand.settings.minConfidence && gesture.prob<=1 && Boolean(HAND_ACTIONS[gesture.label]),
        open:v.hand.menuOpen,gain:v.hand.settings.sensitivity,cooldownMs:v.hand.settings.cooldownMs});
      if(next.action)v.hand.manualAction(next.action);
      setView(next);
    },100);
    return ()=>{clearInterval(timer);controller.reset();};
  },[]);
  if(!hand?.menuOpen || !active || !hand.settings.enabled || !hand.settings.tracking)return null;
  return <section className="virtual-hand-screen" data-testid="virtual-hand-screen" aria-label="Virtual hand controls">
    <header><span className="eyebrow">VIRTUAL HAND SCREEN</span><button onClick={()=>hand.manualAction("close_menu")} aria-label="Đóng màn hình tay">×</button></header>
    <p role="status">{view.state}</p>
    <div className="virtual-hand-surface" data-testid="virtual-hand-surface">
      {VIRTUAL_APPS.map(key=><button key={key} className={view.hover===key?"hand-hover":""}
        data-testid={`virtual-${key}`} onClick={()=>hand.manualAction(key)}>
        <span aria-hidden="true">{APPS[key][0]}</span>{APPS[key][1]}
        <i style={{width:`${view.hover===key ? (view.progress || 0)*100 : 0}%`}} />
      </button>)}
      {view.pointer && <i className="virtual-hand-pointer" data-testid="hand-pointer" style={{left:`${view.pointer.x*100}%`,top:`${view.pointer.y*100}%`}} />}
    </div>
    <small>Giữ con trỏ trên nút ≥0,6s rồi chụm ngón cái–trỏ để chọn. Hạ tay để đóng. Chỉ điều khiển demo.</small>
    <p aria-live="polite" data-testid="virtual-action" data-action={hand.lastAction?.action || ""}>{hand.lastAction && APPS[hand.lastAction.action] ? `ACTION COMPLETED · ${APPS[hand.lastAction.action][1]} demo` : "GESTURE RECOGNIZED · open"}</p>
  </section>;
}
