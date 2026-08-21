#include "CalendarManager.h"
#include <QUuid>
#include <QUrlQuery>

QJsonObject ScheduleEvent::toJson() const {
    QJsonObject obj;
    obj["id"] = id;
    obj["title"] = title;
    obj["description"] = description;
    obj["location"] = location;
    obj["startTime"] = startTime.toString(Qt::ISODate);
    obj["endTime"] = endTime.toString(Qt::ISODate);
    obj["category"] = CalendarManager::categoryToString(category);
    obj["priority"] = CalendarManager::priorityToString(priority);
    obj["cost"] = cost;
    obj["isNotified"] = isNotified;
    obj["isSyncedGoogle"] = isSyncedGoogle;
    obj["googleEventId"] = googleEventId;
    return obj;
}

ScheduleEvent ScheduleEvent::fromJson(const QJsonObject &json) {
    ScheduleEvent event;
    event.id = json["id"].toString(QUuid::createUuid().toString(QUuid::WithoutBraces));
    event.title = json["title"].toString();
    event.description = json["description"].toString();
    event.location = json["location"].toString();
    event.startTime = QDateTime::fromString(json["startTime"].toString(), Qt::ISODate);
    event.endTime = QDateTime::fromString(json["endTime"].toString(), Qt::ISODate);
    event.category = CalendarManager::stringToCategory(json["category"].toString());
    event.priority = CalendarManager::stringToPriority(json["priority"].toString());
    event.cost = json["cost"].toDouble(0.0);
    event.isNotified = json["isNotified"].toBool(false);
    event.isSyncedGoogle = json["isSyncedGoogle"].toBool(false);
    event.googleEventId = json["googleEventId"].toString();
    return event;
}

CalendarManager::CalendarManager(QObject *parent) : QObject(parent) {
    m_networkManager = new QNetworkAccessManager(this);

    // Xác định đường dẫn lưu file events.json
    QString appDataDir = QStandardPaths::writableLocation(QStandardPaths::AppDataLocation);
    QDir().mkpath(appDataDir);
    m_saveFilePath = appDataDir + "/events.json";

    setupReminderTimer();
    setupPomodoro();
    loadEventsFromFile();
}

CalendarManager::~CalendarManager() {
    saveEventsToFile();
}

void CalendarManager::setupGoogleOAuth(const QString &clientId, const QString &clientSecret) {
    if (!m_googleAuth) {
        m_googleAuth = new QOAuth2AuthorizationCodeFlow(this);
    }
    
    m_googleAuth->setClientIdentifier(clientId);
    m_googleAuth->setClientIdentifierSharedKey(clientSecret);
    m_googleAuth->setScope("https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email");
    m_googleAuth->setAuthorizationUrl(QUrl("https://accounts.google.com/o/oauth2/v2/auth"));
    m_googleAuth->setAccessTokenUrl(QUrl("https://oauth2.googleapis.com/token"));

    auto *replyHandler = new QOAuthHttpServerReplyHandler(8080, this);
    m_googleAuth->setReplyHandler(replyHandler);

    connect(m_googleAuth, &QOAuth2AuthorizationCodeFlow::statusChanged, this, [this](QOAuth2AuthorizationCodeFlow::Status status) {
        if (status == QOAuth2AuthorizationCodeFlow::Status::Granted) {
            emit googleAuthStatusChanged(true, "Đã xác thực Google thành công");
            fetchGoogleCalendarEvents();
        } else {
            emit googleAuthStatusChanged(false, "Chưa đăng nhập");
        }
    });
}

void CalendarManager::authenticateGoogle() {
    if (!m_googleAuth) {
        setupGoogleOAuth("YOUR_CLIENT_ID.apps.googleusercontent.com", "YOUR_CLIENT_SECRET");
    }
    m_googleAuth->grant();
}

bool CalendarManager::isGoogleAuthenticated() const {
    return m_googleAuth && (m_googleAuth->status() == QOAuth2AuthorizationCodeFlow::Status::Granted);
}

void CalendarManager::fetchGoogleCalendarEvents() {
    if (!isGoogleAuthenticated()) return;

    QUrl url("https://www.googleapis.com/calendar/v3/calendars/primary/events");
    QUrlQuery query;
    query.addQueryItem("timeMin", QDateTime::currentDateTime().addDays(-7).toString(Qt::ISODate));
    query.addQueryItem("timeMax", QDateTime::currentDateTime().addDays(30).toString(Qt::ISODate));
    query.addQueryItem("singleEvents", "true");
    query.addQueryItem("orderBy", "startTime");
    url.setQuery(query);

    QNetworkRequest request(url);
    request.setRawHeader("Authorization", QByteArray("Bearer ") + m_googleAuth->token().toUtf8());

    QNetworkReply *reply = m_networkManager->get(request);
    connect(reply, &QNetworkReply::finished, this, [this, reply]() {
        if (reply->error() == QNetworkReply::NoError) {
            QByteArray data = reply->readAll();
            QJsonDocument doc = QJsonDocument::fromJson(data);
            QJsonArray items = doc.object()["items"].toArray();

            QList<ScheduleEvent> fetchedList;
            for (const auto &val : items) {
                QJsonObject itemObj = val.toObject();
                ScheduleEvent ev;
                ev.id = QUuid::createUuid().toString(QUuid::WithoutBraces);
                ev.googleEventId = itemObj["id"].toString();
                ev.title = itemObj["summary"].toString("Không có tiêu đề");
                ev.description = itemObj["description"].toString();
                ev.location = itemObj["location"].toString();

                QJsonObject startObj = itemObj["start"].toObject();
                QJsonObject endObj = itemObj["end"].toObject();
                QString startStr = startObj["dateTime"].toString(startObj["date"].toString());
                QString endStr = endObj["dateTime"].toString(endObj["date"].toString());

                ev.startTime = QDateTime::fromString(startStr, Qt::ISODate);
                ev.endTime = QDateTime::fromString(endStr, Qt::ISODate);
                if (!ev.startTime.isValid()) ev.startTime = QDateTime::currentDateTime();
                if (!ev.endTime.isValid()) ev.endTime = ev.startTime.addSecs(3600);

                ev.category = Category::Work;
                ev.priority = Priority::Medium;
                ev.isSyncedGoogle = true;

                // Kiểm tra xem sự kiện đã có ở local chưa
                bool exists = false;
                for (const auto &localEv : m_localEvents) {
                    if (localEv.googleEventId == ev.googleEventId && !ev.googleEventId.isEmpty()) {
                        exists = true;
                        break;
                    }
                }
                if (!exists) {
                    m_localEvents.append(ev);
                    fetchedList.append(ev);
                }
            }

            saveEventsToFile();
            emit eventsReloaded();
            emit googleEventsFetched(fetchedList);
            emit googleSyncFinished(true, QString("Đã đồng bộ %1 sự kiện từ Google Calendar").arg(fetchedList.size()));
        } else {
            emit googleSyncFinished(false, "Lỗi lấy dữ liệu từ Google: " + reply->errorString());
        }
        reply->deleteLater();
    });
}

void CalendarManager::syncEventToGoogle(ScheduleEvent &event) {
    if (!isGoogleAuthenticated()) return;

    QUrl apiURL("https://www.googleapis.com/calendar/v3/calendars/primary/events");
    QNetworkRequest request(apiURL);
    request.setRawHeader("Authorization", QByteArray("Bearer ") + m_googleAuth->token().toUtf8());
    request.setHeader(QNetworkRequest::ContentTypeHeader, "application/json");

    QJsonObject eventJson;
    eventJson["summary"] = event.title;
    eventJson["description"] = event.description + QString("\n[Phân loại: %1 | Chi phí: %2 VNĐ]")
                                                      .arg(categoryToString(event.category))
                                                      .arg(event.cost);
    if (!event.location.isEmpty()) {
        eventJson["location"] = event.location;
    }

    QJsonObject startObj;
    startObj["dateTime"] = event.startTime.toString(Qt::ISODate);
    eventJson["start"] = startObj;

    QJsonObject endObj;
    endObj["dateTime"] = event.endTime.toString(Qt::ISODate);
    eventJson["end"] = endObj;

    QNetworkReply *reply = m_networkManager->post(request, QJsonDocument(eventJson).toJson());
    connect(reply, &QNetworkReply::finished, this, [this, reply, &event]() {
        if (reply->error() == QNetworkReply::NoError) {
            QByteArray res = reply->readAll();
            QJsonObject resObj = QJsonDocument::fromJson(res).object();
            event.googleEventId = resObj["id"].toString();
            event.isSyncedGoogle = true;
            saveEventsToFile();
            emit googleSyncFinished(true, "Đã đẩy sự kiện lên Google Calendar thành công!");
        } else {
            emit googleSyncFinished(false, "Lỗi đẩy sự kiện lên Google: " + reply->errorString());
        }
        reply->deleteLater();
    });
}

void CalendarManager::deleteGoogleEvent(const QString &googleEventId) {
    if (!isGoogleAuthenticated() || googleEventId.isEmpty()) return;

    QUrl apiURL(QString("https://www.googleapis.com/calendar/v3/calendars/primary/events/%1").arg(googleEventId));
    QNetworkRequest request(apiURL);
    request.setRawHeader("Authorization", QByteArray("Bearer ") + m_googleAuth->token().toUtf8());

    QNetworkReply *reply = m_networkManager->deleteResource(request);
    connect(reply, &QNetworkReply::finished, reply, &QNetworkReply::deleteLater);
}

void CalendarManager::addLocalEvent(const ScheduleEvent &event) {
    ScheduleEvent newEv = event;
    if (newEv.id.isEmpty()) {
        newEv.id = QUuid::createUuid().toString(QUuid::WithoutBraces);
    }
    m_localEvents.append(newEv);
    saveEventsToFile();
    emit eventAdded(newEv);

    if (isGoogleAuthenticated()) {
        syncEventToGoogle(m_localEvents.last());
    }
}

void CalendarManager::updateEvent(const QString &id, const ScheduleEvent &newEvent) {
    for (int i = 0; i < m_localEvents.size(); ++i) {
        if (m_localEvents[i].id == id) {
            m_localEvents[i] = newEvent;
            saveEventsToFile();
            emit eventUpdated(newEvent);
            return;
        }
    }
}

void CalendarManager::deleteEvent(const QString &id) {
    for (int i = 0; i < m_localEvents.size(); ++i) {
        if (m_localEvents[i].id == id) {
            if (!m_localEvents[i].googleEventId.isEmpty()) {
                deleteGoogleEvent(m_localEvents[i].googleEventId);
            }
            m_localEvents.removeAt(i);
            saveEventsToFile();
            emit eventDeleted(id);
            return;
        }
    }
}

QList<ScheduleEvent> CalendarManager::getEventsForDate(const QDate &date) const {
    QList<ScheduleEvent> list;
    for (const auto &e : m_localEvents) {
        if (e.startTime.date() == date || (e.startTime.date() <= date && e.endTime.date() >= date)) {
            list.append(e);
        }
    }
    return list;
}

QList<ScheduleEvent> CalendarManager::findConflicts(const ScheduleEvent &newEvent) const {
    QList<ScheduleEvent> conflicts;
    for (const auto &e : m_localEvents) {
        if (e.id == newEvent.id) continue;
        if (newEvent.startTime < e.endTime && newEvent.endTime > e.startTime) {
            conflicts.append(e);
        }
    }
    return conflicts;
}

void CalendarManager::saveEventsToFile() {
    QJsonArray array;
    for (const auto &event : m_localEvents) {
        array.append(event.toJson());
    }
    QFile file(m_saveFilePath);
    if (file.open(QIODevice::WriteOnly)) {
        file.write(QJsonDocument(array).toJson());
        file.close();
    }
}

void CalendarManager::loadEventsFromFile() {
    QFile file(m_saveFilePath);
    if (file.open(QIODevice::ReadOnly)) {
        QByteArray data = file.readAll();
        file.close();
        QJsonDocument doc = QJsonDocument::fromJson(data);
        if (doc.isArray()) {
            m_localEvents.clear();
            for (const auto &val : doc.array()) {
                m_localEvents.append(ScheduleEvent::fromJson(val.toObject()));
            }
        }
    }
}

void CalendarManager::setupReminderTimer() {
    m_reminderTimer = new QTimer(this);
    connect(m_reminderTimer, &QTimer::timeout, this, &CalendarManager::checkUpcomingReminders);
    m_reminderTimer->start(30000); // Kiểm tra mỗi 30 giây
}

void CalendarManager::checkUpcomingReminders() {
    QDateTime now = QDateTime::currentDateTime();
    for (auto &event : m_localEvents) {
        qint64 secsTo = now.secsTo(event.startTime);
        // Nhắc nhở nếu sự kiện diễn ra trong vòng 15 phút tới
        if (secsTo > 0 && secsTo <= 900 && !event.isNotified) {
            event.isNotified = true;
            QString msg = QString("Sự kiện '%1' sắp bắt đầu lúc %2 (%3 phút nữa)!")
                              .arg(event.title)
                              .arg(event.startTime.toString("HH:mm"))
                              .arg(secsTo / 60);
            emit notificationTriggered("⏰ Nhắc Nhở Lịch Trình", msg);
        }
    }
}

void CalendarManager::setupPomodoro() {
    m_pomodoroTimer = new QTimer(this);
    connect(m_pomodoroTimer, &QTimer::timeout, [this]() {
        if (m_remainingSeconds > 0) {
            m_remainingSeconds--;
            emit pomodoroTick(m_remainingSeconds, m_pomodoroState);
        } else {
            m_pomodoroTimer->stop();
            if (m_pomodoroState == PomodoroState::Working) {
                m_completedPomodoros++;
                emit pomodoroFinished(PomodoroState::Working);
                // Sau 4 hiệp tập trung thì nghỉ dài 15p, ngược lại nghỉ ngắn
                if (m_completedPomodoros % 4 == 0) {
                    m_pomodoroState = PomodoroState::LongBreak;
                    m_remainingSeconds = 15 * 60;
                } else {
                    m_pomodoroState = PomodoroState::ShortBreak;
                    m_remainingSeconds = m_breakDurationMinutes * 60;
                }
                m_pomodoroTimer->start(1000);
            } else {
                emit pomodoroFinished(m_pomodoroState);
                m_pomodoroState = PomodoroState::Stopped;
                m_remainingSeconds = m_workDurationMinutes * 60;
            }
        }
    });
}

void CalendarManager::startPomodoro(int workMinutes, int breakMinutes) {
    m_workDurationMinutes = workMinutes;
    m_breakDurationMinutes = breakMinutes;
    m_remainingSeconds = workMinutes * 60;
    m_pomodoroState = PomodoroState::Working;
    m_pomodoroTimer->start(1000);
}

void CalendarManager::pausePomodoro() {
    if (m_pomodoroTimer->isActive()) {
        m_pomodoroTimer->stop();
    }
}

void CalendarManager::resumePomodoro() {
    if (!m_pomodoroTimer->isActive() && m_pomodoroState != PomodoroState::Stopped) {
        m_pomodoroTimer->start(1000);
    }
}

void CalendarManager::resetPomodoro() {
    m_pomodoroTimer->stop();
    m_pomodoroState = PomodoroState::Stopped;
    m_remainingSeconds = m_workDurationMinutes * 60;
    emit pomodoroTick(m_remainingSeconds, m_pomodoroState);
}

QString CalendarManager::categoryToString(Category cat) {
    switch (cat) {
        case Category::Study: return "Study";
        case Category::Work: return "Work";
        case Category::Personal: return "Personal";
        case Category::Health: return "Health";
        case Category::Other: return "Other";
    }
    return "Other";
}

Category CalendarManager::stringToCategory(const QString &str) {
    if (str.compare("Study", Qt::CaseInsensitive) == 0 || str.compare("Học tập", Qt::CaseInsensitive) == 0) return Category::Study;
    if (str.compare("Work", Qt::CaseInsensitive) == 0 || str.compare("Công việc", Qt::CaseInsensitive) == 0) return Category::Work;
    if (str.compare("Personal", Qt::CaseInsensitive) == 0 || str.compare("Cá nhân", Qt::CaseInsensitive) == 0) return Category::Personal;
    if (str.compare("Health", Qt::CaseInsensitive) == 0 || str.compare("Sức khỏe", Qt::CaseInsensitive) == 0) return Category::Health;
    return Category::Other;
}

QString CalendarManager::priorityToString(Priority prio) {
    switch (prio) {
        case Priority::Low: return "Low";
        case Priority::Medium: return "Medium";
        case Priority::High: return "High";
    }
    return "Medium";
}

Priority CalendarManager::stringToPriority(const QString &str) {
    if (str.compare("Low", Qt::CaseInsensitive) == 0 || str.compare("Thấp", Qt::CaseInsensitive) == 0) return Priority::Low;
    if (str.compare("High", Qt::CaseInsensitive) == 0 || str.compare("Cao", Qt::CaseInsensitive) == 0) return Priority::High;
    return Priority::Medium;
}
