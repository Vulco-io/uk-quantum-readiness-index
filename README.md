# UK Quantum Readiness Index: weekly data

Every week we check the main websites of the same UK organisations, sector by sector, and count how many offer post-quantum key exchange. It protects traffic recorded today from being decrypted later. This repository holds the totals for every week, and updates itself.

## Latest figures

<!-- latest -->
Week of 28 December 2026.

| Sector | Websites measured | Offer post-quantum key exchange | Share | Certificate from a P-256 authority |
|---|---:|---:|---:|---:|
| FTSE 100 | 96 | 88 | 92% | 18 of 96 |
| Banks and building societies | 48 | 41 | 85% | 8 of 48 |
| Law firms | 37 | 31 | 84% | 12 of 37 |
| G-Cloud suppliers | 250 | 192 | 77% | 68 of 250 |
| Councils | 330 | 236 | 72% | 48 of 330 |
| Universities | 124 | 68 | 55% | 12 of 124 |
| NHS trusts and boards | 188 | 91 | 48% | 23 of 188 |
| **All of these** | 1073 | 747 | 70% | |
<!-- /latest -->

Many websites get this from their content delivery network, so a yes says little about the systems behind the website.

One page per sector, with a figure you can copy: [NHS](https://vulco.io/quantum-readiness-index/nhs?ref=index-data), [councils](https://vulco.io/quantum-readiness-index/councils?ref=index-data), [universities](https://vulco.io/quantum-readiness-index/universities?ref=index-data), [banks](https://vulco.io/quantum-readiness-index/banks?ref=index-data).

## The file

[`data.csv`](data.csv) has one row for each sector and week.

| Column | Meaning |
|---|---|
| `week_starting` | Monday of the week |
| `sector` | Sector name |
| `websites_in_sample` | Websites on the fixed list |
| `websites_measured` | Websites that gave a clear answer |
| `post_quantum_key_exchange` | Of those, how many completed a connection offering only X25519MLKEM768 or SecP256r1MLKEM768 |
| `tls_1_3` | Of those, how many used TLS 1.3 |
| `certificate_authority_identified` | Websites where we could tell which kind of authority issued the certificate. Empty when that was under 80% of those measured |
| `certificate_from_p256_authority` | Of those, how many came from an authority with an ECDSA P-256 key. Browsers plan to stop trusting these on 15 March 2027 |

An empty cell means we don't know. It never means zero.

## How it's measured

Two or three ordinary connections to each website a week. A site counts as no only when it answers an ordinary connection and refuses the post-quantum one twice. Sites that don't give a clear answer aren't counted either way, and a sector is left out of a week when fewer than 80% of its sites answered. The lists are fixed, but they aren't a complete census. [Full method](https://vulco.io/quantum-readiness-index?ref=index-data#method).

We publish totals only and never say how a named organisation did.

Vulco sells help with this problem, so check our work: the method and the [test command](https://vulco.io/guides/check-post-quantum-tls?ref=index-data) are public.

## Using it

Free to use, including commercially, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Please credit "UK Quantum Readiness Index, Vulco" with a link to https://vulco.io/quantum-readiness-index.

Found a mistake? Open an issue.
