# 按原委託交付版本

## 選終點

負責人從原文、採納段落和最後修訂確認下表。記在原案：來源與回程、版本、目的端、包含與排除的操作、有效期、現況、證據和下一個接手事件。一次選定即授權該案該終點內必要操作。分卡是內部分工，不逐步重問。明示限制、撤回和停令優先。沒有選定時只做已授工作，不把「上版」猜成公開、啟用或發布。

| 選擇 | 要做到哪裡 | 不包含 |
| --- | --- | --- |
| 本機上版 | 受驗原件可逆切換，正式入口實用，原串取回 | 遠端寫入 |
| GitHub 上版 | 指定既有庫推分支、PR、適用 CI、同版獨驗、合入 main、遠端取驗並回原串 | 本機正式切換、Tag、Release |
| 正式發布 | 同版本機與 GitHub 上版，再交 Tag、Release、版本說明和可下載包 | 部署 |

可同選前兩項，兩邊都要驗，不含第三項的發布操作。三項都不附帶建庫、改可見性、改規則或 workflow、代投票、擴權或部署。只交候選不啟用。負責人管理 paiagent 自身版本時，對同一版維護可用的本機與公開內容，分列已授、已生效與待同步，不以版號相同推論已同步。

## 先驗候選

1. 按來源、專案、目的端與版本核在途卡、既有收據和實物。重送只補缺項。每次寫前重核停令、認領、目標、授權、前值和衝突。回應不明，先讀目的端及佇列，不重送。只停受影響項，原管理續做可分離工作。技術缺陷在原授內修正、重測和重新獨驗，真缺權只報缺口。
2. 以兩個獨立 Git 根維護雙版。本機從實載基準含後修出發。公開版從已核公開 main 全新取件，只寫通用產品白名單，不接私庫物件或歷史。推前用 `git log --format=fuller -p "$BASE..$HEAD"`、`git diff --stat "$BASE" "$HEAD"`、`git ls-tree -r "$HEAD"` 逐提交核父系、作者、提交者、訊息、路徑、模式與實際內容。另核隱藏檔、二進位、連結、分支名、PR、合併文案、Tag、日誌和所有附件。排除身分、私設定、憑證、記事、會話、路徑、內部指紋與個案；可疑或無法檢清就不外送。刪掉最後一版的私料仍會洩漏歷史，須從乾淨公開基準重做。
3. 記各版 base、head、tree、套件 SHA-256 與用途。按各自 README 新裝、升級、回復，對相同委託比較入口、附件、實際操作、拒絕與結果。paiagent 兩技能版號和此附件須一致，列出其他差異及理由。公開版須不靠內部資料就能操作。審者在隔離副本從原需自行實測，判詞綁定精確版本。只把公開證據交公開端。

## 本機上版

負責人核判詞、實際使用者與獨占時段，備份目標、權限、設定與原路由。對切前基準有漂移先保全新改動、合併重驗。按受驗 README 暫停受影響入口，成對換入，重開正式程序與新會話。用 `skills_list` 和 `skill_view` 逐檔核實載來源與內容，再以正常委託走到可用結果。失敗就隔離入口，核切後值仍相符才照備份回復，重開驗舊用法。有人另改先保全，不盲覆蓋。交受驗包、用法、限制與回復點到原串，從收件端取回核 `sha256sum` 和使用結果。

## GitHub 上版

以下逐步代入原案核定值，失敗即停該步。`REPO` 是完整庫名，`URL` 是同庫無憑證的 HTTPS 位址，`BASE`、`HEAD` 是完整提交，`BRANCH` 是專用非主幹分支。只在對應認領使用專用身分，結束即撤臨時存取。

1. 唯一寫者另領推送與 PR。靜默查 `gh auth status`，用 `gh api user --jq '[.login,.id]'`、`gh api "repos/$REPO"` 核帳號、庫 ID、權限、可見性及預設分支。查 `gh api "repos/$REPO/branches/main"`、`gh api "repos/$REPO/rules/branches/main"`、傳統保護與 Rulesets、標籤限制、workflow 觸發及副作用。無傳統保護不代表無規則。核 `git ls-remote "$URL" refs/heads/main "refs/heads/$BRANCH"` 和 `gh pr list -R "$REPO" --state all --head "$BRANCH"`，拒絕漂移、他人分支或越權觸發。
2. 只從已審公開庫 `git -c push.followTags=false push "$URL" "$HEAD:refs/heads/$BRANCH"`，回讀兩 ref。無既有 PR 才 `gh pr create -R "$REPO" --base main --head "$BRANCH" --title "$TITLE" --body-file "$BODY"`。需 CI 的 PR 卡設 `completion_contract` 為庫名或 PR URL，交 `metadata.published_pr`。修正沿原 PR，不強推。
3. 負責人用 `gh pr view "$PR" -R "$REPO" --json state,isDraft,isCrossRepository,autoMergeRequest,baseRefName,baseRefOid,headRefName,headRefOid,mergeStateStatus,reviewDecision,reviews` 核同庫、開放非草稿、未啟自動合併、精確雙端與票。對 `gh api --paginate "repos/$REPO/commits/$HEAD/check-runs"`、狀態檢查、`gh run view "$RUN" -R "$REPO" --log` 核每個必要名稱、App、最新 run、head、實際 checkout 和成功結論。用 `git fetch "$URL" "refs/pull/$PR/merge"`、`git show -s --format='%P %T' FETCH_HEAD` 核雙親與預期樹。新隔離審者從遠端唯讀取件核與獨驗同版及實用結果。缺、等待、過期、衝突或錯版不過；換基準或 head 重驗，CI 不代判詞。
4. 負責人按精確版本與合併方式放行。唯一寫者另領合併，立即重核上述條件。只限允許 squash 且可立即合入時用 `gh pr merge "$PR" -R "$REPO" --squash --match-head-commit "$HEAD" --subject "$SUBJECT" --body-file "$TEXT"`。不直推、不繞保護、不啟延後合併，強制佇列與授權不合就停。回讀 `gh pr view "$PR" -R "$REPO" --json state,mergedAt,baseRefName,headRefOid,mergeCommit`，須為 MERGED、有時間、main、原 head。記合入 SHA 為 `MERGE`。
5. 新目錄 `git clone --single-branch -b main "$URL" received`。在其中 `git merge-base --is-ancestor "$MERGE" HEAD` 應退出 0，`git show -s --format='%P %T' "$MERGE"` 核父與受驗樹。再查 `git ls-remote "$URL" refs/heads/main`。若已前進，另核差異和最新用途，不將新版當舊版。從遠端實取版依 README 重裝實跑。回原串交 PR、檢查與判詞、合入 SHA、可用原件及實測，核實收。

## 正式發布

1. 僅明選正式發布，且前兩端同版驗收後，唯一寫者另領精確版本發布。重核庫、帳號、權限、規則、觸發、判詞、實載與遠端 main 仍在 `MERGE`。按版本定 `TAG`，如 `v3.7.0`。查 `git ls-remote "$URL" "refs/tags/$TAG" "refs/tags/$TAG^{}"` 與 `gh api --paginate "repos/$REPO/releases"`，含草稿。查失敗不算空。已有同件只驗，部分完成按原收據接續，異物或歸屬不明不改不刪。
2. 在乾淨遠端副本以 `PKG="paiagent-$TAG.zip"`、`TZ=UTC git archive --format=zip -o "$PKG" "$MERGE"` 製公開包。用 `sha256sum "$PKG"`、`unzip -t "$PKG"` 及空目錄解包核完整檔案、逐檔內容和安裝使用。合入提交與 PR head 可不同，重核包與受驗樹。另備公開 `NOTES` 檔列版本、合入 SHA、變更、相容性、安裝、回復、限制、檔名和摘要。先核公開身分及全部待發內容。
3. 缺 Tag 才 `git tag -a "$TAG" "$MERGE" -m "$TAG"`，用 `git rev-parse "$TAG^{commit}"` 核指向，僅 `git -c push.followTags=false push "$URL" "refs/tags/$TAG:refs/tags/$TAG"`。重查遠端標籤物件及解參照 SHA。無 Release 才 `gh release create "$TAG" "$PKG" -R "$REPO" --draft --verify-tag --title "$TAG" --notes-file "$NOTES"`。上傳與發布非原子。核本次草稿 ID、文字及附件，只補確缺的 `gh release upload "$TAG" "$PKG" -R "$REPO"`。用 `gh api "repos/$REPO/releases/assets/$ASSET_ID" -H 'Accept: application/octet-stream' > "$NEWFILE"` 取回至新檔，`cmp "$PKG" "$NEWFILE"`。確認無多餘資產、兩端版本與 Tag 未變才 `gh release edit "$TAG" -R "$REPO" --verify-tag --draft=false --latest=false`。不用覆蓋選項。
4. 用 `gh release view "$TAG" -R "$REPO" --json tagName,name,body,isDraft,isPrerelease,publishedAt,url,assets` 核正式可見、非預發、說明與完整資產。再核遠端 Tag 仍指該合入版。由收件端 `gh release download "$TAG" -R "$REPO" --pattern "$PKG" --dir "$EMPTY"` 到新空目錄，`cmp "$PKG" "$EMPTY/$PKG"` 後重裝實跑。回原串交連結、說明、包與摘要，核同件實收。任一端失敗記部分狀態與下一步，不撤改已公開歷史、不報同步完成。
