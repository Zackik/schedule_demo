import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "vi" | "en" | "zh";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, ...args: any[]) => string;
}

const translations: Record<string, Record<string, string>> = {
  en: {
    "Lịch Trình & Sự Kiện": "Schedule & Events",
    "Sơ Đồ Học Tập & Quiz": "Study Flowchart & Quiz",
    "Trợ Lý AI (Gemini)": "AI Assistant (Gemini)",
    "Pomodoro & Deep Work": "Pomodoro & Deep Work",
    "Thống Kê & Chi Phí": "Statistics & Costs",
    "Nhật Ký Tương Tác": "Interaction Logs",
    "Google Sync & Cài Đặt": "Google Sync & Settings",
    "Mã Nguồn C++ Qt6": "C++ Qt6 Source Code",
    "Quản Lý Lịch Trình Thông Minh (Google Calendar + Gemini AI)": "Smart Schedule Manager",
    "Tổng: {0} sự kiện trong cơ sở dữ liệu": "Total: {0} events in database",
    "Sẵn sàng (Ready)": "Ready",
    "Thông Báo Bên Ngoài: Bật": "External Notifications: On",
    
    // Settings Tab
    "Cài Đặt Hệ Thống": "System Settings",
    "Quản lý thông báo, đồng bộ hóa và lưu trữ": "Manage notifications, synchronization and storage",
    "Ngôn ngữ (Language)": "Language",
    "Tiếng Việt": "Vietnamese",
    "Tiếng Anh": "English",
    "Tiếng Trung": "Chinese",
    "1. Quyền Thông Báo (OS Level)": "1. OS Notifications",
    "Sử dụng Native Notification API để báo trước khi sự kiện bắt đầu.": "Use Native Notification API for event reminders.",
    "Bật Thông Báo Desktop": "Enable Desktop Notifications",
    "Tắt Thông Báo": "Disable Notifications",
    "Trạng thái:": "Status:",
    "Đã cấp quyền": "Granted",
    "Bị từ chối": "Denied",
    "Chưa cấp quyền": "Default/Unrequested",
    "Đang bật": "Enabled",
    "Đang tắt": "Disabled",
    "2. Quản Lý Dữ Liệu Lịch (Local & Import)": "2. Data Management (Local & Import)",
    "Dữ liệu được lưu trữ tự động qua localStorage.": "Data is automatically stored via localStorage.",
    "Xuất Dữ Liệu Lịch (.json)": "Export Schedule (.json)",
    "Nhập Dữ Liệu Lịch (.json)": "Import Schedule (.json)",
    "Xóa Toàn Bộ Dữ Liệu": "Clear All Data",
    "Bạn có chắc chắn muốn xóa toàn bộ sự kiện không? Hành động này không thể hoàn tác.": "Are you sure you want to delete all events? This action cannot be undone.",
    "3. Cấu Hình API Keys (Gemini & Google)": "3. API Keys Configuration (Gemini & Google)",
    "Nhập API Key để sử dụng tính năng AI và đồng bộ. API key chỉ lưu trên trình duyệt của bạn (localStorage).": "Enter API keys for AI and Sync features. Keys are saved in your browser (localStorage).",
    "Hiện Key": "Show Key",
    "Ẩn Key": "Hide Key",
    "Gemini API Key (Google AI Studio)": "Gemini API Key (Google AI Studio)",
    "Lưu & Kiểm Tra": "Save & Test",
    "Google Calendar Sync Credentials": "Google Calendar Sync Credentials",
    "Google API Key": "Google API Key",
    "Google Client ID (OAuth 2.0)": "Google Client ID (OAuth 2.0)",
    "Lưu Credentials": "Save Credentials",
    "4. Đồng Bộ Google Calendar (Tính năng nâng cao)": "4. Google Calendar Sync (Advanced)",
    "Đồng bộ hóa 2 chiều tự động và thủ công.": "2-way automatic and manual synchronization.",
    "Tự Động Đồng Bộ": "Auto Sync",
    "Bật đồng bộ tự động mỗi khi thêm/sửa/xóa sự kiện": "Enable auto-sync on add/edit/delete",
    "Kiểm Tra Sức Khỏe API": "API Health Check",
    "Chưa kiểm tra": "Not checked",
    "Đang kiểm tra...": "Checking...",
    "Mô phỏng lỗi Token để test Auto-Refresh": "Simulate Token Error to test Auto-Refresh",
    "Mô Phỏng Refresh Token": "Simulate Refresh Token",
    "Bắt Đầu Đồng Bộ Tất Cả Ngay": "Sync All Now",
    "Tiến trình đồng bộ đang chạy ngầm...": "Sync process running in background...",
    
    // Schedule Tab
    "Tìm kiếm sự kiện, môn học...": "Search events, subjects...",
    "Lọc theo:": "Filter by:",
    "Tất cả danh mục": "All categories",
    "Học tập": "Study",
    "Giải trí": "Entertainment",
    "Công việc": "Work",
    "Sức khỏe": "Health",
    "Lọc đồng bộ:": "Sync filter:",
    "Tất cả": "All",
    "Đã sync": "Synced",
    "Chưa sync": "Unsynced",
    "Lỗi": "Error",
    "Sắp xếp theo:": "Sort by:",
    "Thời gian (Sớm nhất)": "Time (Earliest)",
    "Thời gian (Muộn nhất)": "Time (Latest)",
    "Ưu tiên (Cao ➔ Thấp)": "Priority (High ➔ Low)",
    "Ưu tiên (Thấp ➔ Cao)": "Priority (Low ➔ High)",
    "Hôm Nay": "Today",
    "Thêm Sự Kiện": "Add Event",
    "Tên sự kiện / Môn học...": "Event name / Subject...",
    "Bắt đầu (Giờ & Ngày)": "Start (Time & Date)",
    "Kết thúc": "End",
    "Độ Ưu Tiên": "Priority",
    "Thấp (Low)": "Low",
    "Thường (Medium)": "Medium",
    "Khẩn (High)": "High",
    "Lưu (Save)": "Save",
    "Hủy": "Cancel",
    "Chưa có sự kiện nào. Hãy nhấn 'Thêm Sự Kiện' để bắt đầu lên lịch trình.": "No events found. Click 'Add Event' to start scheduling.",
    "Không tìm thấy sự kiện nào khớp với bộ lọc.": "No events match the current filter.",
    "Chỉnh Sửa Sự Kiện": "Edit Event",

    // Pomodoro
    "Mục Tiêu & Trạng Thái": "Goal & Status",
    "Mục tiêu buổi tập trung": "Focus session goal",
    "Vui lòng chọn một sự kiện học tập từ tab 'Lịch Trình' hoặc nhập mục tiêu trực tiếp vào đây.": "Please select a study event from the 'Schedule' tab or enter a goal directly here.",
    "Đã khóa": "Locked",
    "Chế độ học:": "Study mode:",
    "Chưa chọn sự kiện": "No event selected",
    "Vui lòng thiết lập bộ đếm": "Please setup timer",
    "Đang tập trung": "Focusing",
    "Đang tạm dừng": "Paused",
    "Đang nghỉ ngắn": "Short break",
    "Đang nghỉ dài": "Long break",
    "Tập Trung": "Focus",
    "Dừng": "Stop",
    "Tiếp tục": "Resume",
    "Tạm Dừng": "Pause",
    "Nghỉ Ngắn (5p)": "Short Break (5m)",
    "Nghỉ Dài (15p)": "Long Break (15m)",

    // AI Tab
    "Xử lý ngôn ngữ tự nhiên thông minh": "Smart Natural Language Processing",
    "Nhập văn bản chứa các thông tin lịch trình (ví dụ: 'Tuần sau học Toán giải tích vào lúc 9h sáng thứ 2, chiều thứ 3 đi học tiếng Anh 2 tiếng, ưu tiên cao...'). AI sẽ tự động phân tích và tạo lịch cho bạn.": "Enter text containing schedule info (e.g. 'Next week study Calculus at 9am Monday, afternoon Tuesday study English...'). AI will automatically analyze and create events.",
    "Phân Tích & Tạo Lịch": "Analyze & Create Schedule",
    "Đang phân tích...": "Analyzing...",
    "Kết quả trích xuất:": "Extracted Results:",
    "Thêm Tất Cả Vào Lịch": "Add All to Schedule",
    "Phân tích hoàn tất! Tìm thấy": "Analysis complete! Found",
    "sự kiện": "events",

    // Stats & Timeline Tab
    "Kiểm Toán & Phân Tích Lịch Trình Hôm Nay": "Today's Schedule Audit & Analysis",
    "Phân Tích & Đánh Giá": "Analysis & Evaluation",
    "Tổng quan phân bổ": "Allocation Overview",
    "Thời gian có kế hoạch:": "Planned Time:",
    "Sự kiện hôm nay:": "Today's Events:",
    "giờ": "hours",
    "việc": "events",
    "Dòng thời gian sự kiện": "Event Timeline",
    "Đang diễn ra": "In Progress",
    "Đã xong": "Completed",
    "Sắp diễn ra": "Upcoming",
    "Chưa có lịch trình nào cho hôm nay.": "No schedule for today yet.",
    "Hôm nay bạn chưa có kế hoạch nào. Một ngày không có mục tiêu rất dễ bị lãng phí. Hãy dành 5 phút để thêm công việc hoặc giờ học nhé!": "You have no plans for today. A day without goals is easily wasted. Take 5 minutes to add tasks or study time!",
    "Tổng thời gian có kế hoạch hôm nay chỉ là {0} giờ. Khá ít! Bạn có đang để lãng phí quá nhiều thời gian trống? Cố gắng đặt thêm thời gian học tập hoặc làm việc tập trung.": "Total planned time today is only {0} hours. Quite low! Are you wasting too much free time? Try scheduling more focused study or work time.",
    "Tổng thời gian kế hoạch: {0} giờ. Lịch trình nhẹ nhàng. Đảm bảo những khoảng thời gian trống không bị trôi qua vô ích do lướt mạng xã hội hay trì hoãn nhé.": "Total planned time: {0} hours. A light schedule. Ensure your free blocks aren't wasted scrolling social media or procrastinating.",
    "Tổng thời gian kế hoạch: {0} giờ. Bạn có một lịch trình hợp lý, cân bằng giữa làm việc và nghỉ ngơi. Cố gắng duy trì sự tập trung lúc làm việc!": "Total planned time: {0} hours. A balanced schedule between work and rest. Maintain your focus while working!",
    "Tổng thời gian kế hoạch: {0} giờ. Lịch trình hôm nay khá dày đặc. Tuyệt vời với nỗ lực của bạn, nhưng nhớ xen kẽ các khoảng nghỉ ngắn để tránh kiệt sức (burnout).": "Total planned time: {0} hours. A dense schedule today. Great effort, but remember to interleave short breaks to avoid burnout.",
    "Chú ý: Có những khoảng trống lớn (hơn 3 giờ) giữa các sự kiện. Đây là thời điểm rất dễ bị lười biếng hoặc mất đà. Hãy quản lý chúng cẩn thận!": "Notice: There are large gaps (over 3 hours) between events. This is prime time for laziness or losing momentum. Manage it carefully!"
  },
  zh: {
    "Lịch Trình & Sự Kiện": "日程与事件",
    "Sơ Đồ Học Tập & Quiz": "学习流程图与测试",
    "Trợ Lý AI (Gemini)": "AI 助手 (Gemini)",
    "Pomodoro & Deep Work": "番茄钟与深度工作",
    "Thống Kê & Chi Phí": "统计与成本",
    "Nhật Ký Tương Tác": "交互日志",
    "Google Sync & Cài Đặt": "谷歌同步与设置",
    "Mã Nguồn C++ Qt6": "C++ Qt6 源代码",
    "Quản Lý Lịch Trình Thông Minh (Google Calendar + Gemini AI)": "智能日程管理 (Google Calendar + Gemini AI)",
    "Tổng: {0} sự kiện trong cơ sở dữ liệu": "总计: 数据库中有 {0} 个事件",
    "Sẵn sàng (Ready)": "就绪 (Ready)",
    "Thông Báo Bên Ngoài: Bật": "外部通知: 已开启",

    // Settings Tab
    "Cài Đặt Hệ Thống": "系统设置",
    "Quản lý thông báo, đồng bộ hóa và lưu trữ": "管理通知、同步和存储",
    "Ngôn ngữ (Language)": "语言 (Language)",
    "Tiếng Việt": "越南语 (Vietnamese)",
    "Tiếng Anh": "英语 (English)",
    "Tiếng Trung": "中文 (Chinese)",
    "1. Quyền Thông Báo (OS Level)": "1. 系统通知权限",
    "Sử dụng Native Notification API để báo trước khi sự kiện bắt đầu.": "使用 Native Notification API 在事件开始前进行提醒。",
    "Bật Thông Báo Desktop": "开启桌面通知",
    "Tắt Thông Báo": "关闭桌面通知",
    "Trạng thái:": "状态:",
    "Đã cấp quyền": "已授权",
    "Bị từ chối": "已拒绝",
    "Chưa cấp quyền": "未授权",
    "Đang bật": "已开启",
    "Đang tắt": "已关闭",
    "2. Quản Lý Dữ Liệu Lịch (Local & Import)": "2. 数据管理 (本地与导入)",
    "Dữ liệu được lưu trữ tự động qua localStorage.": "数据通过 localStorage 自动存储。",
    "Xuất Dữ Liệu Lịch (.json)": "导出日程数据 (.json)",
    "Nhập Dữ Liệu Lịch (.json)": "导入日程数据 (.json)",
    "Xóa Toàn Bộ Dữ Liệu": "清除所有数据",
    "Bạn có chắc chắn muốn xóa toàn bộ sự kiện không? Hành động này không thể hoàn tác.": "您确定要删除所有事件吗？此操作无法撤销。",
    "3. Cấu Hình API Keys (Gemini & Google)": "3. API Keys 配置 (Gemini & Google)",
    "Nhập API Key để sử dụng tính năng AI và đồng bộ. API key chỉ lưu trên trình duyệt của bạn (localStorage).": "输入 API Key 以使用 AI 和同步功能。API key 仅保存在您的浏览器中 (localStorage)。",
    "Hiện Key": "显示 Key",
    "Ẩn Key": "隐藏 Key",
    "Gemini API Key (Google AI Studio)": "Gemini API Key (Google AI Studio)",
    "Lưu & Kiểm Tra": "保存并测试",
    "Google Calendar Sync Credentials": "Google Calendar 同步凭据",
    "Google API Key": "Google API Key",
    "Google Client ID (OAuth 2.0)": "Google Client ID (OAuth 2.0)",
    "Lưu Credentials": "保存凭据",
    "4. Đồng Bộ Google Calendar (Tính năng nâng cao)": "4. 谷歌日历同步 (高级功能)",
    "Đồng bộ hóa 2 chiều tự động và thủ công.": "双向自动和手动同步。",
    "Tự Động Đồng Bộ": "自动同步",
    "Bật đồng bộ tự động mỗi khi thêm/sửa/xóa sự kiện": "在添加/编辑/删除事件时启用自动同步",
    "Kiểm Tra Sức Khỏe API": "API 健康检查",
    "Chưa kiểm tra": "未检查",
    "Đang kiểm tra...": "检查中...",
    "Mô phỏng lỗi Token để test Auto-Refresh": "模拟 Token 错误以测试自动刷新",
    "Mô Phỏng Refresh Token": "模拟刷新 Token",
    "Bắt Đầu Đồng Bộ Tất Cả Ngay": "立即同步所有内容",
    "Tiến trình đồng bộ đang chạy ngầm...": "同步过程正在后台运行...",

    // Schedule Tab
    "Tìm kiếm sự kiện, môn học...": "搜索事件、科目...",
    "Lọc theo:": "过滤条件:",
    "Tất cả danh mục": "所有类别",
    "Học tập": "学习",
    "Giải trí": "娱乐",
    "Công việc": "工作",
    "Sức khỏe": "健康",
    "Lọc đồng bộ:": "同步过滤:",
    "Tất cả": "全部",
    "Đã sync": "已同步",
    "Chưa sync": "未同步",
    "Lỗi": "错误",
    "Sắp xếp theo:": "排序依据:",
    "Thời gian (Sớm nhất)": "时间 (最早)",
    "Thời gian (Muộn nhất)": "时间 (最晚)",
    "Ưu tiên (Cao ➔ Thấp)": "优先级 (高 ➔ 低)",
    "Ưu tiên (Thấp ➔ Cao)": "优先级 (低 ➔ 高)",
    "Hôm Nay": "今天",
    "Thêm Sự Kiện": "添加事件",
    "Tên sự kiện / Môn học...": "事件名称 / 科目...",
    "Bắt đầu (Giờ & Ngày)": "开始 (时间 & 日期)",
    "Kết thúc": "结束",
    "Độ Ưu Tiên": "优先级",
    "Thấp (Low)": "低",
    "Thường (Medium)": "中",
    "Khẩn (High)": "高",
    "Lưu (Save)": "保存",
    "Hủy": "取消",
    "Chưa có sự kiện nào. Hãy nhấn 'Thêm Sự Kiện' để bắt đầu lên lịch trình.": "未找到事件。点击“添加事件”开始规划日程。",
    "Không tìm thấy sự kiện nào khớp với bộ lọc.": "没有符合过滤条件的事件。",
    "Chỉnh Sửa Sự Kiện": "编辑事件",

    // Pomodoro
    "Mục Tiêu & Trạng Thái": "目标与状态",
    "Mục tiêu buổi tập trung": "专注会议目标",
    "Vui lòng chọn một sự kiện học tập từ tab 'Lịch Trình' hoặc nhập mục tiêu trực tiếp vào đây.": "请从“日程安排”选项卡中选择一个学习事件或在此处直接输入目标。",
    "Đã khóa": "已锁定",
    "Chế độ học:": "学习模式:",
    "Chưa chọn sự kiện": "未选择事件",
    "Vui lòng thiết lập bộ đếm": "请设置计时器",
    "Đang tập trung": "专注中",
    "Đang tạm dừng": "已暂停",
    "Đang nghỉ ngắn": "短暂休息中",
    "Đang nghỉ dài": "长时间休息中",
    "Tập Trung": "专注",
    "Dừng": "停止",
    "Tiếp tục": "继续",
    "Tạm Dừng": "暂停",
    "Nghỉ Ngắn (5p)": "短休息 (5分钟)",
    "Nghỉ Dài (15p)": "长休息 (15分钟)",

    // AI Tab
    "Xử lý ngôn ngữ tự nhiên thông minh": "智能自然语言处理",
    "Nhập văn bản chứa các thông tin lịch trình (ví dụ: 'Tuần sau học Toán giải tích vào lúc 9h sáng thứ 2, chiều thứ 3 đi học tiếng Anh 2 tiếng, ưu tiên cao...'). AI sẽ tự động phân tích và tạo lịch cho bạn.": "输入包含日程信息的文本（例如：'下周一早上9点学习微积分，周二下午学英语2小时...'）。AI 将自动分析并为您创建日历。",
    "Phân Tích & Tạo Lịch": "分析并创建日程",
    "Đang phân tích...": "正在分析...",
    "Kết quả trích xuất:": "提取结果：",
    "Thêm Tất Cả Vào Lịch": "全部添加到日程",
    "Phân tích hoàn tất! Tìm thấy": "分析完成！找到",
    "sự kiện": "个事件",

    // Stats & Timeline Tab
    "Kiểm Toán & Phân Tích Lịch Trình Hôm Nay": "今日日程审计与分析",
    "Phân Tích & Đánh Giá": "分析与评估",
    "Tổng quan phân bổ": "分配概述",
    "Thời gian có kế hoạch:": "计划时间:",
    "Sự kiện hôm nay:": "今日事件:",
    "giờ": "小时",
    "việc": "事件",
    "Dòng thời gian sự kiện": "事件时间表",
    "Đang diễn ra": "进行中",
    "Đã xong": "已完成",
    "Sắp diễn ra": "即将开始",
    "Chưa có lịch trình nào cho hôm nay.": "今天还没有安排。",
    "Hôm nay bạn chưa có kế hoạch nào. Một ngày không có mục tiêu rất dễ bị lãng phí. Hãy dành 5 phút để thêm công việc hoặc giờ học nhé!": "今天您还没有任何计划。没有目标的一天很容易被浪费。花5分钟添加任务或学习时间吧！",
    "Tổng thời gian có kế hoạch hôm nay chỉ là {0} giờ. Khá ít! Bạn có đang để lãng phí quá nhiều thời gian trống? Cố gắng đặt thêm thời gian học tập hoặc làm việc tập trung.": "今天总计计划时间仅为{0}小时。太少了！您是否浪费了太多空闲时间？尝试安排更多集中的学习或工作时间。",
    "Tổng thời gian kế hoạch: {0} giờ. Lịch trình nhẹ nhàng. Đảm bảo những khoảng thời gian trống không bị trôi qua vô ích do lướt mạng xã hội hay trì hoãn nhé.": "总计计划时间：{0}小时。轻松的日程。确保您的空闲时间不会因刷社交媒体或拖延而白白浪费。",
    "Tổng thời gian kế hoạch: {0} giờ. Bạn có một lịch trình hợp lý, cân bằng giữa làm việc và nghỉ ngơi. Cố gắng duy trì sự tập trung lúc làm việc!": "总计计划时间：{0}小时。工作和休息之间的平衡日程。工作时保持专注！",
    "Tổng thời gian kế hoạch: {0} giờ. Lịch trình hôm nay khá dày đặc. Tuyệt vời với nỗ lực của bạn, nhưng nhớ xen kẽ các khoảng nghỉ ngắn để tránh kiệt sức (burnout).": "总计计划时间：{0}小时。今天日程很密集。努力很棒，但记得穿插短暂休息以免精疲力竭。",
    "Chú ý: Có những khoảng trống lớn (hơn 3 giờ) giữa các sự kiện. Đây là thời điểm rất dễ bị lười biếng hoặc mất đà. Hãy quản lý chúng cẩn thận!": "注意：事件之间存在大段空白时间（超过3小时）。这是偷懒或失去动力的危险期。请仔细管理！"
  }
};

const LanguageContext = createContext<LanguageContextType>({
  language: "vi",
  setLanguage: () => {},
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("vi");

  useEffect(() => {
    const savedLang = localStorage.getItem("APP_LANGUAGE") as Language;
    if (savedLang && ["vi", "en", "zh"].includes(savedLang)) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("APP_LANGUAGE", lang);
  };

  const t = (key: string, ...args: any[]): string => {
    let result = key;
    if (language !== "vi" && translations[language] && translations[language][key]) {
      result = translations[language][key];
    }
    
    // Simple interpolation for arguments
    if (args.length > 0) {
      args.forEach((arg, index) => {
        result = result.replace(new RegExp(`\\{${index}\\}`, 'g'), String(arg));
      });
    }
    return result;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
