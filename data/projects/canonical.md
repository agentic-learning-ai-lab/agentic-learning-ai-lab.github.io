---
mathjax: true
carousel: true
affiliations:
  - { name: 'Yuen-Hei Yeung',   aff: 'New York University', url: 'https://xavhl.github.io/' }
  - { name: 'Chris Hoang',       aff: 'New York University', url: 'https://www.chrishoang.com/' }
  - { name: 'Zifan Zhao',       aff: 'New York University', url: 'http://zifanzhao.com/' }
  - { name: 'Mengye Ren',       aff: 'New York University' }
links:
  arxiv: https://arxiv.org/abs/2612.31736
  pdf: https://cdn.agenticlearning.ai/78fc7125843d5d20/canonical-2026.pdf
  code: https://github.com/agentic-learning-ai-lab/canonical
  huggingface: https://huggingface.co/datasets/agentic-learning-ai-lab/canonical
bibtex: |
  @inproceedings{yeung:2027:canonical,
    title     = {Canonical Observation Pretraining for Visuomotor Control},
    author    = {Yuen-Hei Yeung and Chris Hoang and Zifan Zhao and Mengye Ren},
    booktitle = {International Conference on Learning Representations},
    year      = {2027}
  }
---

## Overview

Visuomotor policies learned from human demonstrations are brittle to camera viewpoint changes. Existing remedies each make a different assumption: novel-view synthesis requires a rendering pipeline, equivariant architectures require 3D inputs or symmetry hard-coded into the network, and view-invariant pretraining requires only multi-view RGB but does not model how a viewpoint change acts on the features.

We present **Canonical**, a self-supervised pretraining method that instead keeps viewpoint as a recoverable latent factor. It models camera viewpoint change as a rotation in $SO(3)$ and warps features into a shared canonical frame before passing them to a standard behavior-cloned policy that needs no viewpoint-specific changes. In pretraining, the model receives multi-view RGB and one rotation label per camera. At deployment, an angle predictor recovers the rotation from the image itself, requiring no pose information.

Canonical substantially outperforms the strongest multi-view baseline on vision-only LIBERO-Goal and visuo-proprioceptive MetaWorld. Under viewpoint shift, its performance is robust, while the in-domain SSL baseline remains weak. When extended to a real-world xArm robot, it remains the strongest method from viewpoints unseen during policy training.

### Key contributions

- **A latent rotation operator**: Canonical models camera viewpoint change as a latent rotation operator, making single-viewpoint policies robust to camera angles unseen by the policy without viewpoint-specific changes to the policy.
- **Consistent viewpoint-generalization gains**: absolute gains over SSL and view-invariant baselines on LIBERO-Goal and xArm, and no degradation under viewpoint shift on MetaWorld.
- **Ablations and representation-level analysis**: removing the canonical warp greatly reduces performance, and camera placement matters more than camera count.

## Method: viewpoint as a recoverable latent rotation {data-toc=Method}

![Canonical pretraining (top) and self-calibrating inference (bottom).](method.png){width=900}

From multi-view robot demonstration data, Canonical learns a feature space that supports a rotation-conditioned warp from any one view to a shared canonical frame. Canonical consists of (a) a visual encoder $f_\phi$, (b) a view predictor $g_\omega$, which estimates the camera rotation relative to a canonical viewpoint from encoded latents, and (c) a view forward module $h_\psi$ that maps encoded latents from one viewpoint to another. The three modules are trained jointly on self-supervised objectives, namely viewpoint rotation prediction, canonical consistency, and cross-view dynamics prediction, computed between observation latents from different camera rotations, then frozen and used to canonicalize the policy's inputs in both training and deployment.

Canonical has three stages. Pretraining trains the encoder, view predictor, rotation projector, and view forward module. Behavior cloning keeps these modules frozen and trains only the policy on the canonicalized features. Deployment keeps all modules fixed. The same canonicalization pipeline runs at every stage, so the policy receives the same type of canonicalized input at deployment as during training, even at cameras it never saw.

At test time, the view predictor infers the camera rotation from the image itself, and the view forward module warps the features to the canonical frame before they reach the policy. No pose sensor or camera calibration is needed: Canonical calibrates itself from visual input alone. LIBERO-Goal, which varies azimuth only, uses a simpler $SO(2)$ instantiation on globally pooled features with a different angle head.

## Results: generalization to unseen camera viewpoints {data-toc=Results}

Canonical substantially outperforms the strongest multi-view baseline on vision-only LIBERO-Goal and visuo-proprioceptive MetaWorld. Under viewpoint shift, its performance is robust, while the in-domain SSL baseline remains weak.

### SO(3) viewpoint variation: MetaWorld

MetaWorld tests generalization across fixed camera views. Policies are trained from a canonical view and evaluated on in-distribution cameras from the pretraining pool and held-out out-of-distribution cameras.

![MetaWorld per-task success rates under SO(3) viewpoint variation, averaged over in-distribution (ID) and out-of-distribution (OOD) cameras.](metaworld.png){width=900}

![Per-camera success across the ten rollout azimuths (green = ID, red = OOD, dashed = canonical training view). Every non-multiview baseline peaks at the training view and falls off elsewhere on assembly, door-open, and window-open. Canonical (cyan) stays nonzero at all ten cameras instead. Drawer-close is the exception, where some baseline exceeds Canonical at the training view.](sweep_mw.png){width=900}

### Long-horizon manipulation: LIBERO-Goal

LIBERO-Goal is a multi-task long-horizon suite used to test azimuth generalization. The policy is trained at the canonical view and evaluated on in-distribution cameras from the pretraining pool and held-out out-of-distribution cameras.

![LIBERO-Goal success rates under azimuth variation, averaged over ID and OOD cameras.](libero.png){width=480}

![Per-camera success across the ten headline evaluation cameras, -20 to +25 degrees (dashed = training view theta = 0, shaded bands mark in- vs. out-of-distribution cameras). Canonical (cyan) stays well above every baseline across the full range. Success for all methods, including Canonical, falls toward zero beyond this range as tabletop objects occlude the workspace.](sweep_libero.png){width=900}

### Real-world robot: xArm

We evaluate Canonical on a physical UFACTORY xArm 7 across three manipulation tasks: button press, pick-and-place, and drawer close, testing transfer outside simulation. The 160&deg; and 300&deg; pretraining cameras are in-distribution, with 300&deg; also the policy-training view. The 280&deg; and 250&deg; cameras are held out, pooled over 10 trials per camera (20 per split). At test time, a single uncalibrated RGB camera feeds the policy with no pose information. Canonical leads every out-of-distribution split and the in-distribution button-press task.

![Success rates on xArm, pooled over each split's two cameras (20 trials per split).](xarm.png){width=600}

Each video below shows a representative rollout from a held-out camera view.

<div class="canon-xarm-row">
  <div>
    <p class="canon-task-label">Button press</p>
    <div class="project-carousel">
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/buttonpress0.mp4" type="video/mp4"></video></div>
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/buttonpress1.mp4" type="video/mp4"></video></div>
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/buttonpress2.mp4" type="video/mp4"></video></div>
    </div>
  </div>
  <div>
    <p class="canon-task-label">Pick-and-place</p>
    <div class="project-carousel">
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/pickplace0.mp4" type="video/mp4"></video></div>
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/pickplace1.mp4" type="video/mp4"></video></div>
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/pickplace2.mp4" type="video/mp4"></video></div>
    </div>
  </div>
  <div>
    <p class="canon-task-label">Drawer close</p>
    <div class="project-carousel">
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/drawerclose0.mp4" type="video/mp4"></video></div>
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/drawerclose1.mp4" type="video/mp4"></video></div>
      <div class="item"><video muted loop playsinline controls preload="metadata"><source src="/assets/projects/canonical/drawerclose2.mp4" type="video/mp4"></video></div>
    </div>
  </div>
</div>

## Analysis: viewpoint is preserved, not discarded {data-toc=Analysis}

On MetaWorld, canonicalization raises feature similarity, closing 77% of the gap to the true canonical features. Canonical and VILA both retain azimuth information, whereas ReViWo's view-invariant features do not. After the warp, source rotation stays MLP-decodable, so the warp aligns views while preserving viewpoint information. We freeze each encoder and fit a linear least-squares probe on its features to predict $\cos\theta$ and $\sin\theta$ of the camera azimuth $\theta$, then place each sample at its predicted $(\cos,\sin)$.

![Linear decodability of camera azimuth from frozen features: each point at its predicted (cos theta, sin theta), colored by ground-truth azimuth (a viewpoint-aware encoder traces a rainbow-ordered circle). Canonical (left) recovers azimuth near-perfectly. VILA (right) also recovers azimuth but with more scatter. ReViWo (center) collapses to a blob, as its view-invariant objective intends. R-squared and circular RMSE per method are printed in each panel.](analysis_azimuth_prediction.png){width=900}

### Reconstruction decoder probe: MetaWorld

The same canonicalization is visible directly in pixel space. For each benchmark, we freeze the encoder and train a small decoder to invert its policy-facing feature back to an image with a pixel reconstruction loss. Because the encoder is never updated, the decoder can only surface what the feature already encodes. We score each reconstruction with Delta-SSIM = SSIM(decoded, canonical) - SSIM(decoded, source): a positive value means the reconstruction moves toward the canonical view rather than the camera it came from, largely independent of overall reconstruction fidelity.

![MetaWorld decoder probe from two in-pool cameras (11 and 180 degrees), three of four tasks shown (the Delta-SSIM table below averages over all four). Canonical's reconstructions track the canonical view from both input cameras. ReViWo and VILA track the source camera instead.](metaworld_decoder.png){width=900}

![Decoder Delta-SSIM by method (ID and OOD), averaged over all four MetaWorld tasks.](metaworld_ssim_table.png){width=420}

### Reconstruction decoder probe: LIBERO-Goal

The same probe on LIBERO-Goal uses a near-pool camera and a far out-of-distribution camera, rather than the main results' 5-camera average across ID and OOD cameras.

![LIBERO-Goal decoder probe from a near-pool camera (-20 degrees) and a far out-of-distribution camera (+40 degrees), one task per row. Canonical's reconstructions move toward the canonical view at both cameras. ReViWo is slightly positive near-pool but negative far OOD, and VILA is negative at both.](libero_decoder.png){width=900}

![Decoder Delta-SSIM by method (near-pool and far OOD), averaged over three LIBERO-Goal tasks.](libero_ssim_table.png){width=420}

### Reconstruction decoder probe: xArm

The same probe extends to the real xArm robot: we train a decoder on real-world policy-facing features and check whether they decode toward the canonical view.

![xArm decoder probe. From in-distribution (ID) and out-of-distribution (OOD) cameras, we decode each method's policy-facing features back to an image and compare it to the canonical ground-truth view (far left). Canonical is the only method that moves toward the canonical frame. ReViWo's view-invariant features collapse to blur, while VILA reproduces the original source view rather than canonicalizing it. Rows: drawer-close, pick-and-place, button-press.](xarm_decoder.png){width=900}

![Decoder Delta-SSIM by method (ID and OOD), averaged over three xArm tasks.](ssim_table.png){width=420}

## Conclusion {data-toc=Conclusion}

Canonical learns viewpoint-robust visual representations by treating camera viewpoint change as a rotation in $SO(3)$. A latent view forward predictor conditioned on relative rotation, a canonical-consistency objective, and an angle-prediction head let Canonical deploy at camera rotations unseen by the policy without test-time calibration or viewpoint-specific policy changes. Results on MetaWorld, LIBERO-Goal, and a real xArm robot support modeling viewpoint change as a latent rotation, rather than enforcing invariance to it, as an inductive bias for generalizing visuomotor policies to unseen camera viewpoints.

Canonical assumes fixed cameras with known aim points. Future work includes enabling uncertainty awareness and multi-camera views to allow more flexible training in more realistic environments. The latent-operator formulation may also extend to other structured visual shifts beyond viewpoint, such as changing object configurations.
