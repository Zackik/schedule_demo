import {
  StudyPackage,
  StudyNode,
  StudyLink,
  ScheduleEvent,
  QuizQuestion,
} from "../types";

export const INITIAL_STUDY_PACKAGES: StudyPackage[] = [
  {
    id: "pkg-algo",
    title: "Gói 1: Cấu Trúc Dữ Liệu & Giải Thuật C++",
    subject: "Khoa Học Máy Tính",
    description: "Lộ trình từ Đồ thị (Graph), Quy hoạch động đến Tối ưu hóa bộ nhớ C++17.",
    color: "from-blue-600 to-indigo-600",
    tags: ["C++17", "Data Structures", "Algorithms", "Graph", "DP"],
    totalNodes: 5,
    completedNodes: 3,
  },
  {
    id: "pkg-qt6",
    title: "Gói 2: Kiến Trúc Ứng Dụng Qt6 & Gemini Core",
    subject: "Lập Trình Desktop & AI",
    description: "Xây dựng GUI hiệu năng cao, cơ chế Signals/Slots, mạng REST và tích hợp AI.",
    color: "from-emerald-600 to-teal-600",
    tags: ["Qt6", "QWidgets", "NetworkAuth", "Gemini API", "REST"],
    totalNodes: 4,
    completedNodes: 2,
  },
  {
    id: "pkg-math",
    title: "Gói 3: Toán Rời Rạc & Xác Suất Thống Kê",
    subject: "Toán Ứng Dụng",
    description: "Học sâu phương pháp Feynman: Ma trận, Xác suất Bayes và Đồ thị hữu hạn.",
    color: "from-purple-600 to-pink-600",
    tags: ["Feynman", "Bayes", "Matrix", "Calculus"],
    totalNodes: 4,
    completedNodes: 2,
  },
];

export const INITIAL_STUDY_NODES: StudyNode[] = [
  // Package 1: Data Structures & Algorithms
  {
    id: "node-algo-1",
    title: "Khái niệm: Đồ thị vô hướng & Cây khung tối thiểu (MST)",
    type: "concept",
    packageId: "pkg-algo",
    category: "Study",
    description: "Nguyên lý thuật toán Kruskal & Prim, cấu trúc dữ liệu Disjoint Set (DSU).",
    noteContent: `• Khái niệm: Cây khung (Spanning Tree) là đồ thị con liên thông chứa tất cả đỉnh và không có chu trình.
• Kruskal: Sắp xếp cạnh tăng dần, dùng DSU để kiểm tra chu trình trong O(E log E).
• Prim: Dùng Priority Queue tìm cạnh nhỏ nhất nối từ tập đã duyệt trong O(E log V).
• Ứng dụng thực tế: Thiết kế mạng lưới cáp quang, định tuyến mạng máy tính.`,
    studyMethodId: "feynman",
    x: 80,
    y: 120,
    status: "mastered",
    estimatedMinutes: 45,
    quizQuestions: [
      {
        id: "q-algo-1",
        question: "Độ phức tạp thời gian tối ưu của thuật toán Kruskal khi dùng DSU (Path Compression) là gì?",
        options: [
          "A. O(E log E) hoặc O(E log V)",
          "B. O(V^2)",
          "C. O(V * E)",
          "D. O(V + E)"
        ],
        correctAnswerIndex: 0,
        explanation: "Thuật toán Kruskal cần sắp xếp E cạnh mất O(E log E), các thao tác DSU Find/Union gần như O(1) nhờ Path Compression.",
        hint: "Bước tốn thời gian nhất là sắp xếp các cạnh.",
        difficulty: "Medium"
      },
      {
        id: "q-algo-2",
        question: "Cây khung của đồ thị có V đỉnh thì có đúng bao nhiêu cạnh?",
        options: [
          "A. V - 1 cạnh",
          "B. V cạnh",
          "C. V + 1 cạnh",
          "D. 2V cạnh"
        ],
        correctAnswerIndex: 0,
        explanation: "Cây là đồ thị liên thông không chu trình, luôn có đúng V - 1 cạnh.",
        hint: "Ít hơn số đỉnh đúng 1 đơn vị.",
        difficulty: "Easy"
      }
    ],
    quizScore: { correct: 2, total: 2, lastAttemptTime: "2026-08-18T06:00:00Z" }
  },
  {
    id: "node-algo-2",
    title: "Buổi học: Luyện code DSU & Kruskal C++17",
    type: "event",
    packageId: "pkg-algo",
    category: "Study",
    description: "Cài đặt class DSU tối ưu với Path Compression và Rank Union.",
    noteContent: `Code mẫu tối ưu C++:
struct DSU {
    vector<int> parent, rank;
    DSU(int n) : parent(n), rank(n, 0) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int i) {
        if (parent[i] == i) return i;
        return parent[i] = find(parent[i]); // Path compression
    }
    bool unite(int i, int j) {
        int root_i = find(i), root_j = find(j);
        if (root_i != root_j) {
            if (rank[root_i] < rank[root_j]) swap(root_i, root_j);
            parent[root_j] = root_i;
            if (rank[root_i] == rank[root_j]) rank[root_i]++;
            return true;
        }
        return false;
    }
};`,
    studyMethodId: "deep_work",
    x: 340,
    y: 120,
    status: "mastered",
    estimatedMinutes: 90,
  },
  {
    id: "node-algo-3",
    title: "Ghi chú: Lỗi thường gặp khi tìm chu trình",
    type: "note",
    packageId: "pkg-algo",
    category: "Study",
    description: "Quên Path Compression làm cây bị suy biến thành danh sách liên kết O(N).",
    noteContent: `Chú ý quan trọng:
1. Nếu không có Path Compression, độ sâu cây có thể lên đến N, hàm find() tốn O(N).
2. Khi union, luôn kiểm tra 'if (root_i != root_j)' trước khi gán để tránh tăng rank sai.`,
    studyMethodId: "active_recall",
    x: 200,
    y: 280,
    status: "in_progress",
    estimatedMinutes: 30,
  },
  {
    id: "node-algo-4",
    title: "Bộ Quiz Trắc Nghiệm: Đồ Thị & Thuật Toán",
    type: "quiz",
    packageId: "pkg-algo",
    category: "Study",
    description: "Bộ câu hỏi kiểm tra khả năng phân biệt Kruskal, Prim và Dijkstra.",
    studyMethodId: "active_recall",
    x: 580,
    y: 120,
    status: "in_progress",
    estimatedMinutes: 20,
    quizQuestions: [
      {
        id: "q-algo-3",
        question: "Thuật toán Prim thích hợp hơn Kruskal trong trường hợp nào sau đây?",
        options: [
          "A. Đồ thị dày (Dense graph, E gần bằng V^2)",
          "B. Đồ thị thưa (Sparse graph, E << V^2)",
          "C. Đồ thị có trọng số âm",
          "D. Đồ thị có chu trình âm"
        ],
        correctAnswerIndex: 0,
        explanation: "Khi đồ thị rất dày, Prim dùng ma trận kề / Fibonacci Heap đạt O(V^2) hoặc O(E + V log V), nhanh hơn sắp xếp E cạnh của Kruskal.",
        hint: "Hãy xét số lượng cạnh nhiều hay ít.",
        difficulty: "Hard"
      },
      {
        id: "q-algo-4",
        question: "Phát biểu nào sau đây ĐÚNG về cây khung nhỏ nhất (MST)?",
        options: [
          "A. Nếu các trọng số cạnh đôi một khác nhau, MST là duy nhất",
          "B. MST luôn chứa cạnh có trọng số lớn nhất",
          "C. MST chỉ tồn tại trên đồ thị có hướng",
          "D. Tổng trọng số cạnh của mọi cây khung đều bằng nhau"
        ],
        correctAnswerIndex: 0,
        explanation: "Định lý Cut Property chỉ ra rằng nếu mọi trọng số cạnh là phân biệt, cây khung nhỏ nhất là duy nhất.",
        hint: "Trọng số cạnh khác nhau loại bỏ sự lựa chọn trùng lặp.",
        difficulty: "Medium"
      }
    ],
    quizScore: { correct: 1, total: 2, lastAttemptTime: "2026-08-18T06:30:00Z" }
  },
  {
    id: "node-algo-5",
    title: "Phương pháp học: Lặp Lại Ngắt Quãng (Spaced Repetition)",
    type: "method",
    packageId: "pkg-algo",
    category: "Study",
    description: "Lịch ôn: Ngày 1 (Hôm nay), Ngày 3, Ngày 7, Ngày 21 để nhớ vĩnh viễn.",
    studyMethodId: "spaced_repetition",
    x: 460,
    y: 280,
    status: "mastered",
    estimatedMinutes: 30,
  },

  // Package 2: Qt6 & Gemini
  {
    id: "node-qt-1",
    title: "Khái niệm: Kiến trúc MOC & Signals / Slots trong Qt6",
    type: "concept",
    packageId: "pkg-qt6",
    category: "Study",
    description: "Cơ chế giao tiếp hướng sự kiện an toàn luồng (Thread-safe) trong Qt C++.",
    noteContent: `• Meta-Object Compiler (MOC): Đọc các macro Q_OBJECT, signals, slots để sinh mã C++ phụ trợ.
• Cú pháp Qt 5/6 mới: connect(sender, &Sender::signal, receiver, &Receiver::slot) giúp kiểm tra kiểu dữ liệu ngay lúc biên dịch!
• Lambda support: Có thể truyền trực tiếp hàm ẩn danh C++11 vào connect().`,
    studyMethodId: "feynman",
    x: 80,
    y: 120,
    status: "mastered",
    estimatedMinutes: 45,
    quizQuestions: [
      {
        id: "q-qt-1",
        question: "Cú pháp kết nối Signal-Slot nào sau đây trong Qt6 cho phép bắt lỗi type-safety ngay lúc biên dịch (Compile-time check)?",
        options: [
          "A. connect(btn, &QPushButton::clicked, this, &MainWindow::handleClick)",
          "B. connect(btn, SIGNAL(clicked()), this, SLOT(handleClick()))",
          "C. btn->setClickListener(handleClick)",
          "D. connect_string(btn, 'clicked', this, 'handleClick')"
        ],
        correctAnswerIndex: 0,
        explanation: "Cú pháp con trỏ hàm (&Class::method) được giới thiệu từ Qt5 và là chuẩn trong Qt6 giúp trình biên dịch kiểm tra tính hợp lệ của tham số.",
        hint: "Sử dụng con trỏ tới thành viên lớp với toán tử &.",
        difficulty: "Medium"
      }
    ],
    quizScore: { correct: 1, total: 1, lastAttemptTime: "2026-08-18T07:00:00Z" }
  },
  {
    id: "node-qt-2",
    title: "Buổi học: Tích hợp QNetworkAccessManager & Gemini API",
    type: "event",
    packageId: "pkg-qt6",
    category: "Study",
    description: "Gửi HTTP POST request bất đồng bộ tới Gemini 3.7 Flash và parse JSON.",
    noteContent: `Các bước triển khai:
1. Tạo QNetworkRequest đặt Header 'Content-Type: application/json'.
2. Gửi request qua manager->post(request, jsonPayload.toJson()).
3. Lắng nghe signal QNetworkReply::finished để đọc phản hồi.
4. Dùng QJsonDocument::fromJson() để trích xuất trường text kết quả.`,
    studyMethodId: "deep_work",
    x: 340,
    y: 120,
    status: "in_progress",
    estimatedMinutes: 90,
  },
  {
    id: "node-qt-3",
    title: "Bộ Quiz: Qt6 Network & Async REST",
    type: "quiz",
    packageId: "pkg-qt6",
    category: "Study",
    description: "Kiểm tra kiến thức xử lý đa luồng và mạng bất đồng bộ trong Qt.",
    studyMethodId: "active_recall",
    x: 580,
    y: 120,
    status: "not_started",
    estimatedMinutes: 20,
    quizQuestions: [
      {
        id: "q-qt-2",
        question: "Khi gọi QNetworkAccessManager::post(), phương thức này hoạt động như thế nào?",
        options: [
          "A. Chạy bất đồng bộ (Non-blocking), trả về con trỏ QNetworkReply ngay lập tức",
          "B. Chặn luồng giao diện chính (GUI block) cho đến khi nhận được response",
          "C. Tự động tạo một std::thread mới để thực thi",
          "D. Đóng băng ứng dụng nếu không có kết nối Internet"
        ],
        correctAnswerIndex: 0,
        explanation: "Qt Network hoàn toàn bất đồng bộ dựa trên Event Loop, không chặn Main Thread.",
        hint: "Qt dựa trên cơ chế vòng lặp sự kiện bất đồng bộ.",
        difficulty: "Medium"
      }
    ]
  },
  {
    id: "node-qt-4",
    title: "Ghi chú: Quản lý bộ nhớ QObject Parent-Child Hierarchy",
    type: "note",
    packageId: "pkg-qt6",
    category: "Study",
    description: "Khi một QObject cha bị hủy (delete), tất cả QObject con được gán parent sẽ tự động giải phóng.",
    studyMethodId: "pareto",
    x: 340,
    y: 280,
    status: "mastered",
    estimatedMinutes: 30,
  },

  // Package 3: Mathematics
  {
    id: "node-math-1",
    title: "Khái niệm: Định lý Bayes & Xác suất có điều kiện",
    type: "concept",
    packageId: "pkg-math",
    category: "Study",
    description: "Công thức P(A|B) = [P(B|A) * P(A)] / P(B) và ứng dụng trong Naive Bayes AI Classifier.",
    noteContent: `• Công thức Bayes: P(A|B) = [P(B|A) * P(A)] / P(B)
• P(A): Xác suất tiên nghiệm (Prior probability)
• P(A|B): Xác suất hậu nghiệm (Posterior probability)
• P(B|A): Khả năng xảy ra (Likelihood)
• P(B): Bằng chứng (Evidence)`,
    studyMethodId: "feynman",
    x: 80,
    y: 120,
    status: "mastered",
    estimatedMinutes: 45,
    quizQuestions: [
      {
        id: "q-math-1",
        question: "Trong công thức Định lý Bayes P(A|B) = P(B|A)*P(A) / P(B), đại lượng P(A) được gọi là gì?",
        options: [
          "A. Xác suất tiên nghiệm (Prior Probability)",
          "B. Xác suất hậu nghiệm (Posterior Probability)",
          "C. Khả năng xảy ra (Likelihood)",
          "D. Hàm mất mát (Loss function)"
        ],
        correctAnswerIndex: 0,
        explanation: "P(A) là niềm tin / xác suất ban đầu trước khi có thêm bằng chứng thực nghiệm B.",
        hint: "Nghĩa là xác suất được biết từ trước.",
        difficulty: "Easy"
      }
    ],
    quizScore: { correct: 1, total: 1, lastAttemptTime: "2026-08-18T05:00:00Z" }
  },
  {
    id: "node-math-2",
    title: "Buổi học: Bài toán chẩn đoán y khoa bằng Bayes",
    type: "event",
    packageId: "pkg-math",
    category: "Study",
    description: "Thực hành giải bài toán kinh điển: Tỷ lệ dương tính thật khi xét nghiệm bệnh hiếm.",
    studyMethodId: "feynman",
    x: 340,
    y: 120,
    status: "mastered",
    estimatedMinutes: 45,
  },
  {
    id: "node-math-3",
    title: "Bộ Quiz: Toán Xác Suất & Ma Trận",
    type: "quiz",
    packageId: "pkg-math",
    category: "Study",
    description: "Kiểm tra tính độc lập xác suất và nhân ma trận chuyển trạng thái Markov.",
    studyMethodId: "active_recall",
    x: 580,
    y: 120,
    status: "not_started",
    estimatedMinutes: 20,
    quizQuestions: [
      {
        id: "q-math-2",
        question: "Nếu hai biến cố A và B độc lập thống kê với nhau, thì P(A ∩ B) bằng bao nhiêu?",
        options: [
          "A. P(A) * P(B)",
          "B. P(A) + P(B)",
          "C. P(A) / P(B)",
          "D. 0"
        ],
        correctAnswerIndex: 0,
        explanation: "Khi hai biến cố độc lập, sự xảy ra của A không ảnh hưởng tới B nên P(A ∩ B) = P(A) * P(B).",
        hint: "Nhân trực tiếp hai xác suất độc lập.",
        difficulty: "Easy"
      }
    ]
  },
  {
    id: "node-math-4",
    title: "Ghi chú: Trực quan hóa hình học định lý Bayes",
    type: "note",
    packageId: "pkg-math",
    category: "Study",
    description: "Vẽ biểu đồ hình chữ nhật diện tích để giải thích trực quan cho trẻ em 10 tuổi (Kỹ thuật Feynman).",
    studyMethodId: "feynman",
    x: 340,
    y: 280,
    status: "in_progress",
    estimatedMinutes: 30,
  },
];

export const INITIAL_STUDY_LINKS: StudyLink[] = [
  // Links in Package 1
  {
    id: "link-1",
    source: "node-algo-1",
    target: "node-algo-2",
    label: "Áp dụng code",
    relation: "practices",
    packageId: "pkg-algo",
  },
  {
    id: "link-2",
    source: "node-algo-2",
    target: "node-algo-3",
    label: "Rút ra lưu ý",
    relation: "relates_to",
    packageId: "pkg-algo",
  },
  {
    id: "link-3",
    source: "node-algo-2",
    target: "node-algo-4",
    label: "Kiểm thử Quiz",
    relation: "tests",
    packageId: "pkg-algo",
  },
  {
    id: "link-4",
    source: "node-algo-3",
    target: "node-algo-5",
    label: "Đặt lịch ôn",
    relation: "applies_method",
    packageId: "pkg-algo",
  },

  // Links in Package 2
  {
    id: "link-5",
    source: "node-qt-1",
    target: "node-qt-2",
    label: "Cài đặt REST",
    relation: "practices",
    packageId: "pkg-qt6",
  },
  {
    id: "link-6",
    source: "node-qt-2",
    target: "node-qt-3",
    label: "Làm bài Quiz",
    relation: "tests",
    packageId: "pkg-qt6",
  },
  {
    id: "link-7",
    source: "node-qt-1",
    target: "node-qt-4",
    label: "Quản lý RAM",
    relation: "relates_to",
    packageId: "pkg-qt6",
  },

  // Links in Package 3
  {
    id: "link-8",
    source: "node-math-1",
    target: "node-math-2",
    label: "Giải case study",
    relation: "practices",
    packageId: "pkg-math",
  },
  {
    id: "link-9",
    source: "node-math-2",
    target: "node-math-3",
    label: "Kiểm tra Quiz",
    relation: "tests",
    packageId: "pkg-math",
  },
  {
    id: "link-10",
    source: "node-math-1",
    target: "node-math-4",
    label: "Feynman Note",
    relation: "applies_method",
    packageId: "pkg-math",
  },
];
