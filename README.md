<div align="center">

# 🧭 SkillIF

**Do Agents Follow Their Skills?**

**96 skills** · [**10 domains**](https://mr5xiaojie.github.io/skillexperiment/#skills) · **2,194 constraints** · **1,056 runs**

[Project site](https://mr5xiaojie.github.io/skillexperiment/) · [Read the paper](https://mr5xiaojie.github.io/skillexperiment/#paper-reader) · [Paper results](https://mr5xiaojie.github.io/skillexperiment/#results) · [Released scores](https://mr5xiaojie.github.io/skillexperiment/#score-explorer) · [Skill catalog](https://mr5xiaojie.github.io/skillexperiment/#skills)

</div>

---

## 📖 Overview

SkillIF is a benchmark for testing how agents use a supplied skill. Each task brief sets the goal, while the skill specifies the workflow and requirements. A task judge scores the outcome separately from adherence to the skill. **Of 717 runs that passed the task evaluation, 298 (41.6%) met fewer than half of their assessed skill requirements.**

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

For example, the capture-triage skill requires the agent to read every capture before editing the daily note. Its script looks for a read followed by an edit in the tool log. An LLM judge assesses the full requirement. Whenever a criterion uses both checks, both must pass. [Skill instructions](complex-skills/006-capture-triage/SKILL.md) · [Scoring rule C29](complex-skills/006-capture-triage/SCORING.yaml#L314) · [Script check](complex-skills/006-capture-triage/check.py#L543)

---

## 📊 Paper results

Table 2 reports **overall skill adherence** for 11 model–harness combinations. Each configuration ran once on each of the 96 skills. Its score is the mean of the 96 per-skill pass rates, giving every skill equal weight.

| Model | Codex | Claude Code |
| --- | ---: | ---: |
| Claude Opus 5 | 53.0% | 53.1% |
| DeepSeek V4 Flash | 48.7% | **54.7%** |
| GLM 5.2 | **54.3%** | 53.3% |
| GPT-5.6 Luna | 48.8% | 49.3% |
| Grok 4.5 | 40.7% | 42.1% |
| Qwen 3.8-Max | — | 54.0% |

Bold marks the highest observed score in each harness. The six leading configurations scored closely enough that their ordering remains uncertain. Qwen 3.8-Max ran only under Claude Code.

- **What a task-level pass can miss.** One customer-acquisition plan passed all seven task criteria but satisfied only two of sixteen skill requirements. The run omitted the market-timing analysis and the final quality checklist.
- **Procedure had the lowest adherence in all 11 configurations.** For example, GLM 5.2 under Codex scored 57.4% on deliverables and 43.8% on procedure.
- **Agents followed explicit prohibitions more consistently than scope limits or stopping rules.** This pattern held across all 11 configurations.

## 📦 Released scores

The explorer and CSV contain **seven configurations**. Six also appear in Table 2. The additional GLM-5.3-Flash result under Claude Code comes from the first of three execution rounds. Each percentage below averages per-skill pass rates for skills with at least one assessed requirement of the named type. [Compare released scores](https://mr5xiaojie.github.io/skillexperiment/#score-explorer) · [Get the CSV](results/configuration_scores.csv)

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

**Run the research site locally.** Use Python 3.10 or later. Choose a new or empty output directory for the site, its paper, and the browsable skill files.

```sh
git clone https://github.com/MR5xiaojie/skillexperiment.git
cd skillexperiment
python scripts/build_site_data.py --check
python scripts/stage_site.py ../skillif-preview
python -m http.server 8000 --bind 127.0.0.1 --directory ../skillif-preview
```

Open the [local research page](http://localhost:8000/). You can compare scores, inspect a skill’s rubric, and read the paper in place.

**Evaluate a skill.** Choose one of the 96 skill packages, add your brief as `task/task.txt`, and place its input files alongside it. Use the runner’s `--dry-run` option to confirm it finds the task. Execution requires an authenticated agent CLI, and judging requires a compatible evidence extractor. The original task inputs and full execution records are outside this release. [Runner setup](guides/running-experiments.md#check-task-discovery-first) · [Runner CLI](runner_retrigger.py) · [Judge](judge.py) · [Contribution guide](CONTRIBUTING.md)

## 📄 Paper

[*SkillIF: Do Agents Follow Their Skills?* (PDF)](https://mr5xiaojie.github.io/skillexperiment/paper/skillif.pdf) · [Citation metadata](CITATION.cff)

Jinhang Feng, Yirong Zeng, Shen You, Yufei Liu, Yutai Hou, Yuxian Wang, Wu Ning, WangXu, Tao Ye, and Dandan Tu.
