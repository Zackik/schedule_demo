export interface StudyMethod {
  id: string;
  name: string;
  englishName: string;
  badge: string;
  icon: string;
  tagline: string;
  shortDesc: string;
  fullSteps: string[];
  recommendedDurationMin: number;
  breakDurationMin: number;
  suitableFor: string;
  color: string;
  bgLight: string;
  borderColor: string;
  textColor: string;
}

export const FAMOUS_STUDY_METHODS: StudyMethod[] = [
  {
    id: "feynman",
    name: "Kỹ Thuật Feynman",
    englishName: "Feynman Technique",
    badge: "Học sâu 100%",
    icon: "🧠",
    tagline: "Hiểu sâu bản chất bằng cách giải thích đơn giản cho một đứa trẻ 10 tuổi",
    shortDesc:
      "Phương pháp do nhà vật lý Nobel Richard Feynman phát minh: Chọn khái niệm -> Tự giảng giải bằng ngôn từ mộc mạc -> Tìm lỗ hổng kiến thức -> Đơn giản hóa bằng phép ẩn dụ.",
    fullSteps: [
      "Bước 1: Chọn chủ đề/khái niệm cần học và viết tiêu đề lên giấy trắng.",
      "Bước 2: Giảng lại khái niệm đó như đang dạy một người chưa biết gì (tránh dùng thuật ngữ phức tạp).",
      "Bước 3: Xác định những đoạn bạn bị vấp hoặc mơ hồ, quay lại tài liệu gốc để lấp lỗ hổng.",
      "Bước 4: Sử dụng phép so sánh, ẩn dụ đời thường để tinh gọn bài giảng tối đa.",
    ],
    recommendedDurationMin: 45,
    breakDurationMin: 10,
    suitableFor: "Toán, Lý, Lập trình, Triết học, Khái niệm khoa học khó hiểu",
    color: "indigo",
    bgLight: "bg-indigo-50",
    borderColor: "border-indigo-200",
    textColor: "text-indigo-700",
  },
  {
    id: "pomodoro",
    name: "Pomodoro 25/5 & 50/10",
    englishName: "Pomodoro Technique",
    badge: "Chống trì hoãn",
    icon: "🍅",
    tagline: "Chia nhỏ thời gian thành các hiệp tập trung cao độ không xao nhãng",
    shortDesc:
      "Phương pháp quản lý thời gian của Francesco Cirillo: Làm việc tập trung 25 phút (hoặc 50 phút), nghỉ giải lao 5-10 phút. Sau 4 hiệp thì nghỉ dài 20-30 phút.",
    fullSteps: [
      "Bước 1: Chọn một nhiệm vụ học tập duy nhất cần giải quyết.",
      "Bước 2: Đặt đồng hồ 25 phút (hoặc 50 phút cho phiên nâng cao).",
      "Bước 3: Học tập trung 100%, tắt mọi thông báo điện thoại/mạng xã hội.",
      "Bước 4: Chuông reo: Dừng ngay và nghỉ ngắn 5 phút (vận động, uống nước).",
    ],
    recommendedDurationMin: 25,
    breakDurationMin: 5,
    suitableFor: "Làm bài tập về nhà, Đọc tài liệu, Ôn thi môn học dài",
    color: "rose",
    bgLight: "bg-rose-50",
    borderColor: "border-rose-200",
    textColor: "text-rose-700",
  },
  {
    id: "spaced_repetition",
    name: "Lặp Lại Ngắt Quãng",
    englishName: "Spaced Repetition",
    badge: "Chống đường cong quên",
    icon: "📈",
    tagline: "Ôn tập ngắt quãng đúng thời điểm não bộ chuẩn bị quên để ghi nhớ vĩnh viễn",
    shortDesc:
      "Dựa trên đường cong quên lãng của Hermann Ebbinghaus: Ôn tập lại kiến thức sau 1 ngày, 3 ngày, 7 ngày, 14 ngày và 30 ngày để chuyển vào trí nhớ dài hạn.",
    fullSteps: [
      "Bước 1: Nạp kiến thức mới lần đầu (Day 0).",
      "Bước 2: Ôn tập nhanh lại sau 24 giờ (Day 1).",
      "Bước 3: Ôn tập lần 2 sau 3 ngày (Day 3).",
      "Bước 4: Ôn tập lần 3 sau 1 tuần (Day 7) và lần 4 sau 1 tháng (Day 30).",
    ],
    recommendedDurationMin: 30,
    breakDurationMin: 5,
    suitableFor: "Học từ vựng Ngoại ngữ, Công thức, Thuật ngữ Y khoa/Pháp lý",
    color: "emerald",
    bgLight: "bg-emerald-50",
    borderColor: "border-emerald-200",
    textColor: "text-emerald-700",
  },
  {
    id: "active_recall",
    name: "Chủ Động Truy Xuất",
    englishName: "Active Recall",
    badge: "Hiệu quả gấp 3x đọc lại",
    icon: "⚡",
    tagline: "Ép não bộ tự nhớ lại thông tin thay vì chỉ đọc thụ động",
    shortDesc:
      "Nghiên cứu khoa học chứng minh việc tự kiểm tra (Flashcards, tự đặt câu hỏi và trả lời, gấp sách nhớ lại) kích thích các khớp thần kinh liên kết mạnh mẽ hơn nhiều lần so với highlight thụ động.",
    fullSteps: [
      "Bước 1: Đọc một đoạn tài liệu rồi gấp sách lại ngay.",
      "Bước 2: Viết ra hoặc tự nói nhẩm lại toàn bộ những gì vừa nhớ được.",
      "Bước 3: Mở sách kiểm tra xem mình đã sót phần nào.",
      "Bước 4: Lập danh sách các câu hỏi tự kiểm tra cho buổi sau.",
    ],
    recommendedDurationMin: 40,
    breakDurationMin: 10,
    suitableFor: "Lịch sử, Sinh học, Pháp luật, Luyện đề thi trắc nghiệm & tự luận",
    color: "amber",
    bgLight: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-amber-800",
  },
  {
    id: "sq3r",
    name: "Kỹ Thuật SQ3R",
    englishName: "SQ3R Method",
    badge: "Đọc sách chuyên sâu",
    icon: "📖",
    tagline: "Khảo sát (Survey), Đặt câu hỏi (Question), Đọc (Read), Nhắc lại (Recite), Ôn tập (Review)",
    shortDesc:
      "Phương pháp do Francis P. Robinson đề xuất giúp nắm trọn cấu trúc và nội dung của một cuốn sách giáo trình hay tài liệu nghiên cứu dày cộp mà không bị ngợp.",
    fullSteps: [
      "S - Survey: Quét nhanh mục lục, tiêu đề lớn, hình ảnh và tóm tắt chương.",
      "Q - Question: Chuyển các tiêu đề thành câu hỏi (Ví dụ: Tiêu đề 'Định luật Ohm' -> 'Định luật Ohm phát biểu thế nào và áp dụng ra sao?').",
      "R1 - Read: Đọc chủ động để tìm câu trả lời cho các câu hỏi trên.",
      "R2 - Recite: Nhắc lại câu trả lời bằng chính lời văn của bạn.",
      "R3 - Review: Xem lại toàn bộ sau khi đọc xong để tổng hợp bức tranh lớn.",
    ],
    recommendedDurationMin: 60,
    breakDurationMin: 15,
    suitableFor: "Đọc sách giáo trình đại học, Tài liệu nghiên cứu, Sách chuyên ngành",
    color: "blue",
    bgLight: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
  },
  {
    id: "deep_work",
    name: "Deep Work / Time-Boxing",
    englishName: "Deep Work (Cal Newport)",
    badge: "Tập trung cực đỉnh",
    icon: "🎯",
    tagline: "Khung thời gian 90 phút liền mạch không xao nhãng cho các nhiệm vụ tư duy nặng",
    shortDesc:
      "Phương pháp của GS Cal Newport: Khóa một khối thời gian cố định 90 phút (chu kỳ nhịp sinh học Ultradian), ngắt hoàn toàn kết nối Internet và mạng xã hội để giải quyết bài toán phức tạp nhất.",
    fullSteps: [
      "Bước 1: Chuẩn bị không gian tĩnh lặng, tắt thông báo điện thoại.",
      "Bước 2: Xác định rõ ràng 'Đầu ra đo lường được' sau 90 phút (VD: Viết xong 3 trang luận văn).",
      "Bước 3: Tập trung đơn nhiệm tuyệt đối (Single-tasking).",
      "Bước 4: Nghỉ ngơi trọn vẹn 20 phút không tiếp xúc màn hình sau khi hoàn thành.",
    ],
    recommendedDurationMin: 90,
    breakDurationMin: 20,
    suitableFor: "Viết đồ án, Luận văn tốt nghiệp, Giải thuật toán khó, Viết Code phức tạp",
    color: "purple",
    bgLight: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
  },
  {
    id: "pareto",
    name: "Nguyên Tắc 80/20 (Pareto)",
    englishName: "Pareto 80/20 Principle",
    badge: "Học tối ưu thời gian",
    icon: "⚖️",
    tagline: "Xác định 20% kiến thức cốt lõi đem lại 80% kết quả bài thi",
    shortDesc:
      "Tập trung nghiên cứu đề thi mẫu các năm trước, tìm ra 20% dạng bài và chủ điểm ngữ pháp/công thức xuất hiện trong 80% đề thi để ôn luyện nhuần nhuyễn trước.",
    fullSteps: [
      "Bước 1: Phân tích cấu trúc đề thi hoặc ma trận kiến thức.",
      "Bước 2: Liệt kê 20% chủ điểm trọng tâm mang lại điểm số cao nhất.",
      "Bước 3: Dành 80% thời gian học tập ban đầu để thành thạo 20% trọng tâm này.",
      "Bước 4: Mở rộng sang các phần còn lại khi đã nắm chắc phần cốt lõi.",
    ],
    recommendedDurationMin: 60,
    breakDurationMin: 10,
    suitableFor: "Ôn thi cấp tốc, Luyện thi chứng chỉ TOEIC/IELTS, Thi THPT/Đại học",
    color: "teal",
    bgLight: "bg-teal-50",
    borderColor: "border-teal-200",
    textColor: "text-teal-700",
  },
];
