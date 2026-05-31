# FE App Study Guide - AI Documentation Generator

Tai lieu nay dung de hoc, viet bao cao va on van dap ky thuat cho phan `fe-app`.
Pham vi tap trung vao frontend mobile/web app duoc xay bang Expo, React Native va Expo Router.

## 1. Tong Quan Nhanh

`fe-app` la ung dung Expo/React Native cua he thong AI Documentation Generator. Nguoi dung co the dang nhap hoac dung che do khach, tao phien chat, upload file Python `.py`, chon dinh dang tai lieu dau ra va nhan file ket qua do AI sinh ra.

Cong nghe chinh:

| Thanh phan | Cong nghe | Vai tro |
|---|---|---|
| Framework | Expo 54, React Native 0.81 | Xay dung app mobile/web |
| Routing | Expo Router | Dinh nghia route theo cau truc file trong `app/` |
| State | Zustand | Luu auth, chat, app state, permission, network, toast |
| UI | React Native Paper, Ionicons | Form, table, icon, UI co ban |
| Storage | AsyncStorage | Luu token, user, guest key |
| File | expo-document-picker, expo-file-system | Chon va upload file `.py` |
| Preview | react-native-webview | Xem truoc file PDF/DOCX |

Y tuong kien truc:

```text
Screen trong app/
  -> Feature screen trong features/
  -> Component UI tai su dung trong components/
  -> Zustand store quan ly state
  -> Service goi API
  -> apiClient gan token, spinner, timeout, xu ly loi
  -> .NET backend
```

## 2. Cau Truc Thu Muc Can Nho

| Thu muc | Vai tro | Vi du can doc |
|---|---|---|
| `app/` | Route-level files theo Expo Router | `app/_layout.tsx`, `app/(main)/home-chat/index.tsx` |
| `features/` | Man hinh nghiep vu lon | `features/home-chat/HomeChatScreen.tsx`, `features/manage/registry.tsx` |
| `components/` | UI component dung chung | `MainShell`, `AppHeader`, `ManageDataTable`, `FilePickerCard` |
| `services/` | Lop goi API theo tung domain | `api-client.ts`, `auth.service.ts`, `chat-message.service.ts` |
| `store/` | State toan cuc bang Zustand | `auth-store.ts`, `chat-store.ts`, `app-store.ts` |
| `models/` | TypeScript interface/enum | `api-response.ts`, `chat.ts`, `auth.ts` |
| `constants/` | Cau hinh va theme | `config.ts`, `theme.ts` |
| `utils/` | Helper dung chung | `app-routes.ts`, `crypto.ts`, `export-file.ts` |

## 3. Ngay 1 - Kien Truc Tong Quan

Muc tieu: nhin duoc buc tranh toan app va biet moi file nam o dau.

Can doc:

- `fe-app/package.json`: xac nhan framework va thu vien.
- `fe-app/app/_layout.tsx`: root entrypoint.
- `fe-app/constants/config.ts`: API base URL, timeout, storage keys, AES key/IV.
- `fe-app/constants/theme.ts`: mau sac, spacing, radius, font size.

Dieu can trinh bay:

- App dung Expo Router nen route duoc tao tu file trong `app/`.
- `RootLayout` boc app bang `ThemeProvider`, `MaterialProvider`, `Stack`, `GlobalApiSpinner`, `GlobalToast`.
- Khi app mount, root layout:
  - Goi `initAuth()` de doc token/user tu `AsyncStorage`.
  - Goi `initGuestKey()` de tao guest key cho nguoi dung chua dang nhap.
  - Load marquee notice tu system param.
  - Neu co user, load menu rieng theo role va dong bo notification moi 30 giay.

Mo hinh khoi tao:

```text
App mount
  -> initAuth()
  -> initGuestKey()
  -> load MARQUEE_NOTICE
  -> if user logged in:
       load private menus
       load notification count/list
       poll notification moi 30s
```

## 4. Ngay 2 - Routing, Layout, Auth

### 4.1 Routing

Nhom route chinh:

| Route group | Vai tro |
|---|---|
| `app/(auth)` | Dang nhap, dang ky, quen mat khau, SSO callback |
| `app/(main)` | Khu vuc app chinh: chat, user, manage, dashboard, document |
| `app/(portal)` | Trang cong khai: home, news, about, contact, feedback |
| `app/(error)` | Trang loi 404/500 |

`app/index.tsx` khong hien thi man rieng, no cho hydrate auth xong roi redirect ve `/home-chat`.

### 4.2 Layout

`app/(main)/_layout.tsx` boc tat ca man main bang `MainShell`.

`MainShell` dam nhiem:

- Header co logo, ten section, user menu, notification, menu button.
- Marquee notice.
- Drawer menu ben phai.
- Quick actions: vao portal, new chat, profile.
- Private menu tree lay tu backend theo role.
- Danh sach chat session gan day.

`AppHeader` la header nhe hon cho tung screen. Neu screen da nam trong `MainShell`, `AppHeader` se khong hien trung cac app action.

### 4.3 Auth Flow

Luon dang nhap:

```text
LoginScreen
  -> useAuthStore.login(userName, password)
  -> authService.login()
  -> encryptPassword(password)
  -> POST api/auth/Login
  -> applySession(user)
  -> luu token + user vao AsyncStorage
  -> trich permission codes vao permission-store
  -> router.replace('/home-chat')
```

File can doc:

- `app/(auth)/auth/login.tsx`
- `store/auth-store.ts`
- `services/auth.service.ts`
- `utils/crypto.ts`
- `store/permission-store.ts`

Diem van dap hay hoi:

- Token luu o dau? Trong `AsyncStorage` voi key `CDG_TOKEN`.
- User luu o dau? Trong `AsyncStorage` voi key `CDG_USER`.
- Password gui len backend dang gi? Duoc AES encrypt truoc khi goi API.
- Permission lay tu dau? Tu `user.SysUserPermissions`, sau do luu vao `permission-store`.

## 5. Ngay 3 - Luong AI Chat Sinh Tai Lieu

Day la luong nghiep vu quan trong nhat cua `fe-app`.

### 5.1 Luong tong quat

```text
Nguoi dung vao /home-chat
  -> loadSessions(userId hoac guestKey)
  -> tao/chon session
  -> chon file .py trong FilePickerCard
  -> chon DocumentType: Markdown, Word, Pdf
  -> sendFile()
  -> chatMessageService.uploadFromUri()
  -> POST api/ai/Chat/Message/Upload
  -> backend tra ve UserMessage + AssistantMessage + SessionTitle
  -> append 2 message vao chat UI
  -> neu co FilePath thi hien DocumentCard preview/download
```

### 5.2 Cac file can doc

| File | Noi dung can nam |
|---|---|
| `features/home-chat/HomeChatScreen.tsx` | Screen chinh cua chat |
| `store/chat-store.ts` | State va action cua chat/session/message |
| `components/document/FilePickerCard.tsx` | Chon file `.py`, chon output format |
| `services/chat-message.service.ts` | Upload file len API |
| `components/chat/ChatBubble.tsx` | Hien thi message user/assistant |
| `components/document/DocumentCard.tsx` | Preview/download file ket qua |
| `app/(main)/document/preview.tsx` | WebView xem file |

### 5.3 Guest mode va Login mode

| Che do | Dinh danh | Luu lich su |
|---|---|---|
| Guest | `GuestKey` tao bang UUID va luu AsyncStorage | Lien ket theo guest key |
| Login | `UserId` + JWT token | Lien ket theo tai khoan |

Khi chua dang nhap, `chat-store` truyen `GuestKey` vao query/API. Khi da dang nhap, truyen `UserId`.

### 5.4 Upload file tren web va native

Trong `chat-message.service.ts`:

- Neu `Platform.OS === 'web'`:
  - `fetch(fileUri)`
  - `response.blob()`
  - Tao `File`
  - Gui qua `apiClient.upload()`
- Neu la native:
  - Tao URL upload co query `sessionId`, `documentType`, `guestKey`.
  - Lay token tu `AsyncStorage`.
  - Dung `FileSystem.uploadAsync()`.

Luu y ky thuat: co mot diem can kiem tra khi debug native upload: URL dang ghep la `${Config.API_BASE_URL}api/...`, neu `API_BASE_URL` khong co dau `/` o cuoi thi URL co the bi thieu slash. Bao cao co the neu day la diem can cai tien.

### 5.5 Xu ly gioi han 429

Khi `sendFile()` tra loi `code === 429`, `HomeChatScreen` khong alert loi chung ma hien `limitNotice`, gom:

- `LimitType`
- `Limit`
- `Used`
- `RetryAtUtc`
- `RequiresLogin`
- `MaxFileSizeMb`

Neu guest bi gioi han va `RequiresLogin = true`, UI hien nut dang nhap de dung them.

## 6. Ngay 4 - Service Layer, API Client, Quan Tri

### 6.1 Service Pattern

Moi domain co mot service rieng:

| Service | Vai tro |
|---|---|
| `auth.service.ts` | Login, register, forgot password, SSO |
| `user.service.ts` | CRUD user, lock/unlock, reset password, avatar |
| `chat-session.service.ts` | CRUD chat session |
| `chat-message.service.ts` | Load message, upload file sinh tai lieu |
| `report.service.ts` | Report summary, approve/submit/cancel/export |
| `news.service.ts` | Tin tuc portal/admin |

Ly do tach service:

- Screen khong phai biet URL API chi tiet.
- Dung lai logic goi API.
- De test/debug vi moi domain nam rieng.
- De doi backend endpoint de hon.

### 6.2 API Client

`services/api-client.ts` la lop HTTP dung chung.

Chuc nang:

- Build URL tu `Config.API_BASE_URL`.
- Build query string tu `params`.
- Gan `Authorization: Bearer <token>` neu request can auth.
- Gui JSON body hoac `FormData`.
- Timeout sau `REQUEST_TIMEOUT_MS = 120000`.
- Bat dau/ket thuc global spinner qua `network-store`.
- Parse response ve `ApiResponse<T>`.
- Xu ly 401/403 hoac message khong co quyen:
  - Neu khong phai permission denied thi logout.
  - Reset network request.
  - Hien warning toast.
  - Redirect ve `/home-chat`.

Response chuan:

```ts
export interface ApiResponse<T = any> {
  IsError: boolean;
  Code: number;
  Message: string;
  Data: T | null;
  Count: number;
}
```

### 6.3 Quan Tri He Thong

Quan tri dung route dong:

```text
/manage/system/[module]
  -> doc module tu URL
  -> tim trong manageSystemRegistry
  -> render list screen tuong ung

/manage/system/[module]/[id]
  -> render detail screen tuong ung
```

File can doc:

- `features/manage/registry.tsx`
- `app/(main)/manage/system/[module]/index.tsx`
- `app/(main)/manage/system/[module]/[id].tsx`
- `components/table/ManageDataTable.tsx`
- `features/manage/screens/admin/users.tsx`
- `features/manage/details/admin-detail/user/[id].tsx`

`ManageDataTable` tai su dung:

- Header/cell theo `columns`.
- Scroll ngang cho bang nhieu cot.
- Empty/loading state.
- Checkbox chon dong.
- Action button.
- Pagination.

Vi du user management:

```text
AdminUsersScreen
  -> userService.getUsers(Filter, IsAdmin, Skip, Take)
  -> setUsers + totalItems
  -> ManageDataTable hien danh sach
  -> action edit/reset/lock/delete
  -> ConfirmDialog xac nhan
  -> goi service
  -> load lai danh sach
```

## 7. Ngay 5 - Portal, Report, On Van Dap

### 7.1 Portal

Portal la phan cong khai, khong can dang nhap.

File can doc:

- `components/portal/PortalShell.tsx`
- `components/portal/PortalHeader.tsx`
- `components/portal/PortalFooter.tsx`
- `app/(portal)/portal/index.tsx`
- `features/portal/content.ts`

Portal home lam cac viec:

- Hien hero/banner.
- Load marquee tu `systemParamService`.
- Load 3 tin moi tu `newsService`.
- Load feedback portal tu `feedbackService`.
- Load master data cho loai feedback/target.
- Cho nguoi dung gui feedback.

Khac biet portal va main app:

| Portal | Main app |
|---|---|
| Cong khai | Co nhieu chuc nang gan voi user/session |
| Layout rieng `PortalShell` | Layout `MainShell` |
| Chu yeu gioi thieu, news, feedback | Chat, manage, dashboard, document |
| Khong can private menu | Co menu theo role |

### 7.2 Report

Report summary nam o `app/(main)/manage/report/summary/index.tsx`.

Chuc nang:

- Filter theo ten, loai bao cao, ky, nam, trang thai.
- Pagination.
- Chon nhieu dong.
- Batch approve/submit/cancel.
- Export Excel cac report da chon.
- Tao/sua/xoa report.

Luong export:

```text
Chon report
  -> reportService.exportExcelReports(selectedIds)
  -> backend tra danh sach file base64
  -> shareBase64Files(response.Data)
  -> nguoi dung chia se/tai file
```

## 8. Interface Va Type Can Nho

| Type | File | Y nghia |
|---|---|---|
| `ApiResponse<T>` | `models/api-response.ts` | Format response chuan cua backend |
| `UserInfo` | `models/auth.ts` | Thong tin user sau login |
| `ChatSession` | `models/chat.ts` | Mot phien chat |
| `ChatMessage` | `models/chat.ts` | Mot message trong chat |
| `DocumentType` | `models/chat.ts` | Markdown = 0, Word = 1, Pdf = 2 |
| `UploadDocumentResult` | `models/chat.ts` | Ket qua upload gom UserMessage, AssistantMessage, SessionTitle |
| `SysMenu` | `models/system.ts` | Menu dong lay tu backend |
| `ManageTableColumn<T>` | `components/table/ManageDataTable.tsx` | Cau hinh cot cua bang quan tri |

## 9. Dan Y Bao Cao

1. Gioi thieu `fe-app`
   - Frontend Expo/React Native cua he thong AI Documentation Generator.
   - Ho tro upload file Python va sinh tai lieu bang AI.

2. Cong nghe su dung
   - Expo, React Native, Expo Router, Zustand, React Native Paper, AsyncStorage.

3. Kien truc thu muc
   - `app`, `features`, `components`, `services`, `store`, `models`, `utils`.

4. Routing va layout
   - File-based routing.
   - `RootLayout`, `AuthLayout`, `MainShell`, `PortalShell`.

5. Auth va phan quyen
   - Login, AES password, token, AsyncStorage, permission-store.

6. API communication
   - `apiClient`, service layer, `ApiResponse<T>`, spinner, timeout, 401/403.

7. Luong AI Chat
   - Session, guest key/user id, upload `.py`, document type, assistant message, preview/download.

8. Quan tri he thong
   - Registry dong, manage table, CRUD user, role, permission, menu, news, feedback.

9. Portal cong khai
   - Banner, news, feedback, contact/about, portal content.

10. Danh gia va huong phat trien
   - Uu diem: tach layer ro, component tai su dung, ho tro guest/login, route dong.
   - Han che/cai tien: chuan hoa encoding tieng Viet, dua API URL ve env, kiem tra URL native upload, them test tu dong.

## 10. Cau Hoi Van Dap Va Cau Tra Loi Mau

### 1. Expo Router file-based routing hoat dong the nao trong app nay?

Expo Router tao route dua tren cau truc file trong `app/`. Vi du `app/(main)/home-chat/index.tsx` ung voi route `/home-chat`. Cac folder trong ngoac nhu `(main)`, `(auth)`, `(portal)` la route group, giup gom layout ma khong lam thay doi URL.

### 2. Vi sao app tach `services` thay vi goi API truc tiep trong screen?

De screen chi tap trung vao UI va state. Service gom endpoint theo domain, giup dung lai logic goi API, de bao tri, de debug va khi backend doi URL thi sua o service thay vi sua nhieu screen.

### 3. Zustand duoc dung de luu nhung state nao?

Zustand luu cac state toan cuc: `auth-store` cho user/token/login state, `chat-store` cho session/message/upload state, `app-store` cho notification/marquee/private menu, `permission-store` cho permission codes, `network-store` cho spinner API, `toast-store` cho thong bao.

### 4. Token duoc luu o dau va gan vao request nhu the nao?

Token duoc luu trong `AsyncStorage` voi key `CDG_TOKEN`. `apiClient` doc token bang `AsyncStorage.getItem`, sau do gan header `Authorization: Bearer <token>` cho request khong `skipAuth`.

### 5. Guest chat hoat dong ra sao khi chua dang nhap?

Khi app mount, `chat-store.initGuestKey()` tao UUID va luu vao `AsyncStorage` voi key `CDG_GUEST_KEY`. Khi load session/message hoac upload file, neu khong co `userId` thi FE gui `GuestKey` de backend gan lich su chat cho khach.

### 6. Luong upload file `.py` di qua nhung file nao?

Nguoi dung thao tac o `HomeChatScreen`, chon file trong `FilePickerCard`, goi `chat-store.sendFile`, sau do `chatMessageService.uploadFromUri` gui file len `api/ai/Chat/Message/Upload`. Ket qua tra ve duoc append vao `messages` va hien thi bang `ChatBubble`/`DocumentCard`.

### 7. `ManageDataTable` giup tai su dung phan quan tri nhu the nao?

`ManageDataTable` nhan `columns`, `data`, `keyExtractor`, `loading`, `pagination` va render bang dung chung. Cac man quan tri chi can dinh nghia cot va service load data, khong can viet lai UI table, checkbox, action button, empty/loading state.

### 8. Khi API tra 401/403 thi frontend xu ly ra sao?

`apiClient` kiem tra HTTP status 401/403 hoac `ApiResponse` co code 401/403/message khong co quyen. Sau do goi `handleUnauthorized`: logout neu can, reset network requests, hien warning toast va redirect ve `/home-chat`.

### 9. Portal khac Main app o diem nao?

Portal la khu vuc cong khai voi layout rieng `PortalShell`, chu yeu hien gioi thieu, tin tuc, feedback, lien he. Main app dung `MainShell`, co user menu, private menu theo role, chat, dashboard, manage va report.

### 10. Neu them module quan tri moi thi can them vao dau?

Can tao list/detail screen trong `features/manage`, khai bao key module va map vao `features/manage/registry.tsx`, sau do dam bao route/menu backend tro ve route khop voi `utils/app-routes.ts`.

## 11. Checklist On Tap 3-5 Ngay

### Ngay 1

- [ ] Giai thich duoc `package.json` va cac thu vien chinh.
- [ ] Ve duoc cau truc thu muc `fe-app`.
- [ ] Giai thich duoc `RootLayout` khoi tao nhung gi.

### Ngay 2

- [ ] Giai thich duoc route group `(auth)`, `(main)`, `(portal)`, `(error)`.
- [ ] Giai thich duoc `MainShell`.
- [ ] Trinh bay duoc login/auth/token/permission flow.

### Ngay 3

- [ ] Ve duoc luong upload file `.py`.
- [ ] Phan biet guest mode va login mode.
- [ ] Giai thich duoc `chat-store` va `chat-message.service`.

### Ngay 4

- [ ] Giai thich duoc `apiClient`.
- [ ] Giai thich duoc service layer.
- [ ] Giai thich duoc manage registry va `ManageDataTable`.

### Ngay 5

- [ ] Trinh bay duoc portal.
- [ ] Trinh bay duoc report summary.
- [ ] Tra loi duoc 10 cau hoi van dap mau.

## 12. Loi Khuyen Khi Trinh Bay

- Bat dau bang kien truc tong quan, khong di ngay vao code.
- Voi moi luong nghiep vu, noi theo mau: Screen -> Store -> Service -> API -> UI update.
- Khi bi hoi file nao phu trach, tra loi bang ten file cu the.
- Khi bi hoi "tai sao", nhan manh viec tach layer de de bao tri va tai su dung.
- Neu gap cau hoi kho, dua ve luong chinh: route, state, service, API response, UI render.
