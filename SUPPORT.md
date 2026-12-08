# Getting help

| You want to | Go here |
| --- | --- |
| Ask how something works, or whether a tell is worth a rule | [Discussions](https://github.com/Nickalus12/floorcraft/discussions) |
| Share an idea that is not yet a rule | Discussions, Ideas category |
| Show what you built | Discussions, Show and tell category |
| Report UI the detector missed | The [missed tell form](https://github.com/Nickalus12/floorcraft/issues/new?template=missed-tell.yml) |
| Report code the detector flagged wrongly | The [false alarm form](https://github.com/Nickalus12/floorcraft/issues/new?template=false-positive.yml) |
| Report a crash or a broken command | The [bug form](https://github.com/Nickalus12/floorcraft/issues/new?template=bug.yml) |
| Report a security problem | The [security policy](SECURITY.md) |

## Before you ask

- The [README](README.md) covers install for each agent host, the five commands and the detector.
- `node scripts/cli.mjs detect --list-rules` prints every rule with its tier.
- The catalog in `skills/floorcraft/catalog/patterns.md` gives the tell, the reason and the fix for each rule.
- [CONTRIBUTING.md](CONTRIBUTING.md) explains the tiers and how a report becomes a rule.

## What to expect

One maintainer reads everything, on a volunteer basis. Replies usually come within a few days and can take longer. There is no paid support and no response guarantee.

When you ask, include your Node version, how you installed the skill, which agent host you use, and the command you ran. A small example file beats a description.
