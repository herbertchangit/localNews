import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import { GENERATED_LANGUAGE_CATALOG } from "./generatedLanguageCatalog";
const zh: Record<string, string> = {
  BREAKING: "突发",
  "Riverside renewal plan approved after landmark council vote":
    "市议会通过河滨更新计划",
  "LOCAL NEWS": "本地新闻",
  "THE CITY, CLEARLY": "清晰看见城市",
  Local: "本地",
  Politics: "政治",
  Business: "商业",
  Sports: "体育",
  Culture: "文化",
  Newsroom: "新闻中心",
  Login: "登入",
  "Sign-up": "注册",
  Logout: "登出",
  "Developing story": "持续报道",
  "Read full story": "阅读完整报道",
  "Live from the heart of our community": "来自社区中心的现场报道",
  "THE DAILY BRIEF": "每日简报",
  "What your city is talking about": "全城热议",
  "Up-To-Date": "最新動態",
  "Future activities": "未來活動",
  "My Private News": "我的收藏新聞",
  "Save to My Private News": "收藏新聞",
  "Remove from My Private News": "移除收藏",
  "Stories you save here are visible only to you.": "只有您能看到這裡的收藏。",
  "No saved stories yet.": "尚未收藏任何新聞。",
  "Could not update saved stories.": "無法更新收藏。",
  "Could not load saved stories.": "無法載入收藏。",
  "Sign in again to manage saved stories.": "請重新登入以管理收藏。",
  "No up-to-date stories in this category.": "此分類目前沒有最新新聞。",
  "No future activities in this category.": "此分類目前沒有未來活動。",
  "View newsroom": "查看新闻中心",
  "STAY INFORMED": "掌握资讯",
  "Join us with your HearT": "與我們用心同行",
  "Create your DaDe reader account and follow every published story.":
    "建立您的大德讀者帳號，閱讀每一篇已發布新聞。",
  "Stay area": "居住地區",
  "City or area": "城市或地區",
  "At least 8 characters": "至少 8 個字元",
  "Sign Up": "註冊",
  "Signing up…": "註冊中…",
  "Every new account is registered as DaDe.": "所有新帳號均註冊為大德。",
  "A concise local briefing, delivered every weekday morning.":
    "每个工作日早晨，为你送上精简本地简报。",
  "Join the briefing": "订阅简报",
  "Reporting with context, accountability and care.":
    "以脉络、责任与关怀进行报道。",
  "INDEPENDENT. ESSENTIAL.": "独立 · 必要",
  "NEWSROOM OS": "新闻中心系统",
  WORKSPACE: "工作空间",
  "Central News Desk": "中央新闻台",
  Overview: "总览",
  Stories: "新闻稿",
  People: "人员",
  Departments: "部门",
  Analytics: "数据分析",
  Settings: "设置",
  Administrator: "管理员",
  "Admin Medical": "医疗管理员",
  "Good evening, Harper.": "晚上好，Harper。",
  "Here’s what’s happening across your newsroom.": "这是新闻中心的最新动态。",
  "New story": "新建新闻",
  Published: "已发布",
  Expired: "已過期",
  Both: "全部",
  Public: "公開",
  Private: "私人",
  Visibility: "可見性",
  "Search stories": "搜尋新聞",
  "Title, author, category or Harmony": "標題、作者、分類或和氣",
  "No stories match the selected filters.": "沒有符合篩選條件的新聞。",
  "In review": "审核中",
  "Monthly readers": "每月读者",
  Engagement: "互动率",
  "Needs attention": "需要处理",
  "Editorial queue": "编辑队列",
  "Stories requiring your attention": "需要你处理的新闻稿",
  "View all": "查看全部",
  "Audience pulse": "读者趋势",
  "Readers over the last 7 days": "过去 7 天读者数",
  "Live desk": "实时新闻台",
  "Recent newsroom activity": "最近新闻中心动态",
  Approve: "批准",
  "Request revision": "要求修改",
  Active: "启用",
  Locked: "已锁定",
  Suspended: "已停用",
  "INDEPENDENT JOURNALISM": "独立新闻",
  "The city’s story starts here.": "城市故事，从这里开始。",
  "A secure workspace for editors, reporters and newsroom leaders.":
    "为编辑、记者和新闻中心管理者打造的安全工作空间。",
  "LOCAL NEWS · CENTRAL DESK": "本地新闻 · 中央新闻台",
  "WELCOME BACK": "欢迎回来",
  "Sign in to the newsroom": "登录新闻中心",
  "Use your assigned Local News account.": "使用分配给你的本地新闻账号。",
  "Email address": "电子邮箱",
  Password: "密码",
  "Keep me signed in": "保持登录",
  "Forgot password?": "忘记密码？",
  "Sign in": "登入",
  "Signing in…": "正在登录…",
  Editor: "编辑",
  Reporter: "记者",
  "Return to Local News": "返回本地新闻",
  "Show password": "显示密码",
  "Hide password": "隐藏密码",
  "Sign out": "退出登录",
  "ADMINISTRATION / PEOPLE": "管理 / 人员",
  "User management": "用户管理",
  "Control access, assignments and newsroom permissions.":
    "管理访问权限、工作分配和新闻中心权限。",
  "Create user": "创建用户",
  "Total people": "总人数",
  Editors: "编辑人数",
  "Newsroom departments": "新闻部门",
  "Inactive accounts": "停用账号",
  "People directory": "人员目录",
  "Activity logs": "活动日志",
  "Search people, email or department": "搜索姓名、邮箱或部门",
  "All roles": "所有角色",
  All: "全部",
  "News categories": "新聞類別",
  "Finding the latest published reporting.": "正在尋找最新發布的新聞。",
  "Choose another news category or return to all published stories.": "請選擇其他新聞類別，或返回全部已發布新聞。",
  "Show all stories": "顯示全部新聞",
  Person: "人员",
  Assignment: "分配",
  Role: "角色",
  Status: "状态",
  Actions: "操作",
  Unassigned: "未分配",
  "No categories": "未分配类别",
  "No staff assigned": "未分配人员",
  "Edit user": "编辑用户",
  "Reset password": "重设密码",
  Lock: "锁定",
  Unlock: "解锁",
  Suspend: "停用",
  Restore: "恢复",
  Delete: "删除",
  "Loading people…": "正在加载人员…",
  "Administrator activity": "管理员活动",
  "Latest security and account-management events": "最新安全与账号管理记录",
  Refresh: "刷新",
  "No activity recorded yet.": "暂无活动记录。",
  "NEW ACCOUNT": "新账号",
  "EDIT ACCOUNT": "编辑账号",
  "Create newsroom user": "创建新闻中心用户",
  "Full name": "姓名",
  Email: "邮箱",
  "Temporary password": "临时密码",
  Department: "部门",
  "Assigned news categories": "分配新闻类别",
  Permissions: "权限",
  "Create stories": "创建新闻",
  "Edit all stories": "编辑所有新闻",
  "Publish stories": "发布新闻",
  "Manage users": "管理用户",
  "Moderate comments": "审核评论",
  "View analytics": "查看数据分析",
  "Lock account": "锁定账号",
  "Suspend user": "停用用户",
  Cancel: "取消",
  "Save changes": "保存更改",
  Contact: "联系方式",
  Area: "地区",
  Labels: "标签",
  Level: "层级",
  "Harmony Leader": "和气组长",
  "MutualLove Leader": "互爱组长",
  "Cooperation Leader": "协力组长",
  "Phone or contact number": "电话或联系电话",
  "City or residential area": "城市或居住地区",
  "Separate labels with commas": "使用逗号分隔标签",
  "Import CSV": "导入 CSV",
  "Export CSV": "导出 CSV",
  SECURITY: "安全",
  "Set a new temporary password for": "设置新的临时密码：",
  "New password": "新密码",
  "Reset password successfully": "密码重设成功",
  "ADMINISTRATION / ORGANIZATION": "管理 / 组织",
  "Department management": "部门管理",
  "Organize newsroom teams and their staff assignments.":
    "管理新闻团队及人员分配。",
  "Create department": "创建部门",
  "Assigned people": "已分配人员",
  "Active departments": "启用部门",
  "Search departments": "搜索部门",
  Members: "成员",
  Created: "创建日期",
  "Active newsroom desk": "启用中的新闻部门",
  "Edit department": "编辑部门",
  "View assigned users": "查看已分配用户",
  "Delete department": "删除部门",
  "Loading departments…": "正在加载部门…",
  "No departments match your search.": "没有符合搜索条件的部门。",
  "NEW DEPARTMENT": "新部门",
  "EDIT DEPARTMENT": "编辑部门",
  "Rename department": "重命名部门",
  "Department name": "部门名称",
  "Departments can be assigned to users from the People management page.":
    "可在人员管理页面为用户分配部门。",
  "Create users": "创建用户",
  "Edit users": "编辑用户",
  "Delete users": "删除用户",
  "Reset passwords": "重设密码",
  "Lock accounts": "锁定账号",
  "Assign roles": "分配角色",
  "Assign departments": "分配部门",
  "Assign news categories": "分配新闻类别",
  "Assign permissions": "分配权限",
  "Suspend users": "停用用户",
  "View activity logs": "查看活动日志",
  "Search by name or email": "按姓名或邮箱搜索",
  "Search users": "搜索用户",
  "Add user": "添加用户",
  "NEW TEAM MEMBER": "新团队成员",
  "Add a newsroom user": "添加新闻中心用户",
  "The user can sign in immediately with this temporary password.":
    "用户可立即使用此临时密码登录。",
  "All rights reserved.": "版权所有。",
  "READER DESK": "读者中心",
  "MY ACCOUNT": "我的账号",
  "Audience Portal": "读者门户",
  Audience: "读者",
  "AUDIENCE / STORIES": "读者 / 新闻",
  "Your local stories": "你的本地新闻",
  "Published reporting from across the community.":
    "来自社区各处的已发布报道。",
  "Public homepage": "公共主页",
  "YOUR DAILY READING": "每日阅读",
  "Stay close to the stories shaping your city.": "紧贴塑造城市的每个故事。",
  "Verified reporting, local context, and community voices—all in one place.":
    "经核实的报道、本地脉络和社区声音，尽在一处。",
  "Published stories": "已发布新闻",
  "Loading stories…": "正在加载新闻…",
  "AUDIENCE / SETTINGS": "读者 / 设置",
  "Account settings": "账号设置",
  "View and manage your Local News account.": "查看并管理你的本地新闻账号。",
  "Loading account…": "正在加载账号…",
  "Profile details": "个人资料",
  "Update your personal information.": "更新个人信息。",
  "Save profile": "保存资料",
  "Change password": "更改密码",
  "Keep your account protected.": "保护账号安全。",
  "Current password": "当前密码",
  "Update password": "更新密码",
  "Account role": "账号角色",
  "Member since": "注册日期",
  "Last updated": "最后更新",
  "Delete account": "删除账号",
  "Permanently remove your profile and reading account.":
    "永久删除你的个人资料和读者账号。",
  "Delete my account": "删除我的账号",
  "Profile updated successfully": "个人资料更新成功",
  "Password changed successfully": "密码更改成功",
};
Object.assign(zh, {
  "Organization Chart": "组织架构",
  "Open Organization Chart Maintenance": "打开组织架构维护",
  "News Categories": "新聞類別",
  "Open News Category Management": "開啟新聞類別管理",
  "SETTINGS / ORGANIZATION CHART": "设置 / 组织架构",
  "Organization chart maintenance": "组织架构维护",
  "Maintain the Harmony, MutualLove and Cooperation hierarchy.":
    "维护 Harmony、MutualLove 与 Cooperation 层级。",
  "Add row": "新增一行",
  "Harmony groups": "Harmony 组别",
  "MutualLove groups": "MutualLove 组别",
  "Cooperation entries": "Cooperation 项目",
  "Search organization chart": "搜索组织架构",
  "Loading organization chart…": "正在加载组织架构…",
  "No organization chart rows match your search.":
    "没有符合搜索条件的组织架构记录。",
  "Edit organization chart row": "编辑组织架构记录",
  "Delete organization chart row": "删除组织架构记录",
  "EDIT HIERARCHY ROW": "编辑层级记录",
  "NEW HIERARCHY ROW": "新层级记录",
  "Edit organization chart": "编辑组织架构",
  "Add organization chart row": "新增组织架构记录",
  "Sort order": "排序",
  "Organization chart row updated": "组织架构记录已更新",
  "Organization chart row created": "组织架构记录已创建",
  "Organization chart row deleted": "组织架构记录已删除",
});
Object.assign(zh, {
  "SETTINGS / NORMALIZED ORGANIZATION": "设置 / 规范化组织",
  "Organization hierarchy": "组织层级",
  "Normalized Harmony, MutualLove and Cooperation master data.":
    "规范化的 Harmony、MutualLove 与 Cooperation 主数据。",
  "Cooperation units": "Cooperation 单位",
  "Hierarchy table": "层级表",
  "Loading hierarchy…": "正在加载层级…",
  "Linked groups": "关联组别",
  "NORMALIZED MASTER DATA": "规范化主数据",
  "Create Harmony": "创建 Harmony",
  "Create MutualLove": "创建 MutualLove",
  "Create Cooperation": "创建 Cooperation",
  "Edit Harmony": "编辑 Harmony",
  "Edit MutualLove": "编辑 MutualLove",
  "Edit Cooperation": "编辑 Cooperation",
  "Harmony group": "Harmony 组别",
  "MutualLove group": "MutualLove 组别",
  "Organization hierarchy saved": "组织层级已保存",
  "Organization hierarchy item deleted": "组织层级项目已删除",
});
Object.assign(zh, {
  Harmony: "和氣",
  "Harmony group": "和氣組別",
  "Harmony groups": "和氣組別",
  "Create Harmony": "建立和氣",
  "Edit Harmony": "編輯和氣",
  MutualLove: "互愛",
  "MutualLove group": "互愛組別",
  "MutualLove groups": "互愛組別",
  "Create MutualLove": "建立互愛",
  "Edit MutualLove": "編輯互愛",
  Cooperation: "協力",
  "Cooperation unit": "協力單位",
  "Cooperation units": "協力單位",
  "Cooperation entries": "協力項目",
  "Create Cooperation": "建立協力",
  "Edit Cooperation": "編輯協力",
  Member: "會員大德",
  Members: "會員大德",
  Volunteer: "志工",
  Volunteers: "志工",
  "Normalized Harmony, MutualLove and Cooperation master data.":
    "規範化的和氣、互愛與協力主資料。",
  "Maintain the Harmony, MutualLove and Cooperation hierarchy.":
    "維護和氣、互愛與協力層級。",
});
Object.assign(zh, {
  "Manage your profile and organization assignment.":
    "管理你的個人資料與組織分配。",
  "Profile and organization": "個人資料與組織",
  "Update your account and hierarchy assignment.": "更新你的帳號與層級分配。",
  "Organization hierarchy": "組織層級",
  "Profile and organization assignment updated": "個人資料與組織分配已更新",
});
Object.assign(zh, {
  Organization: "志業/角色",
  Organizations: "志業/角色",
  "Organization management": "志業/角色管理",
  "Organization assignment": "志業/角色分配",
  "Newsroom organizations": "新聞中心志業/角色",
  "Active organizations": "啟用中的志業/角色",
  "Search organizations": "搜尋志業/角色",
  "Create organization": "建立志業/角色",
  "Edit organization": "編輯志業/角色",
  "Delete organization": "刪除志業/角色",
  "Open Organization Management": "開啟志業/角色管理",
});
Object.assign(zh, {
  Admin: "管理員",
  Volunteer: "志工",
  DaDe: "會員大德",
  VOLUNTEER: "志工",
  DADE: "會員大德",
});
Object.assign(zh, {
  "Profile photo": "個人照片",
  "Upload a photo for your account.": "為你的帳號上傳照片。",
  "Take a new photo or upload one from your device.": "使用裝置拍攝新照片或上傳照片。",
  "Take photo": "拍照",
  "Upload photo": "上傳照片",
  "Change photo": "更換照片",
  "Remove photo": "移除照片",
  Remove: "移除",
  "Uploading…": "上傳中…",
  "PNG, JPEG or WebP · maximum 2 MB": "PNG、JPEG 或 WebP · 最大 2 MB",
  "Camera, PNG, JPEG or WebP · large photos are resized automatically": "相機、PNG、JPEG 或 WebP · 大型照片會自動調整大小",
  "Profile photo updated": "個人照片已更新",
  "Profile photo removed": "個人照片已移除",
});
Object.assign(zh, {
  "User photo": "使用者照片",
  "User photo updated": "使用者照片已更新",
  "User photo removed": "使用者照片已移除",
  "Organization assignment": "志業/角色分配",
});
Object.assign(zh, {
  "NEW STORY": "新新聞",
  "Create story draft": "建立新聞草稿",
  "Start a draft for editorial review. It will not be published automatically.": "建立草稿供編輯審核，不會自動發布。",
  "Story title": "新聞標題",
  "News category": "新聞類別",
  "Select category": "選擇類別",
  "Summary": "摘要",
  "Story content": "新聞內容",
  "Save draft": "儲存草稿",
  "Saving…": "儲存中…",
  Saved: "已儲存",
  "Your profile changes are being saved.": "正在儲存你的個人資料變更。",
  "Your profile is up to date.": "你的個人資料已更新。",
  "New story": "新增新聞",
  "Draft saved:": "草稿已儲存：",
});
Object.assign(zh, {
  "Read Story": "閱讀新聞",
  "Independent reporting for our community": "為社區提供獨立報導",
  "Back to local news": "返回本地新聞",
  "Loading full story…": "正在載入完整新聞…",
  "Story not found": "找不到新聞",
  "STORY GALLERY": "新聞相簿",
  "More from this story": "更多新聞照片",
  "Story photos and captions": "新聞照片及說明",
  "Add photos": "新增照片",
  "Caption": "圖片說明",
  "Describe this photo": "說明這張照片",
  "No photos yet": "尚未有照片",
  "Remove": "移除",
  "Edit": "編輯",
  "HEADLINE": "頭條",
  "Headline": "頭條",
  "Set as headline": "設為頭條",
  "Remove headline": "移除頭條",
  "published stories": "篇已發布新聞",
  "Scroll Daily Brief left": "向左捲動每日簡報",
  "Scroll Daily Brief right": "向右捲動每日簡報",
  "Unpublish": "取消發布",
});
Object.assign(zh, {
  "Open JingSi Management": "開啟靜思語管理",
  "READER VOICES": "讀者心聲",
  "Responses and comments": "回應與留言",
  "Share how this story speaks to you and join the conversation.": "分享這篇新聞帶給你的感受，並加入交流。",
  "Your response": "你的回應",
  Understanding: "善解",
  Tolerance: "包容",
  Gratitude: "感恩",
  Contentment: "知足",
  "Choose one response. You can change it at any time.": "請選擇一項回應，你可隨時更改。",
  "Sign in to respond or comment": "登入以回應或留言",
  "Share a comment": "分享留言",
  "Write your comment…": "寫下你的留言……",
  "Post comment": "發布留言",
  "Posting…": "發布中……",
  "Response saved": "回應已儲存",
  "Your session expired. Sign in again to respond or comment.": "登入已過期，請重新登入後回應或留言。",
  "Photo responses": "照片回應",
  "Photo response saved": "照片回應已儲存",
  "Comment posted": "留言已發布",
  Comments: "留言",
  "Loading comments…": "正在載入留言……",
  "No comments yet. Start the conversation.": "尚無留言，歡迎開始交流。",
});
Object.assign(zh, {
  Share: "分享",
  "Link copied": "連結已複製",
  "Story copied": "新聞標題及連結已複製",
  "Unable to share": "無法分享",
});

export const HEALTH_TERM_TRANSLATIONS = {
  "Talk With Doc": { "zh-cn": "医你有约", "zh-tw": "醫你有約" },
  "AUDIENCE / TALK WITH DOC": { "zh-cn": "读者 / 医你有约", "zh-tw": "讀者 / 醫你有約" },
  "ADMIN / TALK WITH DOC": { "zh-cn": "管理 / 医你有约", "zh-tw": "管理 / 醫你有約" },
  Events: { "zh-cn": "活动", "zh-tw": "活動" },
  Appointments: { "zh-cn": "预约", "zh-tw": "預約" },
  Doctors: { "zh-cn": "医生", "zh-tw": "醫生" },
  "Health events": { "zh-cn": "健康活动", "zh-tw": "健康活動" },
  "Health Events": { "zh-cn": "健康活动", "zh-tw": "健康活動" },
} as const;
Object.assign(zh, Object.fromEntries(
  Object.entries(HEALTH_TERM_TRANSLATIONS).map(([key, value]) => [key, value["zh-cn"]]),
));
const missionZh: Record<string, string> = {
  "Charity Mission": "慈善志業",
  "Medical Mission": "醫療志業",
  "Education Mission": "教育志業",
  "Humanistic Mission": "人文志業",
};
const missionEn: Record<string, string> = Object.fromEntries(
  Object.entries(missionZh).map(([english, chinese]) => [chinese, english]),
);
Object.assign(zh, missionZh);
Object.assign(zh,{"Invite via WhatsApp":"通过 WhatsApp 邀请","Email or contact":"电子邮箱或联系电话","SECURITY REQUIRED":"安全验证","Create a new password":"创建新密码","Confirm password":"确认密码","Save password and continue":"保存密码并继续","Updating password…":"正在更新密码…","First-time users can enter only their email or contact, then select Sign in.":"首次登录只需输入电子邮箱或联系电话，然后点击登录。","(not required for first login)":"（首次登录无需填写）","Delete selected":"删除所选用户","Previous":"上一页","Next":"下一页","Select all users on this page":"选择本页所有用户"});
const zhTw: Record<string, string> = {
  ...zh,
  ...Object.fromEntries(
    Object.entries(HEALTH_TERM_TRANSLATIONS).map(([key, value]) => [key, value["zh-tw"]]),
  ),
};
Object.assign(zhTw, {
  "Sign-up": "註冊",
  "Invite via WhatsApp": "透過 WhatsApp 邀請",
  "Email or contact": "電子郵箱或聯絡電話",
  "SECURITY REQUIRED": "安全驗證",
  "Create a new password": "建立新密碼",
  "Confirm password": "確認密碼",
  "Save password and continue": "儲存密碼並繼續",
  "Updating password…": "正在更新密碼…",
  "First-time users can enter only their email or contact, then select Sign in.": "首次登入只需輸入電子郵箱或聯絡電話，然後點擊登入。",
  "(not required for first login)": "（首次登入無需填寫）",
  "Delete selected": "刪除所選用戶",
  Previous: "上一頁",
  Next: "下一頁",
  "Select all users on this page": "選擇本頁所有用戶",
  Contact: "聯絡方式",
  Area: "地區",
  Labels: "標籤",
  Level: "層級",
  "Harmony Leader": "和氣組長",
  "MutualLove Leader": "互愛組長",
  "Cooperation Leader": "協力組長",
  "Phone or contact number": "電話或聯絡電話",
  "City or residential area": "城市或居住地區",
  "Separate labels with commas": "使用逗號分隔標籤",
  "Import CSV": "匯入 CSV",
  "Export CSV": "匯出 CSV",
});
Object.assign(zh, {
  "ACCOUNT RECOVERY": "账户恢复",
  "Reset your password": "重置密码",
  "Enter your registered email or contact and exact registered full name.":
    "请输入已登记的电子邮箱或联系电话，以及完全相符的登记姓名。",
  "Registered full name": "登记姓名",
  "Verify registered credential": "验证登记资料",
  "Verifying…": "正在验证…",
  "Reset password": "重置密码",
  "Resetting password…": "正在重置密码…",
  "Back to sign in": "返回登录",
  "Password reset successful. Sign in with your new password.":
    "密码已重置。请使用新密码登录。",
  "The registered credential and full name could not be verified.":
    "无法验证登记资料和姓名。",
});
Object.assign(zhTw, {
  "ACCOUNT RECOVERY": "帳戶恢復",
  "Reset your password": "重設密碼",
  "Enter your registered email or contact and exact registered full name.":
    "請輸入已登記的電子郵箱或聯絡電話，以及完全相符的登記姓名。",
  "Registered full name": "登記姓名",
  "Verify registered credential": "驗證登記資料",
  "Verifying…": "正在驗證…",
  "Reset password": "重設密碼",
  "Resetting password…": "正在重設密碼…",
  "Back to sign in": "返回登入",
  "Password reset successful. Sign in with your new password.":
    "密碼已重設。請使用新密碼登入。",
  "The registered credential and full name could not be verified.":
    "無法驗證登記資料和姓名。",
});
Object.assign(zh, {
  Roles: "角色",
  "Last login": "最后登录",
  Never: "从未登录",
  "Select one or more roles. Access from the selected roles is combined.": "选择一个或多个角色。系统将合并所选角色的访问权限。",
  "Select at least one role": "请至少选择一个角色",
  "Enable icon count": "启用图标数字",
  "Install Local News on iPhone": "在 iPhone 上安装本地新闻",
  "Open this page in Safari.": "在 Safari 中打开此页面。",
  "Tap the Share button.": "点击分享按钮。",
  "Select Add to Home Screen.": "选择添加到主屏幕。",
  "Turn on Open as Web App, then tap Add.": "开启作为网页 App 打开，然后点击添加。",
  "Got it": "知道了",
  "Close install instructions": "关闭安装说明",
});
Object.assign(zhTw, {
  Roles: "角色",
  "Last login": "最後登入",
  Never: "從未登入",
  "Select one or more roles. Access from the selected roles is combined.": "選擇一個或多個角色。系統將合併所選角色的存取權限。",
  "Select at least one role": "請至少選擇一個角色",
  "Enable icon count": "啟用圖示數字",
  "Install Local News on iPhone": "在 iPhone 上安裝本地新聞",
  "Open this page in Safari.": "在 Safari 中開啟此頁面。",
  "Tap the Share button.": "點擊分享按鈕。",
  "Select Add to Home Screen.": "選擇加入主畫面。",
  "Turn on Open as Web App, then tap Add.": "開啟以網頁 App 開啟，然後點擊加入。",
  "Got it": "知道了",
  "Close install instructions": "關閉安裝說明",
});

type Language = "en" | "zh-cn" | "zh-tw";
const LANGUAGE_CHANGE_EVENT = "localnews:language-change";

function readLanguage(): Language {
  const stored = localStorage.getItem("ln_lang");
  return stored === "zh"
    ? "zh-cn"
    : stored === "zh-cn" || stored === "zh-tw"
      ? stored
      : "en";
}

function useLanguageSelection() {
  const [lang, setLang] = useState<Language>(readLanguage);
  useEffect(() => {
    const sync = (event: Event) => {
      const requested = (event as CustomEvent<Language>).detail;
      setLang(requested || readLanguage());
    };
    window.addEventListener(LANGUAGE_CHANGE_EVENT, sync);
    return () => window.removeEventListener(LANGUAGE_CHANGE_EVENT, sync);
  }, []);
  const change = (next: Language) => {
    localStorage.setItem("ln_lang", next);
    window.dispatchEvent(
      new CustomEvent<Language>(LANGUAGE_CHANGE_EVENT, { detail: next }),
    );
  };
  return { lang, change };
}

export function LanguageDropdown({ className = "" }: { className?: string }) {
  const { lang, change } = useLanguageSelection();
  return (
    <label className={`languageDropdown ${className}`.trim()}>
      <Languages aria-hidden="true" />
      <select
        aria-label="Language"
        value={lang}
        onChange={(event) => change(event.target.value as Language)}
      >
        <option value="en">EN</option>
        <option value="zh-cn">简</option>
        <option value="zh-tw">繁</option>
      </select>
    </label>
  );
}
export type TranslationMapping = { source: string; zhCn: string; zhTw: string };
const generatedCatalogBySource = new Map(GENERATED_LANGUAGE_CATALOG.map((item) => [item.source, item]));
export const TRANSLATION_SOURCE_PAGES: Record<string, string[]> = Object.fromEntries(
  GENERATED_LANGUAGE_CATALOG.map((item) => [item.source, item.pages]),
);
export const DEFAULT_TRANSLATION_MAPPINGS: TranslationMapping[] = Array.from(
  new Set([...Object.keys(zh), ...Object.keys(zhTw), ...GENERATED_LANGUAGE_CATALOG.map((item) => item.source)]),
).sort((a, b) => a.localeCompare(b)).map((source) => ({
  source,
  zhCn: zh[source] || generatedCatalogBySource.get(source)?.inlineChinese || "",
  zhTw: zhTw[source] || zh[source] || generatedCatalogBySource.get(source)?.inlineChinese || "",
}));
let remoteZhCn: Record<string, string> = {};
let remoteZhTw: Record<string, string> = {};
async function loadRemoteTranslations() {
  const response = await fetch("/api/translations", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load language mappings");
  const mappings = await response.json() as TranslationMapping[];
  remoteZhCn = Object.fromEntries(mappings.map((item) => [item.source, item.zhCn]));
  remoteZhTw = Object.fromEntries(mappings.map((item) => [item.source, item.zhTw]));
}
const originals = new WeakMap<Node, string>();
const bilingualLabels = new WeakMap<Node, { en: string; zh: string }>();
const attrOriginals = new WeakMap<Element, Map<string, string>>();
const attrBilingualLabels = new WeakMap<Element, Map<string, { en: string; zh: string }>>();
const userContentSelector = [
  "[data-rich-text-field]",
  ".articleBody",
  ".articleHeading h1",
  ".articleSummaryRichText",
  ".cardRichSummary",
  ".storyManagerTitle b",
  ".commentList",
  ".contentUrlPreview a",
  ".editorialPreviewDialog header b",
  ".storyManagementPreviewDialog header b",
  ".registrationContent",
  ".registrationEditor",
  ".registrationResponses",
  ".publicRegistrationCard",
].join(",");

export function splitBilingualLabel(value: string) {
  const firstChinese = value.search(/[\u3400-\u9fff]/);
  if (firstChinese < 1) return null;
  let divider = -1;
  let dividerLength = 0;
  for (const separator of [" / ", " · "]) {
    let position = value.indexOf(separator);
    while (position >= 0 && position < firstChinese) {
      if (position > divider) {
        divider = position;
        dividerLength = separator.length;
      }
      position = value.indexOf(separator, position + separator.length);
    }
  }
  if (divider < 1) return null;
  const en = value.slice(0, divider).trim();
  const zhLabel = value.slice(divider + dividerLength).trim();
  return /[A-Za-z]/.test(en) && /[\u3400-\u9fff]/.test(zhLabel) ? { en, zh: zhLabel } : null;
}

function translate(root: ParentNode, lang: Language) {
  const dictionary = lang === "zh-tw" ? { ...zhTw, ...remoteZhTw } : { ...zh, ...remoteZhCn };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const raw = n.nodeValue || "",
      sourceRaw = originals.get(n) || raw,
      key = sourceRaw.trim(),
      isUserContent = Boolean(n.parentElement?.closest(userContentSelector)),
      parsedBilingualLabel = isUserContent ? null : splitBilingualLabel(key),
      bilingualLabel = bilingualLabels.get(n) || parsedBilingualLabel,
      mission = lang !== "en" ? missionZh[key] : missionEn[key],
      dynamic = key.startsWith("Organization: ")
        ? `志業/角色：${key.slice(14)}`
        : key.startsWith("No published stories in ")
          ? `「${key.slice(24, -1)}」沒有已發布新聞。`
          : "";
    if (bilingualLabel) {
      if (parsedBilingualLabel && !bilingualLabels.has(n)) {
        bilingualLabels.set(n, parsedBilingualLabel);
        originals.set(n, raw.replace(key, parsedBilingualLabel.en));
      }
      n.nodeValue = sourceRaw.replace(key, lang === "en" ? bilingualLabel.en : bilingualLabel.zh);
    } else if (mission) {
      n.nodeValue = sourceRaw.replace(key, mission);
    } else if (lang !== "en" && (dictionary[key] || dynamic)) {
      if (!originals.has(n)) originals.set(n, sourceRaw);
      n.nodeValue = sourceRaw.replace(key, dictionary[key] || dynamic);
    } else if (lang === "en" && originals.has(n)) {
      n.nodeValue = originals.get(n)!;
      originals.delete(n);
    }
  }
  const elements =
    root instanceof Element
      ? [root, ...root.querySelectorAll("*")]
      : [...root.querySelectorAll("*")];
  for (const el of elements) {
    for (const attr of ["placeholder", "aria-label", "title"]) {
      const value = el.getAttribute(attr);
      if (!value) continue;
      const originalValue = attrOriginals.get(el)?.get(attr) || value;
      const parsedBilingualLabel = splitBilingualLabel(originalValue);
      let bilingualMap = attrBilingualLabels.get(el);
      if (parsedBilingualLabel) {
        if (!bilingualMap) {
          bilingualMap = new Map();
          attrBilingualLabels.set(el, bilingualMap);
        }
        bilingualMap.set(attr, parsedBilingualLabel);
      }
      const bilingualLabel = bilingualMap?.get(attr);
      if (bilingualLabel) {
        el.setAttribute(attr, lang === "en" ? bilingualLabel.en : bilingualLabel.zh);
      } else if (lang !== "en" && dictionary[originalValue]) {
        let map = attrOriginals.get(el);
        if (!map) {
          map = new Map();
          attrOriginals.set(el, map);
        }
        if (!map.has(attr)) map.set(attr, originalValue);
        el.setAttribute(attr, dictionary[originalValue]);
      } else if (lang === "en") {
        const map = attrOriginals.get(el);
        if (map?.has(attr)) {
          el.setAttribute(attr, map.get(attr)!);
          map.delete(attr);
        }
      }
    }
  }
}
export default function I18n() {
  const { lang, change } = useLanguageSelection();
  const [mappingRevision, setMappingRevision] = useState(0);
  useEffect(() => {
    let active = true;
    const refresh = () => loadRemoteTranslations()
      .then(() => { if (active) setMappingRevision((value) => value + 1); })
      .catch(() => {});
    refresh();
    window.addEventListener("localnews:translations-updated", refresh);
    return () => {
      active = false;
      window.removeEventListener("localnews:translations-updated", refresh);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "zh-cn" ? "zh-CN" : lang === "zh-tw" ? "zh-TW" : "en";
    translate(document.body, lang);
    const observer = new MutationObserver((records) =>
      records.forEach((r) =>
        r.addedNodes.forEach((n) => {
          if (n.nodeType === 1) translate(n as Element, lang);
          else if (n.nodeType === 3 && n.parentNode)
            translate(n.parentNode, lang);
        }),
      ),
    );
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [lang, mappingRevision]);
  return (
    <div className="languageSwitch" role="group" aria-label="Language">
      <Languages />
      <button
        className={lang === "en" ? "active" : ""}
        onClick={() => change("en")}
      >
        EN
      </button>
      <span>/</span>
      <button
        className={lang === "zh-cn" ? "active" : ""}
        onClick={() => change("zh-cn")}
      >
        简
      </button>
      <span>/</span>
      <button
        className={lang === "zh-tw" ? "active" : ""}
        onClick={() => change("zh-tw")}
      >
        繁
      </button>
    </div>
  );
}
