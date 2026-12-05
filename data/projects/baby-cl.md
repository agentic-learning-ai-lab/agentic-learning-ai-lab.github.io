---
affiliations:
  - { name: 'Xavier (Xiaoyang) Jiang', aff: 'New York University' }
  - { name: 'Yanlai Yang', aff: 'New York University' }
  - { name: 'Kenneth A. Norman', aff: 'Princeton University', url: 'https://psychology.princeton.edu/people/kenneth-norman' }
  - { name: 'Brenden Lake', aff: 'Princeton University', url: 'https://psychology.princeton.edu/people/brenden-lake' }
  - { name: 'Mengye Ren', aff: 'New York University' }
links:
  code: https://github.com/egolearn/egolearn
  poster: https://drive.google.com/file/d/1lJ-mG4zV27-wvkAEgQHKu5aFc7w9sdx6/view
bibtex: |
  @article{jiang2026continual,
    title = {Continual Visual and Verbal Learning Through a Child's Egocentric Input},
    author = {Jiang, Xiaoyang and Yang, Yanlai and Norman, Kenneth A. and Lake, Brenden and Ren, Mengye},
    journal = {arXiv preprint arXiv:2606.05115},
    year = {2026}
  }
---

## Overview

**Can a model learn what words refer to in a single pass through a child’s headcam video and speech?**

BabyCL learns visual representations and word–image associations from a child’s [SAYCam](https://nyu.databrary.org/volume/564) recordings. Instead of repeatedly shuffling and rereading the full dataset, it encounters new examples in recording order and revisits only examples kept in bounded replay buffers. The model starts from random initialization.

## How BabyCL learns {data-toc=Method}

<ol class="tw-grid tw-grid-cols-1 sm:tw-grid-cols-3 tw-gap-3 !tw-list-none !tw-pl-0" aria-label="BabyCL training pipeline">
  <li class="tw-rounded-lg tw-bg-[var(--card-bg)] tw-p-4 !tw-m-0"><strong class="tw-block tw-mb-1">Watch in order</strong><span>Read headcam frames and aligned speech as one chronological stream.</span></li>
  <li class="tw-rounded-lg tw-bg-[var(--card-bg)] tw-p-4 !tw-m-0"><strong class="tw-block tw-mb-1">Group frames into events</strong><span>Cluster nearby frames into segments, adjusting boundaries to avoid cutting through utterances.</span></li>
  <li class="tw-rounded-lg tw-bg-[var(--card-bg)] tw-p-4 !tw-m-0"><strong class="tw-block tw-mb-1">Replay and learn</strong><span>Sample from separate visual and image–text memories to train a shared visual encoder.</span></li>
</ol>

Both replay memories keep recent examples in a first-in, first-out buffer and retain a longer history through reservoir sampling. A replayed frame can be used for **instance contrast** (different views of the same frame), **event-level supervised contrast** (frames grouped by the automatically discovered event labels), or **image–text contrast** (frames paired with utterances).

## Word learning and visual recognition {data-toc=Results}

On Labeled-S four-alternative forced choice (4AFC), the model is given a target word and must pick its referent from four images. BabyCL scores **42.72%**, compared with **40.72%** for Continual CVCL, which uses the same streaming setup and replay but only the image–text objective. The shuffled, 400-epoch offline CVCL reference is still higher at **57.31%**. BabyCL also improves both visual linear probes over Continual CVCL.

<div class="tw-max-w-full tw-overflow-x-auto" role="region" aria-label="SAYCam benchmark results" tabindex="0">

| Training method | Labeled-S 4AFC | Labeled-S linear | mini-ImageNet linear | Visual Two-Word Test |
| :-- | --: | --: | --: | --: |
| Offline CVCL | 57.31 | 60.17 | 37.22 | 63.08 |
| One-Pass CVCL | 27.52 | 18.36 | 2.92 | 52.22 |
| Continual CVCL | 40.72 | 40.11 | 13.32 | 58.63 |
| **BabyCL** | **42.72** | **44.95** | **25.60** | **61.32** |

</div>

*Accuracy (%) as shown on the [NeurIPS 2026 BabyVLM Workshop poster](https://drive.google.com/file/d/1lJ-mG4zV27-wvkAEgQHKu5aFc7w9sdx6/view). Offline CVCL is a non-streaming reference, not a matched chronological baseline.*

## Segment retrieval and word localization {data-toc=Visualizations}

![Nearest-neighbor event retrieval across SAYCam recordings. The yellow top row shows the queries; the blue rows show retrieved segments from other sessions, including similar play, reading, and kitchen scenes.](https://cdn.agenticlearning.ai/331efead789bde95/nn_new_new.webp){width=950}

![Selected Grad-CAM++ examples from the preprint. Original frames appear above attribution overlays for noun queries; these examples illustrate where image–text similarity responds, not a quantitative localization result.](https://cdn.agenticlearning.ai/645788c1677ef239/gradcam_new.webp){width=850}

## Try BabyCL with EgoLearn {data-toc=Code}

[EgoLearn](https://egolearn.org/) is the open-source toolkit that implements BabyCL alongside other methods for learning from first-person video. The [repository](https://github.com/egolearn/egolearn) provides training recipes and evaluation tools for chronological and shuffled training. Access to SAYCam and BabyView is handled through Databrary; the toolkit itself is public.
