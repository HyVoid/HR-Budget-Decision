
# HR Budget Audit & Decision Support Tool: Workforce Cost Validation, Benchmark Assessment & Risk Dashboard (Excel Template)

An **HR Budget Audit and Decision Support Excel Workbook (`.xlsx`)** built for HR managers, HR business partners, financial controllers, FP&A analysts, internal auditors, and management consultants. It connects **automated workforce, compensation, HR OPEX, cost allocation, and year-over-year variance validation** with a **documented professional reference library**, **consultant benchmark assessments**, and a **traceable management decision dashboard** inside one structured offline workbook.

**Try the workflow:** [Open the Interactive Browser Trial Experience](https://hyvoid.github.io/HR-Budget-Decision/). Explore a representative three-layer HR budget review workflow in your browser to see how numerical validation, benchmark flags, and management decisions stay cleanly separated. This browser trial demonstrates the problem-solving process; it does not include the full 10-worksheet Excel architecture, structured `tbl_*` audit tables, reference library governance, or permanent local audit archiving.

**Use the Excel workbench:** [Get the HR Budget Audit & Decision Support Excel Workbook (`.xlsx`)](https://theseusworkshop.com/l/sdqrkn?utm_source=github&utm_medium=GitHub%20README). Run recurring HR budget reviews locally on your own headcount, compensation, and departmental OPEX records while maintaining traceable audit documentation offline, backed by a 30-day money-back guarantee.

## Browser Demo vs. Excel Workbook at a Glance

The **Browser Demo** (hosted via GitHub Pages) is a lightweight trial experience designed to walk through how calculation checks, benchmark deviations, and professional judgment work together before you adopt the spreadsheet. The **Excel Workbook (`.xlsx`)** is the complete offline audit system spanning **10 coordinated worksheets** (`01_Control_Mapping` through `10_Bench_Assess`) across three distinct governance layers.

| Capability / Component | Browser Demo (Trial Experience) | Excel Workbook (`.xlsx`) |
| --- | --- | --- |
| **Best For** | Exploring the three-layer HR budget review logic with illustrative assumptions | Running formal annual HR budget audits, multi-department reviews, and board approval packs locally |
| **Access & Format** | Free browser walkthrough (no installation or signup required) | Local Microsoft Excel `.xlsx` workbook (available via [Theseus Workshop](https://theseusworkshop.com/l/sdqrkn?utm_source=github&utm_medium=GitHub%20README)) |
| **Privacy & Offline Use** | Runs in a web browser; use synthetic test figures only | Runs fully offline on your local drive; salary budgets, headcount plans, and consultant notes stay in your own files |
| **Save & Permanent Audit Archiving** | Session-based trial only; does not store review history | Save unlimited local copies for annual budget cycles, revised forecasts, and traceable audit trails |
| **Central Control & Dictionary Mapping** | Representative preset rules | Dedicated `01_Control_Mapping` managing accounts, departments, dropdown dictionaries, and validation thresholds |
| **Five-Module Layer 1 Calculation & Reconciliation** | Simplified preview | Dedicated `03_Workforce_Val`, `04_Comp_Benefits`, `05_HR_OPEX_Val`, `06_Alloc_Recon`, and `07_YoY_Variance` sheets |
| **Governed Professional Reference Library** | Illustrative reference display | Dedicated `09_Reference_Lib` (`tbl_Ref_Lib`) enforcing applicability, effective dates, limitations, and two-year review alerts |
| **Consultant Benchmark Assessment Workspace** | Representative flag preview | Dedicated `10_Bench_Assess` (`tbl_Bench_Assess`) linking `Budget Item ID` $\rightarrow$ `Assessment ID` $\rightarrow$ `Reference ID` with six manual classifications |
| **Executive Audit & Decision Dashboard** | Basic summary view | Dedicated `08_Audit_Dashboard` separating calculation errors from benchmark risks, high-risk financial exposure, and open actions |
| **Formula Transparency & Cell Protection** | Fixed web interface | Inspectable native Excel formulas (`XLOOKUP`, `LET`, `FILTER`, `SUMIFS`, `COUNTIF`, plus `INDEX/MATCH` legacy pattern) with locked formula / unlocked input conventions |

*Note: Current pricing, licensing, and delivery details for the Excel workbook are listed on the [official product page](https://theseusworkshop.com/l/sdqrkn?utm_source=github&utm_medium=GitHub%20README).*

## What It Helps You Track

An HR budget can reconcile to the penny and still carry unrealistic headcount assumptions, unsupported compensation increases, or unexamined cost risks. This workbook structures six recurring HR budget review areas into one auditable workflow:

| User Question / Budget Review Pain Point | What the Workbook Handles | Result or Decision Supported |
| --- | --- | --- |
| **Are planned headcount and hiring assumptions financially coherent?** | Separates planned headcount, net workforce changes, vacancy assumptions, and replacement hiring inside `03_Workforce_Val`. | Surfaces headcount-driven budget movements clearly so hiring plans can be challenged before approval. |
| **Is our proposed compensation and benefits increase reasonable in context?** | Evaluates salary adjustment percentages, bonus provisions, statutory benefits, and supplementary benefits inside `04_Comp_Benefits` and links them to `09_Reference_Lib`. | Compares proposed increases against documented reference ranges while prompting context on merit, promotions, and retention. |
| **Are recruitment, training, and HR operating expenses properly scrutinized?** | Reviews recruitment, training, employee services, outsourcing, and other HR OPEX against historical actuals and references in `05_HR_OPEX_Val`. | Moves operating-expense reviews beyond submitted headline totals to category-level justification. |
| **Do departmental HR allocations reconcile to accounting totals?** | Tests cross-department allocation rules and cost-center distributions against general totals inside `06_Alloc_Recon`. | Exposes unexplained allocation discrepancies (`Reconcile Diff`) separately from business-assumption debates. |
| **What actually drove our year-over-year HR budget increase?** | Decomposes annual budget movements across workforce volume, unit cost/price, and structural composition in `07_YoY_Variance`. | Explains clearly whether spending grew due to more staff, higher pay rates, or shifting cost mix. |
| **Which audit findings carry real financial exposure and need action?** | Links budget items to references, risk levels (`High`, `Medium`, `Low`, `Info Only`), financial impacts, and action statuses across `10_Bench_Assess` and `08_Audit_Dashboard`. | Turns scattered review notes into prioritized management actions (`Open`, `Approved`, `Adjusted`, `Accepted`). |

## Quick Start Workflow

The workbook runs on a repeatable three-layer review pipeline—**Configure -> Import & Validate -> Benchmark & Assess -> Decide & Maintain**—in four structured steps:

### Step 1: Configure Review Scope, Mapping & Reference Library (`01_Control_Mapping` & `09_Reference_Lib`)

Define your budget review period, comparison year, department and cost-center mapping, workforce and compensation categories, validation thresholds, and dropdown dictionaries in `01_Control_Mapping`. Review or populate `09_Reference_Lib` (`tbl_Ref_Lib`) with applicable professional references—completing mandatory `Applicability`, `Effective Date`, and `Limitations` fields so validity monitoring stays active.

### Step 2: Load Existing HR Budget & Historical Data (`02_Source_Data`)

Paste or load your existing spreadsheet exports into `02_Source_Data` (`tbl_Source_Data`), including planned headcount records, salary/bonus/benefits budgets, recruitment and training spend, departmental HR operating expenses, prior-year budgets, historical actuals, and cost allocation records.

### Step 3: Separate Calculation Errors from Benchmark Assessments (`03`–`07` & `10_Bench_Assess`)

Inspect the five analytical modules (`03_Workforce_Val` through `07_YoY_Variance`) to verify **Layer 1** calculation accuracy and reconciliation (`Pass`, `Error`, `Reconcile Diff`). For material assumptions or deviations, open `10_Bench_Assess` (`tbl_Bench_Assess`), link each `Budget Item ID` to a valid `Reference ID`, review the automated numerical flag (`Auto Variance Flag`), and record a deliberate manual `Assessment Result`, `Risk Level`, estimated `Financial Impact`, and `Recommendation`.

### Step 4: Review Executive Priorities & Maintain Across Cycles (`08_Audit_Dashboard`)

Open `08_Audit_Dashboard` to review two cleanly separated agendas: (1) **Data & Calculation Corrections** for HR/Finance to fix, and (2) **Budget Assumptions & Management Decisions** requiring evidence, approval, adjustment, or explicit risk acceptance. Whenever assumptions shift during budget iterations, refresh `02_Source_Data` and update `Management Action` statuses without rebuilding the model.

> **Browser Demo vs. Full Excel Scope:** You can preview how the three-layer audit logic separates calculation checks from benchmark judgment in the [Interactive Browser Trial Experience](https://hyvoid.github.io/HR-Budget-Decision/). Full 10-worksheet validation across workforce, compensation, OPEX, allocation reconciliation, YoY variance, governed `tbl_Ref_Lib` / `tbl_Bench_Assess` traceability, and permanent local archiving require the [Excel Workbook (`.xlsx`)](https://theseusworkshop.com/l/sdqrkn?utm_source=github&utm_medium=GitHub%20README).

## The Business Logic & Methodology

### The Industry Logic Behind HR Budget Auditing (and 4 Costly Blind Spots)

> **Core Principle:** A budget can pass every arithmetic check and still be commercially unreasonable. Reliable HR budget governance separates three distinct questions: **1. Are the numbers and reconciliations correct?** **2. Are the underlying assumptions supported by applicable references?** **3. What financial exposure must management adjust, approve, or explicitly accept?**

HR and finance teams routinely miss critical budget risks because of four structural blind spots:

#### 1. The "Arithmetic Pass = Reasonable Budget" Blind Spot

* **What happens in practice:** *Illustrative example:* An organization proposes an $8.0\%$ annual salary increase (raising annualized payroll from $\$15{,}000{,}000$ to $\$16{,}200{,}000$). Because every employee row sums cleanly and allocates across departments with zero formula errors, a conventional review marks the budget ready for approval—or a rigid threshold check rejects the entire $8.0\%$ simply because an external merit range is $3.0\%$–$5.0\%$.

* **Why the common approach fails:** Both reactions skip essential context. A single $8.0\%$ figure can blend routine merit increases, promotions, market equity corrections, and targeted retention packages—representing an illustrative $\$450{,}000$ incremental exposure above the $5.0\%$ merit ceiling that must be explained rather than blindly approved or rejected.

* **The consequence:** Management either rubber-stamps unsupported payroll expansion or blocks strategic retention adjustments without examining the actual cost drivers.

* **How this workbook addresses it:** Layer 1 confirms calculation accuracy (`Pass`), Layer 2 triggers `Above Range (+3.0%)` as an alert while requiring a manual consultant classification (`Requires Context`), and Layer 3 tracks the follow-up action on `08_Audit_Dashboard`.

#### 2. The "Universal Benchmark" Blind Spot

* **What happens in practice:** A reviewer sees that recruitment or training spend exceeds an external industry survey average and recommends cutting the budget down to the survey number.

* **Why the common approach fails:** External benchmarks carry strict scope boundaries—country, regulatory regime, industry model, company size, employee seniority, and publication date. An outdated survey or mismatched peer group cannot function as a mandatory spending cap.

* **The consequence:** Operational budgets get cut arbitrarily using non-comparable or stale references, eroding credibility during leadership reviews.

* **How this workbook addresses it:** `09_Reference_Lib` enforces mandatory `Applicability`, `Effective Date`, and `Limitations` fields, triggers a `Review Needed` reminder after two years (`TODAY() - Effective_Date > 365 * 2`), and provides explicit `Not Comparable` and `Requires Context` assessment outcomes.

#### 3. The "Blended Error vs. Management Risk" Blind Spot

* **What happens in practice:** Leadership opens an audit summary containing twenty red flags—mixing broken reconciliation totals, missing source dates, above-benchmark hiring proposals, and approved strategic exceptions—and tells HR to "fix all errors."

* **Why the common approach fails:** Calculation accuracy and business reasonableness are independent dimensions. Lumping them together treats legitimate strategic proposals like math mistakes while letting genuine accounting discrepancies hide among advisory comments.

* **The consequence:** Technical errors slip past approval while review meetings stall over misunderstood warning flags.

* **How this workbook addresses it:** The workbook maintains distinct status fields across Layer 1 (`Pass`, `Error`, `Reconcile Diff`), Layer 2 (six manual `Assessment Result` values), and Layer 3 (`Open`, `Approved`, `Adjusted`, `Accepted`), presenting technical fixes and management decisions separately on `08_Audit_Dashboard`.

#### 4. The "Headline YoY Growth" Blind Spot

* **What happens in practice:** Management sees total HR spend rising $12\%$ year over year, with departmental cost allocations buried across multi-tab submissions.

* **Why the common approach fails:** Headline totals cannot distinguish whether growth comes from additional headcount (volume), higher pay or vendor rates (unit cost), or a shifting mix of roles and programs (structure)—nor verify that departmental splits tie back to accounting totals.

* **The consequence:** Executives debate total budget ceilings without knowing which specific lever drives the increase.

* **How this workbook addresses it:** `06_Alloc_Recon` reconciles departmental distributions to accounting totals while `07_YoY_Variance` isolates volume, price, and structural drivers explicitly.

### Why Understanding Three-Layer Budget Auditing Is Easy — But Applying It Yourself Breaks Down

Understanding the difference between a math check and a benchmark judgment is straightforward. Maintaining that discipline across an entire multi-department HR budget in ad-hoc spreadsheets breaks down because six operational controls constantly interact:

| Interacting Factor | What Goes Wrong in a DIY Spreadsheet / Manual Process | How This Workbook Handles It |
| --- | --- | --- |
| **End-to-End Audit Traceability** | Review comments live in emails or slides detached from the specific budget rows and external surveys that triggered them. | Enforces a three-key relational chain (`Budget Item ID` $\rightarrow$ `Assessment ID` $\rightarrow$ `Reference ID`) so any dashboard recommendation traces back to source data and reference scope immediately. |
| **Separating Automated Flags from Human Judgment** | Formulas that auto-label anything above `Ref_Max` as "Fail" or "Excessive" turn nuance into false rejections and misclassify qualitative reviews. | Uses `Auto Variance Flag` strictly as an informational signal (`Above Range`, `Below Range`, `Within Numeric Range`, `Qualitative / Manual Review`) while keeping `Assessment Result` a controlled manual choice. |
| **Reference Staleness & Missing Scope** | Copied industry benchmarks sit in old tabs for years with no record of their publication date, geography, or sampling limits. | Requires `Applicability`, `Effective Date`, and `Limitations` in `tbl_Ref_Lib`, monitored automatically for `Missing Date` and `Review Needed` ($>2$ years). |
| **Expanding Multi-Department Records** | Adding new cost centers, budget lines, or assessment notes breaks fixed cell ranges and manual cross-sheet lookup references. | Converts core datasets into structured Excel Tables (`tbl_Source_Data`, `tbl_Ref_Lib`, `tbl_Bench_Assess`, and module `tbl_*` tables) so formulas expand cleanly with new records. |
| **Protecting Logic While Allowing Reviewer Input** | Multiple HR, finance, and consulting reviewers inadvertently overwrite lookup formulas when typing notes or adjustments. | Uses explicit visual formatting and sheet-protection rules: blue inputs and dark-purple consultant judgments remain unlocked, while black local formulas and green cross-sheet links stay locked. |
| **Consolidating High-Risk Financial Exposure** | Quantified exposures sit scattered across comment columns, making it hard to roll up total high-risk budget impact for executive sign-off. | Aggregates numeric `Financial Impact` dynamically via `SUMIFS` by `Risk Level` (`High`, `Medium`, `Low`, `Info Only`) directly onto `08_Audit_Dashboard`. |

### Everyday DIY Budget Reviews vs. This Workbook

Experienced controllers and consultants can review HR budgets using ad-hoc spreadsheets and slide decks given enough time. The practical difference is traceability, consistency across departments, and repeatable governance:

| Real-World Challenge | Common DIY / Ad-Hoc Review Approach | How This Workbook Handles It |
| --- | --- | --- |
| **Headcount & Hiring Scrutiny** | Planned hires, vacancies, and replacement assumptions sit mixed together in static totals. | Reviews workforce changes systematically inside `03_Workforce_Val` to isolate headcount-driven budget shifts. |
| **Challenging Compensation & OPEX Assumptions** | Mathematically correct increases pass unchecked, or get challenged informally with unverified rules of thumb. | Benchmarks assumptions against documented ranges in `09_Reference_Lib` and captures structured rationale in `10_Bench_Assess`. |
| **Allocation Reconciliation & YoY Drivers** | Allocation gaps stay hidden across tabs and annual increases lack volume/price/mix decomposition. | Reconciles departmental allocations (`06_Alloc_Recon`) and separates volume, unit cost, and structural variance (`07_YoY_Variance`). |
| **Turning Audit Findings into Decisions** | Comments, references, financial exposure, and follow-up actions scatter across emails and decks. | Connects each budget item to its reference, risk level, financial impact, recommendation, and management action on `08_Audit_Dashboard`—while leaving final policy exceptions, compensation strategy, and budget sign-off under leadership control. |

## Who Uses It & Supported Scenarios

### Intended Users

* **HR Managers & HR Business Partners (HRBPs):** Validate workforce plans, compensation budgets, and departmental HR operating expenses before presenting submissions to finance and leadership.

* **Financial Controllers & FP&A Analysts:** Reconcile departmental cost allocations, explain year-over-year volume/price/mix variances, and quantify financial exposure on aggressive budget assumptions.

* **Internal Auditors & Budget Review Specialists:** Maintain documented evidence, consistent six-tier assessment criteria, and traceable review conclusions across budget cycles.

* **Management & HR Consultants:** Conduct independent HR budget reviews for clients using a structured reference library and transparent risk-prioritized recommendations.

* **Business Owners & Department Heads:** Separate technical spreadsheet errors from genuine strategic spending choices so budget approval meetings focus on real trade-offs.

### Supported Scenarios

* **Annual HR Budget Approval Cycles:** Auditing multi-department headcount, salary adjustment, bonus, benefits, and HR OPEX submissions prior to board or executive sign-off.

* **Mid-Year Reforecasts & Variance Reviews:** Refreshing `02_Source_Data` with updated actuals to reassess vacancy assumptions, retention spending, and cost-center allocations without rebuilding the workbook.

* **Independent Consulting & Internal Audit Engagements:** Delivering a documented, traceable audit file linking every recommendation to its underlying `Budget Item ID` and `Reference ID`.

### Scope Boundaries & Limitations

This workbook is a **focused HR budget audit, benchmark assessment, and management decision-support tool** in Microsoft Excel. Out of the box, it is **not** intended to replace:

* A full enterprise HRIS, payroll processing engine, benefits administration platform, or general-ledger accounting system.

* A formal statutory compliance opinion or bespoke external compensation-consulting study (references stored in `09_Reference_Lib` remain subject to applicability verification, and an `Active` validity status only confirms the record is within its two-year review window—not that it is legally binding).

* Automated executive judgment (`Auto Variance Flag` never assigns `Assessment Result` automatically, and estimated `Financial Impact` requires reviewer input based on context).

* **Excel Compatibility:** Core modern formulas use `XLOOKUP`, `LET`, `FILTER`, and structured Table references (**Microsoft 365** or **Excel 2021+ / Excel 2024** recommended). Legacy environments (Excel 2019 and earlier) require compatible `INDEX/MATCH`, `IFERROR`, and PivotTable alternatives as documented in the Formula Reference below.

## Technical Details

### Workbook Architecture (Three-Layer Governance Across 10 Worksheets)

#### 1. Three-Layer Review Architecture

| Layer | Function | Core Question | Execution |
| --- | --- | --- | --- |
| **Layer 1: Calculation & Validation** | Automated calculations and reconciliation | Are the numbers correct? Is the data complete? Do allocations reconcile? | Excel formula engine |
| **Layer 2: Reference & Benchmark** | Professional benchmark comparison and assessment | Are the budget assumptions reasonable and supported by relevant references? | Consultant assessment supported by `09_Reference_Lib` |
| **Layer 3: Management Decision** | Risk consolidation and management action | What needs adjustment, further investigation, approval, or explicit acceptance? | Management review and decision tracking |

```text
                 HR Budget Inputs
                        |
                        v
          +---------------------------+
          | Layer 1                   |
          | Calculation & Validation  |
          |                           |
          | Workforce                 |
          | Compensation & Benefits   |
          | HR Operating Expenses     |
          | Allocation Reconciliation |
          | Year-over-Year Variance   |
          +---------------------------+
                        |
                        v
          +---------------------------+
          | Layer 2                   |
          | Reference & Benchmark     |
          |                           |
          | Professional References   |
          | Applicable Benchmarks     |
          | Consultant Assessment     |
          | Risk & Financial Impact   |
          +---------------------------+
                        |
                        v
          +---------------------------+
          | Layer 3                   |
          | Management Decision       |
          |                           |
          | Audit Dashboard           |
          | Risk Prioritization       |
          | Recommendations           |
          | Management Actions        |
          +---------------------------+
                        |
                        v
              Traceable Decisions
```

#### 2. The 10-Sheet Workbook Structure

| Sheet | Worksheet Name | Primary Responsibility | Review Layer |
| --- | --- | --- | --- |
| 01 | `01_Control_Mapping` | Global parameters, account & department mapping, dropdown dictionaries, validation thresholds, version info | Foundation |
| 02 | `02_Source_Data` | Standardized input area for workforce, compensation, benefits, HR OPEX, and historical actuals | Input |
| 03 | `03_Workforce_Val` | Headcount planning, net workforce changes, vacancy rates, and replacement assumptions | 1 + 2 |
| 04 | `04_Comp_Benefits` | Salary adjustments, bonus provisions, statutory benefits, and supplementary benefits | 1 + 2 |
| 05 | `05_HR_OPEX_Val` | Recruitment, training, employee services, outsourcing, and HR operating expenses | 1 + 2 |
| 06 | `06_Alloc_Recon` | Cross-department cost allocation rules and reconciliation between detailed records and accounting totals | 1 + 2 |
| 07 | `07_YoY_Variance` | Annual variance analysis separating volume, price, and structural changes | 1 + 2 |
| 08 | `08_Audit_Dashboard` | Executive summary of calculation errors, benchmark deviations, financial exposure, and outstanding decisions | 3 |
| 09 | `09_Reference_Lib` | Professional references, industry benchmarks, applicability conditions, effective dates, and limitations | 2 |
| 10 | `10_Bench_Assess` | Consultant assessment workspace linking budget items to references, risk levels, financial impacts, and recommendations | 2 + 3 |

#### 3. Data Flow, Structured Tables & Traceability Keys

```text
01_Control_Mapping
        |
        +-----------------------------+
        |                             |
        v                             v
02_Source_Data                09_Reference_Lib
        |                             |
        v                             v
+----------------------+      10_Bench_Assess
| 03_Workforce_Val     |             ^
| 04_Comp_Benefits     |             |
| 05_HR_OPEX_Val       |-------------+
| 06_Alloc_Recon       |
| 07_YoY_Variance      |
+----------------------+
        |
        v
08_Audit_Dashboard
        ^
        |
10_Bench_Assess
```

* **Structured Tables (`Ctrl + T`):** `tbl_Ref_Lib` (reference library), `tbl_Bench_Assess` (consultant assessments), `tbl_Source_Data` (standardized inputs), and module-specific `tbl_*` tables.

* **Assessment Traceability Chain:** `Budget Item ID` (e.g., `CB-001`) $\rightarrow$ `Assessment ID` (e.g., `ASM-002`) $\rightarrow$ `Reference ID` (e.g., `REF-002`) $\rightarrow$ Reference Source & Applicability $\rightarrow$ Professional Assessment $\rightarrow$ Risk Level & Financial Impact $\rightarrow$ Recommendation & Management Action.

### Browser Trial Architecture vs. Excel Workbook

The GitHub Pages trial (`https://hyvoid.github.io/HR-Budget-Decision-/`) provides an interactive client-side walkthrough of the three-layer HR budget review process. It does not replicate the 10-worksheet relational Excel structure, `tbl_Ref_Lib` and `tbl_Bench_Assess` structured tables, five-module Layer 1 reconciliation sheets, locked/unlocked cell protection conventions, or offline `.xlsx` archiving.

### Illustrative Worked Example: Reviewing an $8.0\%$ Annual Salary Adjustment Budget

*The following scenario uses illustrative figures (not actual company results) to demonstrate how all three layers operate together:*

* **Raw Inputs (`Budget Item ID`: `CB-001`, `Reference ID`: `REF-002`):** Previous annualized salary base $= \$15{,}000{,}000$; Proposed annualized salary budget $= \$16{,}200{,}000$; Reference annual merit range $= 3.0\%$–$5.0\%$.

* **Layer 1 (Calculation Validation):**

  $$
  \text{Salary Adjustment} = \frac{\$16{,}200{,}000 - \$15{,}000{,}000}{\$15{,}000{,}000} = 8.0\% \quad \longrightarrow \quad \text{Calculation Status: } \texttt{Pass}
  $$

* **Layer 2 (Benchmark Assessment — `ASM-002`):** `Auto Variance Flag` returns `Above Range (+3.0%)`. Rather than auto-rejecting the increase, the reviewer investigates merit, promotion, market-correction, and retention components, recording: `Assessment Result` = `Requires Context`, `Risk Level` = `Medium`, illustrative incremental `Financial Impact` = $\$450{,}000$ *(reviewer-estimated exposure, not formula-generated)*, and `Recommendation` = *"Obtain employee-level adjustment breakdown and supporting compensation policy."*

* **Layer 3 (Management Decision — `08_Audit_Dashboard`):** Displays `Calculation Status: Pass`, `Benchmark Status: Requires Context`, `Linked Assessment: ASM-002 [Medium]`, `Estimated Financial Impact: $450,000`, and `Management Action: Open` so leadership can approve with evidence, adjust the plan, or record an explicit exception.

### Formula Reference

#### 1. Reference Library Validity Monitoring (`tbl_Ref_Lib`)

```excel
=IF(K2="", "Missing Date", IF(TODAY()-K2>365*2, "Review Needed", "Active"))
```

*(Alerts when an effective date is missing or older than two years; `Active` indicates only that the review window has not elapsed.)*

#### 2. Reference Lookup in Benchmark Assessment (`tbl_Bench_Assess`)

```excel
' Reference Topic & Source
=IF(E2="", "", XLOOKUP(E2, tbl_Ref_Lib[Reference ID], tbl_Ref_Lib[Benchmark Topic]&" ("&tbl_Ref_Lib[Reference Source]&")", "Not Found"))

' Benchmark / Guidance (read-only lookup)
=IF(E2="", "", XLOOKUP(E2, tbl_Ref_Lib[Reference ID], tbl_Ref_Lib[Benchmark / Guidance], ""))
```

#### 3. Automatic Numerical Variance Flag (`tbl_Bench_Assess`)

```excel
=LET(
    act, H3,
    min_v, XLOOKUP(E3, tbl_Ref_Lib[Reference ID], tbl_Ref_Lib[Ref_Min], ""),
    max_v, XLOOKUP(E3, tbl_Ref_Lib[Reference ID], tbl_Ref_Lib[Ref_Max], ""),
    IF(
        OR(act="", NOT(ISNUMBER(act)), AND(min_v="", max_v="")),
        "Qualitative / Manual Review",
        IF(
            AND(max_v<>"", act>max_v),
            "Above Range (+"&TEXT(act-max_v, "0.0%")&")",
            IF(
                AND(min_v<>"", act<min_v),
                "Below Range ("&TEXT(act-min_v, "0.0%")&")",
                "Within Numeric Range"
            )
        )
    )
)
```

*Critical boundary:* `Auto Variance Flag` is informational only and must never automatically populate `Assessment Result`.

#### 4. Module Linkage — Assessment Status & Risk Anchor (e.g., `04_Comp_Benefits`)

```excel
' Retrieve Assessment Result (Microsoft 365 / Excel 2021+)
=IF(COUNTIF(tbl_Bench_Assess[Budget Item ID], A12)=0, "Pending Assessment", XLOOKUP(A12, tbl_Bench_Assess[Budget Item ID], tbl_Bench_Assess[Assessment Result], "Check Mapping"))

' Legacy Excel 2019 / earlier alternative
=IFERROR(INDEX(tbl_Bench_Assess[Assessment Result], MATCH(A12, tbl_Bench_Assess[Budget Item ID], 0)), "Pending Assessment")

' Retrieve Assessment ID & Risk Level (e.g., "ASM-002 [Medium]")
=IF(COUNTIF(tbl_Bench_Assess[Budget Item ID], A12)=0, "-", XLOOKUP(A12, tbl_Bench_Assess[Budget Item ID], tbl_Bench_Assess[Assessment ID]&" ["&tbl_Bench_Assess[Risk Level]&"]", ""))
```

#### 5. Management Dashboard High-Risk Financial Exposure (`08_Audit_Dashboard`)

```excel
=SUMIFS(tbl_Bench_Assess[Financial Impact], tbl_Bench_Assess[Risk Level], "High")
```

*(Paired with `COUNTIF` for error/classification counts and `FILTER` or PivotTables for prioritized decision queues.)*

### Governance, Classifications & Validation Controls

#### Six Controlled Manual Assessment Results (`Assessment Result`)

| Classification | Meaning | Review Implication |
| --- | --- | --- |
| `Within Benchmark` | Within applicable reference range or guidance | No benchmark deviation identified |
| `Below Benchmark` | Below applicable reference range | Investigate potential under-budgeting or operational risk |
| `Above Benchmark` | Above applicable reference range | Investigate additional cost and business justification |
| `Not Comparable` | Reference is not sufficiently comparable | Do not use reference as a direct basis for judgment |
| `Requires Context` | Additional organizational or strategic context needed | Obtain supporting evidence before concluding |
| `Policy Exception` | Defined policy or regulatory requirement not met | Escalate for formal exception approval or corrective action |

#### Four Risk Levels & Input/Protection Conventions

* **Risk Levels:** `High` (significant financial/compliance/management exposure), `Medium` (material deviation requiring attention), `Low` (limited documented exposure), `Info Only` (reference observation without material risk).

* **Visual & Protection Standard:**
  * *Original data & parameters:* Blue font, light blue fill (**Unlocked**)
  * *Local formula results:* Black font, white fill (**Locked**)
  * *Cross-sheet linked values:* Green font (**Locked**)
  * *Consultant judgment inputs:* Dark purple font, light beige fill (**Unlocked**)

#### Key Validation Rules & Pre-Sign-Off Traceability Checklist

* **Reference Library (`tbl_Ref_Lib`):** Unique `Reference ID`; dictionary-validated `Review Category`, `Source Type`, and `Unit`; numeric `Ref_Max >= Ref_Min` when populated; mandatory `Applicability`, `Effective Date` (`YYYY-MM-DD`), and `Limitations`.

* **Assessment Workspace (`tbl_Bench_Assess`):** Unique `Assessment ID`; valid `Source Module`, existing `Budget Item ID`, and data-validated `Reference ID`; locked read-only reference lookups; controlled manual `Assessment Result` and `Risk Level`; numeric `Financial Impact`; documented `Recommendation` and `Management Action`.

* **Completion Traceability Standard:** Before closing a review, verify that every key budget item carries a valid `Budget Item ID`, required assessments link to valid `Reference ID` records with complete scope/dates/limitations, every material finding documents financial impact or explicit rationale, and no orphaned assessments or unreviewed key items remain hidden—ensuring any dashboard recommendation traces back to source data and reference scope quickly.

### Software Compatibility Note

* **Recommended:** **Microsoft 365** or **Excel 2021+ / Excel 2024** (desktop or Excel for the Web) for native `XLOOKUP`, `LET`, `FILTER`, and structured Table references.

* **Legacy Environments (Excel 2019 and earlier):** Supported only when adapted with documented `INDEX/MATCH`, `IFERROR`, and PivotTable equivalents; confirm the exact Excel version documented in `01_Control_Mapping` before deployment. No VBA macros are required (`.xlsx`).

## Questions, Feedback & Ongoing Product Updates

This product is maintained and improved through practical use and user feedback. If you use the tool, you can ask questions, suggest improvements, report issues, or follow product updates through the links below:

* **Questions & workflow fit:** [Ask a question](https://github.com/HyVoid/business-decision-toolbox/discussions/categories/questions)

* **Ideas & improvements:** [Suggest an improvement](https://github.com/HyVoid/business-decision-toolbox/discussions/categories/ideas)

* **Report a bug or issue:** [Open the Report a bug issue form](https://github.com/HyVoid/HR-Budget-Decision/issues/new?template=bug-report.yml) under this repository's **Issues** tab *(include your workbook version, Excel version, affected worksheet or review layer, expected vs. actual result, and reproducible steps)*

* **Product updates & changelog:** [Follow product updates](https://github.com/HyVoid/business-decision-toolbox/discussions/categories/product-updates)

*Privacy & data handling reminder: Share synthetic or adequately de-identified examples only. Do not publish raw workbooks, employee names, individual salaries, bonus or retention plans, personnel IDs, confidential HR budgets, departmental payroll exports, or proprietary third-party compensation surveys in public GitHub issues or discussions. Use fictional department codes, headcount figures, and illustrative rates. For browser-based tools, do not infer data storage, transmission, or retention behavior from the user interface alone—use synthetic data whenever uncertain.*

## About Theseus Workshop

**Practical Tools for Clearer Business Decisions.**

Theseus Workshop turns recurring operational and industry logic into editable, unlocked Excel workbooks and operational guides. We build focused spreadsheet systems for teams and independent operators who need traceable calculations in familiar tools.

- **Get this workbook:** [View HR Budget Audit & Decision Support Tool in the Workshop](https://theseusworkshop.com/l/sdqrkn?utm_source=github&utm_medium=GitHub%20README)
- **Explore all nine domains on GitHub:** [Business Decision Toolbox](https://github.com/HyVoid/business-decision-toolbox)
- **Publisher standards and background:** [About Theseus Workshop](https://github.com/HyVoid/HyVoid)

### Companion Tools

If your HR budget review connects to workforce capacity planning, employee performance tracking, cross-entity cost allocation, or cash-flow forecasting, these adjacent tools cover related management workflows:

* [**workforce-payroll-planning-**](https://github.com/HyVoid/workforce-payroll-planning-) — Consolidates payroll spending, annual contracted hours, overtime ratios, and workforce utilization into one cross-department capacity planning framework.

* [**Employee-Performance-Review**](https://github.com/HyVoid/Employee-Performance-Review) — Connects annual work planning, task execution tracking, RAG schedule alerts, and two-layer weighted performance evaluations into one workflow.

* [**multi-entity-expense-allocation**](https://github.com/HyVoid/multi-entity-expense-allocation) — Allocates shared corporate or vendor invoices across multiple legal entities and operating units using configurable, auditable methodologies.

* [**rolling-cashflow-forecast**](https://github.com/HyVoid/rolling-cashflow-forecast) — Forecasts short- and medium-term cash liquidity under changing payroll, hiring, and operating expenditure assumptions.

## License

The files in this repository are licensed under the **Apache License 2.0**.

See the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) (or the repository's `LICENSE` file) for the complete license terms. You are free to use, modify, and distribute repository materials covered by this license in accordance with its terms. If packaged Excel deliverables downloaded via external store listings specify additional or separate terms, refer to the license documentation included with that package.

## Keep Thinking with Theseus Workshop

Every repository in Theseus Workshop documents the logic behind a recurring operational decision. Pick up where it helps most:

1. **Put this method to work:** [View HR Budget Audit & Decision Support Tool in the Workshop](https://theseusworkshop.com/l/sdqrkn?utm_source=github&utm_medium=GitHub%20README) to inspect workbook previews and download the editable Excel workbook.
2. **Read the logic behind the numbers:** [Explore the Journal](https://blog.theseusworkshop.com/) for operational guides on calculation rules, assumptions, and decision trade-offs.
3. **Look through other operational domains:** [Browse the Workshop](https://theseusworkshop.com/) to inspect editable workbooks and free starter sheets across nine domains. Buying is optional.
4. **Follow for the long term:** [Subscribe by email](https://theseusworkshop.com/subscribe) or follow the [RSS feed](https://blog.theseusworkshop.com/feed.xml) for quiet notes on new operational guides, free starter sheets, and domain workbooks.

---

**Theseus Workshop**  
*Stay Curious. Choose Thoughtfully. Deliver Reliably.*

Build the judgment everyday work rarely teaches.  
**Keep thinking with Theseus Workshop.**
