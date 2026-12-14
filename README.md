# makefun-u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/alicia-keriting/makefun-u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/alicia-keriting/makefun-u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

An entry for make.fun's "Fastest Top-10 Word Frequency Sprint in Node": read a text of
lowercase words, write the ten most frequent with their counts, one `word count` per line,
count descending and the word ascending in byte order — as fast as Node can do it.

## How it works

`main.ts` reads the case's text whole and walks its bytes once. A word is a maximal run of
`a`–`z`; every byte that is not one is a separator, so spaces, tabs, LFs, lone CRs, CRLFs,
runs of whitespace, empty lines and a missing final newline all fall out of the same loop.
Reading the file in one piece means a word cut by nothing at all — a text that ends with a
word — is counted like any other.

Counts live in an open-addressing table keyed on the raw bytes of each word: the slot holds a
32-bit FNV-1a hash, the byte range of the word and its count. A hash hit is always confirmed by
comparing the actual bytes, so words that collide under FNV-1a (or djb2, MurmurHash3, …) are
never merged, and no string is built for a word that repeats. The table doubles when it half
fills. Only the final ten words are turned into strings, and the ranking keeps a running set of
ten, so nothing the size of the text is ever sorted or materialised.

## Run it

```sh
MAKEFUN_INPUT_DIR=./in MAKEFUN_OUTPUT_DIR=./out node main.ts
```

The program reads the single case file in the input directory (`<id>.in`) and writes the answer
to the output directory as `<id>.out`. Under make.fun's grader those directories are `/input`
and `/output`; the `MAKEFUN_*` variables stand in for them when run outside a container.

---

<sub>Entered on [make.fun](https://make.fun/?ref=j8qkxqrg&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
