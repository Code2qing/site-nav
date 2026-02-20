window.SITE_HUB_CONFIG = {
  meta: {
    title: "Noah 的数字任意门 🚀", 
    subtitle: "统一管理我的个人站点、工具和内容平台",
    ownerBadge: "QINGJL HUB",
    footer: "纯前端实现。配置文件：config/sites.config.js。支持 file:// 直接打开。"
  },
  preferences: {
    openInNewTab: true,
    showRecentCount: 8,
    performanceMode: "eco",
    enableParticles: true,
    enableBackgroundMotion: true,
    enableCardTilt: true
  },
  sections: [
    {
      id: "content",
      title: "内容与博客",
      accent: "#ff6f61",
      links: [
        {
          id: "blog-main",
          name: "个人博客",
          url: "https://example.com/blog",
          description: "技术文章与实践记录",
          icon: "✍️",
          tags: ["博客", "技术", "文章"]
        },
        {
          id: "notes",
          name: "知识笔记",
          url: "https://example.com/notes",
          description: "沉淀碎片化知识",
          icon: "🧠",
          tags: ["笔记", "知识库"]
        }
      ]
    },
    {
      id: "products",
      title: "产品与服务",
      accent: "#00a878",
      links: [
        {
          id: "main-site",
          name: "主站",
          url: "https://example.com",
          description: "个人品牌与服务入口",
          icon: "🌐",
          tags: ["主站", "品牌"]
        },
        {
          id: "portfolio",
          name: "作品集",
          url: "https://example.com/works",
          description: "项目案例与落地成果",
          icon: "🧩",
          tags: ["作品", "案例"]
        },
        {
          id: "status",
          name: "服务状态页",
          url: "https://status.example.com",
          description: "服务可用性与公告",
          icon: "📡",
          tags: ["监控", "状态"]
        }
      ]
    },
    {
      id: "community",
      title: "社区与社媒",
      accent: "#2f6fed",
      links: [
        {
          id: "github",
          name: "GitHub",
          url: "https://github.com/example",
          description: "开源项目与代码仓库",
          icon: "🐙",
          tags: ["开源", "代码"]
        },
        {
          id: "x",
          name: "X / Twitter",
          url: "https://x.com/example",
          description: "动态更新与观点输出",
          icon: "🛰️",
          tags: ["社媒", "动态"]
        }
      ]
    },
    {
      id: "tools",
      title: "常用工具",
      accent: "#8b5cf6",
      links: [
        {
          id: "analytics",
          name: "数据看板",
          url: "https://example.com/analytics",
          description: "流量和行为分析总览",
          icon: "📊",
          tags: ["分析", "数据"]
        },
        {
          id: "admin",
          name: "后台管理",
          url: "https://example.com/admin",
          description: "统一管理后台入口",
          icon: "🛠️",
          tags: ["运维", "后台"]
        }
      ]
    }
  ]
};
