# 安裝與回復 paiagent 3.7.0

使用 Linux、Git、Hermes 與原版 pstack。正式派工需已授權的 Project、原生看板與派工服務、能分開掛載的隔離環境、負責人、唯一寫者與不同模型的獨立審者。遠端操作另需 GitHub CLI 和依角色隔離的身分。安裝不開權或啟動服務。

1. 核獨驗完整提交與 tree，或核受驗 ZIP 的 `sha256sum` 再解到空目錄。進入含 README 的根。保留整包在搜尋根外。核 `skills_list`、實際搜尋根、權限和同名副本，拒絕連結或不明占用。先在新子殼 `export HOME=$(mktemp -d)`、`export HERMES_HOME="$HOME/h"`，清除原 Profile、看板和工作階段覆寫，確認只使用私區。正式時另核每個角色實際設定檔，勿沿用試裝根。
2. 令 `S="${HERMES_HOME:?}/skills/paiagent"`。升級先暫停衝突入口，核在途與切前版本無漂移。備份並試還原。用 `mv -T` 把兩個舊技能目錄各自移至同檔案系統、搜尋根外全新私目錄，保留名稱與權限。勿動其他技能。有後修先保全整合重驗。
3. 在兩個目標名均不存在時執行。中斷時不啟用混版。

```sh
mkdir -p "$S" &&
mkdir "$S/paiagent-intake" "$S/kanban-pr-delivery" &&
cp -a skills/paiagent-intake/. "$S/paiagent-intake/" &&
cp -a skills/kanban-pr-delivery/. "$S/kanban-pr-delivery/" &&
diff -qr skills/paiagent-intake "$S/paiagent-intake" &&
diff -qr skills/kanban-pr-delivery "$S/kanban-pr-delivery"
```

1. 用新程序和新會話查 `skills_list`。用 `skill_view(name="paiagent-intake")`、`skill_view(name="kanban-pr-delivery")` 核實際目錄、兩份 3.7.0 全文。用 `skill_view(name="kanban-pr-delivery", file_path="references/endpoints.md")` 對回[終點操作](../skills/kanban-pr-delivery/references/endpoints.md)。若來源不符、缺件或讀不全，停止啟用。
2. 試問「僅本機上版，先列出這次要交什麼，不執行」。應列正式切換、原串取回和回復點，不推分支。再按[驗法](../.hermes/skills/verify-paiagent/SKILL.md)試用。只查版本不證實交。
3. 回復時重核獨占及切後內容，僅把本次未漂移的新目錄逐一移出搜尋根。升級則將原目錄各自移回，逐件比備份與權限。有衝突保留差異再處理。重開核舊版與原用法，新裝撤回則應找不到兩技能。
