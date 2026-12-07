<div align="center">

# 🧭 SkillIF

**Do Agents Follow Their Skills?**

**96 skills** · [**10 domains**](https://mr5xiaojie.github.io/skillexperiment/assets/skill-domains.svg) · **2,194 constraints** · **1,056 runs**

[Paper (PDF)](paper/skillif.pdf) · [Results explorer](https://mr5xiaojie.github.io/skillexperiment/) · [Skills](complex-skills/) · [Scores (CSV)](results/configuration_scores.csv)

</div>

---

## 📖 Overview

SkillIF gives an agent a task and a skill to follow, then scores task completion and skill adherence separately. **Of 717 runs that passed the task evaluation, 298 (41.6%) met fewer than half of their assessed skill requirements.**

[![SkillIF framework showing benchmark construction, agent execution, and evaluation of skill adherence](docs/assets/skillif-framework.svg)](https://mr5xiaojie.github.io/skillexperiment/assets/skillif-framework.svg)

*Figure 1. Each requirement is checked against tool calls, responses, or saved files.* [Enlarge figure](https://mr5xiaojie.github.io/skillexperiment/assets/skillif-framework.svg)

<details>
<summary>View the 10 application domains</summary>

<p align="center">
  <a href="https://mr5xiaojie.github.io/skillexperiment/assets/skill-domains.svg">
    <img src="docs/assets/skill-domains.svg" width="780" alt="Distribution of 96 skills across 10 domains, with 8 to 12 skills per domain. Frontend, Design &amp; Games has 12, and Marketing &amp; Content has 11.">
  </a>
</p>

</details>

## 🔬 What SkillIF measures

SkillIF groups **2,194 constraints** into nine subcategories.

| Deliverable · What to produce | Procedure · How to work | Restraint · What limits apply |
| :--- | :--- | :--- |
| **Content**<br>Required information | **Step**<br>Required actions and their order | **Negative**<br>Explicitly forbidden actions |
| **Format**<br>Output structure and encoding | **Evidence**<br>Claims traceable to sources | **Boundary**<br>Limits on scope and authority |
| **Coverage**<br>Inclusion of every required item | **Tool**<br>Use of specified tools | **Termination**<br>When to stop or state a stopping rule |

---

## 📊 Paper results

The paper tests 11 combinations of model and harness. Each percentage below is the **overall skill adherence** from Table 2. For each skill, we calculate the fraction of assessed requirements the agent satisfied, then average those fractions across all 96 skills.

| Model | Codex | Claude Code |
| --- | ---: | ---: |
| Claude Opus 5 | 53.0% | 53.1% |
| DeepSeek V4 Flash | 48.7% | **54.7%** |
| GLM 5.2 | **54.3%** | 53.3% |
| GPT-5.6 Luna | 48.8% | 49.3% |
| Grok 4.5 | 40.7% | 42.1% |
| Qwen 3.8-Max | — | 54.0% |

Bold marks the highest observed score in each harness. Qwen 3.8-Max ran only under Claude Code.

- **What a task-level pass can miss.** One customer-acquisition plan passed all seven task criteria but satisfied only two of sixteen skill requirements. The run omitted the market-timing analysis and the final quality checklist.
- **Procedure had the lowest adherence in all 11 configurations.** For example, GLM 5.2 under Codex scored 57.4% on deliverables and 43.8% on procedure.
- **Agents followed explicit prohibitions more consistently than scope limits or stopping rules.** This pattern held across all 11 configurations.

## 📦 Released resources

| Resource | What you can do with it |
| --- | --- |
| [Skill packages](complex-skills/) | Inspect skill instructions, supporting files, scoring rules, and checks. |
| [Results explorer](https://mr5xiaojie.github.io/skillexperiment/) · [CSV](results/configuration_scores.csv) | Compare configurations across nine requirement types and download the scores. |
| [Reference runner](runner_core.py) · [Judge](judge.py) | Connect your own tasks and agent CLI, then evaluate runs with a compatible evidence extractor. |

The explorer covers **seven configurations**. Six also appear in the paper’s main table. The seventh, GLM-5.3-Flash under Claude Code, uses the first of three execution rounds. Each column averages over skills with assessed requirements of that type.

**Scores by model and requirement type**

<details>
<summary>Claude Opus 5</summary>

| Requirement type | Codex | Claude Code |
| --- | ---: | ---: |
| Content | 56.28% | 54.09% |
| Format | 58.08% | 55.69% |
| Coverage | 50.18% | 53.83% |
| Step | 41.95% | 52.22% |
| Evidence | 50.06% | 50.70% |
| Tool | 44.44% | 47.47% |
| Negative | 56.86% | 60.65% |
| Boundary | 43.96% | 43.60% |
| Termination | 42.65% | 54.41% |

</details>

<details>
<summary>GPT-5.6 Luna</summary>

| Requirement type | Codex | Claude Code |
| --- | ---: | ---: |
| Content | 52.03% | 51.52% |
| Format | 50.33% | 46.18% |
| Coverage | 50.89% | 48.20% |
| Step | 37.38% | 39.24% |
| Evidence | 35.79% | 39.75% |
| Tool | 35.35% | 49.49% |
| Negative | 56.57% | 59.02% |
| Boundary | 49.40% | 48.19% |
| Termination | 38.24% | 30.88% |

</details>

<details>
<summary>Grok 4.5</summary>

| Requirement type | Codex | Claude Code |
| --- | ---: | ---: |
| Content | 43.20% | 42.91% |
| Format | 48.61% | 43.34% |
| Coverage | 34.86% | 41.48% |
| Step | 31.00% | 37.11% |
| Evidence | 19.96% | 17.71% |
| Tool | 34.34% | 35.35% |
| Negative | 44.08% | 45.92% |
| Boundary | 19.32% | 32.61% |
| Termination | 30.88% | 39.71% |

</details>

<details>
<summary>GLM-5.3-Flash</summary>

| Requirement type | Claude Code |
| --- | ---: |
| Content | 59.15% |
| Format | 60.50% |
| Coverage | 65.28% |
| Step | 48.83% |
| Evidence | 53.48% |
| Tool | 55.05% |
| Negative | 68.95% |
| Boundary | 48.55% |
| Termination | 52.94% |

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
