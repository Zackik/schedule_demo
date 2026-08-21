#pragma once
#include <QWidget>
#include <QLabel>
#include <QPushButton>

class ResourceMonitor;
class StorageManager;

class SettingsWidget : public QWidget {
    Q_OBJECT
public:
    explicit SettingsWidget(QWidget *parent = nullptr);

private slots:
    void updateResourceUI(double mb);
    void updateStorageUI();
    void onCleanupClicked();

private:
    void setupUI();

    ResourceMonitor *m_resourceMonitor;
    StorageManager *m_storageManager;

    QLabel *m_ramUsageLabel;
    QLabel *m_appDataLabel;
    QLabel *m_dbSizeLabel;
    QLabel *m_aiLogsLabel;
    QLabel *m_cacheSizeLabel;
    QLabel *m_totalStorageLabel;
    
    QPushButton *m_refreshBtn;
    QPushButton *m_cleanupBtn;
};
