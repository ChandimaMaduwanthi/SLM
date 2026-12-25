# Retrieval Interference in Multi-Step Reasoning Failures of Small Language Models

This repository holds the code, notebooks and outputs for the paper *Retrieval Interference in Multi-Step Reasoning Failures of Small Language Models*. The study asks which wrong values a small language model produces when multi-step reasoning fails, where those failures arise, and what decides which quantity is retrieved by mistake. All core experiments use Llama-3.2-1B-Instruct on 1,219 multi-step problems from the GSM8K test set.

## Project Website

🌐 [View the interactive project website](https://chandimamaduwanthi.github.io/SLM/)

## Framework

![Overview of the methodology](figures/framework.png)

## Overview

Small language models (SLMs) of about one billion parameters are attractive for on-device and low-cost use, but they are much less reliable than larger models on problems that need several reasoning steps. Two accounts of this failure are common:

- **Compounding error:** if each step succeeds independently with probability *p*, a chain of *n* steps succeeds with probability *pⁿ*. Errors should grow with chain length and have no systematic structure.
- **Retrieval interference:** each step must retrieve a quantity that was stated or computed earlier. When several candidates are available, the model may return a wrong but plausible value from elsewhere in the problem, an **intruder**. The idea comes from cue-based theories of human memory.

The experiments are designed so that the two accounts make different predictions.

**Example.** A shop has 12 boxes of 8 pens and sells 30 pens. The reference solution is `12 × 8 = 96; 96 − 30 = 66`. At the second step the correct result is 66, and the intruders are 96, 8, 12 and 30. Answering 96 or 30 is an intrusion error; answering 56 is an arithmetic error that matches no context number.

### Research Questions

1. **RQ1.** Are the wrong values produced by a small model intrusions from the same problem at a rate above chance, both in final answers and at single steps once earlier errors are removed?
2. **RQ2.** Does the similarity of hidden-state representations predict which competing quantity intrudes?
3. **RQ3.** Does resemblance to the problem cause intrusions when the inserted number and sentence length are held fixed?
4. **RQ4.** Does an instruction to identify the relevant quantities reduce intrusions in a small model?

### Main Contributions

1. **Intrusion rate against chance.** About one fifth of wrong final answers are quantities from the problem, almost three times the chance rate.
2. **Errors isolated at single steps.** With the correct earlier solution supplied, the model solves nearly every step, and most wrong steps are won by an intruder, well above chance.
3. **A representational test.** The intruder nearest to the query in hidden-state space wins more often than chance at every layer, but the effect is modest. Both findings recur across five models of two families, and compressing number representations causes intrusion errors.
4. **Resemblance separated from number and length.** With the inserted number fixed and a length-matched control, a sentence resembling the problem lowers accuracy by about 10 percentage points more and is used in calculations more than twice as often.
5. **Remedies compared.** Asking the model to list the relevant quantities makes things worse. Among eight remedies, stating the goal first and a simple lexical filter recover more than half of the lost accuracy, while few-shot examples and self-filtering hurt.

## Method

| Exp. | Question | Design | RQ |
|---|---|---|---|
| **E1** Free solving | Are wrong final answers values from the problem more often than chance? | Greedy decoding; each wrong answer is classified as an earlier step's result, a number in the question, or another value, against a permutation chance level | RQ1 |
| **E2** Step scoring | Are single-step errors intrusions when all earlier steps are correct? | The correct solution is supplied up to each step; the log-probability of the correct result is compared with every intruder and with digit-matched controls | RQ1 |
| **E3** Hidden states | Does hidden-state similarity predict which quantity intrudes? | On the E2 steps, the query state is compared with each intruder's state (nearest intruder, crowding) at all 16 layers, layer 8 primary | RQ2 |
| **E4** Distractors | Does resemblance cause intrusion, and can an instruction prevent it? | One irrelevant sentence with the same number is inserted: similar, unrelated short, or unrelated length-matched; a fourth condition adds a relevance instruction | RQ3, RQ4 |

Three extensions follow: a comparison of **eight remedies**, E2 and E3 on **five models** (Qwen2.5-0.5B/1.5B/3B-Instruct, Llama-3.2-1B/3B-Instruct), and **compression of the latent space** of number states to the top *r* principal directions at layers 6–10.

## Dataset

- **Source:** [GSM8K](https://github.com/openai/grade-school-math) (Cobbe et al., 2021), loaded from Hugging Face (`openai/gsm8k`, `main`).
- **Problems:** the 1,319 test problems are reduced to **1,219** with at least two steps whose result is an integer from 0 to 999,999, giving **4,108** scored steps.
- **Distractors:** **7,208** eligible sentences (non-final, one integer, 5–25 words, no question mark) from the 7,473 training problems, so no test problem supplies material for another.

## Experimental Setup

- **Model:** Llama-3.2-1B-Instruct (16 layers), 16-bit precision, model's own chat template, no system message or examples.
- **Prompt:** the problem followed by "Solve the problem step by step. End with: The answer is \<number\>."
- **Decoding:** greedy, at most 320 new tokens (384 for the relevance instruction).
- **Hardware:** Google Colab, one NVIDIA T4 GPU; Qwen2.5-0.5B-Instruct in 32-bit precision on a CPU.
- **Statistics:** exact McNemar tests with odds ratios, Wilson 95% intervals, Poisson-binomial and permutation chance levels, Spearman ρ, problem-level bootstrap, Holm correction; α = 0.05.

## Results

### RQ1: Intrusions in final answers and at single steps

The model solved **50.2%** of the 1,219 problems. Accuracy fell from about 61% for two-step problems to 30% for six or more.

| Origin of wrong final answer | Count | Share % |
|---|---:|---:|
| Result of an earlier step | 63 | 10.4 |
| Number stated in the question | 62 | 10.2 |
| Other value | 482 | 79.4 |
| **Total** | **607** | **100** |

Intrusions (20.6%) are almost three times the chance rate of 7.4% (permutation test, *p* = 0.002). Recomputing all 2,101 equations in the wrong responses gives the error type of every wrong answer:

| Error type | Count | Share % |
|---|---:|---:|
| Intrusion (about 45 by chance, about 80 beyond chance) | 125 | 20.6 |
| Arithmetic error | 71 | 11.7 |
| Setup error (all checked equations correct) | 341 | 56.2 |
| Truncated at the token limit | 50 | 8.2 |
| Unverifiable | 20 | 3.3 |

With the correct earlier solution supplied (E2), the model chose the correct result at **97.2%** of 4,108 steps. In the 117 wrong steps, the winner was an intruder in **101 (86.3%)**, against about 64 expected by chance (Poisson-binomial test, *p* < 0.001).

### RQ2: Hidden-state similarity

In 32 of the 101 intrusion errors (**31.7%**), the winner was the intruder nearest to the query state, against 22.1% by chance (*p* = 0.013), and the rate exceeded chance at all 16 layers. Crowding went with a smaller margin, but very weakly (ρ = −0.036, *p* = 0.021), explaining less than 0.2% of its variance.

### RQ3: Resemblance of irrelevant content

| Inserted sentence | Accuracy % (95% CI) | Number mentioned % | Used in a calculation % |
|---|---:|---:|---:|
| None (baseline) | 50.2 (47.4–53.0) | 13.5 | 5.7 |
| Unrelated, short | 44.7 (41.9–47.5) | 25.3 | 12.5 |
| Unrelated, length-matched | 45.5 (42.8–48.3) | 25.8 | 11.9 |
| **Similar (from a training problem)** | **35.7 (33.0–38.4)** | **42.1** | **26.1** |
| Similar + relevance instruction | 32.4 (29.8–35.1) | 60.5 | 40.9 |

The similar sentence lowered accuracy by about 10 points more than the length-matched sentence with the same number (OR 2.07, *p* < 0.001), and its number was used in a calculation more than twice as often (OR 3.58, *p* < 0.001). Across three independent draws of the distractor sentences, the gap was 9.0 ± 0.5 points (bootstrap 95% CI 7.2–10.9).

### RQ4: A relevance instruction

Asking the model to list only the needed quantities **increased** interference: accuracy fell from 35.7% to 32.4% (*p* = 0.042) and use of the distractor number rose from 26.1% to 40.9% (*p* < 0.001). The result held across three seeds.

### Comparison of Remedies

On the similar-distractor problems the default prompt reached 33.9% (50.3% without a distractor). Δ is the change from the default prompt in percentage points; *p* is from the exact McNemar test, Holm-corrected over the eight remedies.

| Family | Remedy | Accuracy % | Δ pp (*p*) | Used in calc. % | Gap recovered % | No distractor: Δ pp (*p*) |
|---|---|---:|---:|---:|---:|---:|
| Instruction | List relevant quantities | 32.6 | −1.2 (0.45) | 42.9 | −8 | −4.9 (0.009) |
| Instruction | Ignore irrelevant information | 39.0 | +5.2 (<0.001) | 25.2 | 32 | +0.2 (0.94) |
| Instruction | Do not use unneeded numbers | 39.4 | +5.5 (<0.001) | 21.1 | 34 | −1.7 (0.65) |
| Instruction | **State the goal first** | **43.2** | **+9.4 (<0.001)** | 19.4 | **57** | −1.4 (0.72) |
| Few-shot | Two examples | 28.1 | −5.7 (0.001) | 38.2 | −35 | −4.8 (0.008) |
| Few-shot | Two examples with distractors | 29.0 | −4.8 (0.004) | 35.0 | −30 | −5.1 (0.006) |
| Filter | **Lexical filter** | **44.1** | **+10.2 (<0.001)** | 7.9 | **62** | −4.7 (<0.001) |
| Filter | Self-filter | 24.4 | −9.5 (<0.001) | 16.1 | −58 | −18.4 (<0.001) |

### Generality Across Models

| Model | *d* (layers) | Step acc. % | Intruder wins (chance) % | Nearest intruder (chance) % |
|---|---:|---:|---:|---:|
| Qwen2.5-0.5B-Instruct | 896 (24) | 94.2 | 77.2 (57.8) | 49.2 (18.0) |
| Qwen2.5-1.5B-Instruct | 1,536 (28) | 97.0 | 78.0 (58.7) | 42.7 (17.8) |
| Llama-3.2-1B-Instruct | 2,048 (16) | 97.2 | 86.3 (54.7) | 31.7 (22.1) |
| Qwen2.5-3B-Instruct | 2,048 (36) | 97.3 | 80.9 (58.3) | 31.5 (18.6) |
| Llama-3.2-3B-Instruct | 3,072 (28) | 97.8 | 84.3 (51.0) | 33.3 (25.3) |

Compressing the number states of Llama-3.2-1B-Instruct left step accuracy unchanged down to 256 dimensions; at 128 dimensions errors rose from 28 to 51 (*p* < 0.001), and most new errors were intrusions, yet the nearest intruder became no more likely to win.

## Authors

- **Chandima Maduwanthi**, Department of Software Engineering, Sabaragamuwa University of Sri Lanka, Belihuloya, Sri Lanka
- **Nishankar Sathiyamohan**, Department of Electrical Engineering, University of Moratuwa, Katubedda, Sri Lanka
- **Asanka Perera**, School of Science, Engineering and Digital Technologies, Toowoomba, Australia
- **Pubudu Sanjeewani** (corresponding author), School of Computing Technologies, RMIT University, Melbourne, Victoria, Australia

For questions about the code or the paper, please open an issue in this repository.

