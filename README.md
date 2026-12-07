# SkillIF: Do Agents Follow Their Skills?

[Paper (PDF)](paper/skillif.pdf) · [Results explorer](https://mr5xiaojie.github.io/skillexperiment/) · [Skill packages](complex-skills/) · [Scores (CSV)](results/configuration_scores.csv)

**SkillIF** measures how closely an agent follows a skill it has been given. The benchmark pairs **96 skills across 10 domains** with executable tasks and checks **2,194 requirements** drawn from the skill specifications.

In one experiment, an agent wrote a customer-acquisition plan that passed all seven task criteria. It proposed three strategies with steps, metrics, and milestones. Yet it satisfied only two of the skill’s sixteen requirements. Its analysis omitted market timing, and neither its tool log nor its final plan contained the required quality checklist.

[![SkillIF framework showing benchmark construction, agent execution, and evaluation of skill adherence](docs/assets/skillif-framework.svg)](https://mr5xiaojie.github.io/skillexperiment/assets/skillif-framework.svg)

## How SkillIF measures adherence

Each agent starts in a fresh workspace with the task inputs and its assigned skill. The task brief describes the goal. The skill supplies the workflow and constraints. SkillIF records tool calls and their results, the agent’s response, and the files it produces.

| Requirement family | What it measures | Types |
| --- | --- | --- |
| Deliverable | What the output contains, how it is structured, and whether it covers every required item | Content, format, coverage |
| Procedure | Which actions the agent takes, in what order, and what evidence and tools it uses | Step, evidence, tool |
| Restraint | Which actions are prohibited, what is in scope, and when the agent must stop | Negative, boundary, termination |

For example, the capture-triage skill requires a date stamp on each routed task and restricts the scan to the top level of the inbox. A reviewer can check the dates in the daily note. Checking the scope of the scan also requires the tool log. [Skill instructions](complex-skills/006-capture-triage/SKILL.md) · [Scoring rules](complex-skills/006-capture-triage/SCORING.yaml) · [Mechanical checks](complex-skills/006-capture-triage/check.py)

Each assessed requirement receives a pass or fail from a deterministic check, an LLM judge, or both. When both apply, both must pass. Overall adherence is the mean of the per-skill pass rates, so each skill carries equal weight. A separate judge assesses task success against the requested outcome.

## What the paper found

The study evaluated six models across 11 model–harness configurations, with one run per configuration on each of the 96 tasks (**1,056 runs**).

- **A successful task can still miss most of the skill.** Of the 717 runs accepted by the task judge, 298 (41.6%) satisfied fewer than half of their assessed skill requirements.
- **Procedure was the lowest-scoring family in all 11 configurations.** For example, GLM 5.2 running under Codex scored 57.4% on deliverable requirements and 43.8% on procedure.
- **Explicit prohibitions were easier to follow than scope limits or stopping rules.** In every configuration, the score for avoiding forbidden actions exceeded the scores for staying within scope and stopping as instructed.

Table 2 reports all 11 configurations. Section 4.3 and the go-to-market case study in the appendix examine the gap between task success and adherence. [Read the paper](paper/skillif.pdf)

## Explore the released scores

The public explorer contains nine requirement-type scores for seven configurations. Six of these configurations also appear in Table 2. The additional GLM-5.3-Flash row uses its first execution round. Each column averages over skills with assessed requirements of that type. [Compare configurations](https://mr5xiaojie.github.io/skillexperiment/) · [Download the CSV](results/configuration_scores.csv)

<details>
<summary>View the seven configurations and their scores</summary>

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

## Use the repository

To browse the scores locally, run these commands with Python 3.10 or later, then open [localhost:8000](http://localhost:8000).

```sh
git clone https://github.com/MR5xiaojie/skillexperiment.git
cd skillexperiment
python scripts/build_site_data.py --check
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

To evaluate a new run, provide task inputs and configure an agent CLI. The reference judge also requires a compatible evidence extractor. The release includes skill packages, scoring rules, mechanical checks, and reference code. The original task inputs and full execution records are outside this release. [Runner setup](guides/running-experiments.md) · [Contribution guide](CONTRIBUTING.md)
