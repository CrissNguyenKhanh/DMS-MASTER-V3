# DMS V7 — Roadmap và backlog

Ước lượng effort là person-days cho prototype, chưa gồm thu dữ liệu/approval pháp lý. Không tự triển khai toàn bộ backlog. Metrics bên dưới là **cần đo**, chưa là kết quả hay release threshold được phê duyệt.

| Priority / feature / effort | User problem → user story / scope | Dependencies / acceptance / metrics | Privacy / dữ liệu |
|---|---|---|---|
| P0 Phone target evaluation,10–20d + thu dữ liệu | Không cảnh báo khi nhìn phone → phân biệt visibility và looking; adapter thay thế có release record | Mười scenario, labels độc lập, camera protocol, split người/phiên; đo target precision/recall/UNKNOWN/false-warning runs theo exposure và onset/release. Chỉ nối warning khi đạt tiêu chí đăng ký trước | Consent, scalar study; ground truth box/gaze cần protocol ảnh riêng; không tự promote |
| P0 Adaptive fatigue,8–15d | Mắt/kính/ánh sáng khác nhau → calibration cá nhân, không ngưỡng demo | EAR/PERCLOS/yawn labels/open baseline; đo false alerts/phút, recall temporal, coverage và delay theo nhóm; giữ UNKNOWN khi thiếu nguồn | Không dùng clinical score; template cá nhân chỉ lưu khi consent và version binding |
| P0 Smart alert manager,4–8d | Spam và khó hiểu → tiers/reason/ack/release thống nhất | V7 evidence RAM đã có; còn policy review/audio thật và durable event schema. Đo duplicate rate, false alerts/time, acknowledge usability, stale-warning count | Event allowlist, không ảnh/raw identity; retention cần owner quyết định |
| P0 Live regression/performance,5–10d | Mock PASS nhưng trải nghiệm chưa rõ → manual protocol và profile trên máy demo | DB demo, người/camera có consent; đủ tất cả nhóm Test Plan, p50/p95/accepted Hz/stale/RSS/CPU/onset delay | Không unattended enrollment/Telegram; chỉ báo aggregate đã khử định danh |
| P0 AI evaluation pipeline,8–15d | Không biết cần train gì → provenance/splits/versioned holdout/report | Study/evaluator có sẵn; thêm artifact schema/label review/CI read-only. Đo leakage violations, scenario coverage, model baseline/candidate deltas/CI; không auto release | Licensed data, pinned hashes, weights ngoài Git; rollback trước promotion |
| P1 Personalized calibration,5–10d | Mỗi lần đổi camera phải đo lại → profile binding rõ | Current RAM references; future consented persistence theo driver/camera/version, reset trên mismatch. Đo completion/rejection rate và drift/angular error có ground truth | Gaze references có tính cá nhân; export/delete/version/retention trước persistence |
| P1 Privacy & data management,8–15d | Không biết lưu gì/xóa ở đâu → authenticated data request và retention | V7 checklist/clear RAM đã có; cần owner policy, auth audit, reviewed migration/dry-run trước DB thật. Đo deletion/export coverage/audit completeness và retention compliance | Không xóa enrollment/DB thật tự động; encryption-at-rest và access audit phải đánh giá |
| P1 Safety reports,5–10d | Chỉ tổng đếm, khó đọc diễn biến → timeline/UNKNOWN periods/technical quality | V7 aggregate reports/CSV/print đã có; cần versioned event schema/migration demo+consent, pagination. Đo missing fields/coverage accuracy/idempotency/permission failures | Privacy filters mặc định, không safety score thiếu rubric, không ảnh |
| P1 VI/EN/KO & audio,5–8d + review | Legacy copy còn lẫn ngôn ngữ → toàn bộ luồng hiểu được | V7 catalog workspace/local speech đã có; dịch enrollment/technical errors với native review, voice/device matrix. Đo untranslated keys/task success/voice availability và alert comprehension | Local voice only; không gửi nội dung tới dịch vụ giọng cloud |
| P1 Offline-first,10–20d | Mất mạng dừng nguồn backend → local/degraded monitoring minh bạch | Loaded graphs chạy local; cần packaging/license assets, local attention adapter, bounded protected queue và consented sync. Đo cold-offline availability/queue bounds/replay/idempotency | Không cache raw biometrics/token/API responses trong SW; không offline authorization giả |
| P1 Low-light support,8–15d + phần cứng | Camera thường mất mắt trong tối → đánh giá NIR/IR camera | Chọn camera/dataset có license và consent; benchmark held-out ánh sáng/kính. Đo coverage/false alerts/recall/latency theo lux, không hứa hỗ trợ trước đo | Thiết bị/ảnh nhạy cảm, protocol retention riêng; không mua/cài driver tự động |
| P2 Mobile companion,15–30d | Muốn xem report sau chuyến → app read-only có quyền | P0 stable, API version/auth refresh/device revocation, UX review. Đo task completion/sync reliability/permission regressions | Không live distraction controls; consent/link thiết bị, TLS/deployment review |
| P2 Fleet management,25–50d | Owner cần quản lý nhiều thiết bị → future tenant-scoped authorized summaries | Sau P0 + threat model/roles/tenant isolation/migrations reviewed. Đo cross-tenant leaks=0 trong test, report latency/access audit | Không mặc định chia raw biometrics; retention/market review trước triển khai |

## Lộ trình

- **V7 hiện tại:** product workspace/modes/evidence/reports/privacy/local catalog và QA local. Chưa full product acceptance, webcam/accuracy còn thiếu.
- **V7.1:** P0 live protocol + data/target evaluation, profile CPU contention; giải quyết input/camera/signs trước nghĩ training.
- **V7.2:** target adapter candidate riêng và fatigue/alerts theo holdout; không bật phone warning cho tới independent review/release record.
- **V7.3:** hoàn tất localization, authenticated privacy workflow/retention và reviewed event schema trên DB demo; hardening auth/CDN/dependencies/deployment.
- **V8 tương lai:** offline packaging, low-light hardware study rồi mobile/fleet sau khi core đạt acceptance. Chưa có lịch/nguồn lực được cam kết.

Handoff tiếp: ưu tiên dữ liệu và nghiệm thu thật thay vì thêm tên phiên bản hoặc train lại thiếu căn cứ.
