#include "ScheduleWidget.h"
#include <QMessageBox>
#include <QScrollArea>
#include <QFrame>
#include <QPainter>
#include <QTextDocument>

ScheduleWidget::ScheduleWidget(CalendarManager *manager, GeminiService *gemini, QWidget *parent)
    : QWidget(parent), m_calendarManager(manager), m_geminiService(gemini) {
    setupUI();
    applyModernStyle();

    // Kết nối tín hiệu từ CalendarManager
    connect(m_calendarManager, &CalendarManager::eventAdded, this, [this](const ScheduleEvent &) {
        refreshCalendarGrid();
    });
    connect(m_calendarManager, &CalendarManager::eventUpdated, this, [this](const ScheduleEvent &) {
        refreshCalendarGrid();
    });
    connect(m_calendarManager, &CalendarManager::eventDeleted, this, [this](const QString &) {
        refreshCalendarGrid();
    });
    connect(m_calendarManager, &CalendarManager::eventsReloaded, this, &ScheduleWidget::refreshCalendarGrid);

    connect(m_calendarManager, &CalendarManager::googleAuthStatusChanged, this, [this](bool isAuth, const QString &msg) {
        m_googleStatusLabel->setText(isAuth ? "🟢 Google Calendar: Đã kết nối" : "⚪ Google Calendar: Chưa kết nối");
        m_googleSyncBtn->setEnabled(isAuth);
    });

    connect(m_calendarManager, &CalendarManager::googleSyncFinished, this, [this](bool success, const QString &msg) {
        QMessageBox::information(this, success ? "Thành công" : "Thông báo", msg);
    });

    connect(m_calendarManager, &CalendarManager::notificationTriggered, this, [this](const QString &title, const QString &msg) {
        QMessageBox::information(this, title, msg);
    });

    connect(m_calendarManager, &CalendarManager::pomodoroTick, this, [this](int secs, PomodoroState state) {
        int m = secs / 60;
        int s = secs % 60;
        m_pomoTimerLabel->setText(QString("%1:%2").arg(m, 2, 10, QChar('0')).arg(s, 2, 10, QChar('0')));
        
        int totalSecs = (state == PomodoroState::Working) ? 25 * 60 : 5 * 60;
        int progress = 100 - (secs * 100 / totalSecs);
        m_pomoProgressBar->setValue(progress);

        if (state == PomodoroState::Working) {
            m_pomoStateLabel->setText("🎯 Đang tập trung (Deep Work)");
            m_pomoStateLabel->setStyleSheet("color: #2563eb; font-weight: bold; font-size: 14px;");
        } else if (state == PomodoroState::ShortBreak) {
            m_pomoStateLabel->setText("☕ Nghỉ ngắn (5 phút)");
            m_pomoStateLabel->setStyleSheet("color: #16a34a; font-weight: bold; font-size: 14px;");
        } else if (state == PomodoroState::LongBreak) {
            m_pomoStateLabel->setText("🌴 Nghỉ dài (15 phút)");
            m_pomoStateLabel->setStyleSheet("color: #9333ea; font-weight: bold; font-size: 14px;");
        } else {
            m_pomoStateLabel->setText("⚪ Sẵn sàng");
            m_pomoStateLabel->setStyleSheet("color: #64748b; font-size: 14px;");
        }
    });

    connect(m_calendarManager, &CalendarManager::pomodoroFinished, this, [this](PomodoroState state) {
        m_pomoCountLabel->setText(QString("Số hiệp hoàn thành: %1").arg(m_calendarManager->getCompletedPomodoros()));
        if (state == PomodoroState::Working) {
            QMessageBox::information(this, "Pomodoro", "🎉 Tuyệt vời! Bạn đã hoàn thành 1 hiệp làm việc. Hãy nghỉ ngơi 5 phút.");
        } else {
            QMessageBox::information(this, "Pomodoro", "⏰ Hết giờ nghỉ! Sẵn sàng cho hiệp làm việc tiếp theo.");
        }
    });

    refreshCalendarGrid();
}

void ScheduleWidget::setupUI() {
    auto *rootLayout = new QVBoxLayout(this);
    rootLayout->setContentsMargins(16, 16, 16, 16);
    rootLayout->setSpacing(12);

    // Tiêu đề ứng dụng
    auto *headerWidget = new QWidget(this);
    auto *headerLayout = new QHBoxLayout(headerWidget);
    headerLayout->setContentsMargins(0, 0, 0, 0);

    auto *appTitle = new QLabel("🗓️ Smart Schedule & Calendar Manager (Qt6 + Gemini + Google)", this);
    appTitle->setStyleSheet("font-size: 18px; font-weight: bold; color: #1e293b;");
    headerLayout->addWidget(appTitle);
    headerLayout->addStretch();

    rootLayout->addWidget(headerWidget);

    // Tabs chính
    m_mainTabs = new QTabWidget(this);
    m_mainTabs->addTab(createScheduleTab(), "📅 Lịch & Sự kiện");
    m_mainTabs->addTab(createAiTab(), "🤖 Trợ lý AI Gemini");
    m_mainTabs->addTab(createPomodoroTab(), "⏱️ Pomodoro Focus");
    m_mainTabs->addTab(createStatsTab(), "📊 Thống kê & Chi phí");
    m_mainTabs->addTab(createSettingsTab(), "⚙️ Cài đặt & Google Calendar");

    rootLayout->addWidget(m_mainTabs);
}

QWidget* ScheduleWidget::createScheduleTab() {
    auto *container = new QWidget(this);
    auto *mainSplitter = new QSplitter(Qt::Horizontal, container);

    // --- BÊN TRÁI: Calendar Widget & Form thêm sự kiện ---
    auto *leftWidget = new QWidget(mainSplitter);
    auto *leftLayout = new QVBoxLayout(leftWidget);
    leftLayout->setContentsMargins(0, 0, 10, 0);

    m_calendarWidget = new QCalendarWidget(this);
    m_calendarWidget->setGridVisible(true);
    connect(m_calendarWidget, &QCalendarWidget::clicked, this, &ScheduleWidget::handleDateSelected);
    leftLayout->addWidget(m_calendarWidget);

    auto *formGroup = new QGroupBox("➕ Thêm sự kiện mới", this);
    auto *formLayout = new QVBoxLayout(formGroup);

    m_titleInput = new QLineEdit(this);
    m_titleInput->setPlaceholderText("Tiêu đề sự kiện (VD: Họp dự án)...");
    m_descInput = new QLineEdit(this);
    m_descInput->setPlaceholderText("Ghi chú chi tiết...");
    m_locInput = new QLineEdit(this);
    m_locInput->setPlaceholderText("Địa điểm (VD: Phòng 402 hoặc Google Meet)...");

    auto *timeRow = new QHBoxLayout();
    m_startDateTime = new QDateTimeEdit(QDateTime::currentDateTime(), this);
    m_startDateTime->setDisplayFormat("dd/MM/yyyy HH:mm");
    m_endDateTime = new QDateTimeEdit(QDateTime::currentDateTime().addSecs(3600), this);
    m_endDateTime->setDisplayFormat("dd/MM/yyyy HH:mm");
    timeRow->addWidget(new QLabel("Bắt đầu:", this));
    timeRow->addWidget(m_startDateTime);
    timeRow->addWidget(new QLabel("Kết thúc:", this));
    timeRow->addWidget(m_endDateTime);

    auto *metaRow = new QHBoxLayout();
    m_categoryCombo = new QComboBox(this);
    m_categoryCombo->addItems({"Work", "Study", "Personal", "Health", "Other"});
    m_priorityCombo = new QComboBox(this);
    m_priorityCombo->addItems({"Low", "Medium", "High"});
    m_costSpinBox = new QDoubleSpinBox(this);
    m_costSpinBox->setMaximum(1000000000);
    m_costSpinBox->setSuffix(" VNĐ");

    metaRow->addWidget(new QLabel("Loại:", this));
    metaRow->addWidget(m_categoryCombo);
    metaRow->addWidget(new QLabel("Ưu tiên:", this));
    metaRow->addWidget(m_priorityCombo);
    metaRow->addWidget(new QLabel("Chi phí:", this));
    metaRow->addWidget(m_costSpinBox);

    m_conflictWarningLabel = new QLabel("", this);
    m_conflictWarningLabel->setStyleSheet("color: #dc2626; font-size: 11px;");

    auto *addBtn = new QPushButton("✅ Thêm sự kiện", this);
    addBtn->setStyleSheet("background-color: #2563eb; color: white; padding: 8px; font-weight: bold; border-radius: 6px;");
    connect(addBtn, &QPushButton::clicked, this, &ScheduleWidget::handleAddEvent);

    formLayout->addWidget(m_titleInput);
    formLayout->addWidget(m_descInput);
    formLayout->addWidget(m_locInput);
    formLayout->addLayout(timeRow);
    formLayout->addLayout(metaRow);
    formLayout->addWidget(m_conflictWarningLabel);
    formLayout->addWidget(addBtn);

    leftLayout->addWidget(formGroup);

    // --- BÊN PHẢI: Danh sách sự kiện & Tìm kiếm ---
    auto *rightWidget = new QWidget(mainSplitter);
    auto *rightLayout = new QVBoxLayout(rightWidget);
    rightLayout->setContentsMargins(10, 0, 0, 0);

    auto *filterRow = new QHBoxLayout();
    m_searchEventInput = new QLineEdit(this);
    m_searchEventInput->setPlaceholderText("🔍 Tìm kiếm sự kiện...");
    connect(m_searchEventInput, &QLineEdit::textChanged, this, &ScheduleWidget::updateEventListView);

    m_filterCategoryCombo = new QComboBox(this);
    m_filterCategoryCombo->addItems({"Tất cả thể loại", "Work", "Study", "Personal", "Health", "Other"});
    connect(m_filterCategoryCombo, QOverload<int>::of(&QComboBox::currentIndexChanged), this, &ScheduleWidget::updateEventListView);

    filterRow->addWidget(m_searchEventInput);
    filterRow->addWidget(m_filterCategoryCombo);
    rightLayout->addLayout(filterRow);

    m_eventListView = new QListWidget(this);
    rightLayout->addWidget(m_eventListView);

    auto *actionRow = new QHBoxLayout();
    auto *deleteBtn = new QPushButton("🗑️ Xóa sự kiện chọn", this);
    deleteBtn->setStyleSheet("background-color: #ef4444; color: white; padding: 6px; border-radius: 4px;");
    connect(deleteBtn, &QPushButton::clicked, [this]() {
        int row = m_eventListView->currentRow();
        if (row >= 0 && row < m_calendarManager->m_localEvents.size()) {
            QString id = m_calendarManager->m_localEvents[row].id;
            m_calendarManager->deleteEvent(id);
        }
    });

    auto *pushGoogleBtn = new QPushButton("☁️ Đẩy lên Google Calendar", this);
    connect(pushGoogleBtn, &QPushButton::clicked, [this]() {
        int row = m_eventListView->currentRow();
        if (row >= 0 && row < m_calendarManager->m_localEvents.size()) {
            m_calendarManager->syncEventToGoogle(m_calendarManager->m_localEvents[row]);
        } else {
            QMessageBox::information(this, "Thông báo", "Vui lòng chọn 1 sự kiện để đồng bộ.");
        }
    });

    actionRow->addWidget(deleteBtn);
    actionRow->addWidget(pushGoogleBtn);
    rightLayout->addLayout(actionRow);

    mainSplitter->addWidget(leftWidget);
    mainSplitter->addWidget(rightWidget);
    mainSplitter->setStretchFactor(0, 1);
    mainSplitter->setStretchFactor(1, 1);

    auto *tabLayout = new QVBoxLayout(container);
    tabLayout->addWidget(mainSplitter);
    return container;
}

QWidget* ScheduleWidget::createAiTab() {
    auto *container = new QWidget(this);
    auto *layout = new QVBoxLayout(container);

    // 1. Phân tích ngôn ngữ tự nhiên thông minh
    auto *smartBox = new QGroupBox("✨ Tạo lịch trình tự động bằng AI (Nhập câu nói tự nhiên)", this);
    auto *smartLayout = new QVBoxLayout(smartBox);

    auto *inputRow = new QHBoxLayout();
    m_aiSmartInput = new QLineEdit(this);
    m_aiSmartInput->setPlaceholderText("VD: Sáng mai từ 9h đến 11h họp team công ty tại phòng 301, sau đó 12h ăn trưa với Lan ở Bitexco chi phí 120k");
    m_aiSmartAddBtn = new QPushButton("🪄 Phân tích & Trích xuất", this);
    m_aiSmartAddBtn->setStyleSheet("background-color: #8b5cf6; color: white; font-weight: bold; padding: 6px 12px; border-radius: 6px;");
    connect(m_aiSmartAddBtn, &QPushButton::clicked, this, &ScheduleWidget::handleSmartAiAdd);

    inputRow->addWidget(m_aiSmartInput);
    inputRow->addWidget(m_aiSmartAddBtn);
    smartLayout->addLayout(inputRow);

    m_aiParsedEventsList = new QListWidget(this);
    m_aiParsedEventsList->setMaximumHeight(130);
    smartLayout->addWidget(new QLabel("Các sự kiện AI nhận diện được:", this));
    smartLayout->addWidget(m_aiParsedEventsList);

    m_aiConfirmAddBtn = new QPushButton("📥 Thêm tất cả sự kiện này vào Lịch", this);
    m_aiConfirmAddBtn->setEnabled(false);
    m_aiConfirmAddBtn->setStyleSheet("background-color: #10b981; color: white; font-weight: bold; padding: 8px; border-radius: 6px;");
    connect(m_aiConfirmAddBtn, &QPushButton::clicked, [this]() {
        for (const auto &ev : m_pendingAiEvents) {
            m_calendarManager->addLocalEvent(ev);
        }
        m_pendingAiEvents.clear();
        m_aiParsedEventsList->clear();
        m_aiConfirmAddBtn->setEnabled(false);
        QMessageBox::information(this, "Thành công", "Đã thêm toàn bộ sự kiện từ AI vào Lịch!");
    });
    smartLayout->addWidget(m_aiConfirmAddBtn);
    layout->addWidget(smartBox);

    // 2. Executive Daily Briefing & Optimizer
    auto *briefingBox = new QGroupBox("📋 Báo cáo tổng kết ngày & Tối ưu năng suất", this);
    auto *briefingLayout = new QVBoxLayout(briefingBox);

    auto *btnRow = new QHBoxLayout();
    auto *genBriefingBtn = new QPushButton("🎯 Tạo Tóm Tắt Ngày (Daily Briefing)", this);
    genBriefingBtn->setStyleSheet("background-color: #0284c7; color: white; padding: 8px; border-radius: 6px; font-weight: bold;");
    connect(genBriefingBtn, &QPushButton::clicked, this, &ScheduleWidget::handleGenerateBriefing);

    auto *optBtn = new QPushButton("⚡ Gợi ý tối ưu hóa thời gian trống", this);
    optBtn->setStyleSheet("background-color: #d97706; color: white; padding: 8px; border-radius: 6px; font-weight: bold;");
    connect(optBtn, &QPushButton::clicked, this, &ScheduleWidget::handleOptimizeSchedule);

    btnRow->addWidget(genBriefingBtn);
    btnRow->addWidget(optBtn);
    briefingLayout->addLayout(btnRow);

    m_aiBriefingDisplay = new QTextEdit(this);
    m_aiBriefingDisplay->setReadOnly(true);
    m_aiBriefingDisplay->setPlaceholderText("Bản báo cáo tóm tắt lịch trình từ Gemini AI sẽ hiển thị tại đây...");
    briefingLayout->addWidget(m_aiBriefingDisplay);
    layout->addWidget(briefingBox);

    // 3. Trò chuyện tự do với AI
    auto *chatBox = new QGroupBox("💬 Chat tư vấn lịch trình cùng Gemini", this);
    auto *chatLayout = new QVBoxLayout(chatBox);

    m_aiChatHistory = new QTextEdit(this);
    m_aiChatHistory->setReadOnly(true);
    m_aiChatHistory->setMaximumHeight(120);
    chatLayout->addWidget(m_aiChatHistory);

    auto *chatInputRow = new QHBoxLayout();
    m_aiChatInput = new QLineEdit(this);
    m_aiChatInput->setPlaceholderText("Hỏi AI bất kỳ điều gì về sắp xếp thời gian...");
    auto *sendChatBtn = new QPushButton("Gửi", this);
    connect(sendChatBtn, &QPushButton::clicked, this, &ScheduleWidget::handleSendAiChat);
    connect(m_aiChatInput, &QLineEdit::returnPressed, this, &ScheduleWidget::handleSendAiChat);

    chatInputRow->addWidget(m_aiChatInput);
    chatInputRow->addWidget(sendChatBtn);
    chatLayout->addLayout(chatInputRow);
    layout->addWidget(chatBox);

    return container;
}

QWidget* ScheduleWidget::createPomodoroTab() {
    auto *container = new QWidget(this);
    auto *layout = new QVBoxLayout(container);
    layout->setAlignment(Qt::AlignCenter);
    layout->setSpacing(20);

    auto *card = new QFrame(container);
    card->setStyleSheet("background-color: white; border-radius: 12px; border: 1px solid #e2e8f0; padding: 30px;");
    auto *cardLayout = new QVBoxLayout(card);
    cardLayout->setAlignment(Qt::AlignCenter);

    m_pomoStateLabel = new QLabel("🎯 Sẵn sàng tập trung (25 phút)", card);
    m_pomoStateLabel->setStyleSheet("font-size: 16px; font-weight: bold; color: #475569;");
    cardLayout->addWidget(m_pomoStateLabel, 0, Qt::AlignCenter);

    m_pomoTimerLabel = new QLabel("25:00", card);
    m_pomoTimerLabel->setStyleSheet("font-size: 64px; font-weight: 900; color: #1e293b; margin: 20px 0;");
    cardLayout->addWidget(m_pomoTimerLabel, 0, Qt::AlignCenter);

    m_pomoProgressBar = new QProgressBar(card);
    m_pomoProgressBar->setRange(0, 100);
    m_pomoProgressBar->setValue(0);
    m_pomoProgressBar->setFixedHeight(8);
    m_pomoProgressBar->setTextVisible(false);
    m_pomoProgressBar->setStyleSheet("QProgressBar { background: #f1f5f9; border-radius: 4px; } QProgressBar::chunk { background: #2563eb; border-radius: 4px; }");
    cardLayout->addWidget(m_pomoProgressBar);

    auto *btnRow = new QHBoxLayout();
    btnRow->setSpacing(12);

    m_startPomoBtn = new QPushButton("▶️ Bắt đầu", card);
    m_startPomoBtn->setStyleSheet("background-color: #2563eb; color: white; font-weight: bold; padding: 10px 24px; border-radius: 8px; font-size: 14px;");
    connect(m_startPomoBtn, &QPushButton::clicked, [this]() {
        m_calendarManager->startPomodoro(25, 5);
    });

    m_pausePomoBtn = new QPushButton("⏸️ Tạm dừng", card);
    m_pausePomoBtn->setStyleSheet("background-color: #f59e0b; color: white; font-weight: bold; padding: 10px 24px; border-radius: 8px; font-size: 14px;");
    connect(m_pausePomoBtn, &QPushButton::clicked, m_calendarManager, &CalendarManager::pausePomodoro);

    m_resetPomoBtn = new QPushButton("🔄 Đặt lại", card);
    m_resetPomoBtn->setStyleSheet("background-color: #64748b; color: white; font-weight: bold; padding: 10px 24px; border-radius: 8px; font-size: 14px;");
    connect(m_resetPomoBtn, &QPushButton::clicked, m_calendarManager, &CalendarManager::resetPomodoro);

    btnRow->addWidget(m_startPomoBtn);
    btnRow->addWidget(m_pausePomoBtn);
    btnRow->addWidget(m_resetPomoBtn);
    cardLayout->addLayout(btnRow);

    m_pomoCountLabel = new QLabel("Số hiệp hoàn thành: 0", card);
    m_pomoCountLabel->setStyleSheet("color: #64748b; font-size: 13px; margin-top: 15px;");
    cardLayout->addWidget(m_pomoCountLabel, 0, Qt::AlignCenter);

    layout->addWidget(card);
    return container;
}

QWidget* ScheduleWidget::createStatsTab() {
    auto *container = new QWidget(this);
    auto *layout = new QVBoxLayout(container);

    auto *summaryGroup = new QGroupBox("📈 Tổng quan chi phí & Sự kiện", this);
    auto *sumLayout = new QVBoxLayout(summaryGroup);

    m_statTotalEvents = new QLabel("Tổng số sự kiện: 0", this);
    m_statTotalEvents->setStyleSheet("font-size: 15px; font-weight: bold; color: #1e293b;");
    m_statTotalCost = new QLabel("Tổng chi phí ước tính: 0 VNĐ", this);
    m_statTotalCost->setStyleSheet("font-size: 15px; font-weight: bold; color: #059669;");

    sumLayout->addWidget(m_statTotalEvents);
    sumLayout->addWidget(m_statTotalCost);
    layout->addWidget(summaryGroup);

    auto *categoryGroup = new QGroupBox("🏷️ Phân bổ theo danh mục", this);
    auto *catLayout = new QVBoxLayout(categoryGroup);

    m_statWorkCount = new QLabel("💼 Công việc (Work): 0 sự kiện", this);
    m_statWorkProgress = new QProgressBar(this);
    catLayout->addWidget(m_statWorkCount);
    catLayout->addWidget(m_statWorkProgress);

    m_statStudyCount = new QLabel("📚 Học tập (Study): 0 sự kiện", this);
    m_statStudyProgress = new QProgressBar(this);
    catLayout->addWidget(m_statStudyCount);
    catLayout->addWidget(m_statStudyProgress);

    m_statPersonalCount = new QLabel("👤 Cá nhân (Personal): 0 sự kiện", this);
    m_statPersonalProgress = new QProgressBar(this);
    catLayout->addWidget(m_statPersonalCount);
    catLayout->addWidget(m_statPersonalProgress);

    m_statHealthCount = new QLabel("🏃 Sức khỏe (Health): 0 sự kiện", this);
    m_statHealthProgress = new QProgressBar(this);
    catLayout->addWidget(m_statHealthCount);
    catLayout->addWidget(m_statHealthProgress);

    layout->addWidget(categoryGroup);
    layout->addStretch();
    return container;
}

QWidget* ScheduleWidget::createSettingsTab() {
    auto *container = new QWidget(this);
    auto *layout = new QVBoxLayout(container);

    // Google Calendar
    auto *googleBox = new QGroupBox("🌐 Kết nối Google Calendar (OAuth 2.0)", this);
    auto *googleLayout = new QVBoxLayout(googleBox);

    m_googleClientIdInput = new QLineEdit(this);
    m_googleClientIdInput->setPlaceholderText("Google Client ID (VD: xxxxx.apps.googleusercontent.com)...");
    m_googleClientSecretInput = new QLineEdit(this);
    m_googleClientSecretInput->setPlaceholderText("Google Client Secret...");
    m_googleClientSecretInput->setEchoMode(QLineEdit::Password);

    m_googleStatusLabel = new QLabel("⚪ Google Calendar: Chưa kết nối", this);

    auto *btnRow = new QHBoxLayout();
    m_googleLoginBtn = new QPushButton("🔑 Đăng nhập tài khoản Google", this);
    m_googleLoginBtn->setStyleSheet("background-color: #ea4335; color: white; font-weight: bold; padding: 8px; border-radius: 6px;");
    connect(m_googleLoginBtn, &QPushButton::clicked, [this]() {
        QString cId = m_googleClientIdInput->text().trimmed();
        QString cSecret = m_googleClientSecretInput->text().trimmed();
        if (cId.isEmpty() || cSecret.isEmpty()) {
            QMessageBox::warning(this, "Thiếu thông tin", "Vui lòng nhập Client ID và Client Secret từ Google Cloud Console.");
            return;
        }
        m_calendarManager->setupGoogleOAuth(cId, cSecret);
        m_calendarManager->authenticateGoogle();
    });

    m_googleSyncBtn = new QPushButton("🔄 Đồng bộ 2 chiều ngay", this);
    m_googleSyncBtn->setEnabled(false);
    connect(m_googleSyncBtn, &QPushButton::clicked, this, &ScheduleWidget::handleGoogleSync);

    btnRow->addWidget(m_googleLoginBtn);
    btnRow->addWidget(m_googleSyncBtn);

    googleLayout->addWidget(new QLabel("Client ID:", this));
    googleLayout->addWidget(m_googleClientIdInput);
    googleLayout->addWidget(new QLabel("Client Secret:", this));
    googleLayout->addWidget(m_googleClientSecretInput);
    googleLayout->addWidget(m_googleStatusLabel);
    googleLayout->addLayout(btnRow);
    layout->addWidget(googleBox);

    // Gemini API
    auto *geminiBox = new QGroupBox("🧠 Cài đặt Gemini AI API Key", this);
    auto *geminiLayout = new QVBoxLayout(geminiBox);

    m_geminiApiKeyInput = new QLineEdit(this);
    m_geminiApiKeyInput->setPlaceholderText("Nhập Gemini API Key...");
    m_geminiApiKeyInput->setText(m_geminiService->apiKey());

    auto *saveKeyBtn = new QPushButton("💾 Lưu API Key", this);
    connect(saveKeyBtn, &QPushButton::clicked, this, &ScheduleWidget::handleSaveSettings);

    geminiLayout->addWidget(m_geminiApiKeyInput);
    geminiLayout->addWidget(saveKeyBtn);
    layout->addWidget(geminiBox);

    layout->addStretch();
    return container;
}

void ScheduleWidget::handleAddEvent() {
    QString title = m_titleInput->text().trimmed();
    if (title.isEmpty()) {
        QMessageBox::warning(this, "Thiếu dữ liệu", "Vui lòng nhập tiêu đề sự kiện.");
        return;
    }

    ScheduleEvent event;
    event.title = title;
    event.description = m_descInput->text().trimmed();
    event.location = m_locInput->text().trimmed();
    event.startTime = m_startDateTime->dateTime();
    event.endTime = m_endDateTime->dateTime();
    event.category = static_cast<Category>(m_categoryCombo->currentIndex());
    event.priority = static_cast<Priority>(m_priorityCombo->currentIndex());
    event.cost = m_costSpinBox->value();

    if (event.endTime <= event.startTime) {
        QMessageBox::warning(this, "Thời gian không hợp lệ", "Thời gian kết thúc phải sau thời gian bắt đầu.");
        return;
    }

    auto conflicts = m_calendarManager->findConflicts(event);
    if (!conflicts.isEmpty()) {
        QString conflictNames;
        for (const auto &c : conflicts) conflictNames += " - " + c.title + "\n";
        auto res = QMessageBox::question(this, "Trùng lịch!", 
            QString("Sự kiện này trùng giờ với:\n%1\nBạn có vẫn muốn thêm không?").arg(conflictNames),
            QMessageBox::Yes | QMessageBox::No);
        if (res != QMessageBox::Yes) return;
    }

    m_calendarManager->addLocalEvent(event);

    m_titleInput->clear();
    m_descInput->clear();
    m_locInput->clear();
    m_costSpinBox->setValue(0);
}

void ScheduleWidget::handleSmartAiAdd() {
    QString text = m_aiSmartInput->text().trimmed();
    if (text.isEmpty()) return;

    m_aiSmartAddBtn->setEnabled(false);
    m_aiSmartAddBtn->setText("⏳ Đang phân tích...");

    m_geminiService->parseNaturalLanguageSchedule(text, QDateTime::currentDateTime(), [this](bool success, QList<ScheduleEvent> events, QString explanation) {
        m_aiSmartAddBtn->setEnabled(true);
        m_aiSmartAddBtn->setText("🪄 Phân tích & Trích xuất");

        if (success) {
            m_pendingAiEvents = events;
            m_aiParsedEventsList->clear();
            for (const auto &ev : events) {
                QString itemText = QString("🔹 %1 (%2 -> %3) | %4 | Chi phí: %5 VNĐ")
                                       .arg(ev.title)
                                       .arg(ev.startTime.toString("dd/MM HH:mm"))
                                       .arg(ev.endTime.toString("HH:mm"))
                                       .arg(CalendarManager::categoryToString(ev.category))
                                       .arg(ev.cost);
                m_aiParsedEventsList->addItem(itemText);
            }
            m_aiConfirmAddBtn->setEnabled(!events.isEmpty());
        } else {
            QMessageBox::warning(this, "Lỗi phân tích AI", explanation);
        }
    });
}

void ScheduleWidget::handleGenerateBriefing() {
    QDate target = m_calendarWidget->selectedDate();
    auto events = m_calendarManager->getEventsForDate(target);

    m_aiBriefingDisplay->setHtml("<i>Gemini đang tổng hợp báo cáo điều hành...</i>");

    m_geminiService->generateDailyBriefing(events, target, [this](bool success, QString result) {
        if (success) {
            m_aiBriefingDisplay->setPlainText(result);
        } else {
            m_aiBriefingDisplay->setPlainText("Không thể tạo báo cáo: " + result);
        }
    });
}

void ScheduleWidget::handleOptimizeSchedule() {
    QDate target = m_calendarWidget->selectedDate();
    auto events = m_calendarManager->getEventsForDate(target);

    m_aiBriefingDisplay->setHtml("<i>Gemini đang tính toán các khung giờ tối ưu...</i>");

    m_geminiService->optimizeSchedule(events, target, [this](bool success, QString result) {
        if (success) {
            m_aiBriefingDisplay->setPlainText(result);
        } else {
            m_aiBriefingDisplay->setPlainText("Không thể tối ưu: " + result);
        }
    });
}

void ScheduleWidget::handleSendAiChat() {
    QString msg = m_aiChatInput->text().trimmed();
    if (msg.isEmpty()) return;

    m_aiChatHistory->append("<b>Bạn:</b> " + msg);
    m_aiChatInput->clear();

    m_geminiService->askGemini(msg, [this](bool success, QString resp) {
        if (success) {
            m_aiChatHistory->append("<b>Gemini:</b> " + resp + "\n");
        } else {
            m_aiChatHistory->append("<b>Gemini:</b> <i>Lỗi: " + resp + "</i>\n");
        }
    });
}

void ScheduleWidget::updateEventListView() {
    m_eventListView->clear();
    QString search = m_searchEventInput ? m_searchEventInput->text().toLower() : "";
    int filterCat = m_filterCategoryCombo ? m_filterCategoryCombo->currentIndex() : 0;

    for (const auto &e : m_calendarManager->m_localEvents) {
        if (!search.isEmpty() && !e.title.toLower().contains(search) && !e.description.toLower().contains(search)) {
            continue;
        }
        if (filterCat > 0) {
            Category expected = static_cast<Category>(filterCat - 1);
            if (e.category != expected) continue;
        }

        QString display = QString("📌 [%1] %2\n🕒 %3 ➔ %4 | 💰 %5 VNĐ %6\n📍 %7")
                              .arg(CalendarManager::categoryToString(e.category))
                              .arg(e.title)
                              .arg(e.startTime.toString("dd/MM HH:mm"))
                              .arg(e.endTime.toString("HH:mm"))
                              .arg(e.cost)
                              .arg(e.isSyncedGoogle ? " | 🟢 Google Synced" : "")
                              .arg(e.location.isEmpty() ? "Không có địa điểm" : e.location);

        auto *item = new QListWidgetItem(display);
        if (e.priority == Priority::High) {
            item->setBackground(QColor("#fee2e2")); // Đỏ nhạt
        } else if (e.category == Category::Work) {
            item->setBackground(QColor("#eff6ff")); // Xanh dương nhạt
        } else if (e.category == Category::Study) {
            item->setBackground(QColor("#f0fdf4")); // Xanh lá nhạt
        }
        m_eventListView->addItem(item);
    }
}

void ScheduleWidget::updateStatistics() {
    double totalCost = 0;
    int work = 0, study = 0, personal = 0, health = 0;
    int total = m_calendarManager->m_localEvents.size();

    for (const auto &e : m_calendarManager->m_localEvents) {
        totalCost += e.cost;
        if (e.category == Category::Work) work++;
        else if (e.category == Category::Study) study++;
        else if (e.category == Category::Personal) personal++;
        else if (e.category == Category::Health) health++;
    }

    m_statTotalEvents->setText(QString("Tổng số sự kiện: %1").arg(total));
    m_statTotalCost->setText(QString("Tổng chi phí ước tính: %1 VNĐ").arg(totalCost));

    m_statWorkCount->setText(QString("💼 Công việc (Work): %1").arg(work));
    m_statStudyCount->setText(QString("📚 Học tập (Study): %1").arg(study));
    m_statPersonalCount->setText(QString("👤 Cá nhân (Personal): %1").arg(personal));
    m_statHealthCount->setText(QString("🏃 Sức khỏe (Health): %1").arg(health));

    if (total > 0) {
        m_statWorkProgress->setValue(work * 100 / total);
        m_statStudyProgress->setValue(study * 100 / total);
        m_statPersonalProgress->setValue(personal * 100 / total);
        m_statHealthProgress->setValue(health * 100 / total);
    }
}

void ScheduleWidget::refreshCalendarGrid() {
    updateEventListView();
    updateStatistics();
}

void ScheduleWidget::handleDateSelected(const QDate &date) {
    auto events = m_calendarManager->getEventsForDate(date);
    m_startDateTime->setDate(date);
    m_endDateTime->setDate(date);
}

void ScheduleWidget::handleGoogleSync() {
    m_calendarManager->fetchGoogleCalendarEvents();
}

void ScheduleWidget::handleSaveSettings() {
    QString key = m_geminiApiKeyInput->text().trimmed();
    m_geminiService->setApiKey(key);
    QMessageBox::information(this, "Đã lưu", "Đã cập nhật Gemini API Key thành công!");
}

void ScheduleWidget::applyModernStyle() {
    setStyleSheet(R"(
        QWidget {
            background-color: #f8fafc;
            font-family: 'Segoe UI', 'Inter', sans-serif;
            font-size: 13px;
            color: #334155;
        }
        QTabWidget::pane {
            border: 1px solid #e2e8f0;
            background: white;
            border-radius: 8px;
            padding: 10px;
        }
        QTabBar::tab {
            background: #e2e8f0;
            color: #475569;
            padding: 8px 16px;
            border-top-left-radius: 6px;
            border-top-right-radius: 6px;
            margin-right: 4px;
            font-weight: 600;
        }
        QTabBar::tab:selected {
            background: white;
            color: #2563eb;
            border-bottom: 2px solid #2563eb;
        }
        QGroupBox {
            font-weight: bold;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            margin-top: 10px;
            padding-top: 15px;
            background: white;
        }
        QGroupBox::title {
            subcontrol-origin: margin;
            left: 10px;
            padding: 0 5px;
            color: #1e293b;
        }
        QLineEdit, QDateTimeEdit, QComboBox, QDoubleSpinBox, QTextEdit {
            background: #ffffff;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 6px 10px;
            color: #0f172a;
        }
        QLineEdit:focus, QDateTimeEdit:focus, QComboBox:focus, QTextEdit:focus {
            border: 1px solid #3b82f6;
        }
        QPushButton {
            background-color: #0284c7;
            color: white;
            border: none;
            border-radius: 6px;
            padding: 8px 14px;
            font-weight: 600;
        }
        QPushButton:hover {
            background-color: #0369a1;
        }
        QListWidget {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 6px;
        }
        QListWidget::item {
            margin-bottom: 6px;
            padding: 8px;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
        }
        QCalendarWidget QWidget {
            background-color: white;
        }
    )");
}
