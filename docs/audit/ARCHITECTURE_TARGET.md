# DMS — kiến trúc đã triển khai

## V6.4 — 28/11/2026

Gaze REST có warm-up/FP32 eval Conv–BN folding/channels-last, hash-pinned checkpoint không đổi. `createVisionRequest` giới hạn start-to-start và idempotent start; không queue crop cũ. Phone Socket.IO capture metadata vào `PhoneObservationHistory`≤8/750ms, nearest capture pairing≤300ms; latest failed/stale/context khác không được hồi sinh history. Reference zones chỉ diagnostics, không target evidence hay general gaze warning mới.

`PhoneStudyPanel`→`PhoneStudyRecorder`: explicit consent+stationary, pseudonymous person/recording tokens, bounded scalar RAM, context-change stop, local explicit export và blank observer labels. `Evaluate-DmsPhoneStudy.py` read-only dùng participant/recording-disjoint manifest, independent interval labels, coverage/UNKNOWN và conservative exposure; không train/promote. Auth/enrollment/grants/session/history/camera/ADAS boundaries giữ nguyên. [V6.4 handoff](../reviews/DMS-V6.4-PHONE-ATTENTION-PRODUCT-ROADMAP.md).

## Follow-up — 28/11/2026

App pages tải theo route, `RoutePage` cung cấp Suspense/error/reload và 404 recovery; DMS/admin guards vẫn bao ngoài trang lazy. Shared `createVideoFrameGate` ưu tiên presented-frame counter, fallback media time; chặn RAF lặp/paused/ended, bind source/resolution/context. Frame pump có generation riêng và gate Hands ngay lúc capture sau await FaceMesh; phone sender dùng cùng helper/camera. Gaze resize xóa validity cùng pixel buffer; capture yêu cầu clock hữu hạn, không nằm tương lai và đúng video/stream. Offline evaluator tính exposure theo annotated windows, kiểm dữ liệu trước khi đếm. Không đổi thresholds/models/schema.

`Get-DmsProcessIdentity` cung cấp reason codes cho PID/start-time/executable checks; readiness chỉ chờ metadata chưa đọc được tới deadline, không coi TCP listener là đủ khi chưa xác minh ownership. Wrong executable hoặc recycled PID bị từ chối ngay; Stop dùng cùng ownership check. [Bằng chứng/giới hạn](../reviews/DMS-STABILITY-FOLLOWUP-2026-11-28.md).

## V6.3.x — cockpit restoration (27/11/2026)

Hoàn thiện tiếp: `DemoAppWorkspace` nhận `runtime.hand.app`, tách app đang mở khỏi menu; map tái dùng `OtoLiveMapPanel` ở embedded mode/GPS opt-in, audio local có generation cancellation và pause khi DMS warning, phone là local simulation. Session/control loss unmount các app. Virtual screen chỉ mount khi mở. Head3D vẽ theo thay đổi, giữ drawing buffer của canvas nhỏ và bắt buộc redraw khi resize; dọn cache listeners trong context-lost trước khi dùng lại renderer sau restore. Probe pixel/mobile/desktop và ba recovery cycles/unmount không invalid GPU operations. L2CS có shortcut cạnh camera, cùng state và request owner hiện có.

- `VirtualHandScreen` + `VirtualHandController`: cùng Hands observation refs/classifier V6.2, surface pointer riêng, dwell/pinch, confidence/session gate, timeout mất tay và cooldown dispatch chung. Menu ngoài panel thu gọn; không camera/graph/inference mới.
- `DriverHead3D` phục hồi composite geometry của Head3D legacy, đọc pose/mắt/L2CS từ refs, renderer20Hz tối đa và dispose geometry/material/RAF/observer khi unmount. Freshness dùng `performance.now()` lúc xử lý, tránh timestamp RAF đầu frame đi trước observation.
- `SessionHistoryPanel` đọc endpoint history có ownership hiện hữu khi người dùng mở; không tự fetch/write history trong test thật. Phone ONNX decoder yêu cầu exact class-zero phone metadata và schema5channels; PhoneGazeFusion bind thêm session.
- Chi tiết/giới hạn webcam và independent target evaluation: [báo cáo restoration](../reviews/DMS-FULL-COCKPIT-RESTORATION-REPORT.md).

Follow-up27/11: executable paths được canonical hóa trong Python selector và process identity checker, tránh mixed-separator PATH bị hiểu thành backend-exit. Không bỏ PID/start-time/exe checks; readiness phân biệt exit với identity mismatch. Đã hai lifecycle cycles thật bằng activated/PATH Python3.11.9, không explicit PythonPath. [Bằng chứng](../reviews/DMS-V6.3-STARTUP-PATH-FIX.md).

Startup follow-up V6.3: `DmsRuntime.ps1::Resolve-DmsPython` chọn explicit `-PythonPath`, sau đó backend-local venv, sau đó activated/PATH; preflight dùng cùng interpreter và kiểm tra dotenv trước start. Stop/failed-start cleanup chỉ force-stop process đã qua ownership check, bỏ prompt Y/N. Đã actual lifecycle2cycles trên venv3.11.9; không đổi API/identity/schema. Chi tiết [startup repair](../reviews/DMS-V6.3-STARTUP-REPAIR.md).

## V6.2 — cập nhật gaze/hand

**V6.3 supersedes runtime status:** DB local read-only và hai chu kỳ lifecycle đã PASS. Attention transport có watchdog750ms độc lập frame callback; health failure đưa presentation về UNKNOWN. L2CS có authenticated prepare/warm-up riêng trước crop mới, CPU channels_last với threads bounded, telemetry latency/stale và retry. PhoneTargetAssociationAdapter là seam chưa qualified; thêm session binding, không tạo false target. AudioAlertController sở hữu timer/context và unlock theo gesture; ValidationPanel xuất whitelist scalar opt-in/RAM. Không đổi identity/grants/schema. Xem [V6.3](../reviews/DMS-V6.3-FINAL-STABILIZATION.md) cho bằng chứng và giới hạn.

`SmartDriverCockpit → DriverMonitorDMS → CockpitView` giữ quyền sở hữu một browser camera/frame pump. Một FaceMesh và một Hands browser graph cung cấp refs cho canvas; cockpit bỏ vòng legacy full-frame face-classifier REST liên tục. Eye/yawn/pose dùng compact `/api/dms/attention` có sẵn. Identity capture/approval vẫn là transaction riêng.

Hands21/42 landmarks dùng chung transform video; chỉ một hand mới được chuẩn hóa63features và gửi `/api/hand/predict`. Loader classifier mới chỉ sklearn, không tạo backend Hands graph. Controller yêu cầu phiên lái hợp lệ, confidence/debounce/cooldown, epoch/context/timestamp; hai tay/mất tay/stale không tạo action. Mapping cũ giữ labels, cockpit chỉ chọn ứng dụng demo.

`useL2csGaze → captureGazeCrop → createVisionRequest → /api/gaze/estimate → GazeEstimationService`: crop RGB nhỏ, một in-flight request, lazy pinned safetensors PyTorch CPU, bật/tắt và rate riêng. Auth/driver check không cấp quyền từ inference. `GazeDirectionOverlay` chiếu vector L2CS camera sang video, không lấy head pose làm gaze. Calibration RAM gắn camera/resolution/driver/stream/session; fusion giữ target UNKNOWN cho tới khi adapter được đánh giá. PhoneAttentionAnalyzer V6.1 tiếp tục sở hữu warning gate.

Không schema/migration hoặc thay identity/model cũ. DB hiện lỗi kết nối2003; production webcam/Telegram/history chưa xác minh. [Báo cáo V6.2](../reviews/DMS-V6.2-GAZE-HAND-INTELLIGENCE.md).

## Lịch sử V6

Cập nhật 26/11/2026. Xem [báo cáo V6](../reviews/DMS-V6-SMART-COCKPIT-PROGRESS.md).

- `App.jsx`: `/test3` và `/test5` qua `DmsProtectedRoute`; app authentication tách khỏi face enrollment/verification và driving session.
- `cockpit/SmartDriverCockpit.jsx` tái sử dụng `DriverMonitorDMS` trong `testdata/thucmuctest.jsx` qua prop `renderCockpit`. Engine V5 vẫn sở hữu một camera, FaceMesh/Hands, attention transport, phone tracker, audio và outbox. JSX legacy được giữ để tương thích, chưa tách toàn bộ file lớn.
- `cockpit/CockpitView.jsx`: presentation, camera/face readiness, wizard và lifecycle. `driverFlow.js` sở hữu một transaction async; AbortController, freshness và generation ownership chặn callback cũ. `capture.js` lấy ba frame mới, chỉ giữ trong RAM.
- `data/api/cockpit.py`: entry challenge/verify, cancel và admin inspection. Mọi route có server authentication; entry grant chỉ có purpose `start_driving_session`, ràng buộc driver và app session, một lần, có expiry. Entry verify gọi cùng implementation `identity_verify`, không tin flag client.
- `data/identity_policy.py`: adapter seam cho geometry v1 và quality rejection. Không thay vector/schema/threshold cũ, không có embedding/PAD model mới. `UNVALIDATED`/`NOT_VERIFIED` là giới hạn thật.
- `api.py`: giữ enrollment/replace transaction và Telegram/admin approval có sẵn. End session khóa row, merge monotonic final alert totals và đóng phiên cùng transaction; alert mới sau end bị từ chối. SQL mới có contract tests MySQL/Postgres, chưa chạy ghi DB thật.
- Auth admin là quyền quản trị; app session là yếu tố xác thực chính của prototype. Geometry match chỉ cấp quyền monitoring cho driver đã được cấp tài khoản, không xác nhận owner và không điều khiển xe.

Giới hạn: legacy `is_owner` còn trong API tương thích; V6 diễn giải là match geometry. Không có PAD, 1:N recognition, chống giả ảnh, identity benchmark hoặc end-request queue bền vững khi browser crash. ADAS không nằm trong lần refactor này.

## V6.1 — vision presentation và phone attention

`VisionOverlay.jsx`/`visionGeometry.js` đọc cùng FaceMesh observation refs trong engine, render canvas trong cockpit thay vì bị bỏ qua bởi early return. Dùng một mapping contain/cover/mirror, resize/DPR/RAF cleanup; không tạo MediaPipe hoặc webcam thứ hai. Legacy renderer được thay bằng cùng component; 468 points được vẽ nhưng thiếu iris không tạo gaze.

`DriverGazeEstimator` là relative iris geometry có hiệu chuẩn trong RAM, không phải target model. `PhoneAttentionAnalyzer` tách object visibility, relative gaze và qualified target evidence theo camera/driver/stream/frame/time. Production không có target adapter được đánh giá nên chặn phone warning khi chỉ có YOLO/nhìn xuống; giữ general distraction riêng. Chỉ `phoneAttention.warning` được dùng cho phone audio/history/bridge. Backend serializer ghi rõ visibility-only, không tự suy gaze.

Không đổi mô hình, identity profile, schema hoặc auth/grants. Positive target adapter chỉ tồn tại trong test fixture. Details/evidence: [V6.1 report](../reviews/DMS-V6.1-AI-VISION-FIX-PROGRESS.md).
