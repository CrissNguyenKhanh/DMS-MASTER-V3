export function cockpitLifecycle(status, flow, sessionId) {
  if (status === "idle") return flow.step === "SESSION_ENDED" ? "SESSION_ENDED" : "SYSTEM_OFF";
  if (status === "error") return "ERROR";
  if (status === "loading" || flow.step === "INITIALIZING") return "INITIALIZING";
  if (status === "locked") return "SESSION_PAUSED";
  if (status === "active") return sessionId ? "MONITORING" : "AUTHORIZED";
  if (flow.step === "VERIFYING") return "VERIFYING";
  if (flow.step === "AUTHORIZED") return "AUTHORIZED";
  return flow.profile?.has_registered ? "DRIVER_DETECTING" : "CAMERA_READY";
}

export function systemHealthState(health,failed=false){
  if(failed)return "BACKEND_DISCONNECTED";
  if(!health)return "INITIALIZING";
  return health.database?.available===true ? "READY" : "DATABASE_UNAVAILABLE";
}

export function attentionPresentation(metrics = {}, phone = {}, cameraOn, phoneAttention = {}, backendAvailable=true) {
  if (!cameraOn) return { level: "unknown", label: "Chưa giám sát", detail: "Bật camera để bắt đầu." };
  if(!backendAvailable)return {level:"unknown",label:"Backend chưa sẵn sàng",detail:"Chưa có health/database hợp lệ; không giữ kết luận attention cũ."};
  if (metrics.attention_state === "HIGH_RISK") return { level: "critical", label: "Cảnh báo kết hợp", detail: "Nhiều tín hiệu đang được xác nhận." };
  if (metrics.attention_state === "DROWSY") return { level: "warning", label: "Có dấu hiệu buồn ngủ", detail: "Kiểm tra mắt và thời gian nhắm/lim dim." };
  if (["YAWNING", "DISTRACTED"].includes(metrics.attention_state)) return { level: "warning", label: metrics.attention_state === "YAWNING" ? "Phát hiện ngáp" : "Đầu rời hướng trước", detail: "Đối chiếu quan sát camera." };
  if (phoneAttention.warning === true) return { level: "warning", label: "Nhìn điện thoại kéo dài", detail: "Gaze-to-phone được xác nhận đủ thời gian." };
  if (metrics.attention_state !== "NORMAL") return { level: "unknown", label: "Chưa đủ dữ liệu", detail: "Không suy ra người lái an toàn từ dữ liệu thiếu." };
  if (phone.status === "LOW_CONFIDENCE") return { level: "caution", label: "Cần quan sát thêm", detail: "Ứng viên điện thoại có độ tin cậy thấp." };
  return { level: "normal", label: "Đang chú ý", detail: "Chưa có tín hiệu cảnh báo attention được xác nhận." };
}
