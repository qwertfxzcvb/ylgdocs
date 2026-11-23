import { defineConfig, type DefaultTheme } from 'vitepress'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
const atlasSidebar = JSON.parse(
  fs.readFileSync(new URL('./atlas-sidebar.generated.json', import.meta.url), 'utf-8')
) as DefaultTheme.SidebarItem[]

// 统计 markdown 文件字数（中文字符 + 英文单词）
function countWords(content: string): number {
  // 去除 frontmatter
  content = content.replace(/^---[\s\S]*?---/, '')
  // 去除 HTML 标签
  content = content.replace(/<[^>]+>/g, '')
  // 去除 markdown 语法符号
  content = content.replace(/[#*`~\[\]()>|_\-!]/g, '')
  // 统计中文字符
  const chinese = (content.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length
  // 统计英文单词
  const english = (content.match(/[a-zA-Z]+/g) || []).length
  return chinese + english
}

// 扫描所有 md 文件并生成字数统计
function getWordCounts(docsDir: string): Record<string, number> {
  const counts: Record<string, number> = {}
  const mdFiles = findMdFiles(docsDir)
  for (const file of mdFiles) {
    const content = fs.readFileSync(file, 'utf-8')
    const relativePath = '/' + path.relative(docsDir, file).replace(/\\/g, '/').replace(/\.md$/, '')
    counts[relativePath] = countWords(content)
  }
  return counts
}

function findMdFiles(dir: string): string[] {
  const results: string[] = []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== 'public' && entry.name !== 'drafts') {
      results.push(...findMdFiles(fullPath))
    } else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'README.md') {
      results.push(fullPath)
    }
  }
  return results
}

// 统计过去一年内每日的文档提交次数，用于生成类似 GitHub 的贡献热力图
function getCommitActivity(repoDir: string): Record<string, number> {
  const activity: Record<string, number> = {}
  try {
    const output = execSync('git log --date=short --pretty=format:%ad', {
      cwd: repoDir,
      encoding: 'utf-8',
    })
    for (const line of output.split('\n')) {
      const date = line.trim()
      if (!date) continue
      activity[date] = (activity[date] || 0) + 1
    }
  } catch {
    // 非 git 环境或未安装 git 时忽略
  }
  return activity
}

function plainText(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`~>#]/g, '')
    .replace(/\p{Extended_Pictographic}️?/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function pageDescription(file: string, title: string): string {
  let src: string
  try {
    src = fs.readFileSync(file, 'utf-8')
  } catch {
    return ''
  }
  const body = src.replace(/^---[\s\S]*?\r?\n---\s*\r?\n/, '').replace(/:::[\s\S]*?:::/g, '').replace(/```[\s\S]*?```/g, '')
  const lead = body.split(/^##\s/m)[0]
  const blocks = lead.split(/\r?\n\s*\r?\n/).map((b) => b.trim()).filter(Boolean)
  const intro = blocks.find((b) => !/^(#|\||-|\*|\d+\.|<|!\[)/.test(b))
  const headings = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => plainText(m[1])).filter(Boolean)
  let desc = intro ? plainText(intro) : ''
  if (headings.length && desc.length < 80) {
    desc = `${desc}${desc ? ' ' : ''}本页内容：${headings.slice(0, 6).join('、')}。`
  }
  if (!desc) {
    desc = `YLG 烟翎阁 Minecraft 原版生存服务器文档：${title}`
  }
  return desc.length > 150 ? desc.slice(0, 149) + '…' : desc
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const docsDir = path.resolve(__dirname, '..')
const wordCounts = getWordCounts(docsDir)
const commitActivity = getCommitActivity(docsDir)

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'zh-CN',
  lastUpdated: true,
  srcExclude: ['drafts/**', '.atlas-maintenance/**', 'README.md', '**/AGENTS.md', 'linsmagic/tutorials/**'],
  title: "YLG 文档",
  description: "YLG 烟翎阁 Minecraft 原版生存服务器官方文档：入服教程、服务器规则、玩法与经济系统、账号与皮肤站、常见问题",
  transformPageData(pageData) {
    if (pageData.relativePath.startsWith('linsmagic/')) return
    if (pageData.relativePath === 'index.md') {
      pageData.title = 'YLG 烟翎阁 Minecraft 原版生存服务器官方文档'
      pageData.titleTemplate = false
      return
    }
    pageData.titleTemplate = ':title | YLG 烟翎阁 Minecraft 服务器文档'
    if (!pageData.frontmatter.description) {
      pageData.description = pageDescription(path.join(docsDir, pageData.relativePath), pageData.title)
    }
  },
  sitemap: {
    hostname: 'https://docs.ylg.net.cn',
    transformItems: (items) => items.filter((item) => !item.url.startsWith('linsmagic/'))
  },
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['script', { type: 'application/ld+json' }, JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://docs.ylg.net.cn/#website',
      url: 'https://docs.ylg.net.cn/',
      name: 'YLG 烟翎阁文档',
      description: 'YLG 烟翎阁 Minecraft 原版生存服务器官方文档',
      inLanguage: 'zh-CN',
      publisher: { '@id': 'https://www.ylg.net.cn/#org' },
      isPartOf: { '@id': 'https://www.ylg.net.cn/#website' }
    })],
    ['link', { rel: 'stylesheet', href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css' }]
  ],
  themeConfig: {
    wordCounts,
    commitActivity,
    //Moe-Counter
    counterUrl: 'https://count.ylg.net.cn/get/@ylg-docs?theme=rule34',
    // Algolia DocSearch（apiKey 是只读的搜索密钥，可以公开）
    search: {
      provider: 'algolia',
      options: {
        appId: 'ZALX2ETUI6',
        apiKey: '779d413e7c230441e1d2d00e59d07ab0',
        indexName: 'YLG Documents',
        placeholder: '搜索文档',
        askAi: {
          assistantId: '947ac40e-4a75-49a6-aca2-e8da7507418b',
          agentStudio: true,
          sidePanel: {
            button: {
              translations: {
                buttonAriaLabel: '询问 AI'
              }
            },
            panel: {
              variant: 'floating',
              side: 'right',
              width: '360px',
              expandedWidth: '580px',
              suggestedQuestions: true,
              translations: {
                header: {
                  title: 'YLG 文档助手',
                  conversationHistoryTitle: '历史对话',
                  newConversationText: '开始新对话',
                  viewConversationHistoryText: '查看历史对话'
                },
                newConversationScreen: {
                  titleText: '有什么可以帮你的？',
                  introductionText: '我会检索 YLG 文档，帮你快速找到入服、账号、玩法和插件相关的说明。'
                },
                promptForm: {
                  promptPlaceholderText: '输入你的问题…',
                  promptAnsweringText: '正在回答…',
                  promptAskAnotherQuestionText: '继续提问…',
                  promptDisclaimerText: '答案由 AI 生成，可能出错，请以文档为准。',
                  promptLabelText: '提问',
                  promptAriaLabelText: '向文档助手提问'
                }
              }
            }
          }
        },
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            searchBox: {
              clearButtonTitle: '清除查询条件',
              clearButtonAriaLabel: '清除查询条件',
              closeButtonText: '关闭',
              closeButtonAriaLabel: '关闭',
              placeholderText: '搜索文档',
              searchInputLabel: '搜索'
            },
            startScreen: {
              recentSearchesTitle: '搜索历史',
              noRecentSearchesText: '没有搜索历史',
              saveRecentSearchButtonTitle: '保存至搜索历史',
              removeRecentSearchButtonTitle: '从搜索历史中移除',
              favoriteSearchesTitle: '收藏',
              removeFavoriteSearchButtonTitle: '从收藏中移除'
            },
            errorScreen: {
              titleText: '无法获取结果',
              helpText: '你可能需要检查你的网络连接'
            },
            noResultsScreen: {
              noResultsText: '无法找到相关结果',
              suggestedQueryText: '你可以尝试查询',
              reportMissingResultsText: '你认为该查询应该有结果？',
              reportMissingResultsLinkText: '点击反馈'
            },
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '回车键',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '上箭头',
              navigateDownKeyAriaLabel: '下箭头',
              closeText: '关闭',
              closeKeyAriaLabel: 'Esc 键',
              poweredByText: '搜索提供者'
            }
          }
        }
      }
    },
    // https://vitepress.dev/reference/default-theme-config
    footer: {
      copyright: 'Copyright © 2026 ylg.net.cn All Rights Reserved.',
      message: '<a href="https://www.ylg.net.cn/terms" target="_blank" rel="noopener">用户协议</a> · <a href="https://www.ylg.net.cn/privacy" target="_blank" rel="noopener">隐私政策</a>',
    },
    // 时间取自 git 提交记录
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short',
        forceLocale: true
      }
    },
    editLink: {
      pattern: 'https://github.com/qwertfxzcvb/ylgdocs/edit/master/:path',
      text: '在 GitHub 上编辑此页'
    },
    // 默认主题自带的界面文案
    outline: {
      label: '页面导航'
    },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    skipToContentLabel: '跳转到内容',
    notFound: {
      title: '页面未找到',
      quote: '你要找的页面可能被移动、删除了，或者从来就不存在。',
      linkLabel: '返回首页',
      linkText: '带我回首页'
    },
    nav: [
      { text: '主页', link: '/' },
      { text: '教程', link: '/homepage' },
      { text: '更新日志', link: '/changelog' },
      { text: '常见问题', link: '/guide/faq' },
      { text: '官网', link: 'https://www.ylg.net.cn/' }
    ],

    sidebar: [
      {
        text: '服务器教程',
        items: [
          { text: '首页', link: '/homepage' },
        ]
      },
      {
        text: '新手指南',
        collapsed: true,
        items: [
          { text: '入服教程', link: '/guide/join' },
          { text: '服务器菜单', link: '/guide/menu' },
          { text: '服务器规则', link: '/guide/rules' },
          { text: '客户端推荐', link: '/guide/client' },
          {
            text: '推荐 MOD',
            collapsed: true,
            items: [
              { text: 'Replay Mod', link: '/guide/suggestedmods/replaymod' },
              { text: 'Simple Voice Chat', link: '/guide/suggestedmods/simplevoicechat' },
            ]
          },
        ]
      },
      {
        text: '官网与社区',
        collapsed: true,
        items: [
          { text: '官网入门', link: '/guide/website' },
          { text: '个人中心', link: '/website/profile' },
          { text: '玩家社区', link: '/website/forum' },
          { text: '消息中心', link: '/website/messages' },
          { text: '问题反馈', link: '/website/feedback' },
          { text: '处罚记录与申诉', link: '/website/bans' },
          { text: '皮肤站', link: '/guide/skin' },
        ]
      },
      {
        text: '游戏账号',
        collapsed: true,
        items: [
          { text: '游戏内注册与登录', link: '/account/register' },
          { text: '重置密码', link: '/account/resetpassword' },
          { text: '绑定QQ', link: '/account/bindqq' },
        ]
      },
      {
        text: '基础玩法',
        collapsed: true,
        items: [
          { text: '设置家', link: '/gameplay/home' },
          { text: '创建领地', link: '/gameplay/claim' },
          { text: '个人仓库', link: '/gameplay/inventory' },
          { text: '每日签到', link: '/gameplay/signin' },
          { text: '传送', link: '/gameplay/teleport' },
          { text: '地标传送', link: '/gameplay/landmark' },
          { text: '公益性领地', link: '/gameplay/residence' },
          { text: '技能系统', link: '/gameplay/ylgmmo' },
          { text: '视距调节', link: '/gameplay/chunk' },
        ]
      },
      {
        text: '社交与功能',
        collapsed: true,
        items: [
          { text: '公会', link: '/socialfeatures/guild' },
          { text: '坐姿动作', link: '/socialfeatures/gsit' },
          { text: '展示物品', link: '/socialfeatures/showcase' },
          { text: '音乐播放器', link: '/socialfeatures/music' },
        ]
      },
      {
        text: '服务器机制',
        collapsed: true,
        items: [
          { text: '方块记录与回档', link: '/servermechanics/coreprotect' },
          { text: '背包回档', link: '/servermechanics/inventoryrollback' },
          { text: '红石与刷怪', link: '/servermechanics/redstone' },
          { text: '死亡惩罚', link: '/servermechanics/deathpenalty' },
          { text: '掉落物清理与垃圾桶', link: '/servermechanics/cleaner' },
        ]
      },
      {
        text: '经济系统',
        collapsed: true,
        items: [
          { text: '获取金币', link: '/economy/earning' },
          { text: '银行', link: '/economy/bank' },
          // { text: '系统商店', link: '/economy/shop' },
          { text: '箱子商店', link: '/economy/chestshop' },
          { text: '市场交易', link: '/economy/market' },
          { text: '交易所', link: '/economy/exchange' },
          { text: '捐赠教程', link: '/economy/donation' },
        ]
      },
      {
        text: '魔法插件',
        collapsed: true,
        items: [
          { text: '首页', link: '/linsmagic/home' },
		  ...atlasSidebar,
        ]
      },
      {
        text: '其他',
        collapsed: true,
        items: [
          { text: 'QQ小技巧', link: '/tips/qq-settings' },
          { text: '常见问题', link: '/guide/faq' },
          { text: '更新日志', link: '/changelog' },
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/qwertfxzcvb/ylgdocs' }
    ]
    // wordCounts / commitActivity 是自定义字段，DefaultTheme.Config 里没有声明
  } as DefaultTheme.Config
})
