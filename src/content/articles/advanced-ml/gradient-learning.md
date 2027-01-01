---
course: advanced-ml
lectureId: A05
title: "How Far to Step: Gradient Descent and the Edge of Stability"
deck: "Gradient descent replaces solving with stepping, and the size of the step decides everything. For a squared error there is an exact limit beyond which training explodes, and it can be computed. It also explains why everyone tells you to standardize your features."
order: 5
readingTime: 9
tags: ["gradient-descent", "learning-rate", "standardization", "mini-batch", "optimization"]
foundations:
  - article: ml-essentials/linear-regression
    note: "Batch, stochastic and mini-batch descent, and feature scaling, in outline."
  - article: ai-in-practice/inductive-learning
    note: "Loss and rolling downhill, with no calculus."
concepts:
  - id: learning-rate
    term: "Learning Rate"
    definition: "The multiplier η on the gradient in each update. Too small is slow. Above a limit set by the curvature of the objective, the updates diverge."
  - id: epoch
    term: "Epoch"
    definition: "One full pass over the training data. That is N updates when learning online, one update for full batch, and N divided by the batch size for mini-batches."
  - id: batch-gradient
    term: "Batch Gradient"
    definition: "The average gradient over a set of observations. For squared error over the whole dataset it is (2/N) Xᵀ(Ŷ − Y), one matrix expression with no loop."
  - id: sgd
    term: "Stochastic Gradient Descent"
    definition: "Gradient descent in which each update uses a randomly chosen subset of the data. The noise makes single steps worse and often improves generalization."
  - id: z-scoring
    term: "Z-Scoring"
    definition: "Subtracting a feature's mean and dividing by its standard deviation, both measured on training data, so that every feature has a comparable effect on the gradient."
  - id: condition-number
    term: "Condition Number"
    definition: "The ratio of the largest to the smallest curvature of the objective. Large values mean a long narrow valley, where gradient descent has to crawl."
---

[Solving for the weights directly](/sections/advanced-ml/linear-regression-in-closed-form)
is exact, takes one step, and works for almost nothing else. Gradient descent is the
reverse: approximate, repetitive, and usable on nearly any objective you can
differentiate. The price is a list of decisions. This feature derives the update, then
spends most of its time on the decision that causes the most trouble.

## The Gradient for One Observation

Take a single observation and its squared error, $J = (y - \mathbf{x}\mathbf{w})^2$. By
the chain rule, for one weight,

$$
\frac{\partial J}{\partial w_j} = 2\,(y - \mathbf{x}\mathbf{w})\cdot(-x_j) = 2\,x_j\,(\hat{y} - y).
$$

Stack those into a column and the whole gradient is

$$
\frac{\partial J}{\partial \mathbf{w}} = 2\,\mathbf{x}^{\top}(\hat{y} - y).
$$

In words: **error times input**. A feature that was zero gets no blame. A feature that
was large gets a large share. The gradient points uphill, so to minimize we go the other
way:

$$
\mathbf{w} \leftarrow \mathbf{w} - \eta\,\frac{\partial J}{\partial \mathbf{w}}.
$$

To maximize, change the sign and call it gradient *ascent*. The
[SVM](/sections/advanced-ml/svm-dual-and-kernels) will need that.

## From One Row to the Whole Table

Averaging the gradient over all $N$ observations looks like a loop, but it collapses to
a product:

$$
\frac{\partial J}{\partial \mathbf{w}}
= \frac{1}{N}\sum_{i=1}^{N}2\,\mathbf{x}_i^{\top}(\hat{y}_i - y_i)
= \frac{2}{N}X^{\top}(\hat{Y} - Y).
$$

Mind the order of subtraction. $\hat{Y} - Y$ is prediction minus target, the negative
of the residual. Swap them without changing the sign of the update and the code will
climb instead of descend.

How many rows should each step use?

| | Rows per update | Updates per epoch | Character |
|---|---|---|---|
| **Online** | 1 | $N$ | Cheap and noisy; slow to settle |
| **Mini-batch** | tens to hundreds | $N / \text{batch}$ | The usual compromise |
| **Full batch** | all $N$ | 1 | Smooth; needs all the data in memory |

When the rows are chosen at random the method is **stochastic** gradient descent. Its
noise is useful as well as cheap, because a path that jitters is less likely to settle
into the quirks of one training set.

## The Same Students, by Descent

Return to the [exam scores](/sections/advanced-ml/linear-regression-in-closed-form#twenty-five-students).
Standardize the three features with the training mean and standard deviation, add a
bias column, start from weights near zero, and take 200 full-batch steps with
$\eta = 0.4$:

$$
\mathbf{w} = [\,3.12,\; 4.98,\; 10.96,\; 166.53\,]^{\top}
$$

The training RMSE is 2.39 and the test RMSE is 2.82, the same as the exact solution. The
weights look different only because the features were rescaled. Divide each by its
feature's standard deviation and you recover 0.38, 0.57 and 1.19. The new bias, 166.53,
is the average final score of the training students. With centered features, that is
what you predict for a perfectly average student.

Squared error is convex, a single bowl, so where you start does not affect where you
finish. Most other models have several valleys, and there it is common to try several
starting points.

## How Large Can the Step Be?

The usual advice is that too small is slow and too large overshoots. For squared error
we can be exact. Let $\mathbf{w}^{*}$ be the best weights and $H = \tfrac{2}{N}X^{\top}X$
the matrix of second derivatives. Subtracting $\mathbf{w}^{*}$ from both sides of the
update gives

$$
\mathbf{w}_{t+1} - \mathbf{w}^{*} = (I - \eta H)(\mathbf{w}_t - \mathbf{w}^{*}).
$$

Along each eigenvector of $H$, every step multiplies the distance to the answer by
$(1 - \eta\lambda)$. It shrinks only when that factor lies between $-1$ and $1$. The
steepest direction is the first to fail, so the limit is

$$
\boxed{\;\eta < \frac{2}{\lambda_{\max}}\;}
$$

For the standardized exam data $\lambda_{\max} = 4.66$, so the limit is **0.429**. The
rate of 0.4 that worked so well was close to the edge.

<figure>
<svg viewBox="0 0 600 335" role="img" aria-label="Line chart of training RMSE on a log scale over 60 epochs for four learning rates. 0.01 falls slowly to about 50, 0.1 reaches about 2.4 smoothly, 0.4 drops fastest at first and settles at the same value, and 0.45 falls briefly and then climbs without limit.">
<line x1="70.0" y1="280.0" x2="490.0" y2="280.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<line x1="70.0" y1="280.0" x2="70.0" y2="50.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<text x="62.0" y="285.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="62.0" y="208.3" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">10</text>
<text x="62.0" y="131.7" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">100</text>
<text x="62.0" y="55.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">1,000</text>
<text x="70.0" y="299.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">0</text>
<text x="210.0" y="299.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">20</text>
<text x="350.0" y="299.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">40</text>
<text x="490.0" y="299.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">60</text>
<text x="280.0" y="322.0" text-anchor="middle" font-size="14" fill="currentColor">epoch</text>
<text x="20.0" y="34.0" text-anchor="start" font-size="14" fill="currentColor">training RMSE (log scale)</text>
<polyline points="70.0,109.5 77.0,110.2 84.0,110.9 91.0,111.6 98.0,112.2 105.0,112.9 112.0,113.6 119.0,114.3 126.0,114.9 133.0,115.6 140.0,116.3 147.0,117.0 154.0,117.7 161.0,118.3 168.0,119.0 175.0,119.7 182.0,120.4 189.0,121.0 196.0,121.7 203.0,122.4 210.0,123.1 217.0,123.7 224.0,124.4 231.0,125.1 238.0,125.8 245.0,126.4 252.0,127.1 259.0,127.8 266.0,128.5 273.0,129.1 280.0,129.8 287.0,130.5 294.0,131.2 301.0,131.8 308.0,132.5 315.0,133.2 322.0,133.8 329.0,134.5 336.0,135.2 343.0,135.9 350.0,136.5 357.0,137.2 364.0,137.9 371.0,138.6 378.0,139.2 385.0,139.9 392.0,140.6 399.0,141.2 406.0,141.9 413.0,142.6 420.0,143.3 427.0,143.9 434.0,144.6 441.0,145.3 448.0,145.9 455.0,146.6 462.0,147.3 469.0,148.0 476.0,148.6 483.0,149.3 490.0,150.0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" class="dgm-muted" stroke-dasharray="6 4"/>
<text x="498.0" y="155.0" text-anchor="start" font-size="14" fill="currentColor" font-weight="700">η = 0.01</text>
<polyline points="70.0,109.5 77.0,117.0 84.0,124.5 91.0,131.9 98.0,139.4 105.0,146.8 112.0,154.2 119.0,161.6 126.0,168.9 133.0,176.3 140.0,183.5 147.0,190.7 154.0,197.8 161.0,204.8 168.0,211.5 175.0,217.8 182.0,223.8 189.0,229.1 196.0,233.8 203.0,237.7 210.0,240.8 217.0,243.2 224.0,245.0 231.0,246.3 238.0,247.3 245.0,248.0 252.0,248.5 259.0,248.8 266.0,249.1 273.0,249.3 280.0,249.5 287.0,249.6 294.0,249.7 301.0,249.8 308.0,249.9 315.0,250.0 322.0,250.0 329.0,250.1 336.0,250.1 343.0,250.2 350.0,250.2 357.0,250.3 364.0,250.3 371.0,250.4 378.0,250.4 385.0,250.4 392.0,250.4 399.0,250.5 406.0,250.5 413.0,250.5 420.0,250.6 427.0,250.6 434.0,250.6 441.0,250.6 448.0,250.6 455.0,250.6 462.0,250.7 469.0,250.7 476.0,250.7 483.0,250.7 490.0,250.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" class="dgm-accent-2"/>
<text x="498.0" y="249.7" text-anchor="start" font-size="14" fill="currentColor" font-weight="700">η = 0.1</text>
<polyline points="70.0,109.5 77.0,160.3 84.0,191.3 91.0,199.9 98.0,204.7 105.0,209.3 112.0,213.7 119.0,218.0 126.0,222.1 133.0,226.0 140.0,229.7 147.0,233.0 154.0,236.1 161.0,238.8 168.0,241.1 175.0,243.1 182.0,244.8 189.0,246.1 196.0,247.2 203.0,248.1 210.0,248.7 217.0,249.3 224.0,249.7 231.0,250.0 238.0,250.2 245.0,250.4 252.0,250.5 259.0,250.6 266.0,250.7 273.0,250.8 280.0,250.8 287.0,250.8 294.0,250.9 301.0,250.9 308.0,250.9 315.0,250.9 322.0,250.9 329.0,250.9 336.0,250.9 343.0,250.9 350.0,250.9 357.0,250.9 364.0,250.9 371.0,250.9 378.0,250.9 385.0,250.9 392.0,250.9 399.0,250.9 406.0,250.9 413.0,250.9 420.0,250.9 427.0,250.9 434.0,250.9 441.0,250.9 448.0,250.9 455.0,250.9 462.0,250.9 469.0,250.9 476.0,250.9 483.0,250.9 490.0,250.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" class="dgm-accent"/>
<text x="498.0" y="267.9" text-anchor="start" font-size="14" fill="currentColor" font-weight="700">η = 0.4</text>
<polyline points="70.0,109.5 77.0,173.0 84.0,180.0 91.0,177.1 98.0,174.1 105.0,171.0 112.0,168.0 119.0,165.0 126.0,161.9 133.0,158.8 140.0,155.8 147.0,152.7 154.0,149.6 161.0,146.6 168.0,143.5 175.0,140.4 182.0,137.4 189.0,134.3 196.0,131.2 203.0,128.2 210.0,125.1 217.0,122.0 224.0,118.9 231.0,115.9 238.0,112.8 245.0,109.7 252.0,106.6 259.0,103.6 266.0,100.5 273.0,97.4 280.0,94.3 287.0,91.3 294.0,88.2 301.0,85.1 308.0,82.1 315.0,79.0 322.0,75.9 329.0,72.8 336.0,69.8 343.0,66.7 350.0,63.6 357.0,60.5 364.0,57.5 371.0,54.4 378.0,51.3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-dasharray="2 3"/>
<text x="498.0" y="60.3" text-anchor="start" font-size="14" fill="currentColor" font-weight="700">η = 0.45</text>
</svg>
<figcaption><b>The same problem at four step sizes</b>, computed on the exam data. The step from 0.40 to 0.45 crosses the stability limit of 0.429: one converges to the exact answer and the other heads for infinity.</figcaption>
</figure>

| $\eta$ | RMSE after 1 epoch | after 10 | after 60 |
|---|---|---|---|
| 0.01 | 164.0 | 136.5 | 49.7 |
| 0.1 | 133.6 | 18.1 | 2.41 |
| 0.4 | 36.4 | 4.54 | 2.39 |
| 0.45 | 24.8 | 41.7 | 4,212 |

Look at the first column. The rate that eventually explodes has the *best* first step.
Early progress does not prove that a rate is safe.

The margin is thin enough to trip on a detail. Standard deviation can be computed by
dividing by $N-1$ or by $N$. NumPy's default is $N$, which makes the standardized values
slightly larger, raises $\lambda_{\max}$ to 4.95, and lowers the limit to 0.404. The
same 200 steps at 0.4 then finish with weights that are still visibly off
(2.91, 4.72, 10.53). If you reproduce someone's training run and get slightly different
numbers, look here first.

## What Standardizing Really Does

"Always z-score before gradient descent" is usually presented as good hygiene. The
limit explains it. One learning rate must serve every direction. It is capped by the
steepest, and the time to finish is set by the shallowest. The ratio between them is the
**condition number**.

| Exam features | $\lambda_{\max}$ | Largest safe $\eta$ | Condition number |
|---|---|---|---|
| Raw scores | 40,820 | 0.000049 | about 2,400,000 |
| Standardized | 4.66 | 0.429 | 17 |

On the raw scores a safe step is so small that the bias, which lives in a nearly flat
direction, would need millions of updates. Standardizing turns a needle-thin valley into
something close to a bowl. The closed form is indifferent to this, which is why scaling
never came up there, although ridge does care.

Measure the mean and standard deviation on the training set only, then apply those same
numbers to validation and test data.

## Knowing When to Stop

Stepping never announces that it has finished. Common rules:

- a maximum number of epochs, always, as a safety net;
- the objective changes by less than a small tolerance between epochs;
- the **validation** error stops improving.

The last one, **early stopping**, is also regularization. Starting from small weights,
fewer steps means they have had less chance to grow. It joins the remedies you already
know: more data, fewer features, a penalty term, or random mini-batches.

```python
import numpy as np

mu, sd = X_train.mean(axis=0), X_train.std(axis=0, ddof=1)
Xb = np.column_stack([(X_train - mu) / sd, np.ones(len(X_train))])

H = 2 / len(Xb) * Xb.T @ Xb
eta_max = 2 / np.linalg.eigvalsh(H)[-1]       # 0.429 on the exam data

rng = np.random.default_rng(0)
w = rng.uniform(-1e-4, 1e-4, Xb.shape[1])
for epoch in range(200):
    grad = 2 / len(Xb) * Xb.T @ (Xb @ w - y_train)
    w -= 0.4 * grad
```

## Why It Matters

Beyond linear regression the curvature changes as you move, and nobody computes
$\lambda_{\max}$ for a large network in the ordinary course of work. The picture still
holds. Training that suddenly blows up has usually crossed the local version of this
limit, and many refinements, from learning-rate schedules to normalization layers to
optimizers such as Adam and [Muon](/sections/llm-canon/muon), can be read as ways of coping with directions that disagree
about how far to step. Here, for once, you can see the limit as a number.
