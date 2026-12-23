# paiagent

[paiagent 1.7.0 版本說明與驗收規範](docs/paiagent-1.7.0.md)

[驗收第一個 PR](docs/first-delivery.md#驗收)

從這裡點一次，就應到達指南的「驗收」段落。若只能看到頁首，請把錯誤落點記在原工作卡。

## 初始化新專案

透過 Hermes 提出 `paiagent init` 需求，註明 `OWNER/REPO` 與不同的 Reviewer 帳號。這是工作名稱，不是終端機指令。新庫預設公開，只有指定私有時才採 private。先確認 Owner 管理權與 Reviewer 唯讀權，再以同一個 `main` SHA 核對 README。初始化不設定 GitHub approval 票數，也不修改既有庫的可見性或保護規則。

## 第一個案例

第一個案例要確認兩件事：審查者能把錯誤連結退回同一張卡，讀者能從合併後的 `main` 直接到達正確段落。用看板查誰做過什麼，用 GitHub 查哪個版本真的合併了。
