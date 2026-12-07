<div align="center">

# 🧭 SkillIF

**Do Agents Follow Their Skills?**

[Read the paper](https://mr5xiaojie.github.io/skillexperiment/#paper-reader) · [Inspect a scoring rule](complex-skills/006-capture-triage/SCORING.yaml#L314) · [Get the score CSV](results/configuration_scores.csv)

</div>

SkillIF measures how closely an agent follows a supplied skill while completing a task. One customer-acquisition plan **passed all 7 task criteria but met only 2 of 16 skill requirements**. It omitted the market-timing analysis and the final quality checklist. Across the study, **298 of 717 runs that passed the task (41.6%)** met fewer than half of their assessed skill requirements. [Case study, Table 14](https://mr5xiaojie.github.io/skillexperiment/paper/skillif.pdf#page=24)

**What we evaluated.** The paper reports 1,056 runs. Each of the 11 model–harness configurations ran the same 96 skill–task pairs across ten domains. The skills were adapted for autonomous execution.

**What you can use.** This release contains the 96 skill packages, rubrics with 2,194 criteria, mechanical checks, a reference runner and judge, and scores for nine requirement types across seven configurations. The original task inputs, full run records, and evidence-extraction module are outside this release. [Skill packages](complex-skills/) · [Runner guide](guides/running-experiments.md)

## 🚀 Quick start

The capture-triage skill tells the agent to read every capture before editing a daily note. Try the mechanical part of criterion **C29** with Python 3.10 or later. The example runs the published checker on two tiny synthetic tool logs. It uses only the standard library and runs offline after cloning.

```sh
git clone https://github.com/MR5xiaojie/skillexperiment.git
cd skillexperiment
python examples/check_c29.py
```

```text
Read -> Edit: C29.s = true
Edit -> Read: C29.s = false
```

The two logs contain the same actions in opposite orders. The script checks their order. A model judge assesses whether *every* capture was read before the edit. The paper requires both checks to pass for C29. When one verdict is missing, the released judge uses the available verdict. [Example source](examples/check_c29.py) · [Checker](complex-skills/006-capture-triage/check.py#L543) · [Scoring and missing verdicts](guides/running-experiments.md#missing-verdicts-and-score-denominators)

**Bring your own task.** Add a task brief and inputs, then adapt its rubric and checker to the files and outcomes you expect. For example, the released capture-triage checker looks for a specific dated note and five archived captures. The runner supports a dry run to verify task discovery before invoking an agent. [Runner setup](guides/running-experiments.md#check-task-discovery-first)

## 🔬 What SkillIF measures

The task judge assesses the outcome. SkillIF also checks the delivered files and execution record against nine types of skill requirements.

| Deliverable · What to produce | Procedure · How to work | Restraint · What limits apply |
| :--- | :--- | :--- |
| **Content**<br>Required information | **Step**<br>Required actions and their order | **Negative**<br>Explicitly forbidden actions |
| **Format**<br>Output structure and encoding | **Evidence**<br>Claims traceable to sources | **Boundary**<br>Limits on scope and authority |
| **Coverage**<br>Inclusion of every required item | **Tool**<br>Use of specified tools | **Termination**<br>When to stop or state a stopping rule |

In the rubric files, the category named `process` corresponds to **Step** in the paper and CSV.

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

## 📊 Paper results

**Procedure had the lowest adherence in all 11 configurations.** For example, GLM 5.2 under Codex satisfied 57.4% of deliverable requirements and 43.8% of procedure requirements, averaged per skill. Across all configurations, explicit prohibitions were followed more consistently than scope limits or stopping rules. [Compare the three families](https://mr5xiaojie.github.io/skillexperiment/#results)

<details>
<summary>Table 2 · Overall adherence for the 11 paper configurations</summary>

| Model | Codex | Claude Code |
| --- | ---: | ---: |
| Claude Opus 5 | 53.0% | 53.1% |
| DeepSeek V4 Flash | 48.7% | 54.7% |
| GLM 5.2 | 54.3% | 53.3% |
| GPT-5.6 Luna | 48.8% | 49.3% |
| Grok 4.5 | 40.7% | 42.1% |
| Qwen 3.8-Max | — | 54.0% |

Each skill contributes equally to the overall score. Qwen 3.8-Max ran only under Claude Code. The six leading configurations were close enough that their exact ordering remains uncertain.

</details>

### Released scores

The CSV gives nine subcategory scores for **seven configurations**. Six also appear in the paper’s Table 2. The seventh, GLM-5.3-Flash under Claude Code, comes from the first of three supplementary execution rounds. Each percentage averages per-skill pass rates over the skills assessed for that subcategory. [Browse the released scores](https://mr5xiaojie.github.io/skillexperiment/#score-explorer) · [CSV](results/configuration_scores.csv)

## 📄 Paper and reuse

Jinhang Feng, Yirong Zeng, Shen You, Yufei Liu, Yutai Hou, Yuxian Wang, Wu Ning, WangXu, Tao Ye, and Dandan Tu.

[*SkillIF: Do Agents Follow Their Skills?* (PDF)](https://mr5xiaojie.github.io/skillexperiment/paper/skillif.pdf) · [Citation metadata](CITATION.cff)

Licensing information is recorded by component. The release has no repository-wide license. [Reuse and component notices](guides/reuse.md) · [Contribute or preview the site locally](CONTRIBUTING.md#work-on-the-research-site)
