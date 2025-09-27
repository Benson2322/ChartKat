# 一、产品概述（MVP）

**产品名（暂定）**：ChartKat（喵图）  
**一句话**：上传/粘贴 CSV → 自动推荐图表 + 中文洞察 → 一键导出与分享，可选离线/本地处理模式。

**目标用户**：
- 运营/市场/产品同学：做周报、月报，需要“快图+快结论”。
- 中小企业老板/咨询顾问：快速看趋势与异常，复制到PPT或飞书文档。
- 数据初学者：不想学复杂BI，只想把 CSV 变成“好看的图 + 中文解读”。

**MVP 范围**（4–6 周）：
1) **数据导入**：上传 CSV 文件 / 粘贴文本 / 示例数据；字段自动识别（时间/数值/分类）。  
2) **自动图型推荐**：基于字段类型与数据特征产出 1–3 个候选（折线/柱状/条形/饼环/散点/面积）。  
3) **中文洞察生成**：趋势/峰谷/异常点/同比/环比/Top-N（统计规则 + LLM 组稿）。  
4) **样式与模板**：主题（明/暗）、标题/单位/千分位/人民币格式、图例/网格线、中文字体。  
5) **导出与分享**：PNG/SVG 下载、复制 Markdown/图片到剪贴板、可选匿名分享链接（公开页面）。  
6) **本地处理开关**：默认数据仅在浏览器内处理；（可选）离线包/Electron 另列里程碑。  
7) **简单自动化**：保存“数据源 URL + 每日更新 → 发送到邮箱/企微”的单一计划任务（MVP 仅支持每日）。

**非目标（MVP 不做）**：多图联动仪表盘、复杂权限/组织、SQL 直连、地图可视化、高级统计/ML。

---

# 二、用户旅程（Happy Path）

1. 进入主页 → “上传 CSV 或粘贴数据”  
2. 系统解析字段（时间/数值/分类），展示预览表格 + 字段类型判定，可手动更改  
3. 自动给出 1–3 个推荐图卡片（含缩略图）  
4. 用户点选其一 → 进入编辑页（标题/单位/配色/图例/坐标/聚合）  
5. 右侧“中文洞察”面板生成要点：趋势、峰谷、异常、同比/环比、Top-N  
6. 导出 PNG/SVG 或复制图+结论；可保存为“项目”，并设置每日从 URL 自动更新

**异常路径**：
- CSV 不规范（分隔符/编码/空行）→ 解析失败提示 + 自动修复选项（选择分隔符/编码、忽略首行空白）。
- 字段类型模糊 → 提示用户手动指定（时间/分类/数值）。

---

# 三、信息架构 / 页面

- **/（首页）**：上传/粘贴、最近项目、示例数据入口
- **/recommend**：字段识别、图型候选卡片
- **/edit/:id**：图表编辑（左侧配置、中央画布、右侧洞察/导出）
- **/share/:token**：公开只读页面（图 + 文案）
- **/jobs**：我的计划任务（数据源 URL、更新时间、投递邮箱）

---

# 四、核心功能规格

## 4.1 CSV 解析
- 支持：逗号/制表符/分号分隔；UTF-8/GBK 自动尝试；首行表头必填。
- 字段推断：
  - **时间型**：能被 `Date.parse` 解析或匹配常见格式（YYYY-MM-DD、YYYY/MM/DD、YYYY-MM、HH:mm、时间戳）。
  - **数值型**：去除千分位与货币/百分号后可解析为数字（如 `12%`→0.12）。
  - **分类型**：字符串且唯一值 < 1000（MVP 阈值可调）。
- 预览：前 100 行渲染，提供“类型下拉”重设。

### 4.1.1 列映射（必备）
- 上传后进入“列映射”步骤，允许手动指定：
  - **X 轴**：时间/类别
  - **Y 轴**：数值（可多选）
  - **分组/系列**：可选一列（用于多系列）
  - **单位/小数位/是否百分比**
- 宽表 ↔ 长表转换：
  - 宽表（`date, a, b, c`）可一键转长表（`date, series, value`）。
  - 若检测到≥2 个数值列，自动建议“多系列对比”。

### 4.1.2 可下载模版（可选，不强制）
- 提供 3 份最小模版，帮助新手快速上手：
- **时间趋势**
```csv
date,metric
2025-09-01,12345
2025-09-02,11890
```
- **多系列对比（长表）**
```csv
date,series,value
2025-09-01,GMV,12345
2025-09-01,Orders,234
```
- **分类排行**
```csv
category,value
Shoes,10234
Bags,8344
```
> UI：在首页 Upload 区域提供“下载模版”下拉；在列映射页右上角提供“查看模版字段要求”。

### 4.1.3 校验与错误提示
- 必填列缺失：明确列名 + 行号范围示例。
- 日期无法解析：展示样例 + 提供格式切换（YYYY-MM-DD/…）。
- 类目过多（>1000）：提示“仅显示 Top-N + 其他”。
- 空值比例过高：在洞察中标注“数据质量风险”。

### 4.1.4 编码与分隔处理
- 优先 UTF-8；自动尝试 `,`/`	`/`;` 分隔；提供手动切换。
- 千分位、货币符号、百分号自动清洗；保留原值供导出追溯。

## 4.2 自动图型推荐（Rule-based MVP）
- 规则示例：
  - 1个时间 + 1~3个数值 → 折线/面积/柱状（按时间升序）。
  - 1个分类 + 1个数值 → 条形（长条优先，分类多时自动 Top-N + 其他）。
  - 2个数值 → 散点（可选添加趋势线）。
  - 占比（和≈100%或含“percentage/%”列）→ 饼/环（<10 类）。
- 候选分评分维度：可读性（重叠/类目数）、故事性（趋势/对比）、美观（长宽比）。

## 4.3 中文洞察生成
- 统计基线：
  - 趋势：线性回归斜率 ± 阈值；
  - 峰谷：局部极值（窗口=5）+ 突变阈值；
  - 异常：z-score > 3 或 IQR 法；
  - 同比/环比：按时间粒度（天/周/月）聚合后计算；
  - Top-N：按度量降序列出前 N。  
- 文案结构：**一句话结论 + 关键数据点 + 可能原因位（可选）**。

## 4.4 编辑器（/edit）
- 标题/副标题、来源、单位/格式（千分位、￥、%）、小数位。  
- 图表：折线/柱状/条形/面积/散点/饼环（MVP 6 类），X/Y 轴、网格、图例位置、颜色主题（明/暗/品牌）。
- 数据处理：聚合（sum/avg/max/min/计数）、时间粒度（日/周/月）。
- 模板：周报/月报/渠道Top10/GMV趋势（默认 3–4 套）。

## 4.5 导出与分享
- 下载：PNG（2x/3x）/SVG；
- 复制：图像到剪贴板、图+洞察 Markdown；
- 分享：生成 `share token` 公共只读链接（可设置 7/30 天失效）。

## 4.6 简易自动化（计划任务）
- 支持“数据源 URL（CSV/Google Sheet 导出链接） + 每日 09:00 解析 + 发送到邮箱/企微 Webhook”。
- **契约化模版（建议）**：为每个计划任务固定字段名/格式（等同于“自动化模版”），后端做严格校验：
  - 校验项：必须列、数据类型、日期解析、空值比例阈值、最大类目数。
  - 失败：重试 3 次并发送**错误报告**（缺列、无法解析的示例行、建议修复）。
- 成功：附带“图 + 中文洞察”快照发送。

## 4.7 隐私与本地处理
- 默认浏览器内处理（不上传原始数据到服务端）；
- 公共分享需显式二次确认（会上传仅用于渲染的最小数据快照）。

---

# 五、数据模型（前端）

```ts
// 字段推断结果
interface FieldMeta { name: string; type: 'time'|'number'|'category'; sample?: string; }

// 图表规范（简化 Vega-Lite 风格）
interface ChartSpec {
  mark: 'line'|'bar'|'bar-horizontal'|'area'|'scatter'|'pie';
  x: { field: string; type: 'time'|'category'|'number'; timeUnit?: 'day'|'week'|'month' };
  y?: { field: string; type: 'number'; aggregate?: 'sum'|'avg'|'max'|'min' };
  series?: { field?: string; type?: 'category' };
  options: { title?: string; theme: 'light'|'dark'; legend?: 'top'|'right'|'none'; currency?: boolean; percent?: boolean };
}

// 洞察结果
interface Insight {
  summary: string; // 一句话
  bullets: string[]; // 要点
  artifacts?: any;  // 异常点索引/TopN 列表等（用于可视化标注）
}
```

---

# 六、接口设计（MVP 单机版可全部前端实现）

**1) /infer-fields**（前端本地）  
- 入参：CSV 文本  
- 出参：`FieldMeta[]`

**2) /recommend-charts**（前端本地）  
- 入参：`FieldMeta[] + 采样数据`  
- 出参：`ChartSpec[]`（1–3 个）

**3) /generate-insights**（前端本地规则 + LLM 可选）  
- 入参：`ChartSpec + 数据`  
- 出参：`Insight`

**4) /export**（前端截图/服务端无头浏览器二选一，MVP 走前端）  
- 入参：`ChartSpec + 数据`  
- 出参：PNG/SVG Blob

**5) /jobs**（简易后端，仅用于计划任务）  
- POST 新建：`{ name, url, cron:'0 9 * * *', email }`  
- GET 列表：`Job[]`  
- PATCH 更新/禁用  

---

# 七、UI 编码稿（线框 → 可落地）

> 说明：以下为基于 **React + Tailwind + ECharts/Vega-Lite** 思路的编码级线框。可直接用作前端雏形。

## 7.1 组件结构

```
src/
  pages/
    Home.tsx         // 上传&示例
    Recommend.tsx    // 字段识别 + 候选卡片
    Editor.tsx       // 编辑器
    Share.tsx        // 公开页
    Jobs.tsx         // 计划任务
  components/
    UploadBox.tsx
    DataPreview.tsx
    FieldTyping.tsx
    ChartCard.tsx
    ChartCanvas.tsx
    InsightPanel.tsx
    Toolbar.tsx
```

## 7.2 主页（Home.tsx）

```tsx
export default function Home() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">ChartKat · CSV 一键出图</h1>
        <a className="text-sm text-blue-600" href="#">文档</a>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border p-6">
          <h2 className="mb-2 text-lg font-semibold">上传或粘贴 CSV</h2>
          {/* <UploadBox /> 占位：拖拽上传 + 文本粘贴 */}
          <div className="mt-4 flex gap-3">
            <button className="rounded-xl bg-blue-600 px-4 py-2 text-white">选择文件</button>
            <button className="rounded-xl border px-4 py-2">粘贴文本</button>
          </div>
          <p className="mt-3 text-sm text-gray-500">支持 .csv / .tsv · 数据默认仅在本地浏览器处理</p>
        </div>

        <div className="rounded-2xl border p-6">
          <h2 className="mb-2 text-lg font-semibold">试试示例数据</h2>
          <ul className="list-disc pl-5 text-sm">
            <li>电商 GMV（按日）</li>
            <li>门店客流（按周）</li>
            <li>渠道转化（分类）</li>
          </ul>
          <button className="mt-4 rounded-xl border px-4 py-2">加载 GMV 示例</button>
        </div>
      </div>

      <section className="mt-10">
        <h3 className="mb-3 text-base font-semibold">最近项目</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {[1,2,3].map(i => (
            <div key={i} className="rounded-xl border p-4">
              <div className="h-28 rounded-lg bg-gray-100" />
              <div className="mt-2 text-sm">GMV 趋势（上次编辑 昨天）</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
```

## 7.3 候选页（Recommend.tsx）

```tsx
export default function Recommend() {
  return (
    <div className="mx-auto max-w-6xl p-8">
      <h2 className="mb-4 text-xl font-bold">字段识别</h2>
      {/* <FieldTyping /> 显示列名与类型下拉 */}

      <h2 className="mt-8 mb-3 text-xl font-bold">推荐图表</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {["折线","条形","饼图"].map((t) => (
          <div key={t} className="rounded-2xl border p-4">
            <div className="h-40 rounded-lg bg-gray-100" />
            <div className="mt-2 font-medium">{t}</div>
            <button className="mt-2 rounded-lg bg-blue-600 px-3 py-1.5 text-white">选择</button>
          </div>
        ))}
      </div>
    </div>
  )
}
```

## 7.4 编辑页（Editor.tsx）

```tsx
export default function Editor() {
  return (
    <div className="grid h-screen grid-cols-12">
      <aside className="col-span-3 border-r p-5">
        <h3 className="mb-3 font-semibold">图表设置</h3>
        <label className="block text-sm">标题</label>
        <input className="mb-3 w-full rounded-lg border p-2" placeholder="GMV 趋势" />
        <label className="block text-sm">图表类型</label>
        <select className="mb-3 w-full rounded-lg border p-2">
          <option>折线</option><option>柱状</option><option>条形</option><option>面积</option><option>散点</option><option>饼/环</option>
        </select>
        <label className="block text-sm">X 轴</label>
        <select className="mb-3 w-full rounded-lg border p-2"><option>date</option></select>
        <label className="block text-sm">Y 轴</label>
        <select className="mb-3 w-full rounded-lg border p-2"><option>gmv</option></select>
        <div className="mt-4 flex gap-2">
          <button className="rounded-lg border px-3 py-2">主题：明</button>
          <button className="rounded-lg border px-3 py-2">网格线</button>
        </div>
      </aside>

      <main className="col-span-6 p-5">
        <div className="h-full rounded-2xl border">
          {/* <ChartCanvas /> 实际渲染图表 */}
          <div className="h-full rounded-2xl bg-gray-100" />
        </div>
      </main>

      <aside className="col-span-3 border-l p-5">
        <h3 className="mb-3 font-semibold">中文洞察</h3>
        <div className="rounded-xl border p-4 text-sm">
          <p>最近 30 天 GMV 持续上升（+18.4%），最高出现在 9 月 20 日；9 月 8 日出现异常低谷，较近 7 日均值低 2.9 个标准差。</p>
          <ul className="mt-2 list-disc pl-5">
            <li>Top-3 峰值日期：9/20、9/18、9/15</li>
            <li>月环比：+12.1%</li>
          </ul>
        </div>
        <div className="mt-4 flex gap-2">
          <button className="rounded-lg border px-3 py-2">复制洞察</button>
          <button className="rounded-lg bg-blue-600 px-3 py-2 text-white">导出 PNG</button>
        </div>
      </aside>
    </div>
  )
}
```

## 7.5 公开页（Share.tsx）

```tsx
export default function Share() {
  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="text-xl font-bold">GMV 趋势（近 30 天）</h1>
      <div className="my-4 h-72 rounded-2xl bg-gray-100" />
      <div className="rounded-xl border p-4 text-sm">最近 30 天 GMV 上升 +18.4%，峰值在 9/20；9/8 为异常低谷。</div>
      <p className="mt-6 text-xs text-gray-500">由 ChartKat 生成 · 链接 30 天后失效</p>
    </div>
  )
}
```

---

# 八、示例 CSV（日度 GMV）

```csv
date,gmv,orders
2025-08-25,123456,2345
2025-08-26,118900,2301
2025-08-27,130220,2440
2025-08-28,142110,2603
2025-08-29,138000,2510
2025-08-30,150330,2701
2025-08-31,149980,2688
```

---

# 九、埋点 & 指标（MVP）
- 转化：上传成功率、从推荐页进入编辑页 CTR、导出次数/日、分享链接创建率。  
- 留存：项目回访率（7/30 天）、计划任务启用率、模板使用率。  
- 质量：洞察复制率、异常检测命中率（人工反馈）。

---

# 十、技术栈 & 里程碑

**前端**：React + Vite + Tailwind + ECharts 或 Vega-Lite（建议 Vega-Lite：语义清晰、易做规则推荐）。  
**后端（可选）**：仅计划任务与分享页托管（Node + SQLite）。  
**里程碑**：
- W1：CSV 解析 & 字段推断、示例数据、候选图渲染。  
- W2：编辑器（标题/轴/聚合/主题）、导出 PNG/SVG。  
- W3：中文洞察（规则版）+ Share 链接。  
- W4：计划任务（每日）+ 邮件投递；打磨空态/错误态/Loading。  

---

# 十一、验收清单（Acceptance Checklist）
- [ ] 1MB CSV（1万行以内）在 3 秒内完成解析与首屏图渲染（本地）。
- [ ] 自动推荐至少 2 个备选图，切换后不丢失配置。
- [ ] 中文洞察包含：趋势方向、1 个峰值、1 个低谷、1 个异常点、1 个同比/环比指标。
- [ ] PNG/SVG 导出成功，中文字体不乱码。
- [ ] 分享链接可关闭/过期；默认关闭。
- [ ] 计划任务能按日拉取 URL 数据并发送邮件，失败有通知。
- [ ] **列映射可用**：可指定 X/Y/系列/单位；宽表↔长表转换成功。
- [ ] **模版下载**：首页与列映射页均可获取 3 份 CSV 模版；从模版导入可一键完成映射。
- [ ] **校验清单**：缺列/日期解析/类目过多/空值比例提示完整，错误信息含示例行。

