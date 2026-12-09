-- ============================================================
-- 基础数据：分类 / 标签 / 专题合集
-- 依赖：01-schema.sql
-- 说明：id 显式指定，方便 03/04 引用
-- ============================================================

SET NAMES utf8mb4;
USE ai_tools;

-- ------------------------------------------------------------
-- 分类（一级，共 8 个）
-- ------------------------------------------------------------
INSERT INTO categories (id, parent_id, slug, name, name_en, icon, description, sort_order, is_active) VALUES
(1, NULL, 'writing',      '写作与内容', 'Writing',      '✍️', '文案、润色、翻译、长文写作与内容改写', 100, 1),
(2, NULL, 'image',        '图像与设计', 'Image',        '🎨', '文生图、修图、海报与视觉素材生成',     90,  1),
(3, NULL, 'video',        '视频与动画', 'Video',        '🎬', '文生视频、数字人、AI 剪辑与字幕',       80,  1),
(4, NULL, 'coding',       '编程与开发', 'Coding',       '💻', '代码补全、AI IDE、界面与全栈生成',      70,  1),
(5, NULL, 'audio',        '音频与语音', 'Audio',        '🎧', '语音合成、音乐生成、语音转写',          60,  1),
(6, NULL, 'productivity', '效率与办公', 'Productivity', '⚡', '幻灯片、会议纪要、搜索与研究辅助',      50,  1),
(7, NULL, 'agent',        '智能体与自动化', 'Agent',    '🤖', 'Agent 框架、工作流编排、Bot 搭建',      40,  1),
(8, NULL, 'model',        '模型与平台', 'Model',        '🧠', '模型托管、API 聚合、本地推理与微调',     30,  1);

-- ------------------------------------------------------------
-- 标签
-- ------------------------------------------------------------
INSERT INTO tags (id, slug, name) VALUES
(1,  'chat',            '对话'),
(2,  'writing',         '写作'),
(3,  'copywriting',     '营销文案'),
(4,  'translate',       '翻译'),
(5,  'image-gen',       '文生图'),
(6,  'image-edit',      '图像编辑'),
(7,  'design',          '设计'),
(8,  'video-gen',       '文生视频'),
(9,  'digital-human',   '数字人'),
(10, 'editing',         '剪辑'),
(11, 'code-completion', '代码补全'),
(12, 'code-agent',      '编程智能体'),
(13, 'ui-gen',          '界面生成'),
(14, 'ide',             'AI IDE'),
(15, 'tts',             '语音合成'),
(16, 'music',           '音乐生成'),
(17, 'stt',             '语音转写'),
(18, 'note',            '笔记'),
(19, 'slides',          '演示文稿'),
(20, 'meeting',         '会议'),
(21, 'search',          '搜索'),
(22, 'research',        '研究'),
(23, 'agent',           '智能体'),
(24, 'workflow',        '工作流'),
(25, 'no-code',         '零代码'),
(26, 'open-source',     '开源'),
(27, 'local',           '本地部署'),
(28, 'api',             '开发者 API'),
(29, 'chinese',         '中文友好'),
(30, 'free-tier',       '免费额度'),
(31, 'team',            '团队协作'),
(32, 'multimodal',      '多模态');

-- ------------------------------------------------------------
-- 专题合集
-- ------------------------------------------------------------
INSERT INTO collections (id, slug, title, subtitle, description, is_published, is_featured, sort_order) VALUES
(1, 'best-ai-coding-tools', 'AI 编程工具精选', '从代码补全到全自动改代码',
 '按使用场景排序：想要补全用 Copilot，想要多文件重构用 Cursor，想在国内网络环境下用得顺用通义灵码或 Trae。',
 1, 1, 100),
(2, 'free-ai-image-tools', '免费也能用的 AI 图像工具', '零成本出图的 7 个选择',
 '开源、免费额度、或者完全免费的国产方案。适合先验证需求再决定要不要付费。',
 1, 1, 90),
(3, 'chinese-first-ai', '中文体验优先的 AI 工具', '不用翻译、不用翻墙',
 '中文提示词理解、中文界面、国内可直接访问。',
 1, 0, 80);

-- ------------------------------------------------------------
-- 管理员账号不在种子 SQL 里创建（密码必须现算 bcrypt 哈希）：
--   npm run admin:create -- --username admin --email admin@example.com
-- 或在 .env 配好 ADMIN_USERNAME / ADMIN_EMAIL / ADMIN_PASSWORD 后执行 npm run db:init。
-- 公开注册接口永远只创建 role=user。
-- ------------------------------------------------------------
