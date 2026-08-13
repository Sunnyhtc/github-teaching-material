# GitHub 與 Git 協作開發教學

本文件提供 Windows 與 macOS 使用者一套從零開始的 Git/GitHub 操作流程，涵蓋環境設定、SSH Key、Repository、Branch、版本概念、常用指令、Pull Request（PR）及團隊協作規範。

> 本文指令中的 `<...>` 是範例欄位，實際輸入時請替換內容，且不要保留 `<`、`>`。

---

## 1. 先理解 Git 與 GitHub

- **Git**：安裝在電腦上的版本控制工具，用來記錄檔案變更、建立分支及合併程式碼。
- **GitHub**：存放 Git Repository（以下簡稱 Repo）的雲端平台，提供 PR、Code Review、Issue 與權限管理。
- **Repository（Repo）**：一個由 Git 管理版本的專案資料夾。
- **Commit**：一次有意義的變更紀錄，可視為專案的存檔點。
- **Branch**：從某個版本分出去的獨立開發線，讓多人可同時工作。
- **Remote**：遠端 Repo；從 GitHub clone 下來時，預設名稱通常是 `origin`。
- **Working Tree / Staging Area / Repository**：分別代表正在修改的檔案、準備提交的內容、已提交的歷史紀錄。

基本資料流：

```text
修改檔案 → git add → Staging Area → git commit → 本地 Repo → git push → GitHub
```

GitHub 登入帳號、Git commit 作者資料與 SSH 驗證是三件不同的事：

1. GitHub 帳號用來登入網站與管理權限。
2. `git config user.name/user.email` 寫入 commit 作者資訊；它不是作業系統環境變數。
3. SSH Key 用來證明這台電腦有權存取 GitHub。

---

## 2. 使用公司信箱建立 GitHub 帳號

本教學假設 GitHub 帳號使用公司信箱註冊，例如 `name@company.com`。

1. 前往 [GitHub](https://github.com/) 使用公司信箱建立帳號；若公司採 GitHub Enterprise Managed Users，則依公司 IT 提供的帳號與登入流程操作，不要自行建立另一個公司帳號。
2. 完成公司信箱驗證，並依公司政策加入 GitHub Organization。
3. 啟用 Two-Factor Authentication（2FA）；若公司使用 Single Sign-On（SSO），也需完成公司身分驗證。
4. Commit 使用的公司信箱必須出現在該 GitHub 帳號的 Email 設定中，GitHub 才能將貢獻紀錄連結到正確帳號。
5. 若公司政策不允許公開公司信箱，可在 GitHub 的 **Settings → Emails** 啟用隱私設定，並使用該帳號所提供的 GitHub `noreply` 信箱作為 commit email。

> 帳號名稱不需要與公司信箱完全相同，但建議使用同事容易辨識、且符合公司命名政策的名稱。離職、調職、帳號移轉與 Repo 存取權限應依公司 IT 與資安規範處理。

---

## 3. 安裝 Git

### Windows

1. 從 [Git for Windows](https://git-scm.com/download/win) 下載並安裝。
2. 一般情況可保留安裝程式預設選項。
3. 安裝完成後開啟 **Git Bash**、PowerShell 或 Windows Terminal。
4. 確認版本：

```bash
git --version
```

本文 SSH 指令建議在 **Git Bash** 執行。若使用 PowerShell，啟動 `ssh-agent` 的方式會不同，詳見後續 Windows 小節。

### macOS

開啟 Terminal，輸入：

```bash
git --version
```

若尚未安裝，macOS 會提示安裝 Command Line Tools。也可以使用 Homebrew：

```bash
brew install git
```

安裝後再次確認：

```bash
git --version
```

---

## 4. 設定 commit 作者名稱與電子信箱

若這台電腦主要用於公司開發，可將公司身分設為所有 Repo 的預設作者資訊：

```bash
git config --global user.name "你的公司顯示名稱"
git config --global user.email "你的公司信箱@company.com"
```

確認設定：

```bash
git config --global --list
```

若同一台電腦也用於個人專案，建議不要只依賴全域設定。進入每個公司 Repo 後設定公司身分，省略 `--global`：

```bash
git config user.name "你的公司顯示名稱"
git config user.email "你的公司信箱@company.com"
```

設定優先順序為「Repo 區域設定」高於「全域設定」。確認目前 Repo 最終採用的值：

```bash
git config user.name
git config user.email
```

提交前可再次確認作者資訊與來源：

```bash
git config --show-origin --get user.name
git config --show-origin --get user.email
```

若公司要求隱藏電子信箱，請把上述 email 改為 GitHub 公司帳號 **Settings → Emails** 顯示的完整 `noreply` 地址，不要自行猜測格式。

---

## 5. 建立 SSH Key 並連接 GitHub

### 5.1 檢查既有金鑰

Windows Git Bash 與 macOS Terminal 均可執行：

```bash
ls -al ~/.ssh
```

若已經有 `id_ed25519` 與 `id_ed25519.pub`，不要直接覆蓋。可沿用既有金鑰，或用不同檔名建立工作專用金鑰。

### 5.2 建立 Ed25519 SSH Key

```bash
ssh-keygen -t ed25519 -C "你的公司信箱@company.com"
```

- 詢問儲存位置時，直接按 Enter 會使用預設的 `~/.ssh/id_ed25519`。
- 建議設定 passphrase，避免私鑰外洩後可被直接使用。
- `id_ed25519` 是**私鑰**，絕不可傳給任何人或提交到 Repo。
- `id_ed25519.pub` 是**公鑰**，此檔內容才可加入 GitHub。

### 5.3 Windows：啟動 ssh-agent

使用 Git Bash：

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

若使用系統 OpenSSH 與系統管理員 PowerShell，可將服務設為自動啟動：

```powershell
Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
ssh-add $env:USERPROFILE\.ssh\id_ed25519
```

### 5.4 macOS：將金鑰加入 ssh-agent 與 Keychain

```bash
eval "$(ssh-agent -s)"
ssh-add --apple-use-keychain ~/.ssh/id_ed25519
```

建立或編輯 `~/.ssh/config`，加入：

```text
Host github.com
  AddKeysToAgent yes
  UseKeychain yes
  IdentityFile ~/.ssh/id_ed25519
```

### 5.5 將公鑰加入 GitHub

複製公鑰：

Windows Git Bash：

```bash
clip < ~/.ssh/id_ed25519.pub
```

macOS：

```bash
pbcopy < ~/.ssh/id_ed25519.pub
```

接著：

1. 到 GitHub 的 **Settings → SSH and GPG keys**。
2. 選擇 **New SSH key**。
3. Title 填寫可識別裝置的名稱，例如 `Sunny-MacBook` 或 `Office-Windows`。
4. Key type 選擇 `Authentication Key`。
5. 貼上完整公鑰並儲存。

若公司 Organization 啟用了 SSO，加入金鑰後可能還需要在 SSH Key 設定旁選擇 **Configure SSO**，授權該金鑰存取公司的 Organization。

測試連線：

```bash
ssh -T git@github.com
```

第一次連線會詢問是否信任主機，確認顯示的 fingerprint 與 GitHub 官方資料一致後輸入 `yes`。成功時會看到已驗證身分、但 GitHub 不提供 shell access 的訊息。

---

## 6. 建立第一個 Repo

### 方法 A：先在 GitHub 建立，再 clone 到電腦（初學者推薦）

1. GitHub 右上角選擇 **New repository**。
2. 輸入 Repository name。
3. 選擇 Public 或 Private。
4. 可勾選建立 `README.md`。
5. 建立後，在 **Code → SSH** 複製類似以下網址：

```text
git@github.com:<帳號>/<repo名稱>.git
```

6. 在電腦執行：

```bash
git clone git@github.com:<帳號>/<repo名稱>.git
cd <repo名稱>
git status
```

### 方法 B：將既有本地資料夾發布到 GitHub

先在 GitHub 建立一個**不要初始化 README、License、`.gitignore`** 的空 Repo，接著在本地專案資料夾執行：

```bash
git init
git add .
git commit -m "chore: initialize project"
git remote add origin git@github.com:<帳號>/<repo名稱>.git
git branch -M main
git push -u origin main
```

`-u` 會建立本地 `main` 與遠端 `origin/main` 的追蹤關係，之後通常只要輸入 `git push` 或 `git pull`。

---

## 7. Branch 與版本概念

### 7.1 Branch

Branch 是一條指向 commit 的可移動標記。建立新功能分支時，不會複製整份專案；Git 只是建立新的開發線。

常見分支用途：

- `main`：穩定、可發布的正式版本。
- `develop`：整合下一個版本功能的共同開發分支。
- `feature/<名稱>`：新功能，例如 `feature/user-login`。
- `fix/<名稱>`：一般錯誤修正，例如 `fix/cart-total`。
- `hotfix/<名稱>`：正式環境的緊急修正，例如 `hotfix/payment-timeout`。

小型團隊不一定需要 `develop`；可直接從 `main` 建立短期功能分支並以 PR 合併。若團隊有固定整合測試或版本發布週期，再採用 `main` + `develop` 模式。

### 7.2 Commit 與版本紀錄

- Commit 是每次變更的快照，具有唯一雜湊值，例如 `a1b2c3d`。

---

## 8. Git 基礎指令

### `git clone`：下載遠端 Repo

```bash
git clone git@github.com:<帳號>/<repo名稱>.git
```

指定本地資料夾名稱：

```bash
git clone git@github.com:<帳號>/<repo名稱>.git <資料夾名稱>
```

### `git status`：查看目前狀態

```bash
git status
```

這是最常使用、也最安全的檢查指令。切換分支、提交或解衝突前後都建議執行。

### `git add`：將變更加入暫存區

加入指定檔案：

```bash
git add <檔案路徑>
```

加入目前資料夾下所有變更：

```bash
git add .
```

互動式挑選變更區塊：

```bash
git add -p
```

不要習慣性執行 `git add .` 後直接提交；應先用以下指令確認實際要提交的內容：

```bash
git diff --staged
```

### `git commit`：建立本地版本紀錄

```bash
git commit -m "feat: add user login"
```

Commit 只會包含已加入暫存區的內容，並不會自動上傳 GitHub。

### `git pull`：取得並整合遠端更新

```bash
git pull
```

它通常相當於取得遠端變更後再合併。開始工作前先更新基底分支：

```bash
git checkout develop
git pull origin develop
```

### `git push`：上傳 commit

第一次推送新分支：

```bash
git push -u origin feature/user-login
```

後續推送：

```bash
git push
```

### `git branch`：管理分支

```bash
git branch                       # 列出本地分支
git branch -a                    # 列出本地與遠端分支
git branch feature/user-login    # 建立分支但不切換
git branch -d feature/user-login # 刪除已合併的本地分支
```

### `git checkout`：切換分支

切換到既有分支：

```bash
git checkout develop
```

建立新分支並立即切換：

```bash
git checkout -b feature/user-login
```

`-b` 代表建立新分支。切換前建議先執行 `git status`，確認未提交的修改不會被帶到錯誤的分支。

### 其他日常指令

```bash
git diff                 # 查看尚未 add 的差異
git diff --staged        # 查看已 add、即將 commit 的差異
git log --oneline --graph --decorate --all
git remote -v            # 查看遠端網址
git fetch --all --prune  # 更新遠端資訊並清除失效的追蹤分支
```

取消暫存，但保留檔案修改：

```bash
git restore --staged <檔案路徑>
```

放棄尚未提交的檔案修改：

```bash
git restore <檔案路徑>
```

> `git restore` 會覆蓋未提交內容。執行前先用 `git diff` 確認，重要修改應先 commit 或 stash。

暫存尚未完成的工作：

```bash
git stash push -m "WIP: user login"
git stash list
git stash pop
```

---

## 9. `main` + `develop` 團隊協作流程

基本流向：

```text
main（正式穩定）
  └─ develop（下一版整合）
       ├─ feature/user-login
       ├─ feature/profile-page
       └─ fix/cart-total
```

建議原則：

- 不直接在 `main` 或 `develop` 開發。
- 不直接 push 到受保護分支，所有變更透過 PR。
- `feature/*` 與 `fix/*` 從最新的 `develop` 建立，完成後 PR 回 `develop`。
- `develop` 經測試並準備發布後，建立 PR 合併到 `main`。
- 正式環境緊急問題從 `main` 建立 `hotfix/*`；修正後合併回 `main`，並同步回 `develop`，避免修正遺失。

### 完整的新功能開發範例

#### 1. 更新 `develop`

```bash
git checkout develop
git pull origin develop
```

#### 2. 建立功能分支

```bash
git checkout -b feature/user-login
```

#### 3. 修改、檢查與分段提交

```bash
git status
git diff
git add <相關檔案>
git diff --staged
git commit -m "feat(auth): add login form validation"
```

一個功能可以有多個 commit；每個 commit 應保持可理解、目的單一，並盡量通過基本測試。

#### 4. 推送功能分支

```bash
git push -u origin feature/user-login
```

#### 5. 開發期間同步最新 `develop`

先確定工作已 commit 或 stash：

```bash
git fetch origin
git checkout feature/user-login
git merge origin/develop
```

#### 6. 發出 Pull Request

功能開發與測試完成，並將分支 push 到 GitHub 後，在 GitHub 建立 PR：

1. 開啟 GitHub 上的專案頁面。
2. GitHub 通常會顯示剛推送分支的 **Compare & pull request**，點擊該按鈕；若未顯示，可進入 **Pull requests → New pull request**。
3. Base 選擇 `develop`。
4. Compare 選擇 `feature/user-login`。
5. 填寫 PR 標題與說明。
6. 指定 reviewer，確認無誤後按 **Create pull request**。

PR 撰寫原則：

- 標題清楚描述變更，例如 `feat(auth): add user login`
- 內文說明目的、主要變更、測試方式、影響範圍及相關 Issue。
- UI 變更可附截圖或錄影。
- PR 建立後等待 Code Review 完成，不要自行直接合併尚未核准的 PR。

PR 範本：

```markdown
## 目的

解決 #123，讓使用者可使用電子信箱登入。

## 主要變更

- 新增登入表單與欄位驗證
- 串接登入 API
- 新增登入成功與失敗測試

## 測試方式

1. 啟動本地開發環境
2. 使用有效帳密登入，確認導向首頁
3. 使用錯誤密碼，確認顯示錯誤訊息

## 影響與注意事項

- 新增 `LOGIN_API_URL` 設定
- 不包含忘記密碼功能
```

#### 7. Review 修正與合併

Review 後直接在同一功能分支修改並 push，PR 會自動更新。完成必要測試並取得核准後，依團隊規範選擇合併方式：

- **Squash and merge**：將 PR 整理成一個 commit；適合多數功能分支，`develop` 歷史較乾淨。
- **Merge commit**：保留分支全部 commit 與合併節點；適合需要完整開發脈絡的團隊。

團隊應固定一種主要策略，避免歷史風格混亂。

#### 8. 合併後清理

```bash
git checkout develop
git pull origin develop
git branch -d feature/user-login
git fetch --prune
```

GitHub 上的遠端功能分支可在 PR 合併後按 **Delete branch**。

---

## 10. Commit 規則與開發習慣

推薦採用 Conventional Commits 格式：

```text
<type>(<scope>): <簡短描述>
```

例如：

```text
feat(auth): add email login
fix(cart): correct total calculation
docs(readme): add local setup instructions
```

常見 type：

| Type | 用途 |
| --- | --- |
| `feat` | 新功能 |
| `fix` | 錯誤修正 |
| `docs` | 只有文件變更 |
| `style` | 不影響邏輯的格式調整 |
| `refactor` | 非新功能、非修錯的程式重構 |
| `test` | 新增或修改測試 |
| `perf` | 效能改善 |
| `build` | 建置工具或相依套件變更 |
| `chore` | 其他維護工作 |
| `revert` | 還原既有 commit |

良好 commit 習慣：

- 一個 commit 只處理一個明確目的。
- 標題使用祈使、現在式語氣，例如 `add`、`fix`、`update`。
- 標題簡短明確，不使用 `update`、`修改一下`、`fix bug` 等模糊描述。
- 不提交密碼、API Key、私鑰、`.env` 或個人資料。
- 提交前執行 formatter、lint 與相關測試。
- 使用 `git diff --staged` 做最後檢查。
- 不把大量無關格式調整與功能變更混在同一 commit。
- Issue 編號可放在 commit body 或 PR，例如 `Closes #123`。

需要詳細說明或破壞性變更時：

```text
feat(api): change authentication response

Return access and refresh tokens in separate fields.

BREAKING CHANGE: clients must read token fields from the new response shape.
```

是否使用英文、scope 命名、標題長度及是否 squash，應由團隊寫入專案的 `CONTRIBUTING.md` 並一致遵守。

---

## 11. Merge Conflict 基礎處理

當 Git 無法自動合併相同區域時，檔案會出現：

```text
<<<<<<< HEAD
目前分支內容
=======
要合併進來的內容
>>>>>>> origin/develop
```

處理流程：

1. 執行 `git status` 查看衝突檔案。
2. 與相關開發者確認正確邏輯。
3. 手動整理檔案並移除衝突標記。
4. 執行測試。
5. 將已解決檔案加入暫存並完成合併：

```bash
git add <已解決的檔案>
git commit
```

要取消尚未完成的操作：

```bash
git merge --abort
```

不要直接選擇「全部保留目前版本」或「全部保留傳入版本」而不理解內容。

---

## 12. `.gitignore` 與敏感資訊

`.gitignore` 用來排除不應提交的檔案，例如：

```gitignore
# Local environment variables
.env
.env.local

# Dependencies
node_modules/

# Build output
dist/
build/

# Editor and OS files
.DS_Store
Thumbs.db
.vscode/
```

`.gitignore` 只對尚未被 Git 追蹤的檔案有效。若敏感資料已 commit，即使後來刪除檔案，秘密仍可能存在 Git 歷史中；應立即撤銷或輪替該密鑰，並通知專案管理者處理歷史紀錄。

團隊可提交 `.env.example`，只保留欄位名稱與無敏感性的範例值。

---

## 13. 團隊在 GitHub 建議設定

在 GitHub 的 Rulesets 或 Branch protection 中保護 `main` 與 `develop`：

- 必須透過 PR 才能合併。
- 至少一位 reviewer 核准。
- 新 push 後撤銷過期 approval。
- 合併前必須完成團隊要求的檢查與測試。
- 所有 review conversation 必須 resolved。
- 禁止 force push 與刪除受保護分支。
- 視團隊需求要求分支合併前保持最新。

也建議在 Repo 中提供：

- `README.md`：專案用途、安裝及執行方式。
- `CONTRIBUTING.md`：分支、commit、PR、測試與 review 規範。
- `.gitignore`：排除相依套件、建置產物與本地設定。
- `.github/pull_request_template.md`：統一 PR 資訊。
- `CODEOWNERS`：自動指定特定模組 reviewer。

---

## 14. 每日工作速查表

開始新工作：

```bash
git checkout develop
git pull origin develop
git checkout -b feature/<功能名稱>
```

開發與提交：

```bash
git status
git diff
git add <檔案>
git diff --staged
git commit -m "feat(scope): describe the change"
```

推送並建立 PR：

```bash
git push -u origin feature/<功能名稱>
```

PR 合併後：

```bash
git checkout develop
git pull origin develop
git branch -d feature/<功能名稱>
git fetch --prune
```

提交前檢查清單：

- [ ] 分支來源正確，沒有直接在 `main` 或 `develop` 開發
- [ ] 只包含本次工作相關變更
- [ ] 沒有密碼、Token、私鑰、`.env` 或大型產物
- [ ] 已檢查 `git diff --staged`
- [ ] 已執行相關 formatter、lint 與測試
- [ ] Commit message 符合團隊規則
- [ ] PR 說明包含目的、變更、測試方式及影響

---

## 15. 常見問題

### Push 顯示 `Permission denied (publickey)`

依序檢查：

```bash
ssh-add -l
ssh -T git@github.com
git remote -v
```

確認公鑰已加到正確 GitHub 帳號、ssh-agent 已載入私鑰，且 remote 使用 `git@github.com:...` SSH 網址。

### Commit 作者信箱錯誤

先修正後續 commit 的設定：

```bash
git config user.email "正確信箱@example.com"
```

若錯誤 commit 尚未 push，且只有最新一筆需要修正：

```bash
git commit --amend --reset-author --no-edit
```

已推送或已被他人使用的歷史不要自行改寫，先與團隊確認。

### Push 被拒絕（non-fast-forward）

通常代表遠端已有本地沒有的更新。先確認目前分支，再依團隊策略整合：

```bash
git pull
git push
```

若出現衝突，完成處理與測試後再推送。不要為了繞過拒絕直接 force push。

### 不小心在錯誤分支修改，但還沒 commit

如果切換不會造成衝突，可直接建立並切換新分支，修改會跟過去：

```bash
git checkout -b feature/<正確名稱>
```

若 Git 阻止切換，先用 `git stash` 暫存，再切換分支並 `git stash pop`。

---

完成以上設定後，最重要的日常節奏是：**先更新基底分支、建立短期工作分支、小步提交、推送後發 PR、通過測試與 Review 才合併**。
