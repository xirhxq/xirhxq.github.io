// Public-facing content. English and Chinese records share one source.
window.siteContent = {
  "zh": {
    "skip": "跳到正文",
    "navResearch": "研究",
    "navField": "外场",
    "navOpenSource": "开源",
    "navPapers": "论文",
    "navCV": "履历",
    "displayName": "杨思远",
    "prismBridgeLabel": "从真实海域到拓扑蓝图",
    "scrollCue": "向下浏览",
    "videoTogglePause": "暂停视频",
    "videoTogglePlay": "播放视频",
    "manifestoLine1": "安全",
    "manifestoLine2": "集群",
    "manifestoLine3": "飞行。",
    "manifestoBio": "北京理工大学博士研究生，导师何绍溟教授。研究聚焦无卫星导航环境下的无人机集群搜索、安全控制与空海协同系统。",
    "manifestoLink": "浏览研究主线",
    "researchTitle": "四个递进问题。",
    "plateModePlate": "图版",
    "plateModeSim": "概念仿真",
    "sandboxTitle": "亲自试一试。",
    "sandboxSub": "拖动或增删海岸凸多边形边界顶点，设置岸基站数量与各连续区间 Ladder 梯队架次，拖动无人机初位并实时运行。",
    "sandboxUndo": "撤销",
    "sandboxReset": "重置",
    "ctrlBases": "岸基站",
    "ctrlLayout": "快捷配比",
    "layoutSplit": "双侧分链",
    "layoutSingle": "单链深入",
    "layoutSpread": "均衡铺开",
    "baysTitle": "连续基站区间梯队（Ladder）",
    "ctrlRange": "探测距",
    "ctrlFov": "前向张角",
    "ctrlPolicy": "策略",
    "modeAdaptive": "自适应重构",
    "modeFixed": "固定队形",
    "ctrlSpeed": "倍速",
    "lgBeacon": "岸基信标",
    "lgUav": "航向搜索机",
    "lgAux": "第三参考",
    "lgGrid": "15m 细格",
    "btnAutoFix": "一键修正",
    "zoomFit": "适配",
    "hudCov": "搜索覆盖率",
    "hudTime": "耗时",
    "hudTopo": "拓扑配比",
    "hudSigma": "最大误差",
    "hudHandover": "参考交接",
    "hudCurve": "覆盖曲线",
    "fieldTitle": "真实外场。",
    "filmBeyondTitle": "海岸之外",
    "filmBeyondCaption": "三维概念短片，1 分 17 秒",
    "filmUgdmsTitle": "海上集群能搜多远？",
    "filmUgdmsCaption": "三维仿真短片，英文旁白，2 分 20 秒",
    "filmTitle": "通向安全集群的四步研究",
    "filmCaption": "全英文旁白研究短片，7 分钟",
    "craftHollow": "视觉表达与",
    "craftSolid": "软件工程",
    "craftIntro": "从科研原理图、全英文学术报告到可复现飞行软件框架。",
    "ossTitle": "开源工具与算法。",
    "ossIntro": "从统一集群控制内核、仿真交付框架到科研出图工具，全部开源维护。",
    "fleetStripTitle": "真实透视机库货架",
    "fleetStripHint": "按真实物理尺寸与 Z 轴透视排布（13 款全量 Studio 3D 模型），悬浮高亮、点击虚化放大 360° 检视",
    "modelHint": "拖拽旋转，滚轮缩放。",
    "modelPendingNote": "该机型 3D 模型正在批量生成中，当前展示实拍或仿真参考图。",
    "modelClose": "关闭",
    "modelPrev": "上一架",
    "modelNext": "下一架",
    "papersTitle": "论文与预印本",
    "pubFilterAll": "全部",
    "pubFilterFirst": "第一作者",
    "pubFilterJournal": "期刊",
    "pubFilterConference": "会议",
    "pubFilterPreprint": "预印本",
    "aboutTitle": "简介",
    "aboutLead": "连接控制理论与真实无人系统。",
    "aboutBody": "我在北京理工大学空天科学与技术学院攻读航空宇航科学与技术博士学位，导师为<a href=\"https://shaomingbit.github.io\" target=\"_blank\" rel=\"noopener noreferrer\">何绍溟教授</a>，所在团队为林德福教授领导的飞鹰队。过去六年，我将控制障碍函数与分布式优化部署到十余型旋翼、固定翼及空海协同系统。",
    "profileScholar": "Google Scholar",
    "profileCode": "GitHub",
    "profileEmail": "siyuan.yang@bit.edu.cn",
    "educationTitle": "教育背景",
    "experienceTitle": "项目经历",
    "honorsTitle": "荣誉奖项",
    "practiceTitle": "技术能力",
    "contactTitle": "保持联系。",
    "backTop": "回到顶部",
    "pauseMotion": "暂停动效",
    "resumeMotion": "继续动效",
    "citationTitle": "引用格式",
    "copyBibtex": "复制 BibTeX",
    "copied": "已复制。",
    "copyFailed": "请手动选中上方文字复制。",
    "lightboxClose": "关闭",
    "lightboxPrev": "上一张",
    "lightboxNext": "下一张"
  },
  "stages": [
    {
      "id": "coupling",
      "num": "01",
      "mark": "mark-coupling",
      "name": { "en": "Coupling", "zh": "耦合" },
      "question": {
        "en": "Which constraints act together?",
        "zh": "哪些约束必须协同求解？"
      },
      "headline": {
        "en": "Coverage, localization, and energy in one loop.",
        "zh": "搜索覆盖、相对定位与续航充电的统一控制。"
      },
      "venue": {
        "en": "IEEE TAES 2024",
        "zh": "IEEE TAES 2024"
      },
      "summary": {
        "en": "Searching without satellite navigation forces dispersion against communication range and battery life. One distributed quadratic program keeps safety separation, multi-hop ranging links, and return-to-charge behavior coherent.",
        "zh": "无卫星导航海域的分散搜索直接受限于通信测距距离与电池续航。分布式二次规划将避碰、多跳定位链路与返航充电统一在同一个控制回路中。"
      },
      "metrics": [
        { "value": "14 + 3", "label": { "en": "Offshore swarm search", "zh": "离岸集群搜索" } },
        { "value": "< 30 s", "label": { "en": "Outdoor 3 + 3 flight test", "zh": "外场实飞验证" } },
        { "value": "850 m", "label": { "en": "Multi-hop ranging chain", "zh": "多跳测距链路上限" } }
      ],
      "visualType": "image",
      "image": "assets/plate-coupling.webp",
      "imageWidth": 1280,
      "imageHeight": 800,
      "imageAlt": {
        "en": "Stylized quadrotor with calibrated compass reticle rings on a white architectural drafting grid",
        "zh": "白色制图网格上的多旋翼飞行器与刻度罗盘旋翼环三维图版"
      },
      "links": [
        { "label": { "en": "Paper", "zh": "论文" }, "url": "https://doi.org/10.1109/TAES.2024.3362764", "icon": "external-link" }
      ]
    },
    {
      "id": "uncertainty",
      "num": "02",
      "mark": "mark-uncertainty",
      "name": { "en": "Uncertainty", "zh": "不确定性" },
      "question": {
        "en": "How much margin does error need?",
        "zh": "定位误差需要多大安全裕度？"
      },
      "headline": {
        "en": "Position covariance enters every barrier.",
        "zh": "将级联定位协方差直接纳入安全与感知边界。"
      },
      "venue": {
        "en": "arXiv:2610.34873",
        "zh": "arXiv:2610.34873"
      },
      "summary": {
        "en": "Mobile relays accumulate correlated positioning error offshore. Distance-based covariance intersection tracks uncertainty online and tightens collision, ranging, and forward-sensing limits.",
        "zh": "移动中继节点会沿拓扑链传递并放大相关误差。基于距离的分裂协方差交叉融合实时追踪不确定度，同步收紧避碰、测距和前向视场边界。"
      },
      "metrics": [
        { "value": "0.45 m", "label": { "en": "14-UAV localization RMSE", "zh": "14 机定位均方根误差" } },
        { "value": "< 4.2 ms", "label": { "en": "Onboard Orin NX cycle", "zh": "机载 Orin NX 单步耗时" } },
        { "value": "21 / 21", "label": { "en": "Gazebo flights, zero breaches", "zh": "扰动仿真全过且零越界" } }
      ],
      "visualType": "image",
      "image": "assets/plate-uncertainty.webp",
      "imageWidth": 1280,
      "imageHeight": 800,
      "imageAlt": {
        "en": "Translucent cerulean 3D Gaussian uncertainty dome sliced by a magenta confidence contour beneath an orange core sphere",
        "zh": "半透明青蓝色三维高斯不确定性曲面、品红置信截线与橙色核心球体"
      },
      "links": [
        { "label": { "en": "Preprint", "zh": "预印本" }, "url": "https://arxiv.org/abs/2610.34873", "icon": "external-link" },
        { "label": { "en": "C++ Code", "zh": "C++ 源码" }, "url": "https://github.com/xirhxq/cbf/tree/ugdms-cbf", "icon": "code-xml" },
        { "label": { "en": "ROS 2 Stack", "zh": "ROS 2 代码" }, "url": "https://github.com/xirhxq/cbf-ros2/tree/ugdms-cbf", "icon": "terminal" }
      ]
    },
    {
      "id": "feasibility",
      "num": "03",
      "mark": "mark-feasibility",
      "name": { "en": "Feasibility", "zh": "可行性" },
      "question": {
        "en": "Is there a common input?",
        "zh": "有限输入下是否仍存在公共解？"
      },
      "headline": {
        "en": "Signed margin feedback before solver lockup.",
        "zh": "在二次规划锁死前基于联合余量主动调节指令。"
      },
      "venue": {
        "en": "IEEE ROBIO 2026 (Accepted)",
        "zh": "IEEE ROBIO 2026（已录用）"
      },
      "summary": {
        "en": "Under bounded acceleration, individually valid second-order barriers can collide into an empty set. A signed max-min feasibility margin steers task commands early while keeping every safety constraint intact.",
        "zh": "在有限加速度输入下，各自可行的二阶安全约束也可能交集为空。有符号联合可行余量可在不可行发生前平滑调节任务指令。"
      },
      "metrics": [
        { "value": "20 / 20", "label": { "en": "Critical starts solved", "zh": "临界初态全部完赛" } },
        { "value": "+1.462", "label": { "en": "Preserved next-step margin", "zh": "保留单步正余量 (m/s²)" } },
        { "value": "31.0 s", "label": { "en": "Intervention before 32 s lock", "zh": "32 s 锁死前提前介入" } }
      ],
      "visualType": "image",
      "image": "assets/plate-feasibility.webp",
      "imageWidth": 1280,
      "imageHeight": 800,
      "imageAlt": {
        "en": "Stacked pink and violet translucent 3D glass barrier plates with a polygonal feasible window and orange trajectory bundle",
        "zh": "层叠粉紫半透明三维玻璃障碍板、多边形可行窗口与橙色轨迹束"
      },
      "links": [
        { "label": { "en": "Paper", "zh": "论文" }, "url": "https://arxiv.org/abs/2610.16978", "icon": "external-link" },
        { "label": { "en": "Code", "zh": "源码" }, "url": "https://github.com/xirhxq/cbf/tree/robio2026-preventive-regulation", "icon": "code-xml" }
      ]
    },
    {
      "id": "reconfiguration",
      "num": "04",
      "mark": "mark-reconfiguration",
      "name": { "en": "Reconfiguration", "zh": "构型重构" },
      "question": {
        "en": "How can the formation change?",
        "zh": "集群如何在飞行中安全换形？"
      },
      "headline": {
        "en": "Pipelined formation changes under localization limits.",
        "zh": "定位约束下的零碰撞流水线编队重构。"
      },
      "venue": {
        "en": "Doctoral Thesis Research",
        "zh": "博士学位论文主线"
      },
      "summary": {
        "en": "Coastal domains shift from deep offshore reaches to wide shallow belts. Acute triangulation spines, three-reference handovers, and stationary-parent pipelining let swarms split or merge smoothly in linear time.",
        "zh": "不同海域名需要匹配不同拓扑。结合锐角三角剖分双脊柱、三参考交接与静止父节点流水线，集群可在不失锁的条件下以线性时间完成分裂与合并。"
      },
      "metrics": [
        { "value": "Θ(N)", "label": { "en": "Linear-time pipelining", "zh": "线性时间流水线扩展" } },
        { "value": "100%", "label": { "en": "Stationary parents in handover", "zh": "转场期间参考节点静止率" } },
        { "value": "5.3–6.2×", "label": { "en": "Lower link bandwidth", "zh": "通信带宽压缩倍率" } }
      ],
      "visualType": "image",
      "image": "assets/plate-reconfiguration.webp",
      "imageWidth": 1280,
      "imageHeight": 800,
      "imageAlt": {
        "en": "Glossy numbered swarm orbs linked by translucent blue, mint, and amber 3D glass handover ribbons with compass reticles",
        "zh": "带刻度罗盘环的编号集群球体与蓝、薄荷绿、琥珀色三维玻璃重构链路"
      },
      "links": [
        { "label": { "en": "Code", "zh": "开源实现" }, "url": "https://github.com/xirhxq/cbf/tree/formation-reconfiguration", "icon": "code-xml" }
      ]
    }
  ],
  "field": {
    "wide": {
      "image": "assets/mbzirc-coastal.webp",
      "imageWidth": 1600,
      "imageHeight": 1600,
      "imageAlt": {
        "en": "Two autonomous multirotor UAVs and coastal communication masts staged at sunset during maritime trials",
        "zh": "海边外场测试现场：两架自主多旋翼无人机与岸基通信测距桅杆阵列"
      },
      "title": { "en": "AUSLUN Air–Sea Maritime Search", "zh": "AUSLUN 空海协同搜索与导航" },
      "meta": { "en": "3rd Place Globally, MBZIRC 2023", "zh": "MBZIRC 2023 全球第三名" },
      "summary": {
        "en": "A hovering UAV with a zoom gimbal pod acts as a coastal sensing and navigation anchor for an unmanned surface vehicle without GNSS.",
        "zh": "沿岸悬停无人机通过变焦光电吊舱搜索目标船只，并在无卫星导航条件下实时导引无人艇抵近。"
      },
      "airframes": ["dji-m300", "dji-m210", "uav-20", "uav-04"],
      "links": [
        { "label": { "en": "Preprint", "zh": "论文" }, "url": "https://arxiv.org/abs/2606.29875", "icon": "external-link" },
        { "label": { "en": "Sea Trial Video", "zh": "外场视频" }, "url": "https://youtu.be/S-5RkJs35JI", "icon": "video" }
      ]
    },
    "diptych": [
      {
        "image": "assets/fly-eagle-fleet.webp",
        "imageWidth": 1600,
        "imageHeight": 1121,
        "imageAlt": {
          "en": "Lineup of Team Fly Eagle multirotor UAVs at dusk",
          "zh": "黄昏时刻列阵的飞鹰队多旋翼无人机集群"
        },
        "title": { "en": "Swarm Fleets", "zh": "多机协同编队" },
        "summary": {
          "en": "14-UAV Ignition simulation, AmovLab P450/P230 outdoor CBF ranging trials, 10-UAV sequential docking, and indoor micro-swarm demos.",
          "zh": "覆盖 14 机海上仿真、阿木 P450 / P230 室外测距实飞、10 机“空中握手”编队对接与室内微集群演示。"
        },
        "airframes": ["dji-m300", "dji-m210", "amov-p450", "amov-p230", "dji-f450", "robomaster-tt", "sim-ignition", "sim-iris"]
      },
      {
        "image": "assets/exp/uav20-flight.webp",
        "imageWidth": 1200,
        "imageHeight": 675,
        "imageAlt": {
          "en": "In-House UAV 20 heavy-lift coaxial octocopter hovering over the coastal test pad",
          "zh": "自研 20 号机共轴八旋翼在海边起降场悬停实飞"
        },
        "title": { "en": "Custom Airframes", "zh": "自研无人机平台" },
        "summary": {
          "en": "Three custom Xiangyi-autopilot airframes: heavy-lift coaxial X8 In-House UAV 20, vehicle-recovery and Challenge Cup UAV 5, and compact Xinhua Zhifei UAV 4.",
          "zh": "三型自研翔仪飞控平台：共轴八旋翼大载重自研 20 号机、车载回收与挑战杯反制自研 5 号机，以及鑫华智飞小四轴自研 4 号机。"
        },
        "airframes": ["uav-20", "uav-05", "uav-04"]
      }
    ],
    "offset": {
      "image": "assets/fixed-wing-flight.webp",
      "imageWidth": 1600,
      "imageHeight": 900,
      "imageAlt": {
        "en": "Fixed-wing VTOL aircraft in autonomous flight against clouds",
        "zh": "复合翼固定翼无人机自主飞行实拍"
      },
      "title": { "en": "Fixed-Wing Guidance", "zh": "固定翼捷联制导" },
      "summary": {
        "en": "International research collaboration with TII (UAE), building a reusable PX4 and ROS 2 flight stack for GNSS-denied terminal guidance.",
        "zh": "与阿联酋技术创新研究院（TII）联合开展无卫星导航固定翼制导研究，主导 PX4 与 ROS 2 软件交付框架。"
      },
      "airframes": ["sky-fury", "sim-fixedwing"],
      "links": [
        { "label": { "en": "Preprint", "zh": "预印本" }, "url": "https://arxiv.org/abs/2602.23821", "icon": "external-link" }
      ]
    }
  },
  "craft": [
    {
      "num": "01",
      "title": { "en": "Keynote Design", "zh": "学术报告与视觉叙事" },
      "description": {
        "en": "Signal Blue and Obsidian slide systems built around mathematical clarity and original chapter geometry.",
        "zh": "以高反差信号蓝与玄黑视觉体系呈现复杂控制理论、矢量公式与实验证据。"
      },
      "mediaType": "slides",
      "slides": [
        {
          "src": "assets/slides/cbf-01-cover.webp",
          "alt": { "en": "Doctoral research talk cover slide", "zh": "博士研究英文报告封面页" },
          "caption": { "en": "Research Talk Cover", "zh": "研究报告封面" }
        },
        {
          "src": "assets/slides/cbf-03-map.webp",
          "alt": { "en": "Four research questions with original chapter marks", "zh": "四个研究问题与几何徽标总览" },
          "caption": { "en": "Four-Chapter Map", "zh": "四阶段问题映射" }
        },
        {
          "src": "assets/slides/cbf-06-coupling.webp",
          "alt": { "en": "Coupling chapter divider", "zh": "耦合章节玄黑分隔页" },
          "caption": { "en": "Chapter Divider", "zh": "玄黑章节分隔页" }
        }
      ]
    },
    {
      "num": "02",
      "title": { "en": "Flight Software", "zh": "标准化飞行软件工程" },
      "description": {
        "en": "Decoupled parameters, C++ safety filters, Git workflows, and Docker packaging for field handoff.",
        "zh": "参数解耦、C++ 实时安全滤波、自动化脚本与 Docker 容器化外场交付。"
      },
      "mediaType": "code",
      "codeTitle": "autonomy_filter.hpp",
      "codeSnippet": "{\n  \"control_dt_s\": 0.10,\n  \"safe_sep_m\": 10.0,\n  \"ranging_m\": 850.0,\n  \"stack\": \"PX4 + ROS 2\"\n}\n\nauto gamma = solver.margin(state, u_box);\nauto u_cmd = solver.filter(u_nom, sci_r);",
      "slides": [
        {
          "src": "assets/slides/s0117-01-cover.webp",
          "alt": { "en": "Frosted cyan-slate cover slide for flight software standards", "zh": "青灰颗粒磨砂工程报告封面" },
          "caption": { "en": "Frosted Editorial Cover", "zh": "青灰磨砂封面" }
        },
        {
          "src": "assets/slides/s0117-02-outline.webp",
          "alt": { "en": "Five-column hollow numeral outline slide", "zh": "镂空数字五栏目录页" },
          "caption": { "en": "Architecture Grid", "zh": "细线分栏目录" }
        },
        {
          "src": "assets/slides/s0117-08-params.webp",
          "alt": { "en": "Parameterization slide with dark code cards", "zh": "参数解耦深色代码卡片页" },
          "caption": { "en": "Parameter Separation", "zh": "参数解耦示意" }
        }
      ],
      "links": [
        { "label": { "en": "GitHub", "zh": "源码仓库" }, "url": "https://github.com/xirhxq/cbf-ros2/tree/ugdms-cbf", "icon": "code-xml" }
      ]
    },
    {
      "num": "03",
      "title": { "en": "System Integration", "zh": "系统联调与外场演示" },
      "description": {
        "en": "Visual target recognition, datalink latency audits, and indoor-to-offshore closed-loop validation.",
        "zh": "从视觉船只检测、图传链路实测到室内外半实物闭环的完整工程验证。"
      },
      "mediaType": "slides",
      "slides": [
        {
          "src": "assets/slides/oct-10-title.webp",
          "alt": { "en": "Maritime UAV inspection chapter cover", "zh": "海上无人机巡检章节页" },
          "caption": { "en": "Maritime Inspection", "zh": "海上巡检章节" }
        },
        {
          "src": "assets/slides/oct-16-detection.webp",
          "alt": { "en": "Target vessel detection and comparison pipeline", "zh": "目标船只检测与特征比对流水线" },
          "caption": { "en": "Vessel Detection Pipeline", "zh": "目标检测架构" }
        },
        {
          "src": "assets/slides/oct-18-indoor.webp",
          "alt": { "en": "Indoor flight and datalink latency test grid", "zh": "图传延迟与室内联调四宫格" },
          "caption": { "en": "Datalink & Flight Grid", "zh": "联调测试拼版" }
        }
      ],
      "links": [
        { "label": { "en": "Field Demo", "zh": "外场视频" }, "url": "https://youtu.be/S-5RkJs35JI", "icon": "video" }
      ]
    }
  ],
  "publications": [
    {
      "year": "2026",
      "type": "preprint",
      "role": "first",
      "title": "Localization-Uncertainty-Aware UAV Swarm Search for GNSS-Denied Maritime Surveillance",
      "authors": ["Siyuan Yang", "Junning Lyu", "Xiaoyu He", "Lakmal Seneviratne", "Shaoming He"],
      "venue": "arXiv:2610.34873",
      "venueZh": "arXiv:2610.34873",
      "url": "https://arxiv.org/abs/2610.34873",
      "codeUrl": "https://github.com/xirhxq/cbf/tree/ugdms-cbf",
      "bibtex": "@misc{yang2026localization,\n  title = {Localization-Uncertainty-Aware UAV Swarm Search for GNSS-Denied Maritime Surveillance},\n  author = {Yang, Siyuan and Lyu, Junning and He, Xiaoyu and Seneviratne, Lakmal and He, Shaoming},\n  year = {2026},\n  eprint = {2610.34873},\n  archivePrefix = {arXiv},\n  primaryClass = {cs.RO},\n  url = {https://arxiv.org/abs/2610.34873}\n}"
    },
    {
      "year": "2026",
      "type": "conference",
      "role": "first",
      "title": "Joint-Feasibility Margin Feedback for Bounded-Input Second-Order Control Barrier Functions",
      "authors": ["Siyuan Yang", "Shaoming He"],
      "venue": "IEEE ROBIO 2026 (Accepted), arXiv:2610.16978",
      "venueZh": "IEEE ROBIO 2026（已录用），arXiv:2610.16978",
      "url": "https://arxiv.org/abs/2610.16978",
      "codeUrl": "https://github.com/xirhxq/cbf/tree/robio2026-preventive-regulation",
      "bibtex": "@misc{yang2026jointfeasibility,\n  title = {Joint-Feasibility Margin Feedback for Bounded-Input Second-Order Control Barrier Functions},\n  author = {Yang, Siyuan and He, Shaoming},\n  year = {2026},\n  eprint = {2610.16978},\n  archivePrefix = {arXiv},\n  primaryClass = {cs.RO},\n  url = {https://arxiv.org/abs/2610.16978}\n}"
    },
    {
      "year": "2026",
      "type": "journal",
      "role": "coauthor",
      "title": "Drone carrier: An integrated unmanned surface vehicle for autonomous inspection and intervention in GNSS-denied maritime environment",
      "authors": ["Yihao Dong", "Muhayy Ud Din", "Francesco Lagala", "Hailiang Kuang", "Jianjun Sun", "Siyuan Yang", "Irfan Hussain", "Shaoming He"],
      "venue": "Journal of Ocean Engineering and Science, 11(4), 1271–1286",
      "venueZh": "Journal of Ocean Engineering and Science, 11(4), 1271–1286",
      "url": "https://doi.org/10.1016/j.joes.2026.02.002",
      "bibtex": "@article{dong2026dronecarrier,\n  title = {Drone carrier: An integrated unmanned surface vehicle for autonomous inspection and intervention in GNSS-denied maritime environment},\n  author = {Dong, Yihao and Ud Din, Muhayy and Lagala, Francesco and Kuang, Hailiang and Sun, Jianjun and Yang, Siyuan and Hussain, Irfan and He, Shaoming},\n  journal = {Journal of Ocean Engineering and Science},\n  year = {2026},\n  volume = {11},\n  number = {4},\n  pages = {1271--1286},\n  doi = {10.1016/j.joes.2026.02.002}\n}"
    },
    {
      "year": "2026",
      "type": "preprint",
      "role": "first",
      "title": "AUSLUN: A Fixed-Hover UAV–USV System for GNSS-Denied Maritime Search and Navigation",
      "authors": ["Siyuan Yang", "Zikai Jia", "Hailiang Kuang", "Xiaoyu He", "Qizhi Guo", "Yihao Dong", "Shaoming He"],
      "venue": "arXiv:2606.29875",
      "venueZh": "arXiv:2606.29875",
      "url": "https://arxiv.org/abs/2606.29875",
      "videoUrl": "https://youtu.be/S-5RkJs35JI",
      "bibtex": "@misc{yang2026auslun,\n  title = {AUSLUN: A Fixed-Hover UAV--USV System for GNSS-Denied Maritime Search and Navigation},\n  author = {Yang, Siyuan and Jia, Zikai and Kuang, Hailiang and He, Xiaoyu and Guo, Qizhi and Dong, Yihao and He, Shaoming},\n  year = {2026},\n  eprint = {2606.29875},\n  archivePrefix = {arXiv},\n  primaryClass = {cs.RO},\n  url = {https://arxiv.org/abs/2606.29875}\n}"
    },
    {
      "year": "2026",
      "type": "journal",
      "role": "second",
      "title": "Drift-Free 4DoF Pose Estimation for UAVs: Minimizing UWB Devices With IMU Integration",
      "authors": ["Junning Lyu", "Siyuan Yang", "Tao Song", "Shaoming He"],
      "venue": "IEEE Sensors Journal, 26(11), 17618–17633",
      "venueZh": "IEEE Sensors Journal, 26(11), 17618–17633",
      "url": "https://doi.org/10.1109/JSEN.2026.3686369",
      "bibtex": "@article{lyu2026driftfree,\n  title = {Drift-Free 4DoF Pose Estimation for UAVs: Minimizing UWB Devices With IMU Integration},\n  author = {Lyu, Junning and Yang, Siyuan and Song, Tao and He, Shaoming},\n  journal = {IEEE Sensors Journal},\n  year = {2026},\n  volume = {26},\n  number = {11},\n  pages = {17618--17633},\n  doi = {10.1109/JSEN.2026.3686369}\n}"
    },
    {
      "year": "2026",
      "type": "journal",
      "role": "coauthor",
      "title": "Prioritized Real-Time UAV-Based Vessel Detection for Efficient Maritime Search",
      "authors": ["Lyes Saad Saoud", "Zikai Jia", "Siyuan Yang", "Muhayy Ud Din", "Lakmal Seneviratne", "Shaoming He", "Irfan Hussain"],
      "venue": "Journal of Field Robotics, 43(2), 561–577",
      "venueZh": "Journal of Field Robotics, 43(2), 561–577",
      "url": "https://doi.org/10.1002/rob.70048",
      "bibtex": "@article{saadsaoud2026prioritized,\n  title = {Prioritized Real-Time UAV-Based Vessel Detection for Efficient Maritime Search},\n  author = {Saad Saoud, Lyes and Jia, Zikai and Yang, Siyuan and Ud Din, Muhayy and Seneviratne, Lakmal and He, Shaoming and Hussain, Irfan},\n  journal = {Journal of Field Robotics},\n  year = {2026},\n  volume = {43},\n  number = {2},\n  pages = {561--577},\n  doi = {10.1002/rob.70048}\n}"
    },
    {
      "year": "2026",
      "type": "preprint",
      "role": "second",
      "title": "Acceleration-Based Control of Fixed-Wing UAVs for Guidance Applications",
      "authors": ["Jixiang Wang", "Siyuan Yang", "Ziyi Wu", "Siqi Wei", "Ashay Wakode", "Agata Barcis", "Hung Nguyen", "Shaoming He"],
      "venue": "arXiv:2602.23821",
      "venueZh": "arXiv:2602.23821",
      "url": "https://arxiv.org/abs/2602.23821",
      "bibtex": "@misc{wang2026acceleration,\n  title = {Acceleration-Based Control of Fixed-Wing UAVs for Guidance Applications},\n  author = {Wang, Jixiang and Yang, Siyuan and Wu, Ziyi and Wei, Siqi and Wakode, Ashay and Barcis, Agata and Nguyen, Hung and He, Shaoming},\n  year = {2026},\n  eprint = {2602.23821},\n  archivePrefix = {arXiv},\n  primaryClass = {cs.RO},\n  url = {https://arxiv.org/abs/2602.23821}\n}"
    },
    {
      "year": "2025",
      "type": "journal",
      "role": "second",
      "title": "AMO-HEAD: Adaptive MARG-Only Heading Estimation for UAVs Under Magnetic Disturbances",
      "authors": ["Qizhi Guo", "Siyuan Yang", "Junning Lyu", "Jianjun Sun", "Defu Lin", "Shaoming He"],
      "venue": "IEEE Transactions on Instrumentation and Measurement",
      "venueZh": "IEEE Transactions on Instrumentation and Measurement",
      "url": "https://doi.org/10.1109/TIM.2025.3643051",
      "bibtex": "@article{guo2025amohead,\n  title = {AMO-HEAD: Adaptive MARG-Only Heading Estimation for UAVs Under Magnetic Disturbances},\n  author = {Guo, Qizhi and Yang, Siyuan and Lyu, Junning and Sun, Jianjun and Lin, Defu and He, Shaoming},\n  journal = {IEEE Transactions on Instrumentation and Measurement},\n  year = {2025},\n  doi = {10.1109/TIM.2025.3643051}\n}"
    },
    {
      "year": "2024",
      "type": "preprint",
      "role": "second",
      "title": "Long-Range Vision-Based UAV-assisted Localization for Unmanned Surface Vehicles",
      "authors": ["Waseem Akram", "Siyuan Yang", "Hailiang Kuang", "Xiaoyu He", "Muhayy Ud Din", "Yihao Dong", "Defu Lin", "Lakmal Seneviratne", "Shaoming He", "Irfan Hussain"],
      "venue": "arXiv:2408.11429",
      "venueZh": "arXiv:2408.11429",
      "url": "https://arxiv.org/abs/2408.11429",
      "bibtex": "@misc{akram2024longrange,\n  title = {Long-Range Vision-Based UAV-assisted Localization for Unmanned Surface Vehicles},\n  author = {Akram, Waseem and Yang, Siyuan and Kuang, Hailiang and He, Xiaoyu and Ud Din, Muhayy and Dong, Yihao and Lin, Defu and Seneviratne, Lakmal and He, Shaoming and Hussain, Irfan},\n  year = {2024},\n  eprint = {2408.11429},\n  archivePrefix = {arXiv},\n  primaryClass = {cs.RO},\n  url = {https://arxiv.org/abs/2408.11429}\n}"
    },
    {
      "year": "2024",
      "type": "journal",
      "role": "first",
      "title": "Aerial Swarm Search for GNSS-Denied Maritime Surveillance",
      "authors": ["Siyuan Yang", "Defu Lin", "Shaoming He", "Irfan Hussain", "Lakmal Seneviratne"],
      "venue": "IEEE Transactions on Aerospace and Electronic Systems, 60(3), 3442–3453",
      "venueZh": "IEEE Transactions on Aerospace and Electronic Systems, 60(3), 3442–3453",
      "url": "https://doi.org/10.1109/TAES.2024.3362764",
      "bibtex": "@article{yang2024aerial,\n  title = {Aerial Swarm Search for GNSS-Denied Maritime Surveillance},\n  author = {Yang, Siyuan and Lin, Defu and He, Shaoming and Hussain, Irfan and Seneviratne, Lakmal},\n  journal = {IEEE Transactions on Aerospace and Electronic Systems},\n  year = {2024},\n  volume = {60},\n  number = {3},\n  pages = {3442--3453},\n  doi = {10.1109/TAES.2024.3362764}\n}"
    },
    {
      "year": "2023",
      "type": "conference",
      "role": "first",
      "title": "Improved Consensus-Based Bundle Algorithm for Multi-to-Multi UAV Interception",
      "authors": ["Siyuan Yang", "Shaoming He", "Tao Song", "Jiang Wang"],
      "venue": "Advances in Guidance, Navigation and Control (ICGNC 2022), pp. 4522–4533",
      "venueZh": "Advances in Guidance, Navigation and Control (ICGNC 2022), 4522–4533 页",
      "url": "https://doi.org/10.1007/978-981-19-6613-2_439",
      "bibtex": "@inproceedings{yang2023improved,\n  title = {Improved Consensus-Based Bundle Algorithm for Multi-to-Multi UAV Interception},\n  author = {Yang, Siyuan and He, Shaoming and Song, Tao and Wang, Jiang},\n  booktitle = {Advances in Guidance, Navigation and Control},\n  series = {Lecture Notes in Electrical Engineering},\n  volume = {845},\n  year = {2023},\n  pages = {4522--4533},\n  publisher = {Springer},\n  doi = {10.1007/978-981-19-6613-2_439}\n}"
    }
  ],
  "opensource": {
    "flagship": {
      "id": "una",
      "index": "01",
      "name": "Una",
      "subtitle": {
        "en": "Unified Field-Barrier Swarm Control",
        "zh": "统一场与控制障碍函数的集群控制框架"
      },
      "description": {
        "en": "One continuous mathematical framework handling formation, coverage, exploration, patrolling, maze traversal, and herding in 3D without explicit mode switching or heuristic fallbacks.",
        "zh": "用同一套连续数学方程统一三维编队、覆盖、探索、巡逻、迷宫穿越与围捕，无需显式模式切换或启发式回退。"
      },
      "image": "assets/oss/una-hero.webp",
      "imageWidth": 1280,
      "imageHeight": 720,
      "imageAlt": {
        "en": "Una unified swarm control visual banner with iridescent ribbons and flocking birds",
        "zh": "Una 统一集群控制项目主视觉：虹彩玻璃丝带与飞鸟群"
      },
      "tags": ["C++20", "QOCO", "MITNC-1.0"],
      "metrics": [
        { "value": "11", "label": { "en": "3D Tasks", "zh": "三维任务场景" } },
        { "value": "0", "label": { "en": "Infeasible Steps", "zh": "不可行步数" } },
        { "value": "1", "label": { "en": "Control Law", "zh": "统一控制律" } }
      ],
      "links": [
        { "label": { "en": "GitHub", "zh": "GitHub 仓库" }, "url": "https://github.com/xirhxq/una", "icon": "code-xml" },
        { "label": { "en": "Paper PDF", "zh": "论文 PDF" }, "url": "https://github.com/xirhxq/una/releases/tag/v1.1.0-paper", "icon": "external-link" }
      ]
    },
    "items": [
      {
        "id": "mr-dapa",
        "index": "02",
        "name": "mr-dapa",
        "subtitle": {
          "en": "Multi-Robot Data Animation & Plotting",
          "zh": "多机器人实验与仿真数据可视化工具包"
        },
        "description": {
          "en": "Pure Python plotting and MP4 animation toolkit built for multi-UAV logs, asynchronous time series, and parametric sweeps.",
          "zh": "纯 Python 科研出图与动画工具包，面向多无人机异步日志、参数扫描和论文级矢量图表输出。"
        },
        "image": "assets/oss/mr-dapa.webp",
        "imageWidth": 1200,
        "imageHeight": 900,
        "imageAlt": {
          "en": "Publication-style multi-robot trajectory and position curves generated by mr-dapa",
          "zh": "mr-dapa 生成的多机器人轨迹与位置曲线出版级示意图"
        },
        "tags": ["Python", "PyPI", "Vector & MP4"],
        "links": [
          { "label": { "en": "GitHub", "zh": "GitHub 仓库" }, "url": "https://github.com/xirhxq/mr-dapa", "icon": "code-xml" },
          { "label": { "en": "PyPI", "zh": "PyPI 包" }, "url": "https://pypi.org/project/mr-dapa/", "icon": "external-link" }
        ]
      },
      {
        "id": "musk",
        "index": "03",
        "name": "Project MUSK",
        "subtitle": {
          "en": "Multi-UAV Simulation Kit",
          "zh": "分布式多无人机仿真启动套件"
        },
        "description": {
          "en": "Dockerized PX4, Gazebo, and ROS Noetic simulation environment with per-UAV processes, synchronized state machines, and tmuxinator launch.",
          "zh": "容器化 PX4 + Gazebo + ROS 仿真环境，支持单机独立进程、同步飞行状态机与 tmuxinator 一键拉起。"
        },
        "image": "assets/oss/musk.webp",
        "imageWidth": 1200,
        "imageHeight": 675,
        "imageAlt": {
          "en": "Multi-quadrotor PX4 and Gazebo simulation inside Project MUSK",
          "zh": "Project MUSK 中的 PX4 与 Gazebo 多四旋翼协同仿真场景"
        },
        "tags": ["PX4 1.13", "Gazebo", "Docker"],
        "links": [
          { "label": { "en": "GitHub", "zh": "GitHub 仓库" }, "url": "https://github.com/xirhxq/musk", "icon": "code-xml" }
        ]
      }
    ],
    "ecosystem": [
      {
        "name": "cbf",
        "label": { "en": "C++ Safety Filter Library", "zh": "C++ 控制障碍函数安全滤波库" },
        "url": "https://github.com/xirhxq/cbf"
      },
      {
        "name": "cbf-ros2",
        "label": { "en": "ROS 2 Maritime Flight Stack", "zh": "ROS 2 海上集群飞行软件栈" },
        "url": "https://github.com/xirhxq/cbf-ros2"
      }
    ]
  },
  "fleet": [
    {
      "id": "dji-m300",
      "index": "01",
      "name": { "en": "DJI Matrice 300 RTK", "zh": "大疆 M300 RTK" },
      "shortName": "DJI M300",
      "controller": "DJI OSDK",
      "category": "real",
      "project": { "en": "MBZIRC Final", "zh": "MBZIRC 总决赛" },
      "role": { "en": "MBZIRC Grand Challenge maritime search and EO gimbal anchor", "zh": "MBZIRC 总决赛空海协同搜索与光电吊舱导引主机" },
      "spanMm": 1350,
      "sizeLabel": { "en": "895 mm wheelbase", "zh": "895 mm 轴距" },
      "model": "assets/models/dji-m300-studio.glb",
      "thumb": "assets/models/dji-m300-studio.webp",
      "shelfThumb": "assets/models/shelf/dji-m300-shelf.webp",
      "fallbackPhoto": "assets/models/dji-m300-studio.webp",
      "rack": { "zone": "mid", "x": 42, "y": 57.6, "w": 20, "depth": 2.3, "shift": 6, "zIndex": 14, "hudAlign": "center" }
    },
    {
      "id": "sky-fury",
      "index": "02",
      "name": { "en": "Yangda Sky Fury", "zh": "Yangda Sky Fury 复合翼" },
      "shortName": "Sky Fury",
      "controller": "PX4",
      "category": "real",
      "project": { "en": "TII Fixed-Wing", "zh": "TII 固定翼合作" },
      "role": { "en": "Fixed-wing strapdown terminal guidance flight stack", "zh": "固定翼捷联制导与 ROS 2 外场飞行平台" },
      "spanMm": 2500,
      "sizeLabel": { "en": "2,500 mm wingspan", "zh": "2,500 mm 翼展" },
      "model": "assets/models/sky-fury-studio.glb",
      "thumb": "assets/models/sky-fury-studio.webp",
      "shelfThumb": "assets/models/shelf/sky-fury-shelf.webp",
      "fallbackPhoto": "assets/models/sky-fury-studio.webp",
      "rack": { "zone": "rear", "x": 35.5, "y": 28.4, "w": 36, "depth": 3.2, "shift": 2.5, "zIndex": 6, "hudAlign": "left" }
    },
    {
      "id": "amov-p450",
      "index": "03",
      "name": { "en": "AmovLab P450", "zh": "阿木实验室 P450" },
      "shortName": "P450",
      "controller": "PX4",
      "category": "real",
      "project": { "en": "CBF & UWB Trials", "zh": "CBF 与 UWB 外场实飞" },
      "role": { "en": "Outdoor multi-UAV CBF search and UWB ranging tests", "zh": "室外网笼多机 CBF 搜索与 UWB 测距实验机" },
      "spanMm": 700,
      "sizeLabel": { "en": "450 mm wheelbase", "zh": "450 mm 轴距" },
      "model": "assets/models/amov-p450-studio.glb",
      "thumb": "assets/models/amov-p450-studio.webp",
      "shelfThumb": "assets/models/shelf/amov-p450-shelf.webp",
      "fallbackPhoto": "assets/models/amov-p450-studio.webp",
      "rack": { "zone": "bench", "x": 20, "y": 85.2, "w": 17.5, "depth": 1.45, "shift": 10, "zIndex": 22, "hudAlign": "left" }
    },
    {
      "id": "amov-p230",
      "index": "04",
      "name": { "en": "AmovLab P230", "zh": "阿木实验室 P230" },
      "shortName": "P230",
      "controller": "PX4",
      "category": "real",
      "project": { "en": "Swarm Autonomy", "zh": "集群自主控制验证" },
      "role": { "en": "Compact indoor/outdoor autonomy verification quadrotor", "zh": "小型室内外自主控制与多机联调验证机" },
      "spanMm": 360,
      "sizeLabel": { "en": "230 mm wheelbase", "zh": "230 mm 轴距" },
      "model": "assets/models/amov-p230-studio.glb",
      "thumb": "assets/models/amov-p230-studio.webp",
      "shelfThumb": "assets/models/shelf/amov-p230-shelf.webp",
      "fallbackPhoto": "assets/models/amov-p230-studio.webp",
      "rack": { "zone": "bench", "x": 67, "y": 91.6, "w": 15, "depth": 0.85, "shift": 15, "zIndex": 30, "hudAlign": "center" }
    },
    {
      "id": "dji-m210",
      "index": "05",
      "name": { "en": "DJI Matrice 210", "zh": "大疆 M210" },
      "shortName": "DJI M210",
      "controller": "DJI",
      "category": "real",
      "project": { "en": "MBZIRC Semi-Final", "zh": "MBZIRC 半决赛" },
      "role": { "en": "MBZIRC semi-final dual-UAV cooperative vessel search", "zh": "MBZIRC 半决赛双机协同搜索与云台定位验证机" },
      "spanMm": 1080,
      "sizeLabel": { "en": "643 mm wheelbase", "zh": "643 mm 轴距" },
      "model": "assets/models/dji-m210-studio.glb",
      "thumb": "assets/models/dji-m210-studio.webp",
      "shelfThumb": "assets/models/shelf/dji-m210-shelf.webp",
      "fallbackPhoto": "assets/models/dji-m210-studio.webp",
      "rack": { "zone": "mid", "x": 82.5, "y": 57.8, "w": 17, "depth": 2.3, "shift": 6.5, "zIndex": 13, "hudAlign": "right" }
    },
    {
      "id": "uav-20",
      "index": "06",
      "name": { "en": "In-House UAV 20", "zh": "自研无人机 20" },
      "shortName": "UAV 20",
      "controller": "Xiangyi",
      "category": "real",
      "project": { "en": "MBZIRC Heavy Relay", "zh": "MBZIRC 大载重中继" },
      "role": { "en": "Heavy-lift payload and maritime relay flight testing", "zh": "大载重任务载荷与海上演示飞行平台（翔仪飞控）" },
      "spanMm": 1800,
      "sizeLabel": { "en": "~1,300 mm wheelbase", "zh": "约 1,300 mm 轴距" },
      "model": "assets/models/uav-20-studio.glb",
      "thumb": "assets/models/uav-20-studio.webp",
      "shelfThumb": "assets/models/shelf/uav-20-shelf.webp",
      "fallbackPhoto": "assets/models/uav-20-studio.webp",
      "rack": { "zone": "rear", "x": 73, "y": 28.8, "w": 26, "depth": 3.2, "shift": 3, "zIndex": 7, "hudAlign": "right" }
    },
    {
      "id": "uav-05",
      "index": "07",
      "name": { "en": "In-House UAV 5", "zh": "自研无人机 5" },
      "shortName": "UAV 5",
      "controller": "Xiangyi",
      "category": "real",
      "project": { "en": "Challenge Cup / Recovery", "zh": "挑战杯 / 车载回收" },
      "role": { "en": "Challenge Cup counter-UAS, vehicle recovery, and autonomy state machine (Xiangyi)", "zh": "挑战杯网捕反制、车载自主起降与任务状态机验证平台（翔仪飞控）" },
      "spanMm": 1250,
      "sizeLabel": { "en": "~850 mm wheelbase", "zh": "约 850 mm 轴距" },
      "model": "assets/models/uav-05-studio.glb",
      "thumb": "assets/models/uav-05-studio.webp",
      "shelfThumb": "assets/models/shelf/uav-05-shelf.webp",
      "fallbackPhoto": "assets/models/uav-05-studio.webp",
      "rack": { "zone": "mid", "x": 63, "y": 57.0, "w": 18, "depth": 2.3, "shift": 5.5, "zIndex": 12, "hudAlign": "center" }
    },
    {
      "id": "uav-04",
      "index": "08",
      "name": { "en": "In-House UAV 4 (Xinhua Zhifei)", "zh": "自研无人机 4（鑫华智飞小四轴）" },
      "shortName": "UAV 4",
      "controller": "Xiangyi",
      "category": "real",
      "project": { "en": "MBZIRC UWB Field", "zh": "MBZIRC UWB 联调" },
      "role": { "en": "Xinhua Zhifei compact quadrotor (Xiangyi) for UWB ranging and outdoor field tests", "zh": "鑫华智飞小四轴（翔仪飞控），用于 UWB 测距与外场联调实飞" },
      "spanMm": 1500,
      "sizeLabel": { "en": "~1,050 mm wheelbase", "zh": "约 1,050 mm 轴距" },
      "model": "assets/models/uav-04-studio.glb",
      "thumb": "assets/models/uav-04-studio.webp",
      "shelfThumb": "assets/models/shelf/uav-04-shelf.webp",
      "fallbackPhoto": "assets/models/uav-04-studio.webp",
      "rack": { "zone": "mid", "x": 20.5, "y": 57.4, "w": 20.5, "depth": 2.3, "shift": 5.5, "zIndex": 12, "hudAlign": "left" }
    },
    {
      "id": "dji-f450",
      "index": "09",
      "name": { "en": "Custom DJI F450", "zh": "手搓 DJI F450" },
      "shortName": "F450",
      "controller": "PX4",
      "category": "real",
      "project": { "en": "Aerial Handshake / First Build", "zh": "空中握手 / 首机手搓" },
      "role": { "en": "Scratch-built quadrotor for first flight-control and swarm experiments", "zh": "手工组装调试的第一代 PX4 飞控与多机实验机" },
      "spanMm": 700,
      "sizeLabel": { "en": "450 mm wheelbase", "zh": "450 mm 轴距" },
      "model": "assets/models/dji-f450-studio.glb",
      "thumb": "assets/models/dji-f450-studio.webp",
      "shelfThumb": "assets/models/shelf/dji-f450-shelf.webp",
      "fallbackPhoto": "assets/models/dji-f450-studio.webp",
      "rack": { "zone": "bench", "x": 44, "y": 84.4, "w": 17, "depth": 1.45, "shift": 9.5, "zIndex": 21, "hudAlign": "center" }
    },
    {
      "id": "robomaster-tt",
      "index": "10",
      "name": { "en": "DJI RoboMaster TT", "zh": "大疆 RoboMaster TT" },
      "shortName": "RM TT",
      "controller": "DJI",
      "category": "real",
      "project": { "en": "Indoor Micro-Swarm", "zh": "室内微集群演示" },
      "role": { "en": "Indoor swarm choreography, AprilTag tracking, and teaching demos", "zh": "室内编队、视觉标签追踪与科创演示微集群" },
      "spanMm": 170,
      "sizeLabel": { "en": "120 mm micro", "zh": "120 mm 微型机" },
      "model": "assets/models/robomaster-tt-studio.glb",
      "thumb": "assets/models/robomaster-tt-studio.webp",
      "shelfThumb": "assets/models/shelf/robomaster-tt-shelf.webp",
      "fallbackPhoto": "assets/models/robomaster-tt-studio.webp",
      "rack": { "zone": "bench", "x": 85.5, "y": 92.2, "w": 9.8, "depth": 0.85, "shift": 16, "zIndex": 32, "hudAlign": "right" }
    },
    {
      "id": "sim-ignition",
      "index": "11",
      "name": { "en": "Ignition Gazebo Quad", "zh": "Ignition Gazebo 四旋翼" },
      "shortName": "Ignition",
      "controller": "Sim",
      "category": "sim",
      "project": { "en": "MBZIRC 14-UAV Sim", "zh": "MBZIRC 14 机仿真" },
      "role": { "en": "14-UAV maritime search simulation for MBZIRC Phase 1", "zh": "MBZIRC 14 机海上集群搜索仿真平台" },
      "spanMm": 900,
      "sizeLabel": { "en": "~600 mm sim wheelbase", "zh": "约 600 mm 仿真轴距" },
      "model": "assets/models/sim-ignition-studio.glb",
      "thumb": "assets/models/sim-ignition-studio.webp",
      "shelfThumb": "assets/models/shelf/sim-ignition-shelf.webp",
      "fallbackPhoto": "assets/models/sim-ignition-studio.webp",
      "rack": { "zone": "sim", "x": 58, "w": 22, "shift": 5, "zIndex": 10, "hudAlign": "center" }
    },
    {
      "id": "sim-iris",
      "index": "12",
      "name": { "en": "Gazebo Classic Iris", "zh": "Gazebo Classic Iris" },
      "shortName": "Iris Sim",
      "controller": "PX4 Sim",
      "category": "sim",
      "project": { "en": "Project MUSK / CBF SITL", "zh": "MUSK 与 CBF 仿真" },
      "role": { "en": "Multi-UAV CBF, localization, and Project MUSK SITL benchmark", "zh": "多机 CBF、定位与 Project MUSK 软件在环仿真基准" },
      "spanMm": 800,
      "sizeLabel": { "en": "550 mm sim wheelbase", "zh": "550 mm 仿真轴距" },
      "model": "assets/models/sim-iris-studio.glb",
      "thumb": "assets/models/sim-iris-studio.webp",
      "shelfThumb": "assets/models/shelf/sim-iris-shelf.webp",
      "fallbackPhoto": "assets/models/sim-iris-studio.webp",
      "rack": { "zone": "sim", "x": 82, "w": 20, "shift": 5, "zIndex": 10, "hudAlign": "right" }
    },
    {
      "id": "sim-fixedwing",
      "index": "13",
      "name": { "en": "Gazebo Classic Fixed-Wing", "zh": "Gazebo Classic 固定翼" },
      "shortName": "FW Sim",
      "controller": "PX4 Sim",
      "category": "sim",
      "project": { "en": "TII Guidance SITL", "zh": "TII 制导软件在环" },
      "role": { "en": "Terminal guidance and attitude/acceleration controller SITL", "zh": "固定翼捷联制导与加速度控制软件在环仿真" },
      "spanMm": 1400,
      "sizeLabel": { "en": "~1,400 mm sim span", "zh": "约 1,400 mm 仿真翼展" },
      "model": "assets/models/sim-fixedwing-studio.glb",
      "thumb": "assets/models/sim-fixedwing-studio.webp",
      "shelfThumb": "assets/models/shelf/sim-fixedwing-shelf.webp",
      "fallbackPhoto": "assets/models/sim-fixedwing-studio.webp",
      "rack": { "zone": "sim", "x": 26, "w": 34, "shift": 4, "zIndex": 9, "hudAlign": "left" }
    }
  ],
  "education": [
    {
      "dates": { "en": "2023.09 — Present", "zh": "2023.09 — 至今" },
      "institution": { "en": "Beijing Institute of Technology", "zh": "北京理工大学" },
      "qualification": { "en": "PhD Candidate, Aerospace Science and Technology", "zh": "博士研究生，航空宇航科学与技术" },
      "description": { "en": "Advised by Prof. Shaoming He. Expected July 2027.", "zh": "导师何绍溟教授，预计 2027 年 7 月毕业。" }
    },
    {
      "dates": { "en": "2021.09 — 2023.07", "zh": "2021.09 — 2023.07" },
      "institution": { "en": "Beijing Institute of Technology", "zh": "北京理工大学" },
      "qualification": { "en": "Master’s Studies, Aerospace Science and Technology", "zh": "硕士阶段，航空宇航科学与技术" },
      "description": { "en": "Transferred to the doctoral program in July 2023.", "zh": "2023 年 7 月转入博士阶段。" }
    },
    {
      "dates": { "en": "2017.09 — 2021.07", "zh": "2017.09 — 2021.07" },
      "institution": { "en": "Beijing Institute of Technology", "zh": "北京理工大学" },
      "qualification": { "en": "B.Eng., Flight Vehicle Design and Engineering", "zh": "工学学士，飞行器设计与工程（卓越工程师班）" },
      "description": { "en": "Ranked 5/33. Outstanding Graduate of Beijing and BIT.", "zh": "专业排名 5/33，北京市及北理工优秀毕业生。" }
    },
    {
      "dates": { "en": "2014.09 — 2017.07", "zh": "2014.09 — 2017.07" },
      "institution": { "en": "Experimental High School Attached to BNU", "zh": "北京师范大学附属实验中学" },
      "qualification": { "en": "High School", "zh": "高中" },
      "description": { "en": "First Prize, National High School Mathematics League (Beijing).", "zh": "全国高中数学联赛北京赛区一等奖。" }
    }
  ],
  "experience": [
    {
      "dates": { "en": "2024.03 — 2026.07", "zh": "2024.03 — 2026.07" },
      "title": { "en": "Fixed-Wing Strapdown Guidance", "zh": "固定翼无人机捷联制导研究" },
      "organization": { "en": "Technology Innovation Institute (UAE), Student Lead", "zh": "阿联酋技术创新研究院（TII）合作，学生负责人" },
      "description": {
        "en": "Architected the PX4 and ROS 2 software framework packaged with Docker and Git, led English technical meetings, and coordinated flight experiments.",
        "zh": "主导设计 PX4 与 ROS 2 软件框架并基于 Docker 与 Git 封装交付，主持全英文技术例会并协调外场飞行实验。"
      }
    },
    {
      "dates": { "en": "2023.01 — 2024.02", "zh": "2023.01 — 2024.02" },
      "title": { "en": "MBZIRC Maritime Challenge, Final Demonstration", "zh": "MBZIRC 海事挑战赛全球总决赛" },
      "organization": { "en": "Team Fly Eagle, Search Lead", "zh": "飞鹰队，搜索分系统负责人" },
      "description": {
        "en": "Placed 3rd globally. Built ROS autonomy and zoom gimbal control to search vessels and guide the USV without GNSS.",
        "zh": "获全球第三名。开发 ROS 自主搜索与变焦光电吊舱导引软件，完成无 GNSS 条件下的空海协同搜寻。"
      }
    },
    {
      "dates": { "en": "2022.09 — 2022.11", "zh": "2022.09 — 2022.11" },
      "title": { "en": "MBZIRC Semi-Final Physical Demonstration", "zh": "MBZIRC 半决赛实物演示" },
      "organization": { "en": "Team Fly Eagle, Search Lead", "zh": "飞鹰队，搜索分系统负责人" },
      "description": {
        "en": "Validated cooperative two-UAV maritime search and target localization in physical flight trials.",
        "zh": "搭建双机协同海上目标搜索与定位系统，并完成外场实物飞行演示验证。"
      }
    },
    {
      "dates": { "en": "2022.03 — 2022.09", "zh": "2022.03 — 2022.09" },
      "title": { "en": "MBZIRC 14-UAV Swarm Simulation", "zh": "MBZIRC 14 机集群仿真" },
      "organization": { "en": "Team Fly Eagle, Search Lead", "zh": "飞鹰队，搜索分系统负责人" },
      "description": {
        "en": "Developed ROS 2 swarm software coordinating wide-area coverage with localization-supporting formations across 14 simulated UAVs.",
        "zh": "开发 14 机 ROS 2 自主集群软件，协调广域海面覆盖与多跳相对定位构型。"
      }
    },
    {
      "dates": { "en": "2021.03 — 2022.04", "zh": "2021.03 — 2022.04" },
      "title": { "en": "Vehicle-Mounted UAV Autonomous Recovery", "zh": "车载无人机自主起降回收" },
      "organization": { "en": "Core Member", "zh": "核心成员" },
      "description": {
        "en": "Designed autonomy software and field test protocols on In-House UAV 5 for moving-vehicle takeoff and landing; won Geneva Gold Medal.",
        "zh": "基于自研 5 号机设计移动载体自主起降软件与外场测试流程，获日内瓦国际发明展金奖。"
      }
    },
    {
      "dates": { "en": "2020.09 — 2022.03", "zh": "2020.09 — 2022.03" },
      "title": { "en": "Eagle-Inspired Counter-UAS System", "zh": "鹰式无人机网捕反制系统" },
      "organization": { "en": "Core Member", "zh": "核心成员" },
      "description": {
        "en": "Built the autonomous mission state machine for net-based capture on In-House UAV 5; won Challenge Cup National Special Award.",
        "zh": "基于自研 5 号机开发网捕反制自主任务状态机，获第十七届挑战杯全国特等奖。"
      }
    },
    {
      "dates": { "en": "2021.05 — 2021.07", "zh": "2021.05 — 2021.07" },
      "title": { "en": "Aerial Handshake, 10-UAV Swarm Challenge", "zh": "无人机集群挑战赛“空中握手”" },
      "organization": { "en": "Team Fly Eagle, Technical Lead", "zh": "飞鹰队，分系统负责人" },
      "description": {
        "en": "Led 10-UAV formation flight and sequential docking ROS software, winning Top Scorer with the highest historical event score.",
        "zh": "主导 10 机编队飞行与顺序对接 ROS 软件研发，创造赛事历史最高分并获“得分王”。"
      }
    }
  ],
  "honors": [
    {
      "date": "2026",
      "tier": "global",
      "tierLabel": { "en": "Global", "zh": "世界级" },
      "title": { "en": "Silver Medal, Geneva International Exhibition of Inventions", "zh": "日内瓦国际发明展银奖" },
      "detail": { "en": "Blue Guardian maritime search and rescue", "zh": "深蓝卫士空海协同搜索救援系统" }
    },
    {
      "date": "2024",
      "tier": "global",
      "tierLabel": { "en": "Global", "zh": "世界级" },
      "title": { "en": "3rd Place, MBZIRC Maritime Grand Challenge", "zh": "MBZIRC 2023 全球第三名" },
      "detail": { "en": "Team Fly Eagle", "zh": "飞鹰队" }
    },
    {
      "date": "2024",
      "tier": "university",
      "tierLabel": { "en": "University", "zh": "校级" },
      "title": { "en": "First-Class Doctoral Scholarship", "zh": "北京理工大学博士一等奖学金" },
      "detail": { "en": "Beijing Institute of Technology", "zh": "北京理工大学" }
    },
    {
      "date": "2022",
      "tier": "global",
      "tierLabel": { "en": "Global", "zh": "世界级" },
      "title": { "en": "Gold Medal, Geneva International Exhibition of Inventions", "zh": "日内瓦国际发明展金奖" },
      "detail": { "en": "Vehicle-mounted UAV autonomous recovery", "zh": "车载自主起降飞行控制模块" }
    },
    {
      "date": "2022",
      "tier": "national",
      "tierLabel": { "en": "National", "zh": "国家级" },
      "title": { "en": "National Special Award, 17th Challenge Cup", "zh": "第十七届挑战杯全国特等奖" },
      "detail": { "en": "Eagle-inspired counter-UAS", "zh": "猎鹰无人机反制系统" }
    },
    {
      "date": "2021",
      "tier": "national",
      "tierLabel": { "en": "National", "zh": "国家级" },
      "title": { "en": "Excellence Award & Top Scorer, UAV Swarm Challenge", "zh": "无人机集群挑战赛“空中握手”优胜奖、得分王" },
      "detail": { "en": "Team Fly Eagle, highest historical score", "zh": "飞鹰队，赛事历史最高分" }
    },
    {
      "date": "2021",
      "tier": "municipal",
      "tierLabel": { "en": "Municipal", "zh": "市级" },
      "title": { "en": "Outstanding Graduate of Beijing Municipality", "zh": "北京市优秀毕业生" },
      "detail": { "en": "Undergraduate", "zh": "本科毕业" }
    },
    {
      "date": "2021",
      "tier": "university",
      "tierLabel": { "en": "University", "zh": "校级" },
      "title": { "en": "Outstanding Graduate of BIT", "zh": "北京理工大学优秀毕业生" },
      "detail": { "en": "Undergraduate", "zh": "本科毕业" }
    },
    {
      "date": "2019–2021",
      "tier": "national",
      "tierLabel": { "en": "National", "zh": "国家级" },
      "title": { "en": "Seven Silver & One Bronze Medals, ICPC / CCPC", "zh": "ICPC / CCPC 程序设计竞赛七银一铜" },
      "detail": { "en": "Collegiate programming contests", "zh": "北理工程序设计校队" }
    },
    {
      "date": "2019–2020",
      "tier": "national",
      "tierLabel": { "en": "National", "zh": "国家级" },
      "title": { "en": "Two National Second Prizes, Blue Bridge Cup", "zh": "蓝桥杯全国 C/C++ 二等奖两项" },
      "detail": { "en": "C/C++ programming", "zh": "程序设计竞赛" }
    }
  ],
  "practice": [
    {
      "title": { "en": "Control & Flight", "zh": "控制与飞行实验" },
      "description": {
        "en": "Six years of GNC and swarm flight testing across 10+ multirotor and fixed-wing aircraft.",
        "zh": "六年、十余型旋翼与固定翼无人机自主制导控制与集群实飞经验。"
      }
    },
    {
      "title": { "en": "Autonomy Stack", "zh": "软件工程与交付" },
      "description": {
        "en": "C++ and Python in ROS / ROS 2, PX4 integration, QP solvers, Git, and Docker.",
        "zh": "精通 C++ / Python、ROS / ROS 2、PX4 飞控、二次规划求解与 Docker 容器交付。"
      }
    },
    {
      "title": { "en": "Cross-Team Lead", "zh": "跨团队协作" },
      "description": {
        "en": "Fluent English coordination across international collaborations and field campaigns.",
        "zh": "具备流利全英文技术例会主持与国际合作项目外场协调能力。"
      }
    },
    {
      "title": { "en": "Visual Craft", "zh": "科研视觉表达" },
      "description": {
        "en": "Scientific diagrams, editorial slide decks, and demonstration films.",
        "zh": "擅长科研原理图、学术汇报幻灯片设计与实验演示视频剪辑。"
      }
    }
  ]
};

// Shared by the browser and scripts/update-content.cjs.
window.renderSiteSections = function (data, language, options) {
  const activeStage = (options && options.activeStage) || 0;
  const activeFilter = (options && options.activeFilter) || 'all';
  const interactive = Boolean(options && options.interactive);
  const localized = value => (value && typeof value === 'object' && !Array.isArray(value)) ? (value[language] || value.en) : value;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = value => escape(localized(value));
  const external = 'target="_blank" rel="noopener noreferrer"';
  const icon = (name, cls = 'icon') => `<svg class="${cls}" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="assets/icons.svg#${name}"></use></svg>`;
  const mark = (name) => `<svg class="chapter-mark" aria-hidden="true" focusable="false" viewBox="0 0 100 100"><use href="assets/icons.svg#${name}"></use></svg>`;

  function stagePlate(stage) {
    if (stage.visualType === 'image') {
      return `<img src="${escape(stage.image)}" width="${stage.imageWidth}" height="${stage.imageHeight}" alt="${text(stage.imageAlt)}" loading="lazy">`;
    }
    if (stage.visualType === 'svg-feasibility') {
      return `<svg viewBox="0 0 640 400" role="img" aria-label="${text(stage.headline)}">
        <rect width="640" height="400" fill="#EFF5FC"/>
        <g stroke="#0E141B" stroke-opacity="0.075" stroke-width="1">
          <path d="M80 60H560M80 130H560M80 200H560M80 270H560M80 340H560"/>
          <path d="M120 40V360M220 40V360M320 40V360M420 40V360M520 40V360"/>
        </g>
        <rect x="117" y="57" width="6" height="6" fill="#8F2D56"/>
        <rect x="517" y="57" width="6" height="6" fill="#1D4ED8"/>
        <rect x="117" y="337" width="6" height="6" fill="#1E9E84"/>
        <rect x="517" y="337" width="6" height="6" fill="#E06D2B"/>
        <rect x="175" y="64" width="290" height="272" fill="#1D4ED8" fill-opacity="0.055" stroke="#1D4ED8" stroke-opacity="0.48" stroke-width="1.5"/>
        <polygon points="175,248 308,64 465,168 465,274 348,336 244,336" fill="#2FB599" fill-opacity="0.18" stroke="#1E9E84" stroke-width="2"/>
        <line x1="92" y1="364" x2="368" y2="34" stroke="#1D4ED8" stroke-opacity="0.78" stroke-width="1.6" stroke-dasharray="6 5"/>
        <line x1="88" y1="92" x2="554" y2="312" stroke="#0E8AE0" stroke-opacity="0.78" stroke-width="1.5" stroke-dasharray="6 5"/>
        <line x1="210" y1="368" x2="548" y2="218" stroke="#1D4ED8" stroke-opacity="0.78" stroke-width="1.5" stroke-dasharray="6 5"/>
        <circle cx="332" cy="204" r="64" fill="#D97706" fill-opacity="0.14" stroke="#D97706" stroke-width="2.2"/>
        <line x1="332" y1="204" x2="379" y2="161" stroke="#D97706" stroke-width="2"/>
        <circle cx="332" cy="204" r="5" fill="#D97706"/>
        <text x="386" y="196" fill="#B45309" font-size="22" font-family="JetBrains Mono, monospace" font-weight="600">γ* &gt; 0</text>
        <text x="190" y="88" fill="#1D4ED8" font-size="13" font-family="JetBrains Mono, monospace">u ∈ U</text>
        <text x="415" y="358" fill="#475569" font-size="12" font-family="JetBrains Mono, monospace">Joint Feasible Set</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 640 400" role="img" aria-label="${text(stage.headline)}">
      <rect width="640" height="400" fill="#EFF5FC"/>
      <g stroke="#0E141B" stroke-opacity="0.075" stroke-width="1">
        <path d="M60 80H580M60 160H580M60 240H580M60 320H580"/>
        <path d="M120 40V360M240 40V360M360 40V360M480 40V360"/>
      </g>
      <rect x="117" y="77" width="6" height="6" fill="#8F2D56"/>
      <rect x="477" y="77" width="6" height="6" fill="#1D4ED8"/>
      <rect x="117" y="317" width="6" height="6" fill="#1E9E84"/>
      <rect x="477" y="317" width="6" height="6" fill="#E06D2B"/>
      <line x1="60" y1="320" x2="580" y2="320" stroke="#475569" stroke-opacity="0.65" stroke-width="1.8"/>
      <path d="M140 320 L260 220 L380 320 Z" fill="#1D4ED8" fill-opacity="0.1" stroke="#1D4ED8" stroke-width="1.8"/>
      <path d="M260 220 L380 320 L500 220 Z" fill="#0E8AE0" fill-opacity="0.09" stroke="#0E8AE0" stroke-width="1.8"/>
      <path d="M260 220 L320 112 L440 112 L500 220" fill="none" stroke="#1D4ED8" stroke-opacity="0.68" stroke-width="1.6" stroke-dasharray="5 5"/>
      <path d="M200 132 C265 102, 315 104, 368 122" fill="none" stroke="#D97706" stroke-width="2.4" stroke-dasharray="7 4"/>
      <polygon points="374,124 362,115 365,127" fill="#D97706"/>
      <circle cx="140" cy="320" r="7" fill="#FFFFFF" stroke="#0E141B" stroke-width="2"/><circle cx="380" cy="320" r="7" fill="#FFFFFF" stroke="#0E141B" stroke-width="2"/><circle cx="540" cy="320" r="7" fill="#FFFFFF" stroke="#0E141B" stroke-width="2"/>
      <circle cx="260" cy="220" r="7" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.5"/><circle cx="500" cy="220" r="7" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.5"/>
      <circle cx="200" cy="132" r="7" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>
      <circle cx="380" cy="126" r="8" fill="#D97706" stroke="#FFFFFF" stroke-width="1.5"/>
      <text x="234" y="206" fill="#1D4ED8" font-size="12" font-family="JetBrains Mono, monospace">Stationary Parent</text>
      <text x="394" y="130" fill="#B45309" font-size="13" font-family="JetBrains Mono, monospace" font-weight="600">Handover</text>
    </svg>`;
  }

  const railItems = data.stages.map((stage, i) => {
    const selected = i === activeStage;
    return `<button class="rail-item${selected ? ' is-active' : ''}" type="button" role="tab" id="stage-tab-${escape(stage.id)}" aria-selected="${selected ? 'true' : 'false'}" aria-controls="stage-panel-${escape(stage.id)}" data-stage-index="${i}">
      <div class="rail-meta"><span class="rail-num">${escape(stage.num)}</span>${mark(stage.mark)}</div>
      <div class="rail-text"><h3>${text(stage.name)}</h3><p>${text(stage.question)}</p></div>
    </button>`;
  }).join('\n');

  const panels = data.stages.map((stage, i) => {
    const selected = i === activeStage;
    const hideAttr = (interactive && !selected) ? ' hidden' : '';
    const metricsHtml = stage.metrics.map(m => `<div class="exhibit-stat"><span class="stat-num">${escape(m.value)}</span><span class="stat-desc">${text(m.label)}</span></div>`).join('');
    const linksHtml = stage.links.map(l => `<a class="editorial-link" href="${escape(l.url)}" ${external}><span>${text(l.label)}</span>${icon(l.icon)}</a>`).join('');
    return `<article class="exhibit-panel${selected ? ' is-active' : ''}" id="stage-panel-${escape(stage.id)}" role="tabpanel" aria-labelledby="stage-tab-${escape(stage.id)}"${hideAttr}>
      <div class="exhibit-plate"><span class="reg-pin reg-pin-tl" aria-hidden="true"></span><span class="reg-pin reg-pin-tr" aria-hidden="true"></span><span class="reg-pin reg-pin-bl" aria-hidden="true"></span><span class="reg-pin reg-pin-br" aria-hidden="true"></span>${stagePlate(stage)}</div>
      <div class="exhibit-copy">
        <p class="exhibit-venue">${text(stage.venue)}</p>
        <h3>${text(stage.headline)}</h3>
        <p class="exhibit-summary">${text(stage.summary)}</p>
        <div class="exhibit-stats">${metricsHtml}</div>
        <div class="exhibit-links">${linksHtml}</div>
      </div>
    </article>`;
  }).join('\n');

  const stagesHtml = `<div class="monograph-grid"><div class="monograph-rail" role="tablist" aria-label="${language === 'zh' ? '四个研究问题' : 'Four research questions'}">${railItems}</div>\n<div class="monograph-stage">${panels}</div></div>`;

  const fleetMap = new Map((data.fleet || []).map(f => [f.id, f]));
  const renderFieldExtras = (airframes) => {
    const chips = (airframes || []).map(fid => {
      const f = fleetMap.get(fid);
      if (!f) return '';
      const isSim = f.category === 'sim';
      const badgeCls = isSim ? 'chip-badge chip-badge-sim' : 'chip-badge';
      const badgeTxt = isSim ? 'SIM' : '3D';
      return `<button class="field-chip${isSim ? ' is-sim' : ' has-3d'}" type="button" data-model-id="${escape(f.id)}">
        <span class="chip-name">${escape(f.shortName)}</span>
        <span class="${badgeCls}">${badgeTxt}</span>
      </button>`;
    }).join('');
    if (!chips) return '';
    return `<div class="field-extras"><div class="field-chips">${chips}</div></div>`;
  };

  const renderHangarItem = (f, extraClass = '') => {
    const rack = f.rack || { zone: 'mid', x: 50, y: 58, w: 18, depth: 2.0, shift: 5, zIndex: 10, hudAlign: 'center' };
    const sprite = f.shelfThumb || f.thumb || f.fallbackPhoto;
    const isSim = f.category === 'sim';
    const sizeText = f.sizeLabel ? text(f.sizeLabel) : '';
    const promptTxt = language === 'zh' ? '点击放大 360° 检视 ↗' : 'Click to inspect 360° ↗';
    const posStyle = isSim
      ? `--rx:${rack.x}%; --rw:${rack.w}%; --depth-shift:${rack.shift}px; --rz:${rack.zIndex};`
      : `--rx:${rack.x}%; --ry:${rack.y}%; --rw:${rack.w}%; --depth-shift:${rack.shift}px; --rz:${rack.zIndex};`;
    const cls = ['hangar-item', `zone-${rack.zone}`, isSim ? 'is-sim' : '', extraClass].filter(Boolean).join(' ');
    return `<button class="${cls}" type="button" data-model-id="${escape(f.id)}" data-zone="${escape(rack.zone)}" data-hud-align="${escape(rack.hudAlign || 'center')}" style="${posStyle}" aria-label="${text(f.name)} — ${sizeText}">
      <span class="hangar-pad" aria-hidden="true"></span>
      <img class="hangar-sprite" src="${escape(sprite)}" alt="${text(f.name)}" loading="lazy" draggable="false">
      <span class="hangar-tag" aria-hidden="true"><b>${escape(f.index)}</b> ${escape(f.shortName)}</span>
      <span class="hangar-hud" aria-hidden="true">
        <span class="hangar-hud-top"><span class="hangar-hud-idx">${escape(f.index)}</span><span class="hangar-hud-fc">${escape(f.controller)}</span></span>
        <strong class="hangar-hud-name">${text(f.name)}</strong>
        <span class="hangar-hud-meta">${sizeText}</span>
        <span class="hangar-hud-proj">${text(f.project)}</span>
        <span class="hangar-hud-cta">${promptTxt}</span>
      </span>
    </button>`;
  };

  const rearIds = ['sky-fury', 'uav-20'];
  const midIds = ['uav-04', 'dji-m300', 'uav-05', 'dji-m210'];
  const benchIds = ['amov-p450', 'dji-f450', 'amov-p230', 'robomaster-tt'];
  const simOrderIds = ['sim-fixedwing', 'sim-ignition', 'sim-iris'];
  const orderedSim = simOrderIds.map(id => fleetMap.get(id)).filter(Boolean);

  const rackSvg = `<svg class="hangar-rack-svg" viewBox="0 0 1200 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="hb-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FAFBFD"/>
        <stop offset="56%" stop-color="#EFF2F7"/>
        <stop offset="100%" stop-color="#E4E9F1"/>
      </linearGradient>
      <linearGradient id="hb-deck" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E2E7F0"/>
        <stop offset="100%" stop-color="#FFFFFF"/>
      </linearGradient>
      <linearGradient id="hb-bench" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E7ECF4"/>
        <stop offset="45%" stop-color="#F6F8FC"/>
        <stop offset="100%" stop-color="#FFFFFF"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1200" height="720" fill="url(#hb-wall)"/>
    <g stroke="#CBD4E1" stroke-width="1" opacity="0.55">
      <line x1="600" y1="120" x2="175" y2="168"/>
      <line x1="600" y1="120" x2="1025" y2="168"/>
      <line x1="175" y1="168" x2="175" y2="560"/>
      <line x1="1025" y1="168" x2="1025" y2="560"/>
      <line x1="390" y1="168" x2="390" y2="560" stroke-dasharray="4 6"/>
      <line x1="810" y1="168" x2="810" y2="560" stroke-dasharray="4 6"/>
    </g>
    <g stroke="#AEB9C9" stroke-width="2">
      <line x1="125" y1="26" x2="125" y2="434"/>
      <line x1="1075" y1="26" x2="1075" y2="434"/>
      <line x1="64" y1="36" x2="64" y2="560"/>
      <line x1="1136" y1="36" x2="1136" y2="560"/>
      <line x1="125" y1="26" x2="175" y2="66" stroke-width="1.2" opacity="0.65"/>
      <line x1="1075" y1="26" x2="1025" y2="66" stroke-width="1.2" opacity="0.65"/>
    </g>
    <polygon points="175,168 1025,168 1075,216 125,216" fill="url(#hb-deck)" stroke="#BCC6D4" stroke-width="1.2"/>
    <rect x="125" y="216" width="950" height="14" fill="#D9E0EA" stroke="#A6B2C3" stroke-width="1"/>
    <polygon points="125,368 1075,368 1136,428 64,428" fill="url(#hb-deck)" stroke="#B8C2D1" stroke-width="1.2"/>
    <rect x="64" y="428" width="1072" height="15" fill="#D4DCE7" stroke="#9EABBD" stroke-width="1"/>
    <polygon points="56,558 1144,558 1196,690 4,690" fill="url(#hb-bench)" stroke="#AEBACB" stroke-width="1.4"/>
    <rect x="4" y="690" width="1192" height="24" fill="#E3E8F0" stroke="#96A4B8" stroke-width="1"/>
    <g stroke="#7C8BA1" stroke-width="1">
      <line x1="60" y1="690" x2="60" y2="696"/><line x1="168" y1="690" x2="168" y2="694"/><line x1="276" y1="690" x2="276" y2="696"/>
      <line x1="384" y1="690" x2="384" y2="694"/><line x1="492" y1="690" x2="492" y2="696"/><line x1="600" y1="690" x2="600" y2="698"/>
      <line x1="708" y1="690" x2="708" y2="694"/><line x1="816" y1="690" x2="816" y2="696"/><line x1="924" y1="690" x2="924" y2="694"/>
      <line x1="1032" y1="690" x2="1032" y2="696"/><line x1="1140" y1="690" x2="1140" y2="694"/>
    </g>
    <g font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#52627A" letter-spacing="1.0">
      <text x="190" y="42" fill="#7D8CA3">BAY 01 / HEAVY RACK (3.2m DEPTH)</text>
      <text x="140" y="252" fill="#7D8CA3">BAY 02 / MID-CLASS RACK (2.3m DEPTH)</text>
      <text x="20" y="706" dominant-baseline="central">BENCH / FOREGROUND (1.4m TO 0.85m)</text>
      <text x="1180" y="706" dominant-baseline="central" text-anchor="end">SCALE: TRUE PERSPECTIVE</text>
    </g>
  </svg>`;

  const bayLabels = language === 'zh'
    ? { rear: 'BAY 01 / 重型高层 (3.2m)', mid: 'BAY 02 / 中大型主力 (2.3m)', bench: 'BENCH / 桌面近景 (1.4m 至 0.85m)', sim: 'BAY 04 / 数字孪生玻璃架 (SIM)' }
    : { rear: 'BAY 01 / Heavy Rack (3.2m)', mid: 'BAY 02 / Mid-Class Rack (2.3m)', bench: 'BENCH / Foreground Bench (1.4m to 0.85m)', sim: 'BAY 04 / Digital Twin Glass Bay (SIM)' };

  const fieldFleetHtml = `<div class="field-fleet">
    <div class="field-fleet-head">
      <h3>${language === 'zh' ? data.zh.fleetStripTitle : 'Perspective Studio Hangar'}</h3>
      <p>${language === 'zh' ? data.zh.fleetStripHint : 'True physical proportions in Z-depth perspective across 13 Studio 3D airframes — hover to highlight, click to zoom 360°'}</p>
    </div>
    <div class="hangar-bay" role="region" aria-label="${language === 'zh' ? '真实透视无人机货架' : 'Perspective UAV Factory Rack'}">
      <div class="hangar-stage" data-hangar-stage>
        ${rackSvg}
        <div class="hangar-items">
          <span class="hangar-mobile-lbl lbl-rear">${bayLabels.rear}</span>
          ${rearIds.map(id => fleetMap.get(id)).filter(Boolean).map(f => renderHangarItem(f)).join('\n')}
          <span class="hangar-mobile-lbl lbl-mid">${bayLabels.mid}</span>
          ${midIds.map(id => fleetMap.get(id)).filter(Boolean).map(f => renderHangarItem(f)).join('\n')}
          <span class="hangar-mobile-lbl lbl-bench">${bayLabels.bench}</span>
          ${benchIds.map(id => fleetMap.get(id)).filter(Boolean).map(f => renderHangarItem(f)).join('\n')}
        </div>
      </div>
    </div>
    <div class="hangar-sim-bay" role="region" aria-label="${language === 'zh' ? '仿真数字孪生玻璃层架' : 'Simulation Digital Twin Glass Bay'}">
      <div class="hangar-sim-head">
        <span class="hangar-sim-badge">SIM 3D</span>
        <span class="hangar-sim-title">${bayLabels.sim}</span>
      </div>
      <div class="hangar-sim-stage" data-hangar-stage>
        ${orderedSim.map(f => renderHangarItem(f)).join('\n')}
      </div>
    </div>
  </div>`;

  const w = data.field.wide;
  const o = data.field.offset;
  const d0 = data.field.diptych[0];
  const d1 = data.field.diptych[1];
  const fieldHtml = `
    <article class="spread-wide">
      <div class="spread-frame-wide"><img src="${escape(w.image)}" width="${w.imageWidth}" height="${w.imageHeight}" alt="${text(w.imageAlt)}" loading="lazy"></div>
      <div class="spread-caption-row">
        <div><h3>${text(w.title)}</h3><p class="spread-meta">${text(w.meta)}</p></div>
        <div class="spread-desc-col"><p class="spread-desc">${text(w.summary)}</p>${renderFieldExtras(w.airframes)}</div>
        <div class="spread-links">${w.links.map(l => `<a class="editorial-link-dark" href="${escape(l.url)}" ${external}><span>${text(l.label)}</span>${icon(l.icon)}</a>`).join('')}</div>
      </div>
    </article>
    <article class="spread-diptych">
      <figure class="diptych-left">
        <div class="spread-frame"><img src="${escape(d0.image)}" width="${d0.imageWidth}" height="${d0.imageHeight}" alt="${text(d0.imageAlt)}" loading="lazy"></div>
        <figcaption><h3>${text(d0.title)}</h3><p>${text(d0.summary)}</p>${renderFieldExtras(d0.airframes)}</figcaption>
      </figure>
      <figure class="diptych-right">
        <div class="spread-frame"><img src="${escape(d1.image)}" width="${d1.imageWidth}" height="${d1.imageHeight}" alt="${text(d1.imageAlt)}" loading="lazy"></div>
        <figcaption><h3>${text(d1.title)}</h3><p>${text(d1.summary)}</p>${renderFieldExtras(d1.airframes)}</figcaption>
      </figure>
    </article>
    <article class="spread-offset">
      <div class="offset-copy">
        <h3>${text(o.title)}</h3>
        <p>${text(o.summary)}</p>
        ${renderFieldExtras(o.airframes)}
        <div class="spread-links">${o.links.map(l => `<a class="editorial-link-dark" href="${escape(l.url)}" ${external}><span>${text(l.label)}</span>${icon(l.icon)}</a>`).join('')}</div>
      </div>
      <div class="spread-frame"><img src="${escape(o.image)}" width="${o.imageWidth}" height="${o.imageHeight}" alt="${text(o.imageAlt)}" loading="lazy"></div>
    </article>
    ${fieldFleetHtml}`;

  const craftHtml = data.craft.map(col => {
    const slidesHtml = col.slides.map(s => `<button class="craft-slide" type="button" data-lightbox-src="${escape(s.src)}" data-lightbox-caption="${text(s.caption)}" aria-label="${text(s.caption)}"><img src="${escape(s.src)}" width="1280" height="720" alt="${text(s.alt)}" loading="lazy"></button>`).join('');
    const codeBlock = col.mediaType === 'code' ? `<div class="carbon-window"><div class="carbon-bar"><span class="dot-red"></span><span class="dot-yellow"></span><span class="dot-green"></span><span class="carbon-title">${escape(col.codeTitle)}</span></div><pre><code>${escape(col.codeSnippet)}</code></pre></div>` : '';
    const linkBlock = col.links ? `<div class="craft-links">${col.links.map(l => `<a class="editorial-link-dark" href="${escape(l.url)}" ${external}><span>${text(l.label)}</span>${icon(l.icon)}</a>`).join('')}</div>` : '';
    return `<article class="craft-col">
      <span class="hollow-num" aria-hidden="true">${escape(col.num)}</span>
      <h3>${text(col.title)}</h3>
      <p class="craft-desc">${text(col.description)}</p>
      ${codeBlock}
      <div class="craft-slides">${slidesHtml}</div>
      ${linkBlock}
    </article>`;
  }).join('\n');

  const paperLabel = language === 'zh' ? '论文' : 'Paper';
  const codeLabel = language === 'zh' ? '源码' : 'Code';
  const videoLabel = language === 'zh' ? '视频' : 'Video';
  const citeLabel = language === 'zh' ? '引用' : 'Cite';
  const matchesFilter = (paper, filter) => filter === 'all' ? true : (filter === 'first' ? paper.role === 'first' : paper.type === filter);

  const publicationsHtml = data.publications.map((paper, index) => {
    const visible = matchesFilter(paper, activeFilter);
    const codeBtn = paper.codeUrl ? `<a href="${escape(paper.codeUrl)}" ${external}><span>${codeLabel}</span>${icon('code-xml')}</a>` : '';
    const videoBtn = paper.videoUrl ? `<a href="${escape(paper.videoUrl)}" ${external}><span>${videoLabel}</span>${icon('video')}</a>` : '';
    return `<article class="publication-row" data-role="${escape(paper.role)}" data-type="${escape(paper.type)}"${visible ? '' : ' hidden'}>
      <span class="publication-year">${escape(paper.year)}</span>
      <div class="pub-main-col">
        <h3><a href="${escape(paper.url)}" ${external}>${escape(paper.title)}</a></h3>
        <p class="publication-authors">${paper.authors.map(name => name === 'Siyuan Yang' ? `<strong>${escape(name)}</strong>` : escape(name)).join(', ')}</p>
        <p class="publication-venue">${escape(language === 'zh' ? paper.venueZh : paper.venue)}</p>
      </div>
      <div class="publication-links">
        <a href="${escape(paper.url)}" ${external}><span>${paperLabel}</span>${icon('external-link')}</a>
        ${codeBtn}${videoBtn}
        <button class="citation-button" type="button" data-citation="${index}">${citeLabel}</button>
      </div>
    </article>`;
  }).join('\n');

  const educationHtml = data.education.map(item => `<article class="ledger-row"><span class="ledger-date">${text(item.dates)}</span><div><h3>${text(item.institution)}</h3><p class="ledger-sub">${text(item.qualification)}</p><p class="ledger-desc">${text(item.description)}</p></div></article>`).join('\n');

  const ossFlag = data.opensource.flagship;
  const ossFlagMetrics = ossFlag.metrics.map(m => `<div class="oss-metric"><span class="oss-metric-val">${escape(m.value)}</span><span class="oss-metric-lbl">${text(m.label)}</span></div>`).join('');
  const ossFlagLinks = ossFlag.links.map(l => `<a class="editorial-link-dark" href="${escape(l.url)}" ${external}><span>${text(l.label)}</span>${icon(l.icon)}</a>`).join('');
  const ossFlagTags = ossFlag.tags.map(tg => `<span class="oss-tag">${escape(tg)}</span>`).join('');
  const ossCards = data.opensource.items.map(item => {
    const tags = item.tags.map(tg => `<span class="oss-tag">${escape(tg)}</span>`).join('');
    const links = item.links.map(l => `<a class="editorial-link-dark" href="${escape(l.url)}" ${external}><span>${text(l.label)}</span>${icon(l.icon)}</a>`).join('');
    return `<article class="oss-card">
      <div class="oss-card-media"><img src="${escape(item.image)}" width="${item.imageWidth}" height="${item.imageHeight}" alt="${text(item.imageAlt)}" loading="lazy"></div>
      <div class="oss-card-body">
        <div class="oss-card-top"><span class="oss-index">${escape(item.index)}</span><div class="oss-tags">${tags}</div></div>
        <h3>${escape(item.name)}</h3>
        <p class="oss-sub">${text(item.subtitle)}</p>
        <p class="oss-desc">${text(item.description)}</p>
        <div class="oss-links">${links}</div>
      </div>
    </article>`;
  }).join('\n');
  const ossEco = data.opensource.ecosystem.map(e => `<a class="oss-eco-link" href="${escape(e.url)}" ${external}><strong>${escape(e.name)}</strong><span>${text(e.label)}</span>${icon('arrow-up-right')}</a>`).join('');
  const opensourceHtml = `<div class="oss-bento">
    <article class="oss-flagship">
      <span class="reg-pin reg-pin-tl" aria-hidden="true"></span>
      <span class="reg-pin reg-pin-tr" aria-hidden="true"></span>
      <span class="reg-pin reg-pin-bl" aria-hidden="true"></span>
      <span class="reg-pin reg-pin-br" aria-hidden="true"></span>
      <div class="oss-flagship-media"><img src="${escape(ossFlag.image)}" width="${ossFlag.imageWidth}" height="${ossFlag.imageHeight}" alt="${text(ossFlag.imageAlt)}" loading="lazy"></div>
      <div class="oss-flagship-body">
        <div class="oss-card-top"><span class="oss-index">${escape(ossFlag.index)}</span><div class="oss-tags">${ossFlagTags}</div></div>
        <h3>${escape(ossFlag.name)}</h3>
        <p class="oss-sub">${text(ossFlag.subtitle)}</p>
        <p class="oss-desc">${text(ossFlag.description)}</p>
        <div class="oss-metrics">${ossFlagMetrics}</div>
        <div class="oss-links">${ossFlagLinks}</div>
      </div>
    </article>
    ${ossCards}
    <div class="oss-eco-bar"><span class="oss-eco-k">${language === 'zh' ? '相关仓库' : 'ECOSYSTEM'}</span><div class="oss-eco-list">${ossEco}</div></div>
  </div>`;

  const experienceHtml = data.experience.map(item => `<article class="ledger-row"><span class="ledger-date">${text(item.dates)}</span><div><h3>${text(item.title)}</h3><p class="ledger-sub">${text(item.organization)}</p><p class="ledger-desc">${text(item.description)}</p></div></article>`).join('\n');
  const honorsHtml = data.honors.map(item => `<article class="honor-row"><span class="ledger-date">${escape(item.date)}</span><div><h3>${text(item.title)}</h3><p class="ledger-desc">${text(item.detail)}</p></div><span class="honor-scope">${text(item.tierLabel)}</span></article>`).join('\n');
  const practiceHtml = data.practice.map(item => `<article class="practice-item"><h3>${text(item.title)}</h3><p>${text(item.description)}</p></article>`).join('\n');

  return {
    stages: stagesHtml,
    field: fieldHtml,
    craft: craftHtml,
    opensource: opensourceHtml,
    publications: publicationsHtml,
    education: educationHtml,
    experience: experienceHtml,
    honors: honorsHtml,
    practice: practiceHtml
  };
};
