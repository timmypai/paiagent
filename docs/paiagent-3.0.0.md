# 用 paiagent 3.0.0 交付一個離線時間換算器

只試換算器時，準備 Python 3.8 以上版本，直接做[本機練習](#本機練習)。正式派工另需 Hermes 原生 Kanban、已啟用的派工服務、原版 pstack、不同模型供應商的作者與審查者，以及能分開掛載原件的工作環境。

## 安裝並核對技能

1. 在版本庫根目錄執行 `git rev-parse HEAD`。記下完整版本。先讀[接單技能](../skills/paiagent-intake/SKILL.md)與[交付技能](../skills/kanban-pr-delivery/SKILL.md)。兩份都應標示 `3.0.0`。
2. 使用專用的 Hermes 設定檔。確認 `HERMES_HOME` 指向該設定檔的資料目錄。若已有同名技能，先移到技能搜尋範圍外備份。不要覆寫，也不要同時執行 2.0.0 的控制腳本。
3. 在 Linux 或 macOS 的終端機執行以下命令。只想排演檔案操作時，先在新 shell 執行 `HERMES_HOME=$(mktemp -d)`，不要啟動 Hermes。排演不算啟用。

```sh
dest="${HERMES_HOME:?}/skills/paiagent"
mkdir -p "$dest" &&
mkdir "$dest/paiagent-intake" "$dest/kanban-pr-delivery" &&
cp skills/paiagent-intake/SKILL.md "$dest/paiagent-intake/" &&
cp skills/kanban-pr-delivery/SKILL.md "$dest/kanban-pr-delivery/" &&
cmp skills/paiagent-intake/SKILL.md "$dest/paiagent-intake/SKILL.md" &&
cmp skills/kanban-pr-delivery/SKILL.md "$dest/kanban-pr-delivery/SKILL.md"
```

成功時 `cmp` 沒有輸出。若任一步失敗，先查目標目錄，不要繼續派工。各角色使用不同設定檔時，在各自的目錄安裝同一版本。

開新的 Hermes 對話，要求「用 `skills_list` 找到 `paiagent-intake` 和 `kanban-pr-delivery`，再用 `skill_view` 分別讀取，列出版本、重送需求與退修的處理方式。不要建卡。」核對工具結果，應讀到兩份 `3.0.0`、重送不重派、退修回原卡。若只看到檔名、舊版或同名副本，先排除版本衝突。另確認能讀到原版 pstack 的 `poteto-mode`。

## 本機練習

把下列需求交給負責人。沒有 Hermes 時，可以自己照做來試產品，但不能把單人練習記成獨驗。

> 做一個離線時間換算器。只交 `minutes.py`。用一至四位半形數字輸入整數分鐘，範圍是 0 到 9999，輸出小時及兩位數分鐘。負數或非數字要報錯。只准本機操作，不發布。

負責人先查重。若同一請求已在進行，續原卡。否則建立實作卡，指定唯一作者與獨立審查者。預先建立依賴實作卡的 Shipping 卡，指派給負責人。這裡的 Shipping 是核收與實交，不是部署。

作者在空目錄把下列內容存成 `minutes.py`。這是產品程式，不會操作看板。

```python
import sys

if len(sys.argv) != 2:
    sys.exit("請輸入分鐘數")
value = sys.argv[1]
if not (value.isascii() and value.isdigit() and len(value) <= 4):
    sys.exit("請輸入一至四位數字")
hours, minutes = divmod(int(value), 60)
print(f"{hours}:{minutes:02d}")
```

在檔案所在目錄逐行操作。第三行應失敗，接著執行最後一行取得原件摘要。

```sh
python3 minutes.py 125
python3 minutes.py 60
python3 minutes.py -1
python3 -c 'import hashlib; print(hashlib.sha256(open("minutes.py", "rb").read()).hexdigest())'
```

前兩行應分別顯示 `2:05`、`1:00`。第三行應在標準錯誤顯示 `請輸入一至四位數字`，結束碼為 `1`。最後一行輸出 SHA-256。

## 交回驗過的檔案

1. 作者保留 `minutes.py` 原件，附摘要與操作結果，停止寫入。用 `kanban_request_review` 在原卡送審。
2. 審查者在不同供應商的全新隔離環境唯讀取得檔案。先核對摘要，再重跑上述操作。自行加一個反例。若 `60` 顯示 `1:0`，用 `kanban_request_changes` 退回原卡，寫明預期 `1:00`。作者修改後要換新摘要再送審。
3. 審查者通過後用 `kanban_complete` 留下摘要、實測與限制。負責人由依賴喚回，核對同版判詞，把原檔附回原請求。從附件取回後重算摘要，再執行 `python3 minutes.py 125`。確認得到 `2:05` 才算交付。

本例到此結束。若需求另含 GitHub 發布，依[交付技能的授權步驟](../skills/kanban-pr-delivery/SKILL.md#另有-github-授權時)另行辦理。本庫的 [docs-validation](../.github/workflows/docs.yml) 檢查 PR head 的 Markdown、相對連結與錨點，不會執行換算器。

## 停用或回復

等在途工作結束。在安裝時的同一個 shell 核對 `dest`，只移走本次安裝的兩個目錄。備份位置必須在技能搜尋範圍外。

```sh
backup=$(mktemp -d) &&
mv "${dest:?}/paiagent-intake" "$dest/kanban-pr-delivery" "$backup/" &&
printf '%s\n' "$backup"
```

將要保留的備份移到持久位置。開新對話，確認 `skills_list` 不再列出這兩份技能。要回復時，將原先備份的同版技能成對放回原位，再用新對話核對版本。不要恢復舊控制腳本。
