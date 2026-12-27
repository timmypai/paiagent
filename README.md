# paiagent

paiagent 3.0.0 用 Hermes 原生 Kanban 分派工作，用原版 pstack 選工程方法。目標是以最低總成本，把經不同模型供應商獨立實測的可用產品交到使用者手上。

[安裝公開精簡技能，試做一個離線時間換算器](docs/paiagent-3.0.0.md)。只想試產品，可以直接看[本機練習](docs/paiagent-3.0.0.md#本機練習)，不需要 GitHub 帳號。

- [接單與查重](skills/paiagent-intake/SKILL.md)由單一負責人使用。
- [實作、獨驗與交付](skills/kanban-pr-delivery/SKILL.md)按角色使用。只有作者能寫入版本庫。

3.0.0 退役 2.0.0 的交付控制腳本。產品程式與測試照常撰寫。這兩份技能不會自動建立隔離環境，也不代表已證明完整跨案隔離、全自動交付或總成本下降。

## 歷史版本與範例

以下保留舊版說明及首例入口。另見[單位換算範例](docs/units-example.md)與[待辦事項範例](apps/todo/index.html)。

[paiagent 1.7.0 版本說明與驗收規範](docs/paiagent-1.7.0.md)

[驗收第一個 PR](docs/first-delivery.md#驗收)

從這裡點一次，就應到達指南的「驗收」段落。若只能看到頁首，請把錯誤落點記在原工作卡。

## 初始化新專案

透過 Hermes 提出 `paiagent init` 需求，註明 `OWNER/REPO` 與不同的 Reviewer 帳號。這是工作名稱，不是終端機指令。新庫預設公開，只有指定私有時才採 private。先確認 Owner 管理權與 Reviewer 唯讀權，再以同一個 `main` SHA 核對 README。初始化不設定 GitHub approval 票數，也不修改既有庫的可見性或保護規則。

## 第一個案例

第一個案例要確認兩件事：審查者能把錯誤連結退回同一張卡，讀者能從合併後的 `main` 直接到達正確段落。用看板查誰做過什麼，用 GitHub 查哪個版本真的合併了。
