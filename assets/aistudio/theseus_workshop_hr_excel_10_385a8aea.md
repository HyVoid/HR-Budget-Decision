# HR 预算审核与决策支持工具 — Excel 实施方案（10表架构版）

> **产品定位**：Reference-Based Business Decision Tool（基于专业参考依据的业务决策工具）  
> **适用对象**：Theseus Workshop 顾问团队、财务/HR 预算审核专家、企业管理层  
> **架构版本**：v2.0（升级自 8-Sheet 核算版，新增 `Reference Library` 与 `Benchmark Assessment` 核心决策层）

---

## 一、 方案总览与三层审核架构

本方案旨在将传统的“规则核验型”预算审核表，升级为具备**计算核验 + 专业基准判断 + 管理层决策输出**三大能力的标准化 Excel 顾问工具。通过将“计算引擎”与“专业基准库”解耦，确保工具既满足单次项目的严谨审计要求，又具备跨行业（如工程造价、库存控制、项目预算）复用的产品化能力。

### 1.1 三层审核逻辑映射

| 逻辑层级 | 核心定位 | 回答的核心问题 | 承担主体 | 对应工作表 |
| :--- | :--- | :--- | :--- | :--- |
| **Layer 1: Calculation & Validation** | 自动化计算与规则核验 | 算得对不对？数据完整吗？分摊勾稽准确吗？ | Excel 公式引擎自动执行 | `01` ~ `07` |
| **Layer 2: Reference & Benchmark** | 专业基准比对与顾问研判 | 预算假设合不合理？是否符合行业实践？有无管理风险？ | 顾问人工判断 + 基准库联动 | `09`, `10`（及 `03`~`07` 状态回写） |
| **Layer 3: Management Decision** | 风险汇总与管理层行动 | 哪些要调整？哪些风险可接受？哪些需审批？ | 管理层审阅与决策留痕 | `08`（联动 `10`） |

### 1.2 10 个工作表（Worksheet）标准架构与命名规范

为保证跨表公式简洁、避免空格引发的引用错误，建议工作表标签采用**“两位数字前缀 + 简明英文名”**的命名规范：

| 序号 | 标签名（Sheet Name） | 所属层级 | 核心职责 | 主要维护人 |
| :---: | :--- | :--- | :--- | :--- |
| **01** | `01_Control_Mapping` | 基础配置 | 全局参数、科目/部门映射、下拉列表源、校验阈值、配色与版本说明 | 顾问（项目初始化） |
| **02** | `02_Source_Data` | 数据输入 | 标准化原始数据录入区（编制、薪资、福利、HR OPEX、历史实际数） | 客户 / 顾问 |
| **03** | `03_Workforce_Val` | Layer 1 + 2 | 人员编制、净增、空缺率、替补假设核验 + Benchmark 状态联动 | Excel 自动 + 顾问 |
| **04** | `04_Comp_Benefits` | Layer 1 + 2 | 调薪幅度、奖金计提、法定及补充福利测算核验 + Benchmark 状态联动 | Excel 自动 + 顾问 |
| **05** | `05_HR_OPEX_Val` | Layer 1 + 2 | 招聘、培训、员工服务及外包等 HR 运营费用核验 + Benchmark 状态联动 | Excel 自动 + 顾问 |
| **06** | `06_Alloc_Recon` | Layer 1 + 2 | 跨部门/成本中心分摊规则校验、总账与明细勾稽 + Benchmark 状态联动 | Excel 自动 + 顾问 |
| **07** | `07_YoY_Variance` | Layer 1 + 2 | 年度同比差异分析（量差/价差/结构差拆解）+ Benchmark 状态联动 | Excel 自动 + 顾问 |
| **08** | `08_Audit_Dashboard` | Layer 3 | 管理层驾驶舱：计算错误汇总 + 基准偏差分布 + 财务影响 + 待决策事项 | Excel 自动汇总 |
| **09** | `09_Reference_Lib` | Layer 2（库） | 专业参考依据、行业 Benchmark、适用条件、生效日期与局限性库 | 顾问团队独立维护 |
| **10** | `10_Bench_Assess` | Layer 2 + 3 | 顾问审核判断工作台：关联具体预算项与 Reference，输出风险、影响与行动 | 审核顾问填写 |

---

## 二、 核心新增模块详细设计（Sheet 09 & Sheet 10）

为确保公式动态扩展且避免整列引用拖慢性能，**所有核心数据区必须转化为 Excel 超级表（Structured Table，`Ctrl + T`）**。

### 2.1 `09_Reference_Lib`（专业参考与基准库）

*   **超级表名称**：`tbl_Ref_Lib`
*   **维护机制**：独立于具体客户数据，按季度/年度更新；保留历史版本或通过状态字段标记失效基准。

#### 字段结构与工程配置

| 列序 | 字段名（Column Header） | 数据类型 / 输入方式 | 校验规则 / 公式设计 | 业务用途与设计边界说明 |
| :---: | :--- | :--- | :--- | :--- |
| A | `Reference ID` | 文本（主键，手输/序列） | 唯一性条件格式查重（格式如 `REF-001`） | 跨表关联与追溯的唯一锚点 |
| B | `Review Category` | 下拉菜单 | 引用 `01_Control_Mapping` 分类表 | Workforce / Compensation / Benefits / Recruitment / Training / OPEX / Allocation / Variance |
| C | `Benchmark Topic` | 文本 | 必填项 | 具体基准主题（如 Merit Increase, Headcount Planning） |
| D | `Reference Source` | 文本 | 必填项 | 权威来源名称（法规文号、咨询调研报告、公司内部政策名称） |
| E | `Source Type` | 下拉菜单 | 法规 / 行业研究 / 专业指南 / 组织政策 / 历史基准 | 帮助管理层区分“强制合规”与“市场参考” |
| F | `Benchmark / Guidance` | 长文本 | 必填项 | 定性指导原则或参考区间描述（供顾问阅读与报告引用） |
| G | `Ref_Min` *(辅助数值列)* | 数值 / 百分比（可选） | 仅适用于定量基准，否则留空 | 用于辅助触发 Excel 数值偏差提醒（如 `3.0%`） |
| H | `Ref_Max` *(辅助数值列)* | 数值 / 百分比（可选） | 需校验 `Ref_Max >= Ref_Min` | 用于辅助触发 Excel 数值偏差提醒（如 `5.0%`） |
| I | `Unit` *(辅助单位列)* | 下拉菜单 | `%` / `Currency` / `Days` / `Ratio` / `Qualitative` | 防止跨单位误比对 |
| J | `Applicability` | 文本 | **强制必填**（缺失标红） | 适用国家/地区、行业、企业规模、员工层级 |
| K | `Effective Date` | 日期（`YYYY-MM-DD`） | **强制必填** | 生效或发布日期 |
| L | `Validity Status` *(自动列)* | 公式列 | `=IF(K2="","Missing Date",IF(TODAY()-K2>365*2,"Review Needed","Active"))` | 自动提示超过 2 年未复核的参考依据，防范过期标准误用 |
| M | `Source URL` | 超链接 / 文件路径 | 可选 | 原始出处链接或内部知识库路径，支持审计溯源 |
| N | `Limitations` | 长文本 | **强制必填** | 使用限制、样本偏差及豁免说明 |

> **设计说明**：在原定 10 个核心字段基础上，建议增加 `Ref_Min`、`Ref_Max`、`Unit` 与 `Validity Status` 四个轻量辅助列。它们**仅用于辅助提醒与时效监控**，绝不用于替代顾问的专业判断结论。

---

### 2.2 `10_Bench_Assess`（顾问基准评估与决策表）

*   **超级表名称**：`tbl_Bench_Assess`
*   **核心作用**：打通 **“原始预算项 → 专业参考依据 → 顾问研判 → 财务影响 → 管理层决策”** 的完整追溯链路。

#### 字段结构与工程配置

| 列序 | 字段名（Column Header） | 输入方式 | 公式 / 数据验证逻辑 | 用途说明 |
| :---: | :--- | :--- | :--- | :--- |
| A | `Assessment ID` | 自动/手输主键 | 如 `ASM-001`（公式辅助生成或手工顺序编号） | 唯一审核记录编号，供 03~07 模块回链 |
| B | `Source Module` | 下拉菜单 | 引用 `01` 模块列表（`03_Workforce` 等） | 明确该判断归属的审核模块 |
| C | `Budget Item ID` | 文本 / 下拉 | 对应 `03`~`07` 表中的审核项唯一编码（如 `CB-001`） | **实现与原 8 个模块精准联动的关键外键** |
| D | `Review Item` | 文本 / 公式 | 可通过 `XLOOKUP` 或人工录入具体审核事项 | 如“年度员工普调薪资预算（Merit Increase）” |
| E | `Reference ID` | **下拉菜单（强校验）** | 数据验证指向 `=tbl_Ref_Lib[Reference ID]` | 强制关联基准库，杜绝无据判断 |
| F | `Ref Topic & Source` *(自动带出)* | 公式（只读） | `=IF(E2="","",XLOOKUP(E2,tbl_Ref_Lib[Reference ID],tbl_Ref_Lib[Benchmark Topic]&" ("&tbl_Ref_Lib[Reference Source]&")","Not Found"))` | 自动展示依据来源，保障可追溯性 |
| G | `Benchmark / Guidance` *(自动带出)* | 公式（只读） | `=IF(E2="","",XLOOKUP(E2,tbl_Ref_Lib[Reference ID],tbl_Ref_Lib[Benchmark / Guidance],""))` | 自动带出参考指导内容 |
| H | `Actual Budget Assumption` | 链接公式 / 数值 | 跨表引用 `03`~`07` 对应预算假设单元格（如 `='04_Comp_Benefits'!D12`） | 客户实际预算假设值（如 `8.0%`） |
| I | `Auto Variance Flag` *(辅助提示)* | 公式（只读） | 对比 `H` 与 `Ref_Min`/`Ref_Max`（见 3.2 节公式） | **仅作视觉提醒**（如“超出参考上限 +3.0%”），不代表最终结论 |
| J | `Benchmark Assessment` | **顾问人工填写** | 文本输入（建议 100~300 字结构化说明） | 顾问对比分析：解释偏差原因、适用性核查与业务背景 |
| K | `Assessment Result` | **顾问下拉选择** | 强数据验证，仅限 6 项标准分类（见下表） | 最终专业判断分类（**禁止公式自动赋值**） |
| L | `Risk Level` | **顾问下拉选择** | `High` / `Medium` / `Low` / `Info Only` | 综合财务、合规与管理风险定级 |
| M | `Financial Impact` | 数值（货币格式） | 顾问测算或引用偏差金额（如超出区间的潜在多支出额） | 量化管理决策权重（供 Dashboard 汇总） |
| N | `Recommendation` | **顾问人工填写** | 文本输入 | 具体的顾问处理建议（如补充测算依据、拆分晋升预算等） |
| O | `Management Action` | 管理层/顾问填写 | 文本输入 + 可选状态列（`Open` / `Approved` / `Adjusted` / `Accepted`） | 明确责任人、审批动作与闭环状态 |

#### 标准判断分类（`Assessment Result`）字典（配置于 `01_Control_Mapping`）

1. `Within Benchmark`：符合参考范围或指导原则（绿色标签）
2. `Below Benchmark`：低于参考范围（浅蓝/浅黄标签，需关注预算不足或低估风险）
3. `Above Benchmark`：高于参考范围（橙色标签，需关注成本超支风险）
4. `Not Comparable`：因口径、组织结构或业务模式差异，缺乏可比性（灰色标签）
5. `Requires Context`：存在明显偏离，需结合组织战略、人才政策等背景进一步确认（琥珀色高亮）
6. `Policy Exception`：明确偏离既有政策或法规，需专项豁免或强制整改（红色警示）

---

## 三、 跨模块联动机制与核心公式实现

要避免 `09` 和 `10` 成为孤立的“资料附件”，必须在 `03` ~ `07` 五个核心审核模块与 `10_Bench_Assess` 之间建立**双向结构化联动**。

### 3.1 模块联动架构设计

在 `03_Workforce_Val`、`04_Comp_Benefits`、`05_HR_OPEX_Val`、`06_Alloc_Recon`、`07_YoY_Variance` 每个工作表的核心审核摘要区（Review Summary Block）中，统一增加以下 4 个标准联动列：

1. `Budget Item ID`：本表审核项唯一编码（例如：`WF-001`, `CB-001`, `OP-001`, `AR-001`, `YY-001`）。
2. `Calc Validation Status`（Layer 1）：Excel 公式自动判定的计算核验结果（`Pass` / `Error` / `Reconcile Diff`）。
3. `Benchmark Assessment Status`（Layer 2）：自动从 `10_Bench_Assess` 抓取的顾问判断状态。
4. `Linked Assessment ID`（追溯锚点）：自动展示关联的 `ASM-XXX` 编号，方便审阅人一键定位详情。

#### 联动回写公式设计（以 `04_Comp_Benefits` 为例）

假设某审核项编码位于单元格 `A12`（值为 `"CB-001"`）：

*   **抓取 Benchmark Assessment Status**（支持未评估提示与多条评估聚合）：
```excel
=IF(COUNTIF(tbl_Bench_Assess[Budget Item ID], A12)=0,
    "Pending Assessment",
    XLOOKUP(A12, tbl_Bench_Assess[Budget Item ID], tbl_Bench_Assess[Assessment Result], "Check Mapping"))
```
*(若需兼容 Excel 2019 及更早版本，可将 `XLOOKUP` 替换为 `INDEX/MATCH`：`=IFERROR(INDEX(tbl_Bench_Assess[Assessment Result], MATCH(A12, tbl_Bench_Assess[Budget Item ID], 0)), "Pending Assessment")`)*

*   **抓取关联 Assessment ID 及 Risk Level**：
```excel
=IF(COUNTIF(tbl_Bench_Assess[Budget Item ID], A12)=0,
    "-",
    XLOOKUP(A12, tbl_Bench_Assess[Budget Item ID], tbl_Bench_Assess[Assessment ID] & " [" & tbl_Bench_Assess[Risk Level] & "]", ""))
```

### 3.2 典型业务场景穿透示例：员工薪资调整审核

结合您提出的“调薪幅度 8% vs 参考区间 3%–5%”示例，展示数据在三层架构中的完整流转：

1. **Layer 1（`04_Comp_Benefits` 自动计算）**：
   *   `Budget Item ID`：`CB-001`（年度员工薪资调整幅度）
   *   `Actual Budget Assumption`：公式自动计算 `= (预算总薪资 - 基期年化薪资) / 基期年化薪资`，得出 `8.0%`。
   *   `Calc Validation Status`：计算勾稽无误，显示 `Pass`（**算得对**）。
2. **Layer 2 辅助预警（`10_Bench_Assess` 自动比对）**：
   *   顾问新增记录 `ASM-002`，选择 `Budget Item ID = CB-001`，选择 `Reference ID = REF-002`（Merit Increase，`Ref_Min = 3%`, `Ref_Max = 5%`）。
   *   `Auto Variance Flag` 列通过公式自动计算偏差（以百分数差表示，如 $8\% - 5\% = +3\%$）：
   ```excel
   =LET(
       act, H3,
       min_v, XLOOKUP(E3, tbl_Ref_Lib[Reference ID], tbl_Ref_Lib[Ref_Min], ""),
       max_v, XLOOKUP(E3, tbl_Ref_Lib[Reference ID], tbl_Ref_Lib[Ref_Max], ""),
       IF(OR(act="", NOT(ISNUMBER(act)), AND(min_v="", max_v="")), "Qualitative / Manual Review",
           IF(AND(max_v<>"", act>max_v), "Above Range (+" & TEXT(act-max_v,"0.0%") & ")",
               IF(AND(min_v<>"", act<min_v), "Below Range (" & TEXT(act-min_v,"0.0%") & ")",
                   "Within Numeric Range"))))
   ```
   *   公式输出：`Above Range (+3.0%)`。**注意：系统仅提示数值差异，绝不自动写入“不合理”。**
3. **Layer 2 顾问判断（`10_Bench_Assess` 人工录入）**：
   *   顾问调研后在 `Benchmark Assessment` 填写：“预算调薪幅度高于参考区间 3 个百分点；需确认是否混入了年度晋升调薪、市场对标补齐或核心人才保留计划，不能直接判定为预算错误。”
   *   顾问在 `Assessment Result` 下拉选择：`Requires Context`；`Risk Level` 选择：`Medium`；`Financial Impact` 填入超出 3% 对应的估算人工成本增量（例如 `$450,000`）。
   *   顾问在 `Recommendation` 填写：“要求 HR 提供调薪政策及员工级拆分明细（普调 vs 晋升 vs 留任），并重新评估超出部分的财务影响。”
4. **状态回写与 Layer 3 呈现**：
   *   `04_Comp_Benefits` 表的 `CB-001` 行自动同步显示：`Calc Validation Status = Pass`，`Benchmark Assessment Status = Requires Context`，`Linked Assessment ID = ASM-002 [Medium]`。
   *   `08_Audit_Dashboard` 自动将该条记录归入“管理层待关注/需补充背景事项”清单，并展示其潜在财务影响 `$450,000`。

---

## 四、 管理层驾驶舱（`08_Audit_Dashboard`）集成设计

Dashboard 必须严格区分 **Layer 1（计算/数据问题）** 与 **Layer 2/3（商业假设/管理决策问题）**，避免将两者混为一谈误导管理层。

### 4.1 页面布局规划（4 大功能区）

1. **顶部 KPI 概览卡（Executive KPI Strip）**：
   *   **预算总览**：总 HR 预算金额、同比增幅（YoY %）、总编制（FTE）。
   *   **Layer 1 健康度**：计算/勾稽错误数（`COUNTIF` 汇总 `03`~`07` 的 `Error` 数量，目标为 `0`）。
   *   **Layer 2 评估进度**：已评估项目数 / 应评估总项目数；`High Risk` 事项数量。
   *   **Layer 3 财务敞口**：待决策/高风险事项对应的潜在财务影响总额（`=SUMIFS(tbl_Bench_Assess[Financial Impact], tbl_Bench_Assess[Risk Level], "High")`）。
2. **中左区：Benchmark Assessment 分布视图**：
   *   基于 `COUNTIF` 统计 6 类 `Assessment Result` 的数量分布条形图。
   *   按模块（Workforce / Comp & Benefits / HR OPEX / Allocation / YoY）交叉统计 `Risk Level` 的热力矩阵。
3. **中右区：Layer 1 vs Layer 2 问题雷达**：
   *   明确拆分“数据与公式修正清单（需财务/HR 修正底稿）”与“预算假设与政策决策清单（需管理层拍板）”。
4. **底部区：管理层 Walkthrough 决策追踪表（动态提取）**：
   *   利用 `FILTER` 函数（或数据透视表）自动提取 `Risk Level` 为 `High` / `Medium` 或 `Assessment Result` 为 `Policy Exception` / `Requires Context` 的核心事项，直接呈现完整追溯链：
     `Budget Item → Actual Assumption → Assessment Result → Reference ID & Source → Financial Impact → Recommendation → Management Action`

---

## 五、 三个核心设计边界的工程级控制措施

为确保工具在实际顾问交付中不走样，必须将三个核心设计边界固化为 Excel 工程规则：

| 设计边界 | 潜在失效风险 | Excel 工程级硬控制措施 |
| :--- | :--- | :--- |
| **1. Reference 不等于统一行业标准** | 顾问将某客户历史数据或单一地区调研误用为普适标准，导致错误结论。 | ① `09_Reference_Lib` 中 `Applicability`、`Effective Date`、`Limitations` 设置条件格式：**任一为空则整行标红警告**。<br>② `Validity Status` 自动监控发布日期，超期自动标黄提示复核。<br>③ `10_Bench_Assess` 自动将 `Applicability` 提示在顾问评估栏旁，强制核对适用性。 |
| **2. 不要让 Excel 自动替代顾问判断** | 用 `IF(Actual>Max, "不合理")` 一刀切，导致管理层误判合理投入（如战略扩招、必要培训）为错误。 | ① **物理列分离**：公式列命名为 `Auto Variance Flag`（浅灰只读），顾问结论列为 `Assessment Result`（浅紫/浅黄手工下拉）。<br>② **禁止自动赋值**：`Assessment Result` 列不写任何默认公式，必须由顾问逐项下拉确认。<br>③ 在工作表顶部及使用说明中明示：“高于或低于 Benchmark 均不直接等同于错误”。 |
| **3. 专业判断必须端到端可追溯** | 管理层质疑某项建议出处时，无法快速定位对应的底稿数字与权威依据。 | ① **外键强约束**：`10_Bench_Assess` 的 `Reference ID` 强制开启 Excel 数据验证（拒绝输入库外无效 ID）。<br>② **唯一编码贯穿**：建立 `Budget Item ID` ↔ `Assessment ID` ↔ `Reference ID` 三码联动。<br>③ **孤儿项检查**：在 `01_Control_Mapping` 设置审计检查面板，自动检测是否存在“未关联 Reference 的 Assessment”或“未填写 Assessment 的关键预算项”。 |

---

## 六、 Excel 工程建模规范与用户体验标准

为达到 **Theseus Workshop** 商业级交付水准，整本工作簿应遵循统一的视觉与防护标准：

1. **色彩编码规范（Color Coding Standards）**：
   *   **蓝色字体 + 浅蓝底色**：原始数据与参数输入单元格（如 `02_Source_Data`、`01_Control_Mapping` 参数）。
   *   **黑色字体 + 白色底色**：本表公式计算结果（Layer 1 计算区）。
   *   **绿色字体**：跨表引用链接（如 `10_Bench_Assess` 引用 `04` 表的预算假设）。
   *   **深紫色字体 + 浅米黄底色**：**顾问专业判断输入区**（`10_Bench_Assess` 的判断、风险评级与建议列，明确区分人工判断与自动公式）。
2. **工作表保护与防误删（Sheet Protection）**：
   *   所有含公式的单元格保持 `Locked`，仅对数据输入区（蓝色）与顾问判断区（米黄色）取消锁定，交付客户前开启工作表保护（允许排序、筛选与列宽调整）。
3. **公式兼容性与防错原则**：
   *   优先使用 `XLOOKUP`、`LET`、`FILTER`（Microsoft 365）；若客户环境为旧版 Office（2016/2019），则统一降级为 `INDEX/MATCH` + 数据透视表，并在 `01_Control_Mapping` 注明兼容版本。
   *   所有除数与跨表查找均包裹防错处理，避免出现 `#DIV/0!`、`#N/A` 破坏 Dashboard 汇总。

---

## 七、 分阶段实施路线图与验收清单

建议按以下 **5 个阶段** 推进开发与测试（预计总工期 5–7 个工作日）：

| 阶段 | 核心任务 | 交付物 | 关键验收标准（QA Checklist） |
| :--- | :--- | :--- | :--- |
| **Phase 1：骨架与字典搭建**（1天） | 创建 10 个标准 Sheet；配置 `01_Control_Mapping` 的所有下拉字典、颜色规范及 `09_Reference_Lib` 表结构。 | 工作簿骨架 v0.1 | 所有命名区域与超级表（`tbl_*`）命名规范无冲突；下拉验证生效。 |
| **Phase 2：Layer 1 引擎构建**（1.5–2天） | 完善 `02_Source_Data` 输入模板及 `03`~`07` 计算勾稽公式；为每个核心审核项分配 `Budget Item ID`。 | 计算引擎完整版 v0.5 | 模拟输入测试数据，所有计算误差为 0，分摊与总账 100% 勾稽。 |
| **Phase 3：Layer 2 联动实现**（1.5天） | 搭建 `10_Bench_Assess` 超级表及跨表查找公式；在 `03`~`07` 增加 4 列联动回写区；植入边界控制条件格式。 | 10表联动版 v0.8 | 修改 `10` 表判断结果，`03`~`07` 状态即时更新；输入无效 `Reference ID` 被系统拦截；过期基准自动标黄。 |
| **Phase 4：Layer 3 驾驶舱开发**（1天） | 搭建 `08_Audit_Dashboard`，集成 KPI 卡、分布图表与管理层 Walkthrough 动态追踪表。 | 完整交付版 v1.0 | Layer 1 错误与 Layer 2/3 风险清晰隔离；高风险财务影响汇总准确无误。 |
| **Phase 5：全链路压测与产品化封装**（1天） | 跑通 5~8 个典型业务场景（含调薪 8% 示例、招聘成本偏低、政策例外等）；清理测试数据生成干净母版；编写操作手册。 | 标准产品母版（`.xlsx`）+ 顾问使用指南 | 任意一条 Dashboard 建议均可在 10 秒内反向追溯至原始数据行与 Reference 原文。 |

---

## 八、 Theseus Workshop 产品化复用蓝图

基于本 10-Sheet 架构，**Theseus Workshop** 可将这套方法沉淀为通用的 **“核心引擎 + 可插拔专业库（Pluggable Reference Engine）”** 产品平台：

```text
[通用底座（标准化复用 80% 架构）]
 ├── 01_Control_Mapping      （通用字典框架 + 行业参数区）
 ├── 08_Audit_Dashboard      （通用三层管理驾驶舱模板）
 ├── 09_Reference_Lib        （标准 14 列专业基准库结构）
 └── 10_Bench_Assess         （标准 15 列顾问判断与追溯引擎）

[行业可替换插件（按垂直场景定制）]
 ├── 场景 A：HR Budget Audit       -> 替换 02~07 为编制/薪酬/HR费用模型 + HR基准库
 ├── 场景 B：Construction Cost     -> 替换 02~07 为工程量清单/单价/变更核验 + 造价指标库
 ├── 场景 C：Inventory Control     -> 替换 02~07 为库龄/周转/呆滞计提核验 + 供应链基准库
 └── 场景 D：Project Budget Review -> 替换 02~07 为WBS/里程碑/应急金核验 + 项目管理基准库
```

**长期资产沉淀建议**：
*   将 `09_Reference_Lib` 独立管理为一个主库文件（Master Reference Library），通过 Power Query 或定期同步机制分发到各个项目工作簿中。
*   每完成一个客户咨询项目，将脱敏后的共性判断逻辑和新增权威出处反哺至主库，使 Theseus Workshop 的 Excel 工具随项目积累产生**复利级专业壁垒**。