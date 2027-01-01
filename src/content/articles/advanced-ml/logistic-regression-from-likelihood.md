---
course: advanced-ml
lectureId: A06
title: "The Same Gradient, Twice: Logistic Regression From Likelihood"
deck: "Swap a straight line for a probability, and squared error for likelihood, and the closed-form solution vanishes. Yet when the algebra settles, the gradient is almost the one linear regression already had. Here is why, plus the two places the arithmetic can break."
order: 6
readingTime: 9
tags: ["logistic-regression", "maximum-likelihood", "log-loss", "numeric-stability", "overfitting"]
foundations:
  - article: ml-essentials/regularization-and-classification
    note: "The sigmoid, the decision boundary, log loss, and softmax for many classes."
  - article: ml-essentials/probability-calibration
    note: "Whether a predicted 70% really happens 70% of the time."
concepts:
  - id: sigmoid
    term: "Sigmoid"
    definition: "g(z) = 1 / (1 + e⁻ᶻ). It maps any real number to a value between 0 and 1, and its derivative is g(1 − g), which is what makes the gradient simplify."
  - id: log-odds
    term: "Log-Odds"
    definition: "The logarithm of P / (1 − P). Logistic regression assumes this is a weighted sum of the features, so each weight is the change in log-odds per unit of its feature."
  - id: mle
    term: "Maximum Likelihood Estimation"
    definition: "Choosing the weights under which the labels actually observed would have been most probable."
  - id: log-loss
    term: "Log Loss"
    definition: "The negative log likelihood, −[y ln ŷ + (1 − y) ln(1 − ŷ)], also called binary cross-entropy. It is convex in the weights and grows without limit for confident mistakes."
  - id: numeric-stability
    term: "Numeric Stability"
    definition: "Writing a computation so that rounding cannot break it. Here the danger is ln(0), reached when the computer rounds ŷ to exactly 0 or 1."
  - id: early-stopping
    term: "Early Stopping"
    definition: "Keeping the weights from the epoch with the lowest validation loss rather than the last one, on the evidence that later epochs fit noise."
---

The name is a small trap. Logistic *regression* is used for *classification*. The name
fits the mechanics, because it computes a continuous number, and that number happens to
be a probability. This feature derives the training rule from one idea, that the
observed labels should be likely, and finds a familiar expression waiting at the end.

## A Line, Squeezed

A weighted sum $z = \mathbf{x}\mathbf{w}$ can be any number. A probability cannot. The
sigmoid converts one to the other:

$$
\hat{y} = P(y = 1 \mid \mathbf{x}) = g(z) = \frac{1}{1 + e^{-z}}, \qquad z = \mathbf{x}\mathbf{w}.
$$

Why this curve and not another S-shape? Solve for $z$:

$$
\ln\frac{\hat{y}}{1 - \hat{y}} = \mathbf{x}\mathbf{w}.
$$

The left side is the **log-odds**. So logistic regression *is* a linear model, of the
log-odds. That gives the weights a meaning: raise feature $j$ by one unit and the odds
are multiplied by $e^{w_j}$.

Since $g(z) \ge 0.5$ exactly when $z \ge 0$, the default decision needs only the sign of
$\mathbf{x}\mathbf{w}$, and the boundary $\mathbf{x}\mathbf{w} = 0$ is flat. The curve
bends the probabilities and leaves the boundary straight. Choosing
[a different threshold](/sections/advanced-ml/judging-supervised-models#ten-examples-every-threshold)
slides that boundary parallel to itself.

## Ask for the Labels to Be Likely

The model gives class 1 a probability of $\hat{y}$ and class 0 a probability of
$1 - \hat{y}$. Because $y$ is 0 or 1, one expression covers both:

$$
\ell = \hat{y}^{\,y}\,(1 - \hat{y})^{1-y}.
$$

Put in $y = 1$ and the second factor becomes 1. Put in $y = 0$ and the first does. This
is the probability the model gave to what actually happened, and **maximum likelihood
estimation** picks the weights that make it as large as possible over all the data.

Across independent observations, likelihoods multiply, and a product of a thousand
numbers below 1 underflows to zero. Logarithms fix that and turn the exponents into
factors. Flip the sign so that smaller is better and you have the **log loss**:

$$
J = -\big(y\ln\hat{y} + (1-y)\ln(1-\hat{y})\big).
$$

<figure>
<svg viewBox="0 0 600 330" role="img" aria-label="Two curves of loss against predicted probability. When the true label is 1 the loss is huge near probability 0 and falls to 0 at probability 1. When the label is 0 the curve is the mirror image. They cross at probability one half with loss 0.69.">
<line x1="70.0" y1="275.0" x2="430.0" y2="275.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<line x1="70.0" y1="275.0" x2="70.0" y2="50.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<text x="70.0" y="294.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">0</text>
<text x="250.0" y="294.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">0.5</text>
<text x="430.0" y="294.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="60.0" y="280.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">0</text>
<text x="60.0" y="235.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="60.0" y="190.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">2</text>
<text x="60.0" y="145.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">3</text>
<text x="60.0" y="100.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">4</text>
<text x="60.0" y="55.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">5</text>
<polyline points="73.6,67.8 75.4,86.0 77.2,99.0 79.0,109.0 80.8,117.2 82.6,124.1 84.4,130.2 86.2,135.5 88.0,140.2 89.8,144.5 91.6,148.4 93.4,152.0 95.2,155.3 97.0,158.4 98.8,161.3 100.6,164.1 102.4,166.6 104.2,169.1 106.0,171.4 107.8,173.6 109.6,175.7 111.4,177.7 113.2,179.6 115.0,181.4 116.8,183.2 118.6,184.9 120.4,186.5 122.2,188.1 124.0,189.6 125.8,191.1 127.6,192.5 129.4,193.9 131.2,195.3 133.0,196.6 134.8,197.8 136.6,199.1 138.4,200.3 140.2,201.4 142.0,202.6 143.8,203.7 145.6,204.8 147.4,205.8 149.2,206.9 151.0,207.9 152.8,208.9 154.6,209.8 156.4,210.8 158.2,211.7 160.0,212.6 161.8,213.5 163.6,214.4 165.4,215.2 167.2,216.1 169.0,216.9 170.8,217.7 172.6,218.5 174.4,219.3 176.2,220.1 178.0,220.8 179.8,221.6 181.6,222.3 183.4,223.0 185.2,223.7 187.0,224.4 188.8,225.1 190.6,225.8 192.4,226.5 194.2,227.1 196.0,227.8 197.8,228.4 199.6,229.0 201.4,229.6 203.2,230.3 205.0,230.9 206.8,231.5 208.6,232.0 210.4,232.6 212.2,233.2 214.0,233.8 215.8,234.3 217.6,234.9 219.4,235.4 221.2,236.0 223.0,236.5 224.8,237.0 226.6,237.5 228.4,238.1 230.2,238.6 232.0,239.1 233.8,239.6 235.6,240.1 237.4,240.5 239.2,241.0 241.0,241.5 242.8,242.0 244.6,242.4 246.4,242.9 248.2,243.4 250.0,243.8 251.8,244.3 253.6,244.7 255.4,245.1 257.2,245.6 259.0,246.0 260.8,246.4 262.6,246.9 264.4,247.3 266.2,247.7 268.0,248.1 269.8,248.5 271.6,248.9 273.4,249.3 275.2,249.7 277.0,250.1 278.8,250.5 280.6,250.9 282.4,251.3 284.2,251.6 286.0,252.0 287.8,252.4 289.6,252.8 291.4,253.1 293.2,253.5 295.0,253.8 296.8,254.2 298.6,254.6 300.4,254.9 302.2,255.3 304.0,255.6 305.8,256.0 307.6,256.3 309.4,256.6 311.2,257.0 313.0,257.3 314.8,257.6 316.6,258.0 318.4,258.3 320.2,258.6 322.0,258.9 323.8,259.3 325.6,259.6 327.4,259.9 329.2,260.2 331.0,260.5 332.8,260.8 334.6,261.1 336.4,261.5 338.2,261.8 340.0,262.1 341.8,262.4 343.6,262.7 345.4,262.9 347.2,263.2 349.0,263.5 350.8,263.8 352.6,264.1 354.4,264.4 356.2,264.7 358.0,265.0 359.8,265.2 361.6,265.5 363.4,265.8 365.2,266.1 367.0,266.3 368.8,266.6 370.6,266.9 372.4,267.2 374.2,267.4 376.0,267.7 377.8,268.0 379.6,268.2 381.4,268.5 383.2,268.7 385.0,269.0 386.8,269.2 388.6,269.5 390.4,269.8 392.2,270.0 394.0,270.3 395.8,270.5 397.6,270.8 399.4,271.0 401.2,271.2 403.0,271.5 404.8,271.7 406.6,272.0 408.4,272.2 410.2,272.5 412.0,272.7 413.8,272.9 415.6,273.2 417.4,273.4 419.2,273.6 421.0,273.9 422.8,274.1 424.6,274.3 426.4,274.5 428.2,274.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" class="dgm-accent"/>
<polyline points="71.8,274.8 73.6,274.5 75.4,274.3 77.2,274.1 79.0,273.9 80.8,273.6 82.6,273.4 84.4,273.2 86.2,272.9 88.0,272.7 89.8,272.5 91.6,272.2 93.4,272.0 95.2,271.7 97.0,271.5 98.8,271.2 100.6,271.0 102.4,270.8 104.2,270.5 106.0,270.3 107.8,270.0 109.6,269.8 111.4,269.5 113.2,269.2 115.0,269.0 116.8,268.7 118.6,268.5 120.4,268.2 122.2,268.0 124.0,267.7 125.8,267.4 127.6,267.2 129.4,266.9 131.2,266.6 133.0,266.3 134.8,266.1 136.6,265.8 138.4,265.5 140.2,265.2 142.0,265.0 143.8,264.7 145.6,264.4 147.4,264.1 149.2,263.8 151.0,263.5 152.8,263.2 154.6,262.9 156.4,262.7 158.2,262.4 160.0,262.1 161.8,261.8 163.6,261.5 165.4,261.1 167.2,260.8 169.0,260.5 170.8,260.2 172.6,259.9 174.4,259.6 176.2,259.3 178.0,258.9 179.8,258.6 181.6,258.3 183.4,258.0 185.2,257.6 187.0,257.3 188.8,257.0 190.6,256.6 192.4,256.3 194.2,256.0 196.0,255.6 197.8,255.3 199.6,254.9 201.4,254.6 203.2,254.2 205.0,253.8 206.8,253.5 208.6,253.1 210.4,252.8 212.2,252.4 214.0,252.0 215.8,251.6 217.6,251.3 219.4,250.9 221.2,250.5 223.0,250.1 224.8,249.7 226.6,249.3 228.4,248.9 230.2,248.5 232.0,248.1 233.8,247.7 235.6,247.3 237.4,246.9 239.2,246.4 241.0,246.0 242.8,245.6 244.6,245.1 246.4,244.7 248.2,244.3 250.0,243.8 251.8,243.4 253.6,242.9 255.4,242.4 257.2,242.0 259.0,241.5 260.8,241.0 262.6,240.5 264.4,240.1 266.2,239.6 268.0,239.1 269.8,238.6 271.6,238.1 273.4,237.5 275.2,237.0 277.0,236.5 278.8,236.0 280.6,235.4 282.4,234.9 284.2,234.3 286.0,233.8 287.8,233.2 289.6,232.6 291.4,232.0 293.2,231.5 295.0,230.9 296.8,230.3 298.6,229.6 300.4,229.0 302.2,228.4 304.0,227.8 305.8,227.1 307.6,226.5 309.4,225.8 311.2,225.1 313.0,224.4 314.8,223.7 316.6,223.0 318.4,222.3 320.2,221.6 322.0,220.8 323.8,220.1 325.6,219.3 327.4,218.5 329.2,217.7 331.0,216.9 332.8,216.1 334.6,215.2 336.4,214.4 338.2,213.5 340.0,212.6 341.8,211.7 343.6,210.8 345.4,209.8 347.2,208.9 349.0,207.9 350.8,206.9 352.6,205.8 354.4,204.8 356.2,203.7 358.0,202.6 359.8,201.4 361.6,200.3 363.4,199.1 365.2,197.8 367.0,196.6 368.8,195.3 370.6,193.9 372.4,192.5 374.2,191.1 376.0,189.6 377.8,188.1 379.6,186.5 381.4,184.9 383.2,183.2 385.0,181.4 386.8,179.6 388.6,177.7 390.4,175.7 392.2,173.6 394.0,171.4 395.8,169.1 397.6,166.6 399.4,164.1 401.2,161.3 403.0,158.4 404.8,155.3 406.6,152.0 408.4,148.4 410.2,144.5 412.0,140.2 413.8,135.5 415.6,130.2 417.4,124.1 419.2,117.2 421.0,109.0 422.8,99.0 424.6,86.0 426.4,67.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" class="dgm-accent-2" stroke-dasharray="7 4"/>
<circle cx="250.0" cy="243.8" r="5" class="dgm-fill"/>
<text x="250.0" y="229.8" text-anchor="middle" font-size="14" fill="currentColor">0.69</text>
<text x="250.0" y="317.0" text-anchor="middle" font-size="14" fill="currentColor">predicted probability ŷ</text>
<text x="40.0" y="34.0" text-anchor="start" font-size="14" fill="currentColor">loss</text>
<text x="102.0" y="70.0" text-anchor="start" font-size="14" fill="currentColor" font-weight="700">y = 1: −ln ŷ</text>
<text x="442.0" y="70.0" text-anchor="start" font-size="14" fill="currentColor" font-weight="700">y = 0: −ln(1 − ŷ)</text>
</svg>
<figcaption><b>Confidence is what gets punished.</b> A shrug of 0.5 costs 0.69 either way. Being right and sure costs almost nothing. Being wrong and sure has no upper limit.</figcaption>
</figure>

It also goes by negative log likelihood and binary cross-entropy. All three are the same
function.

## The Gradient

Three links in the chain rule connect $J$ to a weight.

**Loss to prediction:**

$$
\frac{\partial J}{\partial \hat{y}} = -\frac{y}{\hat{y}} + \frac{1-y}{1-\hat{y}}
= \frac{\hat{y} - y}{\hat{y}(1-\hat{y})}.
$$

**Prediction to score:** the sigmoid has a convenient derivative,

$$
\frac{\partial \hat{y}}{\partial z} = \hat{y}(1 - \hat{y}).
$$

**Score to weight:** $\partial z / \partial w_j = x_j$.

Multiply them. The factor $\hat{y}(1-\hat{y})$ appears once on the bottom and once on the
top, and cancels:

$$
\frac{\partial J}{\partial w_j} = (\hat{y} - y)\,x_j,
\qquad
\frac{\partial J}{\partial \mathbf{w}} = \frac{1}{N}X^{\top}(\hat{Y} - Y).
$$

| | Prediction | Batch gradient |
|---|---|---|
| Linear regression | $\hat{Y} = X\mathbf{w}$ | $\frac{2}{N}X^{\top}(\hat{Y} - Y)$ |
| Logistic regression | $\hat{Y} = g(X\mathbf{w})$ | $\frac{1}{N}X^{\top}(\hat{Y} - Y)$ |

[Error times input](/sections/advanced-ml/gradient-learning#the-gradient-for-one-observation),
again. Only the definition of $\hat{Y}$ and a factor of 2 changed.

The cancellation is a good reason not to use squared error here. With squared error the
factor $\hat{y}(1-\hat{y})$ would stay. When the model is confidently wrong, $\hat{y}$ is
near 0 or 1, that factor is near zero, and learning stalls exactly when it is needed
most. With log loss, the worse the mistake, the stronger the push.

## No Formula, but One Valley

Set the gradient to zero and try to solve for $\mathbf{w}$. It is stuck inside an
exponential inside a sum, and no algebra frees it. There is no closed form, so we step.

The good news is that log loss is convex in the weights, so any minimum is the global
one. There is one catch. If a hyperplane separates the classes *perfectly*, there is no
minimum at all. Doubling the weights always makes correct predictions more confident and
lowers the loss, so they grow forever. A regularization penalty stops this, which is one
reason scikit-learn applies one by default.

## Two Places the Arithmetic Breaks

On paper the sigmoid never reaches 0 or 1. In floating point it does: for $z$ above
about 37, $1 + e^{-z}$ rounds to exactly 1. Then $\ln(1 - \hat{y})$ is $\ln 0$, and one
infinite value ruins the average. The simple repair is a small constant such as
$\epsilon = 10^{-7}$:

$$
J = -\big(y\ln(\hat{y} + \epsilon) + (1-y)\ln(1 - \hat{y} + \epsilon)\big).
$$

A cleaner repair never forms $\hat{y}$. Substituting the sigmoid and simplifying gives a
version that works for any score:

$$
J = \max(z, 0) - z\,y + \ln\!\left(1 + e^{-|z|}\right).
$$

This is why deep-learning libraries offer losses that take raw scores, or "logits". The
second danger, dividing by zero, usually appears when standardizing a feature that never
varies. Drop the column, or add $\epsilon$ to the denominator.

## Will They Buy?

One worked run predicts whether a person will buy a product from 16 features about them.
Two thirds of the data trains the model and one third validates it. Features are
z-scored with training statistics, a bias is added, and full-batch descent runs at
$\eta = 0.1$ for up to 10,000 epochs.

| | Training | Validation |
|---|---|---|
| Precision | 0.865 | 0.776 |
| Recall | 0.842 | 0.776 |
| $F_1$ | 0.853 | 0.776 |
| Accuracy | 0.951 | 0.902 |

Two habits from [judging models](/sections/advanced-ml/judging-supervised-models) help
here. First, the prior. 83.1% of the training examples did not buy, so the 90.2%
accuracy beats always saying "no" by about seven points, far less than the headline
suggests. Second, the gap. Every training score is above its validation score.

The loss curves say when that gap opened. Validation loss bottomed out near **epoch
1,500** and then rose, while training loss kept falling for thousands more. The final
weights are worse than ones the run passed through early on. Keeping a copy of the best
weights so far costs one line.

```python
import numpy as np

def log_loss(z, y):
    return np.mean(np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z))))

best, best_w = np.inf, w.copy()
for epoch in range(10_000):
    y_hat = 1 / (1 + np.exp(-(X_train @ w)))
    w -= 0.1 * X_train.T @ (y_hat - y_train) / len(y_train)
    val = log_loss(X_val @ w, y_val)
    if val < best:
        best, best_w = val, w.copy()          # early stopping
```

In scikit-learn, `LogisticRegression` hides all this, with one setting that surprises
people. `C` multiplies the *loss*, not the penalty, so a **smaller** `C` means
**stronger** regularization. `predict` returns labels, and `predict_proba(X)[:, 1]`
returns the probability of class 1.

## Why It Matters

Logistic regression is a neural network with a single unit. The recipe used here, turning
scores into probabilities, taking the negative log likelihood, and finding that the
gradient is prediction minus truth, is the same one that trains the output layer of
[large language models](/sections/deep-learning/word-embeddings-and-language-models),
with a softmax in place of the sigmoid. It answers one question, how likely each label
is. The [next method](/sections/advanced-ml/svm-dual-and-kernels) ignores probability
and asks only where the line should go.
