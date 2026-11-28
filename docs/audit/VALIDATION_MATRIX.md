# DMS — validation matrix

## V7 — mới nhất 28/11/2026

[V7 quality report](../reviews/DMS-V7-FINAL-QUALITY-REPORT.md): **backend201PASS/1SKIP** (202total), **frontend229PASS**, **cockpit126PASS/0pageerrors/0invalidGL**, production routes19PASS, print-style5PASS, mobile settings2PASS. Alert contract đủ9 loại và `high_risk` route PASS. Real graph10PASS/13CDN200 trên fake pattern640×480; không webcam accuracy. Lint0errors/2warnings cũ, buildPASS/Three chunk warning còn. Runtime19/Python selection5/negativepreflight1PASS, owned stop/start thật, MySQLread-onlyPASS, frontend/backend200, visionanonymous401, hashCheckOnlyPASS, protected46/46unchanged. Npm full audit0 sau vá prod/dev; Python scanner NOT TESTED.

Actual L2CS/phone benchmarks và hand Flask200/400 trên input tổng hợp PASS; hand sklearn train1.6.1/runtime1.7.2 VERSION_MISMATCH. Phone target live positive **BLOCKED** vì chưa evaluated predictor/labels; **REAL WEBCAM VERIFIED/ACCURACY VALIDATED chưa có**. Product workspace/modes/reports/privacy/catalog đã triển khai; legacy localization, native print/PDF pagination, server data rights/retention/event timeline, cold-offline và business DB writes/Telegram/live biometric chưa được xác minh. App để chạy5173/8000 NoExternalIntegrations; QA processes/Chrome cách ly được đóng sau test.

## V6.4 — mới nhất 28/11/2026

[Phone Attention & product roadmap](../reviews/DMS-V6.4-PHONE-ATTENTION-PRODUCT-ROADMAP.md): backend**196PASS/1SKIP**197total;frontend**222PASS**;cockpit**99PASS/0pageerrors/0invalidGL**;production routes**19PASS**;study desktop/mobile/context-stopPASS. Real pinned MediaPipe/WASM**10PASS/13CDN200/0failedrequests** trên fake camera. Lint0errors/2warnings cũ,buildPASS,Three chunk warning còn. Runtime19/Python selector5/negativepreflightPASS;real startup/frontend200/backend200/MySQLread-onlyPASS,visionanonymous401;protected46/46unchanged,gaze hashPASS.

L2CS benchmark actualweights/numericalcomparison +8Flaskroutes PASS trên crop tổng hợp; không accuracy. Synthetic grouped evaluator CLI PASS/missing-dataBLOCKEDexit2. **REAL WEBCAM VERIFIED và ACCURACY VALIDATED chưa có**;phone-target live BLOCKED vì thiếu evaluated predictor/labels. Không business DB writes/Telegram/enrollment trong QA;app để chạyNoExternalIntegrations. Chi tiết metric/limits/commands ở báo cáo, protocol riêng tránh gán scenario thành truth.

## Latest — 28/11/2026

[Stability follow-up](../reviews/DMS-STABILITY-FOLLOWUP-2026-11-28.md) thay các số cũ bên dưới: **backend190PASS/1SKIP, frontend214PASS, cockpit93PASS/0pageerrors/0invalidGL, production route19PASS/0pageerrors**. Frame-freeze probe trước:6phone/48hand sends khi pause trong800ms; sau:0/0, overlay hết hạn. Presented-frame counter/fallback và Hands capture qua FaceMesh await có unit/browser regression. Gaze resize/pixels và future timestamp capture regressionsPASS. Real pinned MediaPipe/WASM10checksPASS/13CDNHTTP200/0failed requests trên fake camera; không accuracy.

Lint0errors/2warnings cũ,buildPASS; entry JS247,79kB (cũ1.677,21kB), Three.js chunk warning còn. Runtime19checks/Python selector5checks/negativepreflightPASS; hai actual start/health/stop cyclesPASS, DBread-onlyPASS sau bật MySQL hiện có. Generic frontend identity mismatch gặp một lần trước cập nhật diagnostic; nguyên nhân OS chưa được chứng minh. Metadata thiếu nay chờ bounded, wrong PID/path vẫn bị từ chối.46/46protected files không đổi. Webcam, âm thanh nghe được, live approval/biometric/history writes và accuracy vẫn NOT VERIFIED.

Cập nhật 27/11/2026, branch `fix/dms-ai-detection-overhaul`.
Chi tiết hiện tại: [DMS full cockpit restoration](../reviews/DMS-FULL-COCKPIT-RESTORATION-REPORT.md).

## V6.3.x — cockpit restoration

Lượt hoàn thiện tiếp27/11: **backend184PASS/1SKIP;frontend204PASS;browser86PASS/0pageerrors/0invalidGLoperations**. Thêm local audio/map/call UI và GPU loss/recovery, pixel assertions cho head sau resize; tiles/GPS/API/graphs vẫn mock trong86checks. Probe riêng3WebGL recoverycycles+unmount/pixels16checksPASS. Real pinned MediaPipe CDN/WASM negative probe10checksPASS/13responses200/0failedrequests trên fake camera640x480, không webcam accuracy. Lint0errors/2warnings ở User cũ,buildPASS;DB/preflightPASS;negativepreflightPASS;12runtime+5selectorchecksPASS;gaze hashCheckOnlyPASS. Snapshot86,46/46protectedfileskhôngđổi. App5173/8000HTTP200,DBavailable;browserQA/5179đãdọn. Thông tin này thay các con số lượt trước trong bảng dưới.

| Phạm vi | Kết quả cuối |
|---|---|
| Backend trên venv3.11.9 |184PASS/1SKIP,185total,exit0|
| Frontend unit |199PASS,exit0|
| Lint/build |0errors/5warnings;buildPASS,bundle warning còn|
| Browser/WebGL/canvas |70checksPASS/0pageerrors;camera/API/MediaPipe/Socket.IO mock|
| Local retained artifacts |Hand route200;phone exact class0 metadata + blank-frame inference187,01ms/0boxes;L2CS12routesPASS,median261,21/p95326,13ms,crop tổng hợp|
| Startup/database |MySQL local bật lại;SELECT1/preflightPASS;2actualNoExternalIntegrations lifecyclecyclesPASS;12runtime+5Python-selectorchecksPASS|
| Preservation |46/46protectedfileskhôngđổi;noinstall/training/checkpointdownload/commit/push|
| Webcam/accuracy |NOT VERIFIED;không live Telegram/enrollment/historywrite;gaze target predictor chưa đủ điều kiện,giữUNKNOWN|

App giữ chạy trên5173/8000 cho manual acceptance,externalintegrations disabled. BrowserQA/Vite5179 đã dọn. Các kết quả cũ bên dưới là lịch sử phiên trước.

## V6.3 — kết quả phiên trước

Follow-up27/11: **12runtime checks+5Python-selector checks PASS**, negative preflight PASS; **2actual activated/PATH venv3.11.9 lifecycle cycles PASS** sau sửa mixed-separator ownership false-negative. Không truyền PythonPath trong lifecycle để bao phủ đúng cách người dùng chạy. Không chạy lại toàn bộ AI/UI tests cho thay đổi launcher này. [Chi tiết](../reviews/DMS-V6.3-STARTUP-PATH-FIX.md).

Startup follow-up trên **venv3.11.9 thực tế của người dùng**: backend179PASS/1SKIP; interpreter selection4PASS, missing-dotenv preflight negativePASS, ownership9PASS; NonInteractive lifecycle2cyclesPASS; gaze12real-weight/synthetic-routePASS (median324,16ms,p95392,02ms). Startup HTTP200/DBavailable sau cài đúng hai dependency thiếu. Kết quả3.10 bên dưới là lịch sử môi trường khác; xem [startup repair](../reviews/DMS-V6.3-STARTUP-REPAIR.md).

Bổ sung venv người dùng Python3.11.9: sửa missing-dotenv/preflight/stop prompts; backend179PASS/1SKIP,2lifecyclecycles NonInteractive PASS,4interpreter selection checks+negative dependency fixture PASS. Hai leaf dependencies đã cài đúng venv;31protected hashes không đổi. [Startup repair](../reviews/DMS-V6.3-STARTUP-REPAIR.md).

Bổ sung: real pinned MediaPipe CDN/WASM/WebGL probe **10checksPASS/0pageerrors**,13resourcesHTTP200, không failed request. Camera640x480 là Chromium fake pattern; auth/API/Socket.IO mock; không face/hand accuracy. Không gộp10check này với54mockchecks thành bằng chứng webcam thật. Xem [continuation](../reviews/DMS-V6.3-CONTINUATION-VALIDATION.md).

- Backend: 179 PASS / 1 SKIP (180 total); frontend: 189 PASS. Lint: 0 errors / 5 legacy warnings; production build PASS, còn bundle >500kB.
- Browser: 54 kiểm tra PASS / 0 page errors; camera Chromium giả, API/Socket.IO/MediaPipe mock; có canvas pixels, calibration, enrollment/reconnect và scalar export.
- MySQL read-only SELECT1 và preflight PASS; backend/frontend HTTP200, anonymous auth401; hai chu kỳ start/health/stop thực tế PASS. Runtime ownership: 9 kiểm tra PASS.
- L2CS checkpoint thật: warm-up + 12 Flask request tổng hợp PASS, median446,67ms/p95504,91ms, 0/12 quá750ms. Hand thật route200; phone ONNX thật load/forward PASS trên ảnh hằng. Không là accuracy.
- Webcam thật, loa thật, Telegram/enrollment/history writes thật và target-association accuracy: NOT VERIFIED.
- Protected hashes31/31 không đổi; không sửa `.env`, model cũ, ADAS hoặc auth/identity modules trong V6.3. Snapshot/log riêng `.runtime/dms-v6.3/`.

## Kết quả cuối V6.2 (26/11/2026)

Chi tiết hiện tại: [V6.2 gaze/hand handoff](../reviews/DMS-V6.2-GAZE-HAND-INTELLIGENCE.md). Các mục V6.1 phía dưới là lịch sử.

| Kiểm tra | Kết quả | Giới hạn |
|---|---|---|
| Backend full unittest | **172 PASS / 1 SKIP**, 173 total, exit0 | Mock/synthetic/in-process; optional ByteTrack skip |
| Frontend full Node tests | **180 PASS**, exit0 | Thêm hand/calibration/gaze/projection/fusion/transport; chưa accuracy webcam |
| Lint / build | **PASS**, 0errors/7warnings; chunk >500kB | Warnings cũ; chưa đánh giá performance full pipeline |
| Chrome Playwright | **47 PASS / 0 page errors** | Actual hand/face/gaze canvas pixels; fake camera, graph/API/Socket.IO mock |
| L2CS real model | **PASS** hash, strict load, 6 CPU forward, Flask route200 | Constant RGB crop và auth mock; warm median485,47ms, không accuracy |
| Hand real model | **PASS** load, 63 features, Flask route200 | Synthetic vector; năm labels đúng mapping, không false-action benchmark |
| Model fetch check-only | **PASS** | Checkpoint95,8MB trong ignored cache; research-use terms riêng, không redistribute |
| Preflight + MySQL SELECT1 | **FAIL** kết nối, OperationalError2003 | Xác nhận ngoài sandbox; không thay `.env` hoặc DB; V6.1 PASS không đại diện hiện tại |
| Protected hashes | **31/31 không đổi** | `.env`, old models, ADAS, auth/identity/verification; API AST chỉ hand parser/loader và vision registration |
| Gaze-to-phone live | **UNKNOWN / chưa qualified target adapter** | Calibration sáu bước là reference, không phát confirmed phone warning |
| Webcam/WASM/audio/identity/Telegram/history live | **NOT VERIFIED** | Không enroll/gửi Telegram/ghi DB thật trong test |

Private evidence `.runtime/dms-v6.2/`, screenshots `output/playwright/dms-v6.2/`; không dùng số FPS mock trong ảnh làm benchmark thật.

## Kết quả cuối V6.1

| Kiểm tra | Kết quả | Giới hạn |
|---|---|---|
| Backend full unittest | **160 PASS / 1 SKIP**, 161 tổng, exit 0 | Synthetic/mock/in-process; ByteTrack optional ngoài DMS skip |
| Frontend full Node tests | **160 PASS / 0 FAIL**, exit 0 | Gồm TC01–12 phone attention, overlay/gaze/468/privacy; positive gaze target dùng fixture, không live |
| Lint / production build | **PASS**, lint 0 errors/7 warnings | Build còn chunk >500 kB; debug markers bị loại khỏi bundle |
| Chrome Playwright | **31 kiểm tra PASS / 0 page errors**, exit 0 | Actual canvas pixels/resize/mirror; camera/MediaPipe/API/Socket.IO mock |
| Preflight + MySQL SELECT 1 | **PASS**, exit 0 | Chỉ đọc, không start/migrate/install; trạng thái DB đã đổi so phiên V6 |
| Protected hashes | **31/31 không đổi** | `.env`, models/ADAS, identity/auth modules; AST ADAS route không đổi |
| Phone object visibility | Pipeline và regression giữ nguyên | Không còn trực tiếp kích hoạt phone warning/audio/bridge/history |
| Gaze-to-phone live | **NOT VERIFIED / không có target adapter live** | Phone + nhìn xuống không được thành CONFIRMED; state machine positive chỉ synthetic |
| Webcam/WASM/audio/accuracy/FPS thật | **NOT VERIFIED** | Không dùng fake graph FPS để báo performance MediaPipe |
| Telegram/enrollment/history DB writes thật | **NOT VERIFIED** | Không gửi tin nhắn hoặc ghi biometric/events trong phiên |

Logs riêng `.runtime/dms-v6.1/`; screenshots ignored ở `output/playwright/dms-v6.1/`.
Hạn chế FaceMesh identity/PAD và sklearn mismatch từ V5/V6 vẫn tồn tại.

## Kết quả cuối V6

| Kiểm tra đã thực thi | Kết quả | Giới hạn |
|---|---|---|
| Backend unittest discover full | 159 tổng: **158 PASS / 1 SKIP**, exit 0 | Synthetic/mock/in-process; optional ByteTrack ngoài DMS skip |
| Frontend Node tests full | **135 PASS / 0 FAIL**, exit 0 | Bao gồm 9 flow + 5 cockpit contract tests mới |
| Frontend lint | **0 errors / 7 warnings**, exit 0 | Còn hooks warnings legacy/Medical/map |
| Production build `VITE_API_BASE=/` | **PASS**, exit 0 | Bundle >500 kB; output riêng `.runtime/dms-v6/build` |
| Production diagnostics marker check | **PASS** | Static bundle check, không phải browser production test |
| Playwright Chrome | **20 kiểm tra PASS / 0 page errors**, exit 0 | Isolated fake camera; API/Socket.IO/MediaPipe mock; không real inference |
| Protected manifest V6 | **28/28 không đổi** | `.env`, runtime artifacts, ADAS theo baseline V6 |
| Startup `-CheckOnly` | **FAIL**, exit 1 | Dừng ở DB probe/stderr PowerShell; không start/migrate/install |
| DB `SELECT 1` riêng | **FAIL**, connection refused 2003 | Không ghi dữ liệu; V5 trước đây PASS không áp dụng cho trạng thái hiện tại |
| End session / final alert seal | Contract tests **PASS** cho MySQL/Postgres | Chưa concurrency/fault-test DB thật; chưa có durable end queue khi browser crash |
| Identity quality/entry/grants | Synthetic/mock **PASS** | Geometry v1 chưa benchmark identity/PAD; client freshness không chống replay ảnh ở server |
| Model compatibility | Landmark VERSION_MISMATCH 1.7.2 / 1.6.1 còn tồn tại | Không thay weights/packages; xem `MODEL_EVALUATION.md` |
| Webcam/WASM/audio/FPS/accuracy thật | **NOT VERIFIED** | Browser mock không xác nhận các mục này |
| Enrollment/Telegram/history DB thật | **NOT VERIFIED** | Không ghi biometric/DB hoặc gửi Telegram thật trong phiên |

Evidence riêng `.runtime/dms-v6/`; screenshots `output/playwright/dms-v6/` (ignored).
Không có kết quả live integration mới để nâng mức đảm bảo sinh trắc hoặc an toàn xe thật.

## Lịch sử V5

Giữ nguyên kết quả phiên trước để đối chiếu; chi tiết:
[DMS V5 checkpoint](../reviews/DMS-V5-AI-FIX-PROGRESS.md).

| Kiểm tra đã thực thi | Kết quả cuối | Giới hạn |
|---|---|---|
| Backend unittest discover full | 144 tổng: 143 PASS / 1 SKIP; exit 0 | Mock/synthetic/in-process API; optional ByteTrack skip ngoài DMS |
| Frontend Node tests full | 121 PASS / 0 FAIL; exit 0 | Không phải browser/WebGL/webcam thật |
| Frontend lint | 0 errors / 16 warnings; exit 0 | Còn cảnh báo hooks |
| Frontend production build `VITE_API_BASE=/` | PASS; exit 0 | Chunk lớn hơn 500 kB |
| Production diagnostics markers | Không có marker panel/export trong bundle | Static artifact check |
| Development script `-CheckOnly` | PASS; MySQL read-only probe PASS | Không start service/migrate/install |
| Model load + inference | sklearn/ONNX/FaceMesh synthetic PASS | Không phải accuracy/recall/FAR/FRR |
| Model compatibility | Landmark VERSION_MISMATCH 1.7.2 / 1.6.1 | Load được không chứng minh tương thích thống kê |
| Protected manifest | 19/19 file không đổi | `.env`, runtime artifacts, ADAS trong baseline V5 |
| Browser smoke Playwright | BLOCKED bởi automatic approval review: usage limit | Chưa có kết quả browser PASS |
| Webcam thật/audio/real FPS | NOT VERIFIED | Cần người dùng chạy manual acceptance |
| Identity/enrollment/Telegram/replace thật | NOT VERIFIED | Không gửi thông báo hoặc ghi biometric/DB trong phiên |
| Outbox SQL MySQL/Postgres | Contract test PASS | Chưa fault-test ghi DB demo thật |
| ADAS runtime | Ngoài phạm vi sửa V5 | Chỉ chạy suite có sẵn; không khẳng định accuracy ADAS |

Evidence riêng ở `.runtime/dms-v5/`: baseline/final logs, model-probe JSON,
protected hashes và source snapshots. Không đăng private logs hoặc secrets.
Các test thất bại do fixture trong quá trình phát triển đã được sửa và chạy lại;
kết quả cuối ở bảng là của source cuối phiên, không dùng kết quả cũ thay kiểm thử mới.
