/**
 * MCP 服务示例数据
 *
 * 当前是结构框架，先把页面、筛选、选择流程跑通；
 * 后端 mcp_servers 表和真实连接配置接入后，替换成接口数据即可。
 */

export const MCP_TYPES = [
  { value: 'all', label: '全部' },
  { value: 'http', label: '远程 HTTP' },
  { value: 'sse', label: 'SSE' },
  { value: 'stdio', label: '本地 stdio' },
]

export const MCP_STORAGE_KEY = 'agent-mcp-selection'
export const AGENT_DRAFT_KEY = 'agent-builder-draft'

export const demoMcpServers = [
  {
    id: 'github',
    name: 'GitHub',
    icon: '🐙',
    type: 'http',
    description: '读取仓库、Issue 和 PR，把代码上下文交给智能体。',
    tools: ['search_repositories', 'get_file_contents', 'list_issues'],
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    icon: '🐘',
    type: 'stdio',
    description: '连接业务数据库，按只读权限查询表和统计数据。',
    tools: ['list_tables', 'describe_table', 'run_query'],
  },
  {
    id: 'filesystem',
    name: '文件系统',
    icon: '📁',
    type: 'stdio',
    description: '读取指定目录下的文档，适合做知识库和本地资料整理。',
    tools: ['list_directory', 'read_file', 'search_files'],
  },
  {
    id: 'browser',
    name: '浏览器自动化',
    icon: '🌐',
    type: 'sse',
    description: '打开网页、提取正文和截图，适合做资料收集与页面检查。',
    tools: ['open_page', 'extract_text', 'screenshot'],
  },
  {
    id: 'notion',
    name: 'Notion',
    icon: '📓',
    type: 'http',
    description: '检索工作区页面和数据库，把团队文档接进对话。',
    tools: ['search_pages', 'read_page', 'query_database'],
  },
  {
    id: 'custom-http',
    name: '自定义 HTTP',
    icon: '🔌',
    type: 'http',
    description: '填入自己的 MCP 服务地址和鉴权信息，接入内部工具。',
    tools: [],
  },
]

export function mcpTypeLabel (type) {
  const item = MCP_TYPES.find((option) => option.value === type)
  return item ? item.label : type
}
