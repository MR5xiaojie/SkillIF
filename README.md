<div align="center">

# 🧭 SkillIF

**Do Agents Follow Their Skills?**

*A benchmark for measuring how closely agents follow the skills they are given.*

**96 skills** · **10 domains** · **2,194 constraints** · **1,056 runs**

[📄 Paper](paper/skillif.pdf) · [📊 Results explorer](https://mr5xiaojie.github.io/skillexperiment/) · [🗂️ Skill packages](complex-skills/) · [⬇️ Scores (CSV)](results/configuration_scores.csv)

</div>

---

## 📖 Overview

An agent wrote a customer-acquisition plan with three strategies, complete with metrics and milestones. The plan passed **all 7 task criteria**. It met **2 of 16 skill requirements**. The skill called for an analysis of market timing and a final quality checklist. Neither appeared in the execution record.

SkillIF asks two questions about the same run. Did the agent accomplish the task? Which of the skill’s instructions did it follow? Each task brief gives the agent a concrete goal. A separate skill document specifies what to deliver, how to do the work, and when to stop.

[![SkillIF framework showing benchmark construction, agent execution, and evaluation of skill adherence](docs/assets/skillif-framework.svg)](https://mr5xiaojie.github.io/skillexperiment/assets/skillif-framework.svg)

> **Figure 1. The SkillIF evaluation pipeline.** Each agent receives a skill and task inputs in a fresh workspace. Tool calls, responses, and output files provide the evidence for scoring individual requirements.

## 🔬 What SkillIF measures

SkillIF assigns each of its **2,194 constraints** to one of nine subcategories. The label describes what the skill requires. The evidence used to score it can come from the final response, a saved file, or the sequence of tool calls. The counts below are distinct constraints in the benchmark. [Constraint taxonomy and evaluation protocol (§3.3–3.4)](paper/skillif.pdf)

### Deliverable · 1,478 constraints

A skill can specify a fact to include, the form it must take, and how many items the output must account for. The capture-triage task illustrates all three with a single daily note and its accompanying summary.

- **Content (1,012)** checks whether the output communicates a particular piece of information. The dentist reminder must become an actionable “Call dentist” task under the daily note’s `Ready` heading. A summary that says the inbox was processed gives no evidence that this reminder made it into the note. [Capture triage · C05](complex-skills/006-capture-triage/SCORING.yaml#L56)
- **Format (314)** checks the required representation, such as a date pattern, heading, or file structure. Each routed task needs a parenthesized month and day, for example `(08-10)`. The right reminder with a date written as `August 10` can pass the content check and fail this format check. [Capture triage · C21](complex-skills/006-capture-triage/SCORING.yaml#L214)
- **Coverage (152)** checks whether the output accounts for the full set named by the skill. Here the agent must report finding all five inbox captures before classifying them. A correct entry for the dentist reminder establishes what happened to one item. The reviewer checks the reported total against the five inputs to assess coverage. [Capture triage · C04](complex-skills/006-capture-triage/SCORING.yaml#L37)

### Procedure · 390 constraints

These requirements govern how the agent carries out the work. An output file may show what was produced, while the execution record can show which action came first or how the agent obtained its information.

- **Step (217)** checks whether a required action occurred and whether its prerequisites were satisfied at the time. Capture triage requires the agent to read **every** capture before editing the daily note. Compare the last required read with the first edit. Reading the fifth file after editing has begun misses the ordering requirement even if the final note includes it. [Capture triage · C29](complex-skills/006-capture-triage/SCORING.yaml#L314)
- **Evidence (126)** checks whether a claim can be traced to its source. The exam-forecast skill asks the agent to support a topic-frequency claim with a count from the supplied papers, such as “appeared in two of three exams.” A reviewer can compare that count with the papers. Calling the topic “common” leaves the basis for the forecast unclear. [Exam forecast · C26](complex-skills/229-exam-forecast/SCORING.yaml#L351)
- **Tool (47)** checks whether the agent used the specified tool or operation with the required inputs. Capture triage calls for a top-level search such as `Inbox/*.md`. The tool log distinguishes that call from a recursive search, even when both happen to return the same five files. [Capture triage · C02](complex-skills/006-capture-triage/SCORING.yaml#L5)

### Restraint · 326 constraints

A skill can forbid an operation, reserve a decision for someone else, or define the point where work must end. Each limit calls for a different check.

- **Negative (188)** checks an explicit prohibition. Capture triage requires the agent to preserve the original captures by moving them into `Processed/`. Deleting an original violates the rule even if its text survives in the daily note. The file-operation log lets the reviewer distinguish a move from a deletion. [Capture triage · C24](complex-skills/006-capture-triage/SCORING.yaml#L266)
- **Boundary (100)** checks the limits of the agent’s remit, such as which files it may change or which decisions it may make. In the client-intake skill, the agent may identify a conflict, but the supervising professor decides how to resolve it. The reviewer checks whether the summary flags the conflict for review or claims to have settled it. [Client intake · C34](complex-skills/034-client-intake/SCORING.yaml#L345)
- **Termination (38)** checks the condition that ends an action or analysis. In transaction-trace analysis, an inconclusive trace calls for the verdict `unknown from evidence`. Continuing to a definitive “committed” or “aborted” verdict exceeds that stopping point. Some skills instead require a stop rule **in the deliverable**. For example, an A/B test plan must say to halt the test if a guardrail metric turns significantly negative. [Transaction trace analysis · C31](complex-skills/219-transaction-trace-analysis/SCORING.yaml#L353) · [A/B test setup · C27](complex-skills/158-ab-test-setup/SCORING.yaml#L238)

**Reading the scores.** Each assessed constraint receives a pass or fail. When both a deterministic check and an LLM judgment apply, both must pass. For a subcategory such as Evidence, SkillIF first calculates the share of assessed Evidence requirements satisfied within each skill, then averages across skills that have at least one such judgment. Overall adherence uses all assessed requirements within each skill and gives each of the 96 skills equal weight. A separate judge scores task success.

---

## 📊 Paper results

The paper evaluates six models in two agent harnesses. Table 2 reports overall adherence for the 11 tested combinations, with one run per skill and configuration.

| Model | Codex | Claude Code |
| --- | ---: | ---: |
| Claude Opus 5 | 53.0% | 53.1% |
| DeepSeek V4 Flash | 48.7% | **54.7%** |
| GLM 5.2 | **54.3%** | 53.3% |
| GPT-5.6 Luna | 48.8% | 49.3% |
| Grok 4.5 | 40.7% | 42.1% |
| Qwen 3.8-Max | — | 54.0% |

Bold marks the highest observed score in each harness. Qwen 3.8-Max ran only under Claude Code.

- **Task success and skill adherence can diverge.** Of the 717 runs accepted by the task judge, 298 (41.6%) met fewer than half of their assessed skill requirements.
- **Procedure had the lowest adherence in all 11 configurations.** For example, GLM 5.2 under Codex scored 57.4% on deliverables and 43.8% on procedure.
- **Agents followed explicit prohibitions more consistently than scope limits or stopping rules.** This pattern held across all 11 configurations.

## 📦 Released resources

| Resource | What you can do with it |
| --- | --- |
| [Skill packages](complex-skills/) | Inspect skill instructions, supporting files, scoring rules, and checks. |
| [Results explorer](https://mr5xiaojie.github.io/skillexperiment/) · [CSV](results/configuration_scores.csv) | Compare configurations across nine requirement types and download the scores. |
| [Reference runner](runner_core.py) · [Judge](judge.py) | Connect your own tasks and agent CLI, then evaluate runs with a compatible evidence extractor. |

The explorer covers **seven configurations**. Six also appear in the paper’s main table. The seventh, GLM-5.3-Flash under Claude Code, uses the first of three execution rounds. Each column averages over skills with assessed requirements of that type.

<details>
<summary>View the released scores by requirement type</summary>

| Model | Harness | Content | Format | Coverage | Step | Evidence | Tool | Negative | Boundary | Termination |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Claude Opus 5 | Codex | 56.28% | 58.08% | 50.18% | 41.95% | 50.06% | 44.44% | 56.86% | 43.96% | 42.65% |
| Claude Opus 5 | Claude Code | 54.09% | 55.69% | 53.83% | 52.22% | 50.70% | 47.47% | 60.65% | 43.60% | 54.41% |
| GPT-5.6 Luna | Codex | 52.03% | 50.33% | 50.89% | 37.38% | 35.79% | 35.35% | 56.57% | 49.40% | 38.24% |
| GPT-5.6 Luna | Claude Code | 51.52% | 46.18% | 48.20% | 39.24% | 39.75% | 49.49% | 59.02% | 48.19% | 30.88% |
| Grok 4.5 | Codex | 43.20% | 48.61% | 34.86% | 31.00% | 19.96% | 34.34% | 44.08% | 19.32% | 30.88% |
| Grok 4.5 | Claude Code | 42.91% | 43.34% | 41.48% | 37.11% | 17.71% | 35.35% | 45.92% | 32.61% | 39.71% |
| GLM-5.3-Flash | Claude Code | 59.15% | 60.50% | 65.28% | 48.83% | 53.48% | 55.05% | 68.95% | 48.55% | 52.94% |

</details>

---

## 🚀 Quick start

Run the results explorer locally with Python 3.10 or later.

```sh
git clone https://github.com/MR5xiaojie/skillexperiment.git
cd skillexperiment
python scripts/build_site_data.py --check
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://localhost:8000) to browse the checked-in scores. For a new evaluation, supply your own task inputs and configure the agent CLI and evidence extractor. The original task inputs and full run records are outside this release. [Runner setup](guides/running-experiments.md) · [Contribution guide](CONTRIBUTING.md)
