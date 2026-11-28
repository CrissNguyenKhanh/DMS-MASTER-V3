const ACTION_NAMES={open_menu:"Mở menu",close_menu:"Đóng menu",maps:"Bản đồ demo",music:"Nhạc demo",phonecall:"Gọi điện demo"};
export default function HandControlPanel({hand,active,allowed=true,lowPower=false}){
  if(!hand) return null;
  const update=(key,value)=>hand.updateSettings(current=>({...current,[key]:value}));
  return <details className="cockpit-card vision-panel" data-testid="hand-control-panel">
    <summary>HAND GESTURE CONTROL · {hand.settings.enabled ? hand.gesture?.label || "UNKNOWN" : "Control OFF"}</summary>
    <p>{hand.state} · {hand.hands.map(h=>h.handedness).join(" / ") || "Chưa có tay rõ"}</p>
    <p>Hands: {hand.modelState || "initializing"} · {(hand.fps || 0).toFixed(1)} results/s (3s)</p>
    <p>Gesture: <strong>{hand.gesture?.label || "UNKNOWN"}</strong> · {Number.isFinite(hand.gesture?.prob) ? `${(hand.gesture.prob*100).toFixed(0)}%` : "Chưa có confidence"}</p>
    <p>Handedness score: {hand.hands.map(h=>Number.isFinite(h.handednessScore) ? h.handednessScore.toFixed(2) : "—").join(" / ") || "—"} (không phải tracking confidence)</p>
    <label><input type="checkbox" disabled={lowPower} checked={hand.settings.tracking} onChange={e=>update("tracking",e.target.checked)} /> Hand tracking</label>
    <label><input type="checkbox" disabled={!allowed} checked={hand.settings.enabled} onChange={e=>update("enabled",e.target.checked)} /> Enable Hand Control</label>
    <label>Sensitivity <input aria-label="Hand pointer sensitivity" type="range" min="0.6" max="1.8" step="0.1" value={hand.settings.sensitivity} onChange={e=>update("sensitivity",Number(e.target.value))} />{hand.settings.sensitivity.toFixed(1)}</label>
    <p>HAND DETECTED → mở bàn tay (open) để bật màn hình ảo dưới camera. Di chuyển ngón trỏ, giữ trên nút rồi pinch để chọn.</p>
    <label>Gesture confidence <input type="range" aria-label="Gesture confidence" min="0.6" max="0.99" step="0.01" value={hand.settings.minConfidence} onChange={e=>update("minConfidence",Number(e.target.value))} />{hand.settings.minConfidence.toFixed(2)}</label>
    <label>Debounce (ms)<input aria-label="Gesture debounce" type="number" min="250" max="2000" step="50" value={hand.settings.debounceMs} onChange={e=>update("debounceMs",Math.min(2000,Math.max(250,Number(e.target.value)||600)))} /></label>
    <label>Cooldown (ms)<input aria-label="Gesture cooldown" type="number" min="500" max="5000" step="100" value={hand.settings.cooldownMs} onChange={e=>update("cooldownMs",Math.min(5000,Math.max(500,Number(e.target.value)||1500)))} /></label>
    <p>{!active ? "Cần phiên giám sát hợp lệ để điều khiển." : hand.settings.enabled ? "Điều khiển giao diện demo đang bật." : "Điều khiển đang tắt."} Hai tay: chỉ vẽ, không kích hoạt action.</p>
    <p>open → menu · no_sign → đóng · map/music/phonecall → chọn ứng dụng demo.</p>
    <p aria-live="polite" data-testid="last-hand-action" data-action-time={hand.lastAction?.at || ""}>Last action: {ACTION_NAMES[hand.lastAction?.action] || "Chưa có"}</p>
    <button className="button-secondary" onClick={hand.reset}>Recalibrate / reset hand control</button>
    {["maps","music","phonecall"].includes(hand.lastAction?.action) && <div className="hand-demo" role="status">{ACTION_NAMES[hand.lastAction.action]} đã được chọn. Chỉ là thao tác UI; không thực hiện cuộc gọi hoặc điều khiển xe.</div>}
  </details>;
}
