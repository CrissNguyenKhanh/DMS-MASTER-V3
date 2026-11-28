import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { createCockpitApi } from "./cockpitApi.js";
import { createDriverFlow, backendExpiry } from "./driverFlow.js";
import { captureFreshFrames, QUALITY_MESSAGES } from "./capture.js";
import { attentionPresentation, cockpitLifecycle,systemHealthState } from "./cockpitState.js";
import { requestIdentityJson } from "../utils/identityEnrollmentApi.js";
import "./cockpit.css";
import "./restoration.css";
import VisionOverlay from "../dms/VisionOverlay.jsx";
import HandControlPanel from "./HandControlPanel.jsx";
import GazePanel from "./GazePanel.jsx";
import GazeDirectionOverlay from "../dms/GazeDirectionOverlay.jsx";
import ValidationPanel from "./ValidationPanel.jsx";
import PhoneStudyPanel from "./PhoneStudyPanel.jsx";
import VirtualHandScreen from "./VirtualHandScreen.jsx";
import SessionHistoryPanel from "./SessionHistoryPanel.jsx";
import DemoAppWorkspace from "./DemoAppWorkspace.jsx";
import {Activity, BarChart3, Crosshair, Gauge, History, KeyRound, Settings, Shield, UserRound} from "lucide-react";
import {useProduct} from "./ProductContext.js";
import {useLocale} from "./useLocale.js";
import {demoControlsAllowed} from "./productPreferences.js";
import {ProductSettings,PrivacyWorkspace,ProductDiagnostics} from "./V7Workspace.jsx";
import EvidencePanel from "./EvidencePanel.jsx";
import "./v7.css";
const SessionReports=lazy(()=>import('./SessionReports.jsx'));
const DriverHead3D=lazy(()=>import("../dms/DriverHead3D.jsx"));

const STEP_LABELS = { INITIALIZING: "Khởi tạo hệ thống", CAMERA_READY: "Camera sẵn sàng",
  VERIFYING: "Verifying identity", AUTHORIZED: "Đang mở phiên giám sát", DRIVER_READY: "Driver registered",
  UNVERIFIED: "Driver not verified", ERROR: "Cần kiểm tra kết nối", ENROLLMENT_FAILED: "Chưa hoàn tất đăng ký",
  ENROLLMENT_PREPARING: "Chuẩn bị đăng ký", PENDING_APPROVAL: "Awaiting owner approval",
  CAPTURING: "Đang lấy mẫu khuôn mặt", VALIDATING: "Máy chủ kiểm tra và lưu hồ sơ" };
const FACE_LABELS = { FACE_DETECTED: "Một khuôn mặt trong khung", NO_FACE: "Đặt khuôn mặt vào khung",
  FACE_PARTIAL: "Đưa toàn bộ khuôn mặt vào khung", FACE_UNRELIABLE: "Giữ đầu thẳng, tiến gần camera",
  CAMERA_UNAVAILABLE: "Camera chưa sẵn sàng", MODEL_UNAVAILABLE: "Face tracking chưa sẵn sàng" };
const PHONE_LABELS = { PHONE_DETECTED: "Phát hiện điện thoại", NO_PHONE: "Không có detection xác nhận",
  TRACKING: "Đang theo dõi", LOW_CONFIDENCE: "Cần xác nhận thêm", MODEL_UNAVAILABLE: "AI không khả dụng",
  STREAM_ERROR: "Mất kết quả inference", AWAITING_FRAME: "Đang chờ khung hình" };
const finite = (value, suffix = "") => Number.isFinite(value) ? `${value.toFixed(2)}${suffix}` : "—";
const EYE_LABELS = { OPEN: "Mở", PARTIAL: "Lim dim", CLOSED: "Nhắm", UNKNOWN: "Chưa xác định" };
const YAWN_LABELS = { CLOSED: "Miệng khép", MOUTH_OPEN: "Miệng mở", YAWNING: "Đang ngáp", COOLDOWN: "Theo dõi sau ngáp", UNKNOWN: "Chưa xác định" };
const PHONE_REASONS = {
  phone_unavailable_or_stale: "Chưa có kết quả điện thoại mới đáng tin cậy.", no_phone_detection: "Không có detection điện thoại ở khung mới.",
  phone_detection_uncertain: "Detection điện thoại chưa đủ chắc chắn.", phone_detection_invalid: "Kết quả điện thoại không hợp lệ.",
  ambiguous_phone_targets: "Có nhiều điện thoại; chưa xác định được mục tiêu nhìn.", face_unavailable: "Cần một khuôn mặt đủ rõ.",
  gaze_calibrating: "Đang hiệu chuẩn; giữ mắt nhìn thẳng.", gaze_unavailable: "Chưa có hướng mắt đáng tin cậy; cần hiệu chuẩn.",
  sources_not_synchronized: "Các kết quả chưa đồng bộ thời gian.", forward_not_phone_distraction: "Hướng mắt tương đối về trước; chưa xác nhận nhìn điện thoại.",
  target_adapter_unavailable: "Chưa có mô hình được đánh giá để xác nhận điểm nhìn trên điện thoại.",
  cooldown: "Đang chờ trước lần cảnh báo tiếp theo.", qualified_target_evidence: "Bằng chứng điểm nhìn đã đủ điều kiện.",
};

function Metric({ label, value, detail, tone = "neutral" }) {
  return <div className={`cockpit-metric ${tone}`}><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div>;
}

function useDriverEntry(runtime) {
  const { apiBase, driverId, status, videoRef, faceState, pause, sessionId } = runtime;
  const latest = useRef(runtime), controller = useRef(null), attemptedStream = useRef(null);
  const previousStatus = useRef(null);
  const [flow, setFlow] = useState({ step: "INITIALIZING", enrollment: "NOT_ENROLLED", profile: null });
  useEffect(() => { latest.current = runtime; });
  useEffect(() => {
    const api = createCockpitApi(apiBase, driverId);
    const owner = createDriverFlow({ api, onChange: setFlow,
      capture: signal => captureFreshFrames({ getVideo: () => latest.current.videoRef.current,
        getObservation: () => latest.current.observationRef.current, signal }),
      onAuthorized: detail => latest.current.authorize(detail),
      onUnauthorized: () => latest.current.onAuthExpired(),
      onIdentityLost: () => latest.current.pause("Danh tính chưa được xác minh. Phiên đã tạm dừng."),
    });
    controller.current = owner;
    void owner.load();
    return () => { controller.current = null; void owner.dispose(); };
  }, [apiBase, driverId]);
  useEffect(() => {
    const stream = videoRef.current?.srcObject;
    const wasRunning = ["auth", "locked", "active", "loading"].includes(previousStatus.current);
    previousStatus.current = status;
    if (["idle", "error"].includes(status)) {
      attemptedStream.current = null;
      if (wasRunning && flow.step !== "INITIALIZING") void controller.current?.cancel();
      return;
    }
    if (status === "active" && attemptedStream.current && stream !== attemptedStream.current) {
      void controller.current?.cancel(); pause("Camera đã thay đổi. Cần xác minh lại."); return;
    }
    if (status !== "auth" || faceState.state !== "FACE_DETECTED" || !stream) return;
    if (!flow.profile?.has_registered || flow.profile.enrollment_status !== "active") return;
    if (!["CAMERA_READY", "DRIVER_READY"].includes(flow.step)) return;
    if (attemptedStream.current === stream && flow.step !== "DRIVER_READY") return;
    attemptedStream.current = stream;
    void controller.current?.verify();
  }, [status, faceState, videoRef, pause, flow.profile, flow.step]);
  useEffect(() => {
    if (status !== "active" || !sessionId || flow.authorizationSource === "owner_approval") return;
    const timer = setInterval(() => { if (!controller.current?.isBusy()) void controller.current?.checkIdentity(); }, 15000);
    return () => clearInterval(timer);
  }, [status, sessionId, flow.authorizationSource]);
  useEffect(() => {
    if (status !== "active" || faceState.state === "FACE_DETECTED") return;
    const timer = setTimeout(() => {
      void controller.current?.cancel(); pause("Không còn khuôn mặt đủ tin cậy. Phiên đã tạm dừng.");
    }, 2000);
    return () => clearTimeout(timer);
  }, [status, faceState.state, pause]);
  return { flow, controller };
}

export default function CockpitView({ runtime, setupOnly }) {
  const product=useProduct(),{prefs,update}=product,{t,locale,localeTag}=useLocale();
  const [view,setView]=useState(setupOnly?'driver':'monitor');
  const monitorVisible=['monitor','driver','calibration'].includes(view),privatePreview=prefs.hidePreview || prefs.mode==='privacy';
  const demoAllowed=demoControlsAllowed(prefs,product.stationaryDemo);
  const { flow, controller } = useDriverEntry(runtime);
  const [settings, setSettings] = useState(setupOnly), [replace, setReplace] = useState(false);
  const [health, setHealth] = useState(null), [clock, setClock] = useState(Date.now());
  const [healthFailed,setHealthFailed]=useState(false),[healthRetry,setHealthRetry]=useState(0);
  const [timeline, setTimeline] = useState([]), [binding, setBinding] = useState(false);
  const [bindCommand, setBindCommand] = useState(""), [localError, setLocalError] = useState("");
  const overlayMode=prefs.overlayMode,phoneBoxes=prefs.phoneBoxes,showGaze=prefs.showIris,showHands=prefs.showHands,showHead=prefs.showHead;
  const setOverlayMode=value=>update({overlayMode:value}),setPhoneBoxes=value=>update({phoneBoxes:value}),setShowGaze=value=>update({showIris:value});
  const setShowHands=value=>update({showHands:value}),setShowHead=value=>update({showHead:value});
  const [showDebug,setShowDebug]=useState(false);
  const bindBusy = useRef(false), bindAbort = useRef(null);
  const cameraOn = ["auth", "locked", "active"].includes(runtime.status);
  const lifecycle = cockpitLifecycle(runtime.status, flow, runtime.sessionId);
  const attention = runtime.attention;
  const phoneStatus = !cameraOn ? "AWAITING_FRAME" : runtime.phoneAttention?.available === false
    ? runtime.phone.status === "MODEL_UNAVAILABLE" ? "MODEL_UNAVAILABLE" : "STREAM_ERROR" : runtime.phone.status;
  const healthState=systemHealthState(health,healthFailed),backendReady=healthState==="READY";
  const presentation = attentionPresentation(attention, runtime.phone, cameraOn, runtime.phoneAttention,backendReady);
  const busy = ["VERIFYING", "ENROLLMENT_PREPARING", "CAPTURING", "VALIDATING", "PENDING_APPROVAL"].includes(flow.step);
  const registered = Boolean(flow.profile?.has_registered);
  const wizard = settings || !registered;
  const activeKey = (attention.active_signals || []).join(",");
  const totalAlerts = Object.values(runtime.alertCounts).reduce((sum, count) => sum + count, 0);

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let stopped = false, timer, request;
    async function refresh() {
      request = new AbortController();
      try {
        const result = await requestIdentityJson(`${runtime.apiBase}/health`, {}, { signal: request.signal, timeoutMs: 5000 });
        if (!stopped){setHealth(result.data);setHealthFailed(!result.ok && !result.data?.database);}
      } catch { if (!stopped){setHealth(null);setHealthFailed(true);} }
      if (!stopped) timer = setTimeout(refresh, 5000);
    }
    void refresh();
    return () => { stopped = true; clearTimeout(timer); request?.abort(); };
  }, [runtime.apiBase,healthRetry]);
  useEffect(() => () => bindAbort.current?.abort(), []);
  useEffect(() => {
    if (!activeKey) return;
    setTimeline(items => [{ id: crypto.randomUUID(), time: new Date().toLocaleTimeString("vi-VN"), signals: activeKey }, ...items].slice(0, 8));
  }, [activeKey]);
  async function telegramBind() {
    if (bindBusy.current) return;
    bindBusy.current = true; setBinding(true); setLocalError("");
    const request = new AbortController(); bindAbort.current = request;
    try {
      const result = await createCockpitApi(runtime.apiBase, runtime.driverId).bind(request.signal);
      if (!request.signal.aborted) {
        if (result.ok) setBindCommand(result.data.command || "");
        else setLocalError(result.data.error || "Bot chưa được cấu hình. Dùng phê duyệt quản trị.");
      }
    } catch { if (!request.signal.aborted) setLocalError("Không thể liên kết bot lúc này."); }
    finally { bindBusy.current = false; if (!request.signal.aborted) setBinding(false); }
  }
  function start() { if (flow.profile) void controller.current?.cancel(); runtime.startCamera(); }
  function stop() { controller.current?.end(); runtime.stopCamera(); }
  function pause() { void controller.current?.cancel(); runtime.pause("Phiên được người dùng tạm dừng."); }
  const started = backendExpiry(runtime.sessionStartedAt);
  const elapsed = runtime.sessionId && Number.isFinite(started) ? Math.max(0, Math.floor((clock - started) / 1000)) : 0;
  const duration = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
  const model = health?.models?.phone;
  const countdown = Number.isFinite(flow.challenge?.expiresAt) ? Math.max(0, Math.ceil((flow.challenge.expiresAt - clock) / 1000)) : null;
  const fallbackSession = runtime.sessionId && flow.authorizationSource === "owner_approval";
  const stage = flow.step === "PENDING_APPROVAL" || flow.step === "ENROLLMENT_PREPARING" ? 1 :
    flow.step === "CAPTURING" ? 2 : flow.step === "VALIDATING" ? 3 : flow.enrollment === "ENROLLED" ? 4 : 1;

  function navigateView(next){setView(next);setSettings(next==='driver');if(!['monitor','calibration'].includes(next))product.setStationaryDemo(false);}
  return <main className={`cockpit v7-cockpit mode-${prefs.mode}${privatePreview?' private-preview':''}${prefs.reducedMotion?' reduced-motion':''}`} data-testid="smart-cockpit" data-view={view} data-authorized={Boolean(runtime.sessionId)} lang={locale} style={{'--text-scale':prefs.textScale}} aria-label="DMS V7 Smart Driver Cockpit">
    <a className="v7-skip" href="#v7-content">{t('skip')}</a>
    <nav className="cockpit-rail" aria-label="Cockpit navigation">
      <div className="cockpit-monogram" aria-label="DMS">D</div>
      <button className={view==='monitor' ? "selected" : ""} onClick={() => navigateView('monitor')} aria-label="Monitoring dashboard" aria-current={view==='monitor'?'page':undefined}><Gauge className="v7-nav-icon" aria-hidden="true" strokeWidth={1.75} /><span>{t('monitor')}</span></button>
      <button className={view==='driver' ? "selected" : ""} onClick={() => navigateView('driver')} aria-label="Driver setup" aria-current={view==='driver'?'page':undefined}><UserRound className="v7-nav-icon" aria-hidden="true" strokeWidth={1.75} /><span>{t('driver')}</span></button>
      {[['calibration',Crosshair],['sessions',History],['analytics',BarChart3],['privacy',Shield],['settings',Settings],['diagnostics',Activity]].map(([key,Icon])=><button key={key} data-testid={`nav-${key}`} className={view===key?'selected':''} aria-current={view===key?'page':undefined}
        disabled={prefs.mode==='driving' && cameraOn && ['calibration','sessions','analytics','diagnostics'].includes(key)} onClick={()=>navigateView(key)}><Icon className="v7-nav-icon" aria-hidden="true" strokeWidth={1.75} /><span>{t(key)}</span></button>)}
      <Link to="/dms/admin/enrollment" aria-label="Admin authorization"><KeyRound className="v7-nav-icon" aria-hidden="true" strokeWidth={1.75} /><span>Admin</span></Link>
      <div className="rail-bottom">V7.0<span>{t('prototype')}</span></div>
    </nav>
    <div className="cockpit-body">
      <header className="cockpit-header">
        <div><div className="eyebrow">{t('title')} <span>/</span> {t('prototype')}</div><h1>Smart Driver Cockpit<span>V7.0</span></h1><p className="v7-subtitle">{t('subtitle')}</p></div>
        <label className="v7-language">{t('language')}<select data-testid="product-language" aria-label="Interface language" value={locale} onChange={e=>update({locale:e.target.value})}><option value="vi">Tiếng Việt</option><option value="en">English</option><option value="ko">한국어</option></select></label>
        <div className="system-status"><span className={`status-dot ${health?.database?.available ? "normal" : "unknown"}`} />
          <span>{backendReady ? "Backend connected" : healthState}<small>{new Date(clock).toLocaleTimeString(localeTag, { hour: "2-digit", minute: "2-digit" })}</small></span>
          {!backendReady && <button className="button-secondary" onClick={()=>setHealthRetry(n=>n+1)}>Retry backend</button>}</div>
      </header>

      <div className="cockpit-toolbar"><div><span className={`status-dot ${cameraOn ? "normal" : "unknown"}`} />{lifecycle.replaceAll("_", " ")}</div>
        <div className="toolbar-actions">
          {cameraOn ? <><button className="button-secondary" onClick={pause} disabled={!runtime.sessionId}>Tạm dừng phiên</button><button className="button-secondary" onClick={stop}>Ignition OFF</button></> :
            <button className="button-primary" onClick={start} disabled={runtime.status === "loading" || !backendReady}>{runtime.status === "loading" ? "Đang khởi tạo…" : runtime.status === "error" ? "Retry camera" : "Ignition ON"}</button>}
        </div>
      </div>
      <div className="v7-modebar"><label>{t('mode')}<select data-testid="product-mode" aria-label="Display mode" value={prefs.mode} onChange={e=>update({mode:e.target.value})}>{[['driving','driving'],['engineering','engineering'],['privacy','privateMode']].map(([key,label])=><option key={key} value={key}>{t(label)}</option>)}</select></label>
        {prefs.mode==='engineering' && monitorVisible && <label><input data-testid="stationary-demo" type="checkbox" checked={product.stationaryDemo} onChange={e=>product.setStationaryDemo(e.target.checked)} />{t('parked')}</label>}
        <small>{t('demoGate')}</small></div>
      <div id="v7-content" tabIndex={-1} className="v7-content">
      {view==='settings' && <ProductSettings runtime={runtime} />}
      {view==='privacy' && <PrivacyWorkspace profile={flow.profile} />}
      {view==='diagnostics' && <ProductDiagnostics runtime={runtime} health={health} />}
      {['sessions','analytics'].includes(view) && <Suspense fallback={<p role="status">{t('loading')}</p>}><SessionReports key={view} apiBase={runtime.apiBase} driverId={runtime.driverId} onAuthExpired={runtime.onAuthExpired} view={view} /></Suspense>}
      {view==='calibration' && <section className="cockpit-card v7-studio-guide"><h2>{t('calibration')}</h2><p>{t('calibrationIntro')}</p><p>{t('targetUnknown')}</p></section>}
      {view==='driver' && <section className="cockpit-card v7-studio-guide"><h2>{t('manageDriver')}</h2><p>{t('manageNote')}</p><p>{t('workspaceIntro')}</p></section>}
      <div className="v7-monitor-workspace" hidden={!monitorVisible}>
      <div className="cockpit-grid">
        <aside className="cockpit-left">
          <section className="cockpit-card driver-visual"><div className="card-label">DRIVER 3D <span>{cameraOn ? runtime.faceState.state : "NO FACE"}</span></div>
            {showHead && !prefs.lowPower && !privatePreview && <Suspense fallback={<p>Đang nạp 3D…</p>}><DriverHead3D reducedMotion={prefs.reducedMotion} observationRef={runtime.observationRef} metricsRef={runtime.vision.metricsRef} gazeRef={runtime.l2csGaze?.gazeRef} /></Suspense>}
            <Metric label="Mắt" value={EYE_LABELS[attention.eye_state] || "Chưa xác định"} />
            <Metric label="Head pose" value={attention.direction || "UNKNOWN"} detail={`Yaw ${finite(attention.head_pose?.yaw,"°")} · Pitch ${finite(attention.head_pose?.pitch,"°")} · Roll ${finite(attention.head_pose?.roll,"°")}`} />
            <Metric label="L2CS gaze" value={runtime.l2csGaze?.valid ? runtime.l2csGaze.direction : "UNKNOWN"} />
          </section>
          <section className="cockpit-card identity-card"><div className="card-label">01 <span>DRIVER PROFILE</span></div>
            <div className="driver-avatar">{registered ? "D" : "?"}</div>
            <h2>{fallbackSession ? "Tài xế được phê duyệt" : registered ? flow.profile.registered_name || runtime.driverId : "Thiết lập tài xế"}</h2>
            <span className={`badge ${runtime.sessionId ? "normal" : "caution"}`}>{runtime.sessionId ? "SESSION AUTHORIZED" : "DRIVER NOT VERIFIED"}</span>
            <p>{runtime.sessionId ? "Quyền monitoring của ứng dụng đã được cấp." : registered ? "Hồ sơ đã lưu. Nhìn thẳng để hệ thống nhận diện." : "Đăng ký một lần sau khi có phê duyệt hợp lệ."}</p>
            <div className="identity-footnote">{registered ? "Driver registered · " : ""}{fallbackSession ? "Phê duyệt dự phòng; mặt chưa khớp hồ sơ" : "App session hợp lệ · FaceMesh prototype"}<br />Liveness / PAD chưa kiểm chứng</div>
          </section>
          <section className={`cockpit-card attention-card ${presentation.level}`} aria-live="polite"><div className="card-label">02 <span>ATTENTION</span></div>
            <h2>{presentation.label}</h2><p>{presentation.detail}</p>
            <Metric label="Mắt" value={EYE_LABELS[attention.eye_state] || "Chưa xác định"} detail={`Nhắm ${finite(attention.eye_closed_duration_seconds, "s")} · Lim dim ${finite(attention.partial_eye_closure_duration_seconds, "s")}`} />
            <Metric label="Ngáp" value={YAWN_LABELS[attention.mouth?.state] || "Chưa xác định"} detail={`Thời gian mở miệng ${finite(attention.mouth?.duration_seconds, "s")}`} />
            <Metric label="Hướng đầu" value={attention.direction || "UNKNOWN"} detail={attention.direction === "UNKNOWN" ? "Chưa có hướng đầu đủ tin cậy" : `Yaw ${finite(attention.head_pose?.yaw, "°")} · Pitch ${finite(attention.head_pose?.pitch, "°")} · Roll ${finite(attention.head_pose?.roll, "°")}`} />
          </section>
        </aside>

        <section className="cockpit-center">
          <div className="camera-stage"><video ref={runtime.videoRef} autoPlay playsInline muted aria-label="Live driver camera" />
            {privatePreview && cameraOn && <div className="v7-private-screen" role="status"><strong>◇ {t('privateMode')}</strong><p>{t('privatePreview')}</p></div>}
            {cameraOn && <VisionOverlay videoRef={runtime.videoRef} {...runtime.vision} mode={overlayMode} boxes={phoneBoxes} showGaze={showGaze} showHands={showHands} />}
            {cameraOn && runtime.l2csGaze && <GazeDirectionOverlay videoRef={runtime.videoRef} observationRef={runtime.observationRef}
              gazeRef={runtime.l2csGaze.gazeRef} enabled={runtime.l2csGaze.settings.arrow} />}
            <div className="camera-meta"><span><i className={`status-dot ${cameraOn ? "normal" : "unknown"}`} />{cameraOn ? "LIVE CAMERA" : "CAMERA OFF"}</span><span>DRIVER VIEW</span></div>
            {cameraOn && !runtime.sessionId && <div className={`face-guide ${runtime.faceState.state === "FACE_DETECTED" ? "ready" : ""}`} aria-hidden="true"><i /><i /><i /><i /></div>}
            {!cameraOn && <div className="camera-welcome"><div className="welcome-symbol">◉</div><p className="eyebrow">WELCOME ABOARD</p><h2>Sẵn sàng cho hành trình.</h2><p>Bật hệ thống để kiểm tra camera<br />và nhận diện tài xế.</p><button className="button-primary" onClick={start} disabled={runtime.status === "loading" || !backendReady}>Khởi động DMS</button></div>}
            <div className="camera-caption"><span>{cameraOn ? FACE_LABELS[runtime.faceState.state] || "Đang kiểm tra camera" : "Camera chỉ bật sau thao tác của bạn"}</span><span>{cameraOn ? `${finite(runtime.cameraFps)} AI fps` : "—"}</span></div>
          </div>

          <div className="vision-controls" aria-label="Camera overlay controls">
            <label>Overlay <select aria-label="Face overlay mode" value={overlayMode} onChange={event => setOverlayMode(event.target.value)}>
              <option value="full">Full Face Mesh</option><option value="eyes">Eyes &amp; Iris</option><option value="mouth">Mouth</option>
              <option value="pose">Head Pose</option><option value="hide">Hide Overlay</option></select></label>
            <label><input type="checkbox" checked={phoneBoxes} onChange={event => setPhoneBoxes(event.target.checked)} /> Phone boxes</label>
            <label><input type="checkbox" checked={showGaze} onChange={event => setShowGaze(event.target.checked)} /> Iris direction</label>
            {runtime.l2csGaze && <label><input type="checkbox" disabled={prefs.lowPower} checked={runtime.l2csGaze.settings.enabled} onChange={e=>runtime.l2csGaze.updateSettings(s=>({...s,enabled:e.target.checked}))} /> L2CS gaze</label>}
            <label><input type="checkbox" checked={showHands} onChange={e=>setShowHands(e.target.checked)} /> Hand landmarks</label>
            <label><input type="checkbox" checked={showHead} onChange={e=>setShowHead(e.target.checked)} /> 3D head model</label>
            <label><input type="checkbox" checked={showDebug} onChange={e=>setShowDebug(e.target.checked)} /> Debug AI</label>
            <span className="hand-control-shortcut">Hands: {runtime.hand?.state || "UNKNOWN"} · {runtime.hand?.gesture?.label || "UNKNOWN"}</span>
            <label><input type="checkbox" disabled={!demoAllowed} checked={Boolean(runtime.hand?.settings.enabled)} onChange={e=>runtime.hand?.updateSettings(s=>({...s,enabled:e.target.checked}))} /> Virtual controls</label>
          </div>
          {demoAllowed && runtime.hand?.menuOpen && runtime.hand.settings.enabled && runtime.hand.settings.tracking && runtime.sessionId && cameraOn ?
            <VirtualHandScreen hand={runtime.hand} handsRef={runtime.vision.handsRef} getContext={runtime.getVisionContext} active /> : null}
          {demoAllowed && runtime.sessionId && runtime.status==="active" && runtime.hand?.settings.enabled && runtime.hand.settings.tracking &&
            <DemoAppWorkspace key={`${runtime.sessionId}:${runtime.hand.app}`} app={runtime.hand.app} close={runtime.hand.closeApp} alerting={["warning","critical"].includes(presentation.level)} />}
          <section className="cockpit-card entry-card" aria-live="polite">
            <div className="card-label">{wizard ? "DRIVER SETUP" : "DRIVER RECOGNITION"}<span>{STEP_LABELS[flow.step] || flow.step}</span></div>
            {wizard && <ol className="wizard-steps">{["Chuẩn bị", "Lấy mẫu", "Kiểm tra", "Hoàn tất"].map((label, index) => <li key={label} className={stage >= index + 1 ? "current" : ""} aria-current={stage === index + 1 ? "step" : undefined}><b>{index + 1}</b>{label}</li>)}</ol>}
            {flow.step === "PENDING_APPROVAL" ? <div className="approval-state"><h3>Đang chờ chủ xe / quản trị viên</h3>
              <p>{flow.challenge?.delivery === "telegram_owner" ? "Xác nhận yêu cầu trong Telegram để tiếp tục." : "Telegram chưa sẵn sàng. Quản trị viên có thể duyệt yêu cầu bằng phiên quản trị hợp lệ."}</p>
              <p>Mã yêu cầu: <code>{flow.challenge?.id}</code><br />Còn {countdown ?? "—"} giây theo thời hạn server.</p>
              <button className="button-secondary" onClick={() => controller.current?.cancel()}>Hủy yêu cầu</button>
              <Link to="/dms/admin/enrollment" target="_blank" rel="noreferrer">Mở khu vực quản trị</Link></div> : <>
              <h3>{registered ? runtime.sessionId ? "Monitoring đang hoạt động" : "Hồ sơ đã có trên máy chủ" : "Đăng ký hồ sơ tài xế"}</h3>
              <p>{registered ? "Không cần enrollment lại cho mỗi chuyến. Quyền mở phiên được server xác nhận riêng." : "Nhìn thẳng, đủ ánh sáng, một người trong khung. Chỉ gửi ba mẫu mới sau khi chủ xe hoặc admin phê duyệt."}</p>
              <div className="entry-actions">
                {!registered && <button className="button-primary" disabled={!cameraOn || busy || !flow.profile} onClick={() => controller.current?.enroll()}>Đăng ký tài xế</button>}
                {registered && !runtime.sessionId && <button className="button-primary" disabled={!cameraOn || busy} onClick={() => controller.current?.verify()}>{busy ? "Đang xác minh…" : "Nhận diện lại"}</button>}
                {!runtime.sessionId && registered && <button className="button-secondary" disabled={!cameraOn || busy} onClick={() => controller.current?.fallback()}>Yêu cầu phê duyệt dự phòng</button>}
                {settings && registered && !runtime.sessionId && !replace && <button className="button-secondary" disabled={busy} onClick={() => setReplace(true)}>Thay khuôn mặt…</button>}
                {replace && registered && !runtime.sessionId && <div className="replace-confirm"><p>Thay khuôn mặt là thao tác nhạy cảm, cần một phê duyệt mới đúng mục đích. Hồ sơ cũ giữ nguyên nếu thất bại.</p><button className="button-secondary" disabled={!cameraOn || busy} onClick={() => { setReplace(false); void controller.current?.enroll("replace"); }}>Yêu cầu thay khuôn mặt</button><button className="button-secondary" onClick={() => setReplace(false)}>Bỏ qua</button></div>}
                {busy && <button className="button-secondary" onClick={() => controller.current?.cancel()}>Hủy</button>}
                {flow.step === "ERROR" && <button className="button-secondary" onClick={() => controller.current?.load()}>Tải lại hồ sơ</button>}
              </div>
            </>}
            {(flow.error || runtime.error || localError) && <p className="cockpit-error" role="alert">{QUALITY_MESSAGES[flow.errorCode] || flow.error || runtime.error || localError}</p>}
            {settings && <details className="setup-help"><summary>Liên kết Telegram và trợ giúp đăng ký</summary><p>Admin cấp mã truy cập trước. Đăng ký và thay mặt luôn cần phê duyệt riêng. Nếu bot chưa cấu hình, chuyển mã yêu cầu cho quản trị viên.</p><button className="button-secondary" disabled={binding || busy} onClick={telegramBind}>{binding ? "Đang tạo mã…" : "Tạo lệnh liên kết Telegram"}</button>{bindCommand && <code className="bind-command">{bindCommand}</code>}</details>}
          </section>
        </section>

        <aside className="cockpit-right"><section data-testid="phone-attention-panel" className={`cockpit-card ${runtime.phoneAttention?.warning ? "phone-danger" : ""}`}><div className="card-label">03 <span>PHONE ATTENTION</span></div>
          <Metric label="Driver Attention" value={presentation.label} detail={presentation.detail} />
          <Metric label="PERCLOS" value={finite(Number.isFinite(attention.perclos)?attention.perclos*100:null,"%")} />
          <Metric label="Blink rate" value={Number.isFinite(attention.blink?.count_last_minute)?`${attention.blink.count_last_minute} / phút`:"UNKNOWN"} />
          <Metric label="Head distraction" value={attention.distraction?.state || "UNKNOWN"} />
          <h2>{PHONE_LABELS[phoneStatus] || "Chưa có dữ liệu"}</h2><p>{["PHONE_DETECTED", "LOW_CONFIDENCE", "TRACKING"].includes(phoneStatus) ? `Confidence ${finite(runtime.phone.confidence * 100, "%")}` : "Chỉ hiển thị kết luận khi có inference mới."}</p>
          <Metric label="Gaze status" value={runtime.gaze?.direction || "UNKNOWN"} detail="Ước lượng iris tương đối; không phải gaze-to-phone." />
          <Metric label="Gaze-to-phone" value={runtime.phoneAttention?.gazeToPhone || "UNKNOWN"} detail={PHONE_REASONS[runtime.phoneAttention?.reason] || "Chưa xác nhận được điểm nhìn trên điện thoại."} />
          <Metric label="Attention duration" value={`${finite(runtime.phoneAttention?.durationSeconds, "s")} / ${finite(runtime.phoneAttention?.thresholdSeconds ?? 2.5,"s")}`} />
          <Metric label="Phone / L2CS fusion" value={runtime.l2csGaze?.fusion?.state || "GAZE_TARGET_UNKNOWN"} detail={runtime.l2csGaze?.fusion?.reason || "target_mapping_unvalidated"} />
          <Metric label="Alert status" value={runtime.phoneAttention?.warning ? "PHONE DISTRACTION WARNING" : "Chưa có cảnh báo điện thoại xác nhận"} />
          <p>Điện thoại xuất hiện không đồng nghĩa mất tập trung. Ngưỡng 2,5 giây đang thử nghiệm.</p>
          <button className="button-secondary" disabled={!cameraOn || runtime.faceState.state !== "FACE_DETECTED"} onClick={runtime.calibrateGaze}>Hiệu chuẩn nhìn thẳng</button>
          <p>{runtime.gaze?.calibrating ? `Giữ mắt nhìn thẳng · ${runtime.gaze.calibrationSamples}/12 mẫu` : runtime.gaze?.calibrated ? "Iris đã hiệu chuẩn; target điện thoại chưa được xác minh." : "Nhìn thẳng, mở mắt và giữ đầu ổn định trước khi hiệu chuẩn."}</p>
          <div className="subtle-row"><span>Inference</span><b>{finite(runtime.phone.inferenceMs, " ms")}</b></div></section>
          <EvidencePanel runtime={runtime} />
          <HandControlPanel hand={runtime.hand} active={Boolean(runtime.sessionId) && demoAllowed} allowed={demoAllowed && !prefs.lowPower} lowPower={prefs.lowPower} />
           <GazePanel gaze={runtime.l2csGaze} cameraOn={cameraOn} blocked={prefs.lowPower} />
          <section className="cockpit-card"><div className="card-label">04 <span>SYSTEM HEALTH</span></div>
            <Metric label="Kết nối realtime" value={runtime.wsConnected ? "Connected" : "Disconnected"} tone={runtime.wsConnected ? "normal" : "unknown"} />
            <Metric label="Face tracking" value={runtime.faceState.state === "MODEL_UNAVAILABLE" ? "Chưa sẵn sàng" : cameraOn ? runtime.faceState.state : "Chưa bật camera"} />
            <Metric label="FaceMesh throughput" value={cameraOn ? `${finite(runtime.faceMeshFps)} results/s` : "—"} detail="Cửa sổ 3 giây; không phải độ chính xác" />
            <Metric label="Phone model" value={!model ? "Chưa xác nhận" : !model.enabled ? "Disabled" : model.loaded ? "Loaded" : "Chưa nạp (lazy)"} />
            <Metric label="Âm thanh" value={runtime.audio?.state || "UNINITIALIZED"} detail="Trạng thái AudioContext; cần nghe thử thật." />
            <button className="button-secondary" onClick={runtime.audio?.test}>Bật / thử âm thanh</button>
            <Metric label="Hàng đợi cảnh báo" value={runtime.alertSyncError ? "Chờ đồng bộ" : runtime.sessionId ? "Đang đồng bộ" : "Chưa có phiên ghi lịch sử"} />
            {(runtime.attentionError || runtime.alertSyncError) && <p className="cockpit-error">{runtime.attentionError || runtime.alertSyncError}</p>}
          </section></aside>
      </div>

      <ValidationPanel runtime={runtime} />
      <PhoneStudyPanel runtime={runtime} enabled={prefs.mode==='engineering' && monitorVisible} />
      <section className="cockpit-card performance-strip" aria-label="Pipeline measurements">
        <span>Camera: {cameraOn ? "ON" : "OFF"} · {finite(runtime.cameraFps)} processed fps</span>
        <span>FaceMesh {finite(runtime.faceMeshFps)} / Hands {finite(runtime.hand?.fps)} / L2CS {finite(runtime.l2csGaze?.fps)} results/s</span>
        <span>YOLO TX/RX {runtime.phone.sendFps || 0}/{runtime.phone.receiveFps || 0} fps · {finite(runtime.phone.inferenceMs," ms")}</span>
        <span>Attention age {finite(attention.transport?.observation_age_ms," ms")} · Gaze HTTP {finite(runtime.l2csGaze?.performance?.medianMs," ms")}</span>
      </section>
      <footer className="cockpit-footer"><section><div className="eyebrow">MONITORING SESSION</div><strong>{runtime.sessionId ? duration : "— — : — —"}</strong><small>{runtime.sessionId ? "Phiên có quyền server" : "Chưa mở phiên ghi lịch sử"}</small></section>
        <section className="session-counter"><div className="eyebrow">SYNCED ALERTS</div><strong>{totalAlerts.toString().padStart(2, "0")}</strong><small>Số đếm được server xác nhận</small></section>
        <section className="event-timeline"><div className="eyebrow">RECENT OBSERVATIONS</div>{timeline.length ? <ol>{timeline.slice(0,3).map(event => <li key={event.id}><time>{event.time}</time><span>{event.signals}</span></li>)}</ol> : <p>Chưa có tín hiệu cảnh báo được xác nhận.</p>}</section>
        <p className="prototype-note">Chỉ phục vụ nghiên cứu & demo.<br />Không điều khiển xe thật.</p>
      </footer>
      <SessionHistoryPanel apiBase={runtime.apiBase} driverId={runtime.driverId} onAuthExpired={runtime.onAuthExpired} />
      {showDebug && runtime.diagnostics}
      </div>
      </div>
      {locale!=='vi' && <small className="v7-localization-note">{t('legacyCopy')}</small>}
    </div>
  </main>;
}
