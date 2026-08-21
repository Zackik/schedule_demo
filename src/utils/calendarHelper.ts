import { ScheduleEvent } from "../types";

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export function generateInitialEvents(): ScheduleEvent[] {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");

  return [
    {
      id: "ev-1",
      title: "Học Ôn Luyện: Kỹ Thuật Feynman (Toán & Thuật Toán)",
      description: "Thực hành 4 bước giải thích mộc mạc cho người mới bắt đầu, tìm lỗ hổng kiến thức",
      location: "Thư viện Tạ Quang Bửu / Tự học",
      startTime: `${y}-${m}-${d}T09:00:00`,
      endTime: `${y}-${m}-${d}T09:45:00`,
      category: "Study",
      priority: "High",
      cost: 0,
      studyMethodId: "feynman",
      reminderMinutesBefore: 15,
      isSyncedGoogle: true,
      googleEventId: "g-ev-101",
      syncStatus: "synced",
      lastSyncTime: `${y}-${m}-${d}T08:55:00`,
    },
    {
      id: "ev-2",
      title: "Ăn trưa & Trao đổi đối tác",
      description: "Bàn về kế hoạch phân phối giải pháp quản lý lịch thông minh",
      location: "Nhà hàng Saigon Bistro",
      startTime: `${y}-${m}-${d}T12:00:00`,
      endTime: `${y}-${m}-${d}T13:30:00`,
      category: "Work",
      priority: "Medium",
      cost: 180000,
      reminderMinutesBefore: 15,
      isSyncedGoogle: false,
      syncStatus: "unsynced",
    },
    {
      id: "ev-3",
      title: "Phiên Deep Work: Nghiên cứu C++17 & Qt6 Core",
      description: "Khung thời gian 90 phút tập trung cao độ giải quyết bài toán phức tạp",
      location: "Bàn làm việc cá nhân",
      startTime: `${y}-${m}-${d}T14:30:00`,
      endTime: `${y}-${m}-${d}T16:00:00`,
      category: "Study",
      priority: "High",
      cost: 0,
      studyMethodId: "deep_work",
      reminderMinutesBefore: 15,
      isSyncedGoogle: true,
      googleEventId: "g-ev-102",
      syncStatus: "synced",
      lastSyncTime: `${y}-${m}-${d}T08:55:00`,
    },
    {
      id: "ev-4",
      title: "Chạy bộ thể thao & Rèn luyện sức khỏe",
      description: "Chạy 5km tại công viên gần nhà",
      location: "Công viên Tao Đàn",
      startTime: `${y}-${m}-${d}T17:30:00`,
      endTime: `${y}-${m}-${d}T18:30:00`,
      category: "Health",
      priority: "Medium",
      cost: 30000,
      reminderMinutesBefore: 15,
      isSyncedGoogle: false,
      syncStatus: "unsynced",
    },
  ];
}

export function checkConflict(
  newEvent: { startTime: string; endTime: string; id?: string },
  allEvents: ScheduleEvent[]
): ScheduleEvent[] {
  const startA = new Date(newEvent.startTime).getTime();
  const endA = new Date(newEvent.endTime).getTime();

  return allEvents.filter((ev) => {
    if (newEvent.id && ev.id === newEvent.id) return false;
    const startB = new Date(ev.startTime).getTime();
    const endB = new Date(ev.endTime).getTime();
    return startA < endB && endA > startB;
  });
}
