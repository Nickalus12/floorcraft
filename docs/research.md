# What Floorcraft's rules rest on

Floorcraft is a rule catalog, a detector, a rendered audit, and a judge rubric that try to keep AI agents from shipping generic interfaces. This page says, for each part, what kind of evidence stands behind it. Four kinds:

| Kind | Meaning |
| --- | --- |
| Measured | A published study measured the effect, or the failure, with people or with recorded outputs |
| Standard | WCAG 2.2 or WAI-ARIA requires it |
| Convention | Expert practice or house style. No study found for or against |
| Observation | Counts from our own sweep of one product codebase and Floorcraft's own demo. Awaiting wider evidence |

Most visual rules are convention. We say so on purpose. A rule can be useful without a study behind it, but it should not pretend to have one.

## The premise, and what argues against it

Generated interfaces converge, and they miss in recurring ways. Design Theater (Imteyaz et al., AIES 2026) examined 120 interfaces from five tools and found that about a quarter of the design rationales the tools stated were never built. Design Creativity Bench (arXiv 2610.11539, a vendor preprint) scored model-made interfaces lower on originality than designers' on the same briefs (0.592 against 0.764). Artificial Hivemind (Jiang et al., arXiv 2510.22954) found different language models converging on the same answers to open prompts. VideoVIBE (arXiv 2608.09573) had annotators verify 6,338 failure events in sites from seven generators and lists a generic, template-like layout among its failure modes.

Three findings cut the other way, and they shape what Floorcraft does:

1. **Prototypical layouts are liked.** Tuch et al. (IJHCS 2012) found that prototypical websites were rated more beautiful at first glance, and prototypicality explained a large share of the variance (partial eta squared .654). Looking standard is not a defect. Floorcraft does not penalize a sidebar, a table, or a familiar structure. It targets specific tells that mark the absence of a decision, and it treats distinctiveness as advisory.
2. **No study shows that "looking AI-made" lowers trust or task success.** We found none. Floorcraft's claim is narrower: the tells are cheap to remove and they are a sign that nobody chose.
3. **Model judges are weak at taste.** In "MLLM as a UI Judge" (arXiv 2510.08783), models agreed with people on visual hierarchy only a little above chance (54 to 61% pairwise) and near chance on ease of use (47 to 52%). The UIClip paper (Wu et al., UIST 2024) reported GPT-4V at 51.6% on design-quality pairs. So the judge never gates on hierarchy, density, or distinctiveness.

## What the cited UI-UG paper does and does not support

UI-UG (arXiv 2509.24361) is a model paper for UI understanding and generation. It reports frontier models grounding UI elements poorly (mAP around 0.01 to 0.02), which supports Floorcraft asking judges for selectors and numbered elements instead of free-text locations. Its generation scores come from a model judge that the paper does not validate against people, its own data prompt asks for gradient backgrounds and shadows, and it has no defect taxonomy. It supports no specific visual rule in this catalog.

## Measured

| Area | Finding | Floorcraft use |
| --- | --- | --- |
| Interaction feedback | Motion quality, which covers absent or conflicting feedback, was the largest failure subdimension, 16.3% of diagnostic questions (VideoVIBE) | Motion is for feedback; pending states (FC-STATE-02) |
| Unbound values | "Unreplaced placeholder exposure" is a failure mode, with a summary that showed "undefined" (VideoVIBE, count not reported in text); generated text colored like its background (WebSight, arXiv 2403.09029, qualitative) | FC-RENDER-09, near-invisible contrast in FC-RENDER-01 |
| Inline validation | Inline errors raised success and cut errors in a 22-person study (Wroblewski, A List Apart 2009). Small, practitioner-run | Errors beside fields (FC-STATE-05) |
| Repair rounds | Feedback gains plateau after about two rounds (Sketch2Code, Li et al., arXiv 2410.16232); self-revision gave minor gains (Design2Code, Si et al., arXiv 2403.03163); repair is limited by the quality of feedback (Olausson et al., ICLR 2024) | Stop after two rounds; fix structure first |
| Rubric design | Anchored criteria agreed with people more than one holistic question (FigmaEval, arXiv 2611.32321: 76.58% against 65.6%); atomic yes-or-no criteria with code and video reached 86.7%, and judging from code alone could pass a blank page (WebVR, arXiv 2603.13391) | Atomic questions; no visual verdict without a screenshot |
| Judge limits | Zero-shot critiques were rarely valid (UICrit, UIST 2024: 13.1%) and badly localized until patches were numbered; about half of model heuristic findings were accurate (Duan et al., CHI 2024); designers agree with each other weakly (DesignPref, arXiv 2511.20513: kappa 0.248); judges favor the option shown first (WiserUI, arXiv 2505.05026); a vision-only reward can be gamed (WebUIProof, arXiv 2610.02617) | Evidence by selector or element number; pairwise only in evals, both orders; never gate on taste |
| Instruction load | Models drop instructions as their number grows, favoring early ones (IFScale, Jaroslawicz et al., arXiv 2507.11538); "avoid X, do Y" beats a bare ban (Castricato et al., arXiv 2402.07896) | Nine targets up front, each a positive target with a short ban; the rest left to the detector |
| Examples anchor | Demonstrations steer the surface of the output (Zhao et al., arXiv 2102.09690; Min et al., arXiv 2202.12837) | Varied examples, an abstract schema, a "do not reuse" banner |
| Candidates | Asking for several candidates raised output diversity 1.6 to 2.1 times (Verbalized Sampling, Zhang et al., arXiv 2510.01171) | Three directions before choosing one |
| Skills can hurt | Skills lifted results on average but lost on 87 of 947 cases, and a skill's document quality did not predict its lift (ACES, arXiv 2608.20614); focused skills beat exhaustive ones (SkillsBench, arXiv 2602.12670) | Paired evals that report losses, not only averages |

Applying these findings to interface design is our inference. None of these studies tested Floorcraft.

## Standards

| Rule area | Requirement |
| --- | --- |
| Text contrast (FC-RENDER-01) | WCAG 2.2 SC 1.4.3, AA |
| Visible focus (FC-A11Y-01, FC-RENDER-02) | SC 2.4.7 |
| Target size (FC-RENDER-05) | SC 2.5.8: at least 24 by 24 CSS px, or spacing so a 24px circle around each target touches no other, with inline, equivalent, user-agent and essential exceptions. It applies at every screen size. 44px is the optional AAA target (SC 2.5.5) |
| Names for controls (FC-A11Y-02, 06, 10) | SC 4.1.2, and SC 2.4.6 for descriptive labels |
| Input labels (FC-A11Y-04) | SC 3.3.2 |
| Errors identified in text (FC-STATE-05) | SC 3.3.1 |
| Heading structure (FC-A11Y-03) | SC 1.3.1 |
| Reduced motion (FC-MOTION-03, FC-RENDER-06) | SC 2.3.3 (AAA) and the `prefers-reduced-motion` media query |
| Current page and sort state (FC-NAV-03, FC-A11Y-09) | WAI-ARIA `aria-current` and `aria-sort` |

## Expert convention

These rules have no study behind them. They stay because each marks a default nobody chose, each has a cheap fix, and each can be waived in `DESIGN.md` with a reason.

- Color: purple-to-blue gradients, frosted glass, cream with terracotta and a serif, near-black with an acid accent, framework indigo, pure black and white outside tokens, gradient text, gradient washes on cards.
- Type: default faces, tracked uppercase labels, one emphasized word in a heading, more than two families, monospace as a costume, tabular and right-aligned figures. We found no study showing that tabular figures speed reading.
- Shape and structure: very large radii, nested cards, icons in colored tiles, colored stripes on rounded cards, a hero inside an admin, equal metric cards with no table, one filled primary action per view.
- Motion: entrance choreography in tools, count-up figures, hover lift on things that do nothing. Durations follow Nielsen Norman Group guidance (about 100 ms for simple feedback, 100 to 500 ms for most motion) and Nielsen's response-time limits (0.1, 1 and 10 s), which are expert syntheses, not experiments.
- Copy: buzzwords, filler labels such as "Learn more" and "Submit", "successfully" and exclamation marks, greetings as titles, subtitles that restate the heading. These follow published style guides (GOV.UK, Microsoft), not measurements.
- The surface dials (admin, product, marketing) are Floorcraft's starting points, not measured values.

## Our own observations

From one private product codebase (454 source files, its pre-cleanup history), Floorcraft's demo dashboard, and its fixtures. One corpus is not evidence of generality.

| Rule | Count |
| --- | --- |
| FC-COPY-06 heading repeats the nav label | Of 34 page headings in the product, 15 matched a nav label and about 12 were true; 2 of 3 pages in Floorcraft's own demo |
| FC-COPY-07 subtitle restates the heading | Of 43 heading and subtitle pairs, 19 shared a head noun and about 3 were true restatements, so it is judged, not matched |
| FC-MOTION-07 count-up figures | 64 uses before a hand cleanup, 49 after; 22 expected detector hits, all true |
| FC-DATA-03 repeated figure | 4 screens |
| Detector noise | 700 of 802 findings fell in test, fixture, mock and preview files; directory scans now skip test, fixture, mock and story paths and report how many they skipped |
| Floorcraft's own examples | 33 of 72 good examples were invoicing, with one shared palette and typeface; now varied |

## Craft above the floor

Eight pages built with the skill at 0.5.2 passed every check and still looked plain. We counted why.

| Observation | Count |
| --- | --- |
| The direction named a typeface that was never loaded, so the page drew a fallback | 8 of 8 pages, 0 with `@font-face` |
| No image, SVG, gradient, background image or shadow anywhere on the page | 7 of 8 |
| Every group in the same 1px outlined box on one flat surface | 8 of 8 |
| A request that also forbade web fonts | 8 of 8, so the request shares the blame for the first row |

Every target in the skill was something to remove. Nothing said what to add. [craft.md](../skills/floorcraft/references/craft.md) is the answer to that, and this is what it rests on.

| Craft section | Basis | Kind |
| --- | --- | --- |
| A named face must load and be seen to render (`FC-RENDER-11`) | Our own count above. Impeccable treats a system or closest-installed face as a failed display voice and asks for self-hosting with tuned fallback metrics; Vercel's guidelines ask for preloaded, subset fonts with `font-display: swap` | Observation plus convention |
| Size and weight contrast | Anthropic's frontend guidance asks for size jumps of 3 times or more and weights far apart; Butterick gives body 15 to 25px, line height 120 to 145 percent, 45 to 90 characters a line | Convention. No controlled study of a scale ratio was found |
| A color plan with tinted neutrals and a surface ladder | Refactoring UI (tinted greys, 8 to 10 neutral steps), Carbon's layering model, Material's tonal elevation, Impeccable's restrained, committed and drenched plans | Convention. Sources disagree on dosage: Impeccable gives a color a whole region, taste-skill keeps the interface 90 to 95 percent neutral and takes color from photographs |
| Space, then tone, then a hairline, then a shadow | Refactoring UI, Vercel's guidelines, Krehel's layered shadows and concentric radii | Convention |
| One authored element | Anthropic's guidance opens with the most characteristic thing in the subject's world; Impeccable asks for authored assets instead of chrome; taste-skill leads with real photographs or the live product | Convention |
| The look pass on a screenshot | Repair gains plateau after about two rounds (Sketch2Code); judging from code alone can pass a blank page (WebVR). The questions are counts and yes-or-no checks, not a taste score | Measured for the loop, convention for the questions |

What measurement does say about looks is narrow. Appeal ratings after 50 ms match ratings after longer viewing, on pages chosen to be extreme (Lindgaard et al. 2006, abstract only). Lower visual complexity and a familiar layout rate higher (Tuch et al. 2012). Colorfulness and complexity together explain about half the variance in rated appeal (Reinecke et al. 2013), and the preferred level of each varies by audience (Reinecke and Gajos 2014), so no rule here asks for more color as such. People judge a page on four facets, one of which is craftsmanship (Moshagen and Thielsch 2010, abstract only). A good-looking interface is rated more usable, in one ATM simulation (Tractinsky et al. 2000). None of this gives a threshold, so the new render metrics stay advisory.

## What the research does not support

We looked and found nothing for: specific row heights; a limit on the number of colors; a 400 ms "Doherty threshold" (not in the readable source); 44px as a requirement; cutoffs for clutter, colorfulness or white space (correlations with beauty ratings exist for websites, Miniukovich and De Angeli, CHI 2015; Reinecke et al., CHI 2013, but no thresholds, and not for tools); any per-page sameness score. Floorcraft reports such measures as advisory and never fails a page on them.

Our two research passes recorded different accuracy figures for the trained UIClip model, so we cite only its GPT-4V baseline and no UIClip accuracy.

## How this shapes Floorcraft

- **Floor** rules block only where they should never fire on good code. Five floor rules rest on convention, not on a study: `FC-TYPE-02`, `FC-CHROME-01`, `FC-COLOR-01`, `FC-COLOR-02` and `FC-NEST-01`.
- **Reflex** rules warn and accept a waiver with a reason. **Finish** rules are craft and never fail.
- The **judge** answers atomic questions, cites a selector, a `file:line` or a numbered element for every failure, answers unsure without a screenshot, and never gates on hierarchy, density or distinctiveness.
- The **rendered audit** gates on standards (contrast, focus, target size) and on unambiguous defects (an unbound value on screen). Everything else it measures is advisory.

## Sources

- Anthropic 2025. Improving frontend design through Skills, and the frontend-design skill. claude.com/resources/articles/improving-frontend-design-through-skills.
- Bakaus. Impeccable. github.com/pbakaus/impeccable. Read: typeset, colorize, layout, new-work and craft-floor references.
- Butterick. Practical Typography. practicaltypography.com.
- Castricato et al. 2024. Suppressing Pink Elephants with Direct Principle Feedback. arXiv 2402.07896.
- Design Creativity Bench (Rusia, Bhole, Gupta, Dey) 2026. arXiv 2610.11539. Vendor preprint.
- DesignPref 2025. arXiv 2511.20513.
- Duan et al. 2024. Generating Automatic Feedback on UI Mockups with LLMs. CHI 2024, arXiv 2403.13139.
- FigmaEval 2026. arXiv 2611.32321.
- Imteyaz et al. 2026. Design Theater. AAAI/ACM AIES 2026.
- IBM. Carbon Design System: data table sizes and the layering model.
- Jaroslawicz et al. 2025. How Many Instructions Can LLMs Follow at Once? (IFScale). arXiv 2507.11538.
- Jiang et al. 2025. Artificial Hivemind. arXiv 2510.22954.
- Krehel. make-interfaces-feel-better. github.com/jakubkrehel/make-interfaces-feel-better.
- Leonxlnx. taste-skill. github.com/Leonxlnx/taste-skill.
- Li, Zhang, Yang 2024. Sketch2Code. arXiv 2410.16232.
- Li et al. 2026. SkillsBench. arXiv 2602.12670.
- Lindgaard, Fernandes, Dudek, Brown 2006. Attention web designers: you have 50 milliseconds to make a good first impression. Behaviour and Information Technology 25(2). Abstract only.
- Min et al. 2022. Rethinking the Role of Demonstrations. arXiv 2202.12837.
- Miniukovich and De Angeli. Computation of Interface Aesthetics, CHI 2015; Quantification of Interface Visual Complexity, AVI 2014.
- MLLM as a UI Judge 2025. arXiv 2510.08783.
- Moshagen and Thielsch 2010. Facets of visual aesthetics. IJHCS 68(10). Abstract only.
- Nielsen 1993. Response Times: The 3 Important Limits. Nielsen Norman Group. And NN/g, Executing UX Animations: Duration and Motion Characteristics.
- Evaluating Skills, Not Just Agents (ACES) 2026. arXiv 2608.20614.
- Olausson et al. 2024. Is Self-Repair a Silver Bullet for Code Generation? ICLR 2024, arXiv 2306.09896.
- Reinecke et al. 2013. Predicting Users' First Impressions of Website Aesthetics. CHI 2013.
- Reinecke and Gajos 2014. Quantifying visual preferences around the world. CHI 2014.
- Si et al. 2025. Design2Code. arXiv 2403.03163.
- Tractinsky, Katz, Ikar 2000. What is beautiful is usable. Interacting with Computers 13(2). Abstract only.
- Tuch, Presslaber, Stoecklin, Opwis, Bargas-Avila 2012. The role of visual complexity and prototypicality regarding first impression of websites. IJHCS 70(11).
- UICrit 2024. UIST 2024, arXiv 2407.08850.
- UI-UG 2025. A Unified MLLM for UI Understanding and Generation. arXiv 2509.24361.
- Vercel. Web Interface Guidelines. github.com/vercel-labs/web-interface-guidelines.
- VideoVIBE 2026. arXiv 2608.09573.
- W3C 2023. Web Content Accessibility Guidelines 2.2, and WAI-ARIA 1.2.
- Wathan and Schoger. Refactoring UI: building your color palette. refactoringui.com.
- WebSight 2024. arXiv 2403.09029.
- WebUIProof 2026. arXiv 2610.02617.
- WebVR 2026. arXiv 2603.13391.
- WiserUI-Bench 2025. arXiv 2505.05026.
- Wroblewski 2009. Inline Validation in Web Forms. A List Apart.
- Wu, Peng, Li, Swearngin, Bigham, Nichols 2024. UIClip. UIST 2024, arXiv 2404.12500.
- Zhang et al. 2025. Verbalized Sampling. arXiv 2510.01171.
- Zhao et al. 2021. Calibrate Before Use. arXiv 2102.09690.
