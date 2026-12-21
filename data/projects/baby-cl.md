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

<figure>
<picture>
<source type="image/webp" srcset="/assets/projects/baby-cl/method-overview.webp">
<img src="/assets/projects/baby-cl/method-overview.png" alt="Panel A shows a model learning from a chronological video stream split into event segments, with speech aligned to frames. Panel B diagrams the instance, temporal, and cross-modal contrastive objectives." width="1914" height="966" loading="lazy" decoding="async">
</picture>
<figcaption><strong>BabyCL training overview.</strong> A randomly initialized model processes the headcam stream once in order. Event boundaries are adjusted to avoid splitting utterances. <a href="/assets/projects/baby-cl/method-overview.png">Open full-size diagram</a>.</figcaption>
</figure>

Separate visual and image–text buffers each keep recent examples in a first-in, first-out buffer and older examples through reservoir sampling. **Instance contrast** pairs two views of a frame, **event-level supervised contrast** groups frames by their discovered event labels, and **image–text contrast** aligns frames with their matching utterances.

## Word learning and visual recognition {data-toc=Results}

On Labeled-S four-alternative forced choice (4AFC), the model is given a target word and must pick its referent from four images. BabyCL scores **42.72%**, compared with **40.72%** for Continual CVCL, which uses the same streaming setup and replay but only the image–text objective. The shuffled, 400-epoch offline CVCL reference is still higher at **57.31%**. BabyCL also improves both visual linear probes over Continual CVCL.

<figure class="paper-fig">
<figcaption class="paper-cap" id="bc-results-caption"><strong>SAYCam benchmark accuracy (%).</strong> Results from the <a href="https://drive.google.com/file/d/1lJ-mG4zV27-wvkAEgQHKu5aFc7w9sdx6/view">NeurIPS 2026 BabyVLM Workshop poster</a>.</figcaption>
<p class="tw-text-sm tw-italic sm:tw-hidden">Scroll the table for all benchmarks.</p>
<div class="paper-scroll" role="region" aria-labelledby="bc-results-caption" tabindex="0">
<table class="paper-table" aria-labelledby="bc-results-caption" aria-describedby="bc-results-note">
<thead>
<tr><th scope="col">Training method</th><th scope="col"><span class="tw-whitespace-nowrap">Labeled-S</span> 4AFC</th><th scope="col"><span class="tw-whitespace-nowrap">Labeled-S</span> linear</th><th scope="col"><span class="tw-whitespace-nowrap">mini-ImageNet</span> linear</th><th scope="col">Visual <span class="tw-whitespace-nowrap">Two-Word</span> Test</th></tr>
</thead>
<tbody>
<tr><th scope="row">Offline CVCL</th><td>57.31</td><td>60.17</td><td>37.22</td><td>63.08</td></tr>
<tr><th scope="row">One-Pass CVCL</th><td>27.52</td><td>18.36</td><td>2.92</td><td>52.22</td></tr>
<tr><th scope="row">Continual CVCL</th><td>40.72</td><td>40.11</td><td>13.32</td><td>58.63</td></tr>
<tr class="ours"><th scope="row"><strong>BabyCL</strong></th><td>42.72</td><td>44.95</td><td>25.60</td><td>61.32</td></tr>
</tbody>
</table>
</div>
<p id="bc-results-note">Offline CVCL trains for 400 shuffled epochs. It is a non-streaming reference, not a matched chronological baseline.</p>
</figure>

## Segment retrieval and word localization {data-toc=Visualizations}

![Nearest-neighbor event retrieval across SAYCam recordings. The yellow top row shows the queries; the blue rows show retrieved segments from other sessions, including similar play, reading, and kitchen scenes.](https://cdn.agenticlearning.ai/331efead789bde95/nn_new_new.webp){width=950}

![Selected Grad-CAM++ examples from the preprint. Original frames appear above attribution overlays for noun queries; these examples illustrate where image–text similarity responds, not a quantitative localization result.](https://cdn.agenticlearning.ai/645788c1677ef239/gradcam_new.webp){width=850}

## Try BabyCL with EgoLearn {data-toc=Code}

[EgoLearn](https://egolearn.org/) is the open-source toolkit that implements BabyCL alongside other methods for learning from first-person video. The [repository](https://github.com/egolearn/egolearn) provides training recipes and evaluation tools for chronological and shuffled training. Access to SAYCam and BabyView is handled through Databrary; the toolkit itself is public.
