# Skills vendored for ClubFlow

These project-scoped skills are available to coding agents working in this repository. They supplement the product-specific rules in `/AGENTS.md`; the project instructions and user requests take precedence when guidance differs. Skills are version-pinned copies so the project does not depend on a global CLI installation.

## Installed skills

| Skill | Source |
| --- | --- |
| `brainstorming`, `writing-plans`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `using-superpowers` | [obra/superpowers](https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7/skills) at `22f0b463e7a5e579904dd6211a520321035526f7` |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills/tree/ca45fc496a3436251f191354091d557da31c15b5/skills/frontend-design) at `ca45fc496a3436251f191354091d557da31c15b5` |
| `frontend-ui-engineering`, `api-and-interface-design`, `security-and-hardening` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/301b02b12bff98e4688e6984af6556802322bbde/skills) at `301b02b12bff98e4688e6984af6556802322bbde` |
| `domain-modeling`, `implement-spec` | [mattpocock/skills](https://github.com/mattpocock/skills/tree/4ae2317ddb22b046e26455e4f9c9b3aaaf62212d/skills/engineering) at `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d` |

Use the skills relevant to the current task rather than loading all of them at once. Keep any skill updates scoped to the repository and review upstream changes before replacing these pinned copies. Do not install global plugins as part of repository setup.
