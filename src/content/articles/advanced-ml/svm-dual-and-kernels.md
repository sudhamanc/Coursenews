---
course: advanced-ml
lectureId: A07
title: "The Line Held Up by a Few Points: The SVM Dual and Kernels"
deck: "Maximize a margin, attach a price to every constraint, and the problem turns inside out. The weights disappear, only a few observations matter, and the data is used only through dot products. That last fact lets a linear method solve XOR, which we do by hand."
order: 7
readingTime: 12
tags: ["svm", "duality", "kernel-trick", "lagrange-multipliers", "xor"]
foundations:
  - article: ml-essentials/support-vector-machines
    note: "Margins, soft margins, kernels, and when an SVM is a good choice."
  - article: ml-essentials/perceptrons-and-neural-networks
    note: "Why XOR defeats a single linear unit, and how a network gets around it."
concepts:
  - id: margin
    term: "Margin"
    definition: "Twice the distance from the separating hyperplane to the closest observation. With support vectors scaled to ±1 it equals 2/‖w‖, so small weights mean a wide margin."
  - id: hinge-loss
    term: "Hinge Loss"
    definition: "max(0, 1 − y·xw). Zero for observations on the correct side and outside the margin, and growing linearly for the rest."
  - id: dual-problem
    term: "Dual Problem"
    definition: "The same optimization rewritten in terms of one multiplier α per observation instead of one weight per feature. The data enters only through dot products."
  - id: support-vector
    term: "Support Vector"
    definition: "An observation with α > 0. These alone determine the boundary; any other training point could be deleted without moving it."
  - id: kernel
    term: "Kernel Function"
    definition: "A function κ(a, b) that equals the dot product of a and b after some mapping φ, computed without carrying the mapping out."
  - id: soft-margin-c
    term: "C"
    definition: "The price of a margin violation. Small C gives a wide, forgiving margin; large C approaches a hard margin. In the dual it is simply a cap on each α."
---

When two classes can be separated, endless lines will do it, and
[logistic regression](/sections/advanced-ml/logistic-regression-from-likelihood) picks
one by weighing every observation. A support vector machine says only the hardest cases
should count: put the boundary as far as possible from the nearest point on each side.
New data resembles old data, so a boundary with room around it should survive small
surprises. Turning that into an algorithm takes one of the neatest derivations in the
field.

## The Margin in One Formula

Let the labels be $y \in \{-1, +1\}$ and score with $g(\mathbf{x}) = \mathbf{x}\mathbf{w}$,
including a bias feature. The boundary is $g = 0$. Scaling $\mathbf{w}$ does not move it,
so we are free to fix the scale by declaring that the closest points on each side score
exactly $+1$ and $-1$. These are the **support vectors**.

The distance from a point to the boundary is $|\mathbf{x}\mathbf{w}| / \lVert\mathbf{w}\rVert$,
so each support vector is $1/\lVert\mathbf{w}\rVert$ away and the full width is

$$
\text{margin} = \frac{2}{\lVert\mathbf{w}\rVert}.
$$

A wide margin means small weights. Maximizing it is the same as solving

$$
\min_{\mathbf{w}}\ \tfrac{1}{2}\mathbf{w}^{\top}\mathbf{w}
\quad\text{subject to}\quad y_i\,\mathbf{x}_i\mathbf{w} \ge 1 \ \text{for every } i.
$$

That objective is the
[L2 penalty from ridge regression](/sections/advanced-ml/linear-regression-in-closed-form#regularization-as-a-repair).
There it was added to control overfitting. Here it *is* the goal, and fitting the data is
the constraint.

> Strictly, $\lVert\mathbf{w}\rVert$ in the margin covers only the feature weights. Folding
> the bias into $\mathbf{w}$ also penalizes it slightly. In exchange the algorithm below
> is simpler. Library solvers such as scikit-learn's `SVC` keep the bias separate, so
> their answers can differ a little.

## Put a Price on Every Constraint

[PCA](/sections/advanced-ml/principal-component-analysis#one-constraint-fixes-it) had one
constraint and one multiplier. Here there is one per observation, each with
$\alpha_i \ge 0$:

$$
J = \tfrac{1}{2}\mathbf{w}^{\top}\mathbf{w}
  + \sum_{i=1}^{N}\alpha_i\left(1 - y_i\,\mathbf{x}_i\mathbf{w}\right).
$$

Think of a contest. We choose $\mathbf{w}$ to make $J$ small. An opponent chooses the
$\alpha_i$ to make it large. If observation $i$ breaks its rule, the bracket is positive
and the opponent raises $\alpha_i$ until we fix it. If the rule is met with room to
spare, the bracket is negative and the opponent's best move is $\alpha_i = 0$. So at the
end $\alpha_i$ measures how hard observation $i$ pushes on the boundary, and for most
points that is not at all.

Minimize over $\mathbf{w}$ first, by setting the derivative to zero:

$$
\mathbf{w} = \sum_{i=1}^{N}\alpha_i\,y_i\,\mathbf{x}_i^{\top}
= X^{\top}\operatorname{diag}(Y)\,\boldsymbol{\alpha}.
$$

**The weights are a combination of the observations.** Substitute that back, and
$\mathbf{w}$ leaves the problem:

$$
J(\boldsymbol{\alpha}) = \sum_{i=1}^{N}\alpha_i - \tfrac{1}{2}\,\boldsymbol{\alpha}^{\top}Q\,\boldsymbol{\alpha},
\qquad Q = \operatorname{diag}(Y)\,XX^{\top}\operatorname{diag}(Y).
$$

This is the **dual**. We maximize it, subject to $\boldsymbol{\alpha} \ge 0$. Its
gradient is

$$
\frac{\partial J}{\partial \boldsymbol{\alpha}} = \mathbf{1} - Q\,\boldsymbol{\alpha},
$$

and entry $i$ is just $1 - y_i\,\mathbf{x}_i\mathbf{w}$, the amount by which observation
$i$ falls short of its margin.

## The Algorithm

Take gradient *ascent* steps, and after each one set any negative $\alpha$ to zero:

```python
import numpy as np

def fit_svm(K, y, eta, C=np.inf, steps=5000):
    Q = np.outer(y, y) * K                    # never changes: compute once
    a = np.zeros(len(y))
    for _ in range(steps):
        a += eta * (1 - Q @ a)                # ascent, because we maximize
        a = np.clip(a, 0, C)                  # enforce the constraints
    return a

a = fit_svm(X @ X.T, y, eta=0.05)
w = X.T @ (y * a)
support = a > 1e-8
```

The [step-size limit](/sections/advanced-ml/gradient-learning#how-large-can-the-step-be)
applies here too, now with the largest eigenvalue of $Q$. Clipping is enough on its own
because of the bias trick. With a separate bias the dual gains another condition,
$\sum_i \alpha_i y_i = 0$, and needs a cleverer solver.

## Four Points by Hand

Put the negative class at $(-1,-1)$ and $(-1,1)$ and the positive class at $(1,-1)$ and
$(1,1)$. Z-scoring turns each 1 into 0.866. Add the bias feature:

$$
X = \begin{bmatrix} -0.866 & -0.866 & 1 \\ -0.866 & 0.866 & 1 \\ 0.866 & -0.866 & 1 \\ 0.866 & 0.866 & 1 \end{bmatrix},
\qquad Y = \begin{bmatrix} -1 \\ -1 \\ 1 \\ 1 \end{bmatrix}.
$$

By symmetry all four multipliers must be equal, so we can skip the iteration. At the
solution $Q\boldsymbol{\alpha} = \mathbf{1}$, which means $\alpha$ is 1 over the sum of a
row of $Q$. The first row needs the dot product of observation 1 with each of the others,
with the sign flipped for the opposite class:

$$
2.5 + 1 - 1 + 0.5 = 3 \quad\Longrightarrow\quad \alpha_i = \tfrac{1}{3} = 0.333.
$$

Then $\mathbf{w} = X^{\top}\operatorname{diag}(Y)\boldsymbol{\alpha} = [\,1.155,\; 0,\; 0\,]^{\top}$.
The boundary is vertical, the second feature is ignored, and the bias is zero. The
margin is $2/1.155 = 1.73$, which is the distance from $-0.866$ to $0.866$. Every point is
a support vector.

<figure>
<svg viewBox="0 0 600 310" role="img" aria-label="Two panels. Left, four points at the corners of a square, two classes split left and right by a vertical boundary with a shaded street touching all four points. Right, the same four corners labelled as XOR: the boundary is a cross formed by both axes, and dashed hyperbolas pass through the points.">
<rect x="88.0" y="60" width="124.0" height="210" stroke="none" class="dgm-soft"/>
<line x1="150.0" y1="60.0" x2="150.0" y2="270.0" stroke="currentColor" stroke-width="2.5"/>
<line x1="88.0" y1="60.0" x2="88.0" y2="270.0" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>
<line x1="212.0" y1="60.0" x2="212.0" y2="270.0" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>
<circle cx="88.0" cy="103.0" r="7" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="88.0" cy="227.0" r="7" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="212.0" cy="103.0" r="7" class="dgm-accent-2 dgm-fill"/>
<circle cx="212.0" cy="227.0" r="7" class="dgm-accent-2 dgm-fill"/>
<text x="150.0" y="40.0" text-anchor="middle" font-size="15" fill="currentColor" font-weight="700">Linear kernel</text>
<text x="150.0" y="292.0" text-anchor="middle" font-size="14" fill="currentColor">margin 1.73</text>
<text x="150.0" y="55.0" text-anchor="middle" font-size="14" fill="currentColor">g = 0</text>
<text x="82.0" y="165.0" text-anchor="end" font-size="14" fill="currentColor">−1</text>
<text x="218.0" y="165.0" text-anchor="start" font-size="14" fill="currentColor">+1</text>
<polyline points="476.0,271.9 479.1,263.4 482.2,256.2 485.3,249.9 488.4,244.5 491.5,239.7 494.6,235.5 497.7,231.7 500.8,228.3 503.9,225.2 507.0,222.4 510.1,219.9 513.2,217.5 516.3,215.4 519.4,213.4 522.5,211.6 525.6,209.9 528.7,208.4 531.8,206.9 534.9,205.5 538.0,204.2 541.1,203.0 544.2,201.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" class="dgm-accent-2" stroke-dasharray="5 4"/>
<polyline points="476.0,58.1 479.1,66.6 482.2,73.8 485.3,80.1 488.4,85.5 491.5,90.3 494.6,94.5 497.7,98.3 500.8,101.7 503.9,104.8 507.0,107.6 510.1,110.1 513.2,112.5 516.3,114.6 519.4,116.6 522.5,118.4 525.6,120.1 528.7,121.6 531.8,123.1 534.9,124.5 538.0,125.8 541.1,127.0 544.2,128.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" class="dgm-accent" stroke-dasharray="5 4"/>
<polyline points="404.0,58.1 400.9,66.6 397.8,73.8 394.7,80.1 391.6,85.5 388.5,90.3 385.4,94.5 382.3,98.3 379.2,101.7 376.1,104.8 373.0,107.6 369.9,110.1 366.8,112.5 363.7,114.6 360.6,116.6 357.5,118.4 354.4,120.1 351.3,121.6 348.2,123.1 345.1,124.5 342.0,125.8 338.9,127.0 335.8,128.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" class="dgm-accent-2" stroke-dasharray="5 4"/>
<polyline points="404.0,271.9 400.9,263.4 397.8,256.2 394.7,249.9 391.6,244.5 388.5,239.7 385.4,235.5 382.3,231.7 379.2,228.3 376.1,225.2 373.0,222.4 369.9,219.9 366.8,217.5 363.7,215.4 360.6,213.4 357.5,211.6 354.4,209.9 351.3,208.4 348.2,206.9 345.1,205.5 342.0,204.2 338.9,203.0 335.8,201.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" class="dgm-accent" stroke-dasharray="5 4"/>
<line x1="332.0" y1="165.0" x2="548.0" y2="165.0" stroke="currentColor" stroke-width="2.5"/>
<line x1="440.0" y1="60.0" x2="440.0" y2="270.0" stroke="currentColor" stroke-width="2.5"/>
<circle cx="502.0" cy="103.0" r="7" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="378.0" cy="227.0" r="7" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="502.0" cy="227.0" r="7" class="dgm-accent-2 dgm-fill"/>
<circle cx="378.0" cy="103.0" r="7" class="dgm-accent-2 dgm-fill"/>
<text x="440.0" y="40.0" text-anchor="middle" font-size="15" fill="currentColor" font-weight="700">Quadratic kernel on XOR</text>
<text x="440.0" y="292.0" text-anchor="middle" font-size="14" fill="currentColor">g(x) = −x₁x₂</text>
</svg>
<figcaption><b>Two four-point problems solved by hand.</b> Open and filled circles are the two classes, and dashed lines are where g reaches ±1. Left: all four points hold up the street. Right: XOR, where the learned boundary is the pair of axes.</figcaption>
</figure>

## When the Classes Overlap

Real classes overlap, and then the constraints cannot all be met. In the contest above
the opponent wins: some $\alpha_i$ grow forever. The remedy is to let constraints be
broken for a fee, the **hinge loss**:

$$
J = \tfrac{1}{2}\mathbf{w}^{\top}\mathbf{w}
  + C\sum_{i=1}^{N}\max\left(0,\ 1 - y_i\,\mathbf{x}_i\mathbf{w}\right).
$$

Small $C$ makes violations cheap and the margin wide. Large $C$ approaches the hard
margin. In the dual the whole change is a cap, $0 \le \alpha_i \le C$, which the code
above already handles in `np.clip`. No single point can push harder than $C$, so no
outlier can take control of the boundary. Choose $C$ on validation data.

## The Dot Products Are the Door

Some classes are not merely overlapping but arranged so that no line could work. The
remedy is to map the data to more features with some $\phi(\mathbf{x})$ and separate it
there. On a line, points near zero cannot be split from points on both sides of them.
Map $x$ to $[\,x,\; x^2\,]$ and a horizontal cut does it.

Mapping is expensive. All products of 100 features up to degree three come to 176,851 columns. But
look again at the dual: the data appears only in $XX^{\top}$, a table of dot products
between observations. Prediction is the same:

$$
g(\mathbf{x}) = \mathbf{x}\mathbf{w} = \mathbf{x}X^{\top}\operatorname{diag}(Y)\,\boldsymbol{\alpha}.
$$

So we never need $\phi(\mathbf{x})$. We need only $\phi(\mathbf{a})\phi(\mathbf{b})^{\top}$,
and for some mappings that has a shortcut, called a **kernel**:

| Kernel | $\kappa(\mathbf{a}, \mathbf{b})$ | Implicit space |
|---|---|---|
| Linear | $\mathbf{a}\mathbf{b}^{\top}$ | The original features |
| Polynomial | $(\mathbf{a}\mathbf{b}^{\top} + 1)^p$ | All products up to degree $p$ |
| RBF | $\exp\!\left(-\lVert\mathbf{a}-\mathbf{b}\rVert^2 / 2\sigma^2\right)$ | Infinitely many dimensions |

To see that it is not sleight of hand, take one feature and $p = 2$:

$$
(ab + 1)^2 = a^2b^2 + 2ab + 1
= \begin{bmatrix} a^2 & \sqrt{2}\,a & 1 \end{bmatrix}
  \begin{bmatrix} b^2 \\ \sqrt{2}\,b \\ 1 \end{bmatrix}.
$$

So $\phi(x) = [\,x^2,\ \sqrt{2}\,x,\ 1\,]$. With $a = 2$ and $b = 3$, the kernel gives
$(6+1)^2 = 49$, and the three-dimensional dot product gives $36 + 12 + 1 = 49$. One
multiplication, one addition and one square did the work of a trip to three dimensions
and back.

## XOR, Solved

The positive class is at $(1,-1)$ and $(-1,1)$, the negative class at $(1,1)$ and
$(-1,-1)$. No line separates them, the fact that
[stalled neural networks for years](/sections/ml-essentials/perceptrons-and-neural-networks#the-wall-at-xor).
Run the hard-margin algorithm with the linear kernel and it shows: with a step of 0.05,
every $\alpha$ is 5 after 100 steps and 50 after 1,000, climbing forever.

Now change one thing and use $\kappa(\mathbf{a},\mathbf{b}) = (\mathbf{a}\mathbf{b}^{\top}+1)^2$
on the z-scored data with its bias feature. Each point's kernel value with itself is
$(2.5+1)^2 = 12.25$, with its own class partner $(-0.5+1)^2 = 0.25$, and with each
opposite point $(1+1)^2 = 4$. The symmetry argument works again:

$$
12.25 + 0.25 - 4 - 4 = 4.5 \quad\Longrightarrow\quad \alpha_i = \tfrac{1}{4.5} = 0.2222.
$$

Check the first point:

$$
g(1,-1) = 0.2222\,(12.25 + 0.25 - 4 - 4) = 1.
$$

It lands exactly on its margin, as do the other three. What function did it learn?
Expand the sum and nearly everything cancels. In the original coordinates,

$$
g(x_1, x_2) = -x_1 x_2.
$$

XOR asks whether two signs differ, and the machine found the product that answers it.
Nobody supplied that feature. It was among those the quadratic kernel covers, and the
margin picked it out.

## Choosing and Using One

Start with the linear kernel, move to a low-degree polynomial or an RBF if it underfits,
and judge by validation score. A richer kernel can always fit the training set better,
which is the danger. Standardize first, since a kernel built on dot products listens
most to the largest feature.

Know the cost as well. $Q$ has $N^2$ entries, so 100,000 observations mean ten billion
numbers. Kernel SVMs suit small and medium datasets. In scikit-learn:

```python
from sklearn.svm import SVC

SVC(kernel="linear", C=1)
SVC(kernel="poly", degree=2, gamma=1, coef0=1)   # matches (ab + 1)^2
SVC(kernel="rbf", gamma=1 / (2 * sigma**2))
```

The defaults for `gamma` and `coef0` are different, so a bare `kernel="poly"` is *not* the
kernel used above.

## Why It Matters

Rewriting a problem can matter more than solving it faster. The first form had one
unknown per feature and gave no hint of curves. The dual has one unknown per observation,
shows which observations matter, and exposes the dot product as a part you can replace.
The wider lesson is that a linear method plus the right notion of similarity is a
nonlinear method. Kernels choose that similarity in advance. Neural networks, in the
phrase from [our introduction to them](/sections/ai-foundations/machine-learning-and-neural-networks#9-the-curse-of-dimensionality),
learn it from the data.
