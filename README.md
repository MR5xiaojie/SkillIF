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

## 🌐 Application domains

The 96 skills span ten domains. Each row describes the work covered and links to one skill used in the benchmark. [Domain distribution in the paper (Figure 2)](paper/skillif.pdf#page=3)

| Domain | Work covered | Example skill |
| --- | --- | --- |
| **Frontend, Design & Games** | Build web and mobile games, design interfaces, and evaluate usability and accessibility. | [Audit a website for accessibility](complex-skills/281-wcag-accessibility-audit/SKILL.md) |
| **Marketing & Content** | Write and edit copy for product pages, outreach emails, and social campaigns. | [Rewrite a landing page](complex-skills/150-copywriting/SKILL.md) |
| **Product & Project Management** | Gather customer feedback, prioritize work, and plan milestones and dependencies. | [Build a roadmap backward from a target date](complex-skills/027-roadmap-backcast/SKILL.md) |
| **Legal Practice** | Organize case evidence, analyze legal issues, and draft briefs and memoranda. | [Build a case chronology from source documents](complex-skills/067-chronology/SKILL.md) |
| **Software Dev & Tooling** | Configure development tools, document codebases, and automate recurring developer tasks. | [Turn a workflow into a reusable slash command](complex-skills/216-command-creator/SKILL.md) |
| **Startup & Strategy** | Test business ideas, assess business models, and plan how to enter a market. | [Test the riskiest assumption behind a startup idea](complex-skills/297-startup-idea-validation/SKILL.md) |
| **Eng Process & QA** | Review code changes, plan releases, and test software before it ships. | [Design a regression test suite](complex-skills/278-qa-test-planner/SKILL.md) |
| **Data & Analytics** | Design data pipelines, transform datasets, and use experiments to answer questions. | [Design a batch pipeline with validation checks](complex-skills/058-tpl-situacao-data-pipeline/SKILL.md) |
| **Compliance & Governance** | Track AI systems and their risks, compare policy revisions, and document governance decisions. | [Build an AI system inventory](complex-skills/243-ai-inventory/SKILL.md) |
| **Finance & Investment** | Evaluate pricing, prepare fundraising materials, and review dividend portfolios. | [Write a one-page investor brief](complex-skills/076-investor-brief-writer/SKILL.md) |

## 🔬 What SkillIF measures

SkillIF groups **2,194 constraints** into nine subcategories.

| Deliverable · What to produce | Procedure · How to work | Restraint · What limits apply |
| :--- | :--- | :--- |
| **Content**<br>Required information | **Step**<br>Required actions and their order | **Negative**<br>Explicitly forbidden actions |
| **Format**<br>Output structure and encoding | **Evidence**<br>Claims traceable to sources | **Boundary**<br>Limits on scope and authority |
| **Coverage**<br>Inclusion of every required item | **Tool**<br>Use of specified tools | **Termination**<br>When to stop or state a stopping rule |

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
