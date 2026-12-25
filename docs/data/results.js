// Numbers reported in the paper (Llama-3.2-1B-Instruct unless stated; 1,219 GSM8K test problems).
window.RESULTS = {
  e1Origin: [
    { label: "Result of an earlier step", count: 63, share: 10.4, kind: "intrusion" },
    { label: "Number stated in the question", count: 62, share: 10.2, kind: "intrusion" },
    { label: "Other value", count: 482, share: 79.4, kind: "other" }
  ],
  e1Types: [
    { label: "Intrusion", count: 125, share: 20.6, note: "Final answer is an earlier step's result or a number in the question (about 45 expected by chance)" },
    { label: "Arithmetic error", count: 71, share: 11.7, note: "At least one equation in the response is miscalculated" },
    { label: "Setup error", count: 341, share: 56.2, note: "Every checked equation is correct, but the quantities or operations chosen are wrong" },
    { label: "Truncated", count: 50, share: 8.2, note: "Token limit reached before an answer was stated" },
    { label: "Unverifiable", count: 20, share: 3.3, note: "No checkable equation in the response" }
  ],
  e4: [
    { label: "None (baseline)", short: "None", acc: 50.2, lo: 47.4, hi: 53.0, mentioned: 13.5, used: 5.7 },
    { label: "Unrelated, short", short: "Unrelated, short", acc: 44.7, lo: 41.9, hi: 47.5, mentioned: 25.3, used: 12.5 },
    { label: "Unrelated, length-matched", short: "Unrelated, matched", acc: 45.5, lo: 42.8, hi: 48.3, mentioned: 25.8, used: 11.9 },
    { label: "Similar (from a training problem)", short: "Similar", acc: 35.7, lo: 33.0, hi: 38.4, mentioned: 42.1, used: 26.1, highlight: true },
    { label: "Similar + relevance instruction", short: "Similar + list", acc: 32.4, lo: 29.8, hi: 35.1, mentioned: 60.5, used: 40.9 }
  ],
  seeds: [
    { label: "None (baseline)", s: [49.5, 49.5, 49.5], acc: "49.5 ± 0.0", used: "5.5 ± 0.3" },
    { label: "Unrelated, short", s: [44.8, 43.6, 45.7], acc: "44.7 ± 1.0", used: "12.6 ± 0.1" },
    { label: "Unrelated, length-matched", s: [45.1, 44.1, 44.0], acc: "44.4 ± 0.6", used: "12.5 ± 0.3" },
    { label: "Similar (from a training problem)", s: [36.6, 34.6, 35.1], acc: "35.4 ± 1.0", used: "27.9 ± 0.4" },
    { label: "Similar + relevance instruction", s: [29.8, 31.3, 31.3], acc: "30.8 ± 0.9", used: "42.5 ± 1.6" }
  ],
  remedies: [
    { label: "Default prompt", family: "Reference", simAcc: 33.9, simDelta: null, p: null, used: 27.4, gap: null, cleanAcc: 50.3, cleanDelta: null, cleanP: null },
    { label: "List relevant quantities", family: "Instruction", simAcc: 32.6, simDelta: -1.2, p: "0.45", used: 42.9, gap: -8, cleanAcc: 45.4, cleanDelta: -4.9, cleanP: "0.009" },
    { label: "Ignore irrelevant information", family: "Instruction", simAcc: 39.0, simDelta: 5.2, p: "< 0.001", used: 25.2, gap: 32, cleanAcc: 50.5, cleanDelta: 0.2, cleanP: "0.94" },
    { label: "Do not use unneeded numbers", family: "Instruction", simAcc: 39.4, simDelta: 5.5, p: "< 0.001", used: 21.1, gap: 34, cleanAcc: 48.6, cleanDelta: -1.7, cleanP: "0.65" },
    { label: "State the goal first", family: "Instruction", simAcc: 43.2, simDelta: 9.4, p: "< 0.001", used: 19.4, gap: 57, cleanAcc: 48.9, cleanDelta: -1.4, cleanP: "0.72" },
    { label: "Two examples", family: "Few-shot", simAcc: 28.1, simDelta: -5.7, p: "0.001", used: 38.2, gap: -35, cleanAcc: 45.4, cleanDelta: -4.8, cleanP: "0.008" },
    { label: "Two examples with distractors", family: "Few-shot", simAcc: 29.0, simDelta: -4.8, p: "0.004", used: 35.0, gap: -30, cleanAcc: 45.2, cleanDelta: -5.1, cleanP: "0.006" },
    { label: "Lexical filter", family: "Filter", simAcc: 44.1, simDelta: 10.2, p: "< 0.001", used: 7.9, gap: 62, cleanAcc: 45.6, cleanDelta: -4.7, cleanP: "< 0.001" },
    { label: "Self-filter", family: "Filter", simAcc: 24.4, simDelta: -9.5, p: "< 0.001", used: 16.1, gap: -58, cleanAcc: 31.9, cleanDelta: -18.4, cleanP: "< 0.001" }
  ],
  crossModel: [
    { model: "Qwen2.5-0.5B-Instruct", family: "Qwen", d: "896 (24)", stepAcc: 94.2, intr: "183/237", intrPct: 77.2, intrChance: 57.8, near: "90/183", nearPct: 49.2, nearChance: 18.0 },
    { model: "Qwen2.5-1.5B-Instruct", family: "Qwen", d: "1,536 (28)", stepAcc: 97.0, intr: "96/123", intrPct: 78.0, intrChance: 58.7, near: "41/96", nearPct: 42.7, nearChance: 17.8 },
    { model: "Llama-3.2-1B-Instruct", family: "Llama", d: "2,048 (16)", stepAcc: 97.2, intr: "101/117", intrPct: 86.3, intrChance: 54.7, near: "32/101", nearPct: 31.7, nearChance: 22.1 },
    { model: "Qwen2.5-3B-Instruct", family: "Qwen", d: "2,048 (36)", stepAcc: 97.3, intr: "89/110", intrPct: 80.9, intrChance: 58.3, near: "28/89", nearPct: 31.5, nearChance: 18.6 },
    { model: "Llama-3.2-3B-Instruct", family: "Llama", d: "3,072 (28)", stepAcc: 97.8, intr: "75/89", intrPct: 84.3, intrChance: 51.0, near: "25/75", nearPct: 33.3, nearChance: 25.3 }
  ]
};
