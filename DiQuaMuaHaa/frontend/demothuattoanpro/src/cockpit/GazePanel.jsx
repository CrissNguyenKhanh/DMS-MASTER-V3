const angle=value=>Number.isFinite(value)?`${value.toFixed(1)}°`:"—";
export default function GazePanel({gaze,cameraOn,blocked=false}) {
  if(!gaze)return null;
  const update=(key,value)=>gaze.updateSettings(s=>({...s,[key]:value}));
  const calibration=gaze.calibration;
  return <details className="cockpit-card vision-panel" data-testid="gaze-panel">
    <summary>GAZE TRACKING · L2CS-Net · {gaze.settings.enabled ? gaze.valid ? gaze.direction : "UNKNOWN" : "OFF"}</summary>
    <p className={gaze.valid?"gaze-valid":"gaze-unknown"}>{gaze.valid?gaze.direction:"GAZE_UNKNOWN"} · {gaze.reason}</p>
    <label><input type="checkbox" disabled={blocked} checked={gaze.settings.enabled} onChange={e=>update("enabled",e.target.checked)} /> Enable L2CS-Net</label>
    <p>Khi bật, crop mặt được gửi tới backend để xử lý L2CS; không tự lưu ảnh. CPU có thể chậm; độ chính xác cá nhân chưa được đo.</p>
    <label>Gaze rate (tối đa)<select aria-label="Gaze inference rate" value={gaze.settings.fps} onChange={e=>update("fps",Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} fps</option>)}</select></label>
    <fieldset><legend>GAZE VISUALIZATION</legend>{[["arrow","Gaze Arrow"],["angles","Show Yaw/Pitch"],["vector","Show Gaze Vector"],["calibration","Show Calibration State"]].map(([key,label])=><label key={key}><input type="checkbox" checked={gaze.settings[key]} onChange={e=>update(key,e.target.checked)} />{label}</label>)}<small>Face / Eye / Head Pose: dùng bộ chọn Overlay dưới camera.</small></fieldset>
    {gaze.settings.angles && <p>Yaw {angle(gaze.yaw)} · Pitch {angle(gaze.pitch)}</p>}
    {gaze.settings.vector && <p>Camera vector: {gaze.gaze_vector?.map(n=>n.toFixed(3)).join(", ") || "UNKNOWN"}</p>}
    <p>Model: {gaze.valid?`loaded / ${gaze.device || "unknown device"}`:"chưa có kết quả hợp lệ"} · Confidence: không được model cung cấp</p>
    <p>Inference {Number.isFinite(gaze.inference_ms)?gaze.inference_ms.toFixed(0):"—"} ms · Accepted {gaze.fps.toFixed(1)} fps (3s)</p>
    <p>Warm-up: {gaze.performance?.warmup || "UNLOADED"} · Stale bỏ: {gaze.performance?.stale || 0}/{gaze.performance?.requested || 0}</p>
    {gaze.performance?.warmup==="UNAVAILABLE" && <button className="button-secondary" onClick={gaze.retry}>Retry gaze model</button>}
    <p>HTTP median/p95: {Number.isFinite(gaze.performance?.medianMs)?gaze.performance.medianMs.toFixed(0):"—"}/{Number.isFinite(gaze.performance?.p95Ms)?gaze.performance.p95Ms.toFixed(0):"—"} ms</p>
    {gaze.settings.calibration && <div data-testid="gaze-calibration" data-completed={calibration.completed} data-collecting={String(calibration.collecting)}><p>Calibration {calibration.completed}/{calibration.total}: <b>{calibration.step}</b></p>
      <p>{calibration.quality} · {calibration.feedback} · {calibration.samples} mẫu · {calibration.collecting?"Giữ mắt tại hướng được yêu cầu":"Chọn Thu mẫu để bắt đầu bước"}</p>
      <button data-testid="gaze-collect" className="button-secondary" disabled={!cameraOn || !gaze.valid || calibration.complete || calibration.collecting} onClick={gaze.collect}>Thu mẫu gaze</button>
      <button className="button-secondary" onClick={gaze.reset}>Reset gaze calibration</button>
      <p>Nhìn FORWARD → LEFT → RIGHT → UP → DOWN → vị trí điện thoại. Mỗi bước ≥1,8s; lưu tạm theo camera và phiên. Tham chiếu này chưa xác nhận gaze-to-phone.</p></div>}
    <p>Fusion: {gaze.fusion.state} · target UNKNOWN</p>
    <p>Thực tế (3s): gửi {(gaze.requestFps || 0).toFixed(1)} lượt/s · nhận hợp lệ {gaze.fps.toFixed(1)} lượt/s. Lỗi {gaze.performance?.errors || 0}, kết quả không hợp lệ {gaze.performance?.invalid || 0}.</p>
    <p>Độ lệch thời điểm gaze / phone: {Number.isFinite(gaze.synchronization?.gapMs)?gaze.synchronization.gapMs.toFixed(0):'—'} ms · vùng tham chiếu {gaze.zone?.zone || 'UNKNOWN'}.</p>
    <small>Vùng tham chiếu chỉ để kiểm tra hiệu chuẩn, chưa xác minh mục tiêu nhìn. Cảnh báo mất tập trung chung được xử lý riêng bởi DMS.</small>
  </details>;
}
