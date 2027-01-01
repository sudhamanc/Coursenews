---
course: advanced-ml
lectureId: A04
title: "One Equation, Solved Exactly, Until It Isn't"
deck: "Linear regression is the rare model whose best weights can be written down in one line. Deriving that line takes a page. Understanding when it collapses, and how regularization rescues it, explains a good deal about the models that have no such line."
order: 4
readingTime: 9
tags: ["linear-regression", "normal-equation", "ridge", "regularization", "singular-matrix"]
foundations:
  - article: ml-essentials/linear-regression
    note: "The model, its error, and the bias–variance tradeoff."
  - article: ml-essentials/regularization-and-classification
    note: "Ridge, Lasso and Elastic Net, and when to use each."
concepts:
  - id: residual
    term: "Residual"
    definition: "The signed difference y − ŷ between a target and its prediction. At the least-squares solution the residuals are orthogonal to every feature."
  - id: normal-equation
    term: "Normal Equation"
    definition: "XᵀXw = XᵀY, obtained by setting the gradient of the squared error to zero. When XᵀX is invertible it gives w = (XᵀX)⁻¹XᵀY."
  - id: singular
    term: "Singular Matrix"
    definition: "A square matrix with determinant 0, which has no inverse. XᵀX is singular when a feature is redundant or there are fewer observations than weights."
  - id: ridge-closed-form
    term: "Ridge Regression"
    definition: "Least squares plus an L2 penalty on the weights. The penalty adds to the diagonal of XᵀX, which also makes the system solvable when features are redundant."
  - id: blending-factor
    term: "Blending Factor"
    definition: "A number α between 0 and 1 that splits the objective between fit, weighted by 1 − α, and penalty, weighted by α. It is chosen on validation data."
---

Almost every model in machine learning is trained by taking many small steps toward an
answer nobody can write down. Linear regression is the exception. Its best weights have
a formula. That makes it the right place to see what "best" means, what the formula
quietly requires, and what to do when the requirement fails.

## The Objective

Predict with a weighted sum, $\hat{y} = \mathbf{x}\mathbf{w}$, using the
[bias-feature trick](/sections/advanced-ml/shape-of-a-learning-problem#the-notation-once)
so the last weight is the bias. Choose $\mathbf{w}$ to minimize the mean squared error:

$$
J = \frac{1}{N}\sum_{i=1}^{N}(y_i - \mathbf{x}_i\mathbf{w})^2
  = \frac{1}{N}(Y - X\mathbf{w})^{\top}(Y - X\mathbf{w}).
$$

The second form is the first without the sum: a column times itself adds up its
squares.

## The Derivation

Expand the product. The two middle terms are the same number, so they combine:

$$
J = \frac{1}{N}\left(Y^{\top}Y - 2\,\mathbf{w}^{\top}X^{\top}Y + \mathbf{w}^{\top}X^{\top}X\mathbf{w}\right).
$$

Differentiate term by term and set the result to zero:

$$
\frac{\partial J}{\partial \mathbf{w}}
= \frac{2}{N}\left(X^{\top}X\mathbf{w} - X^{\top}Y\right) = \mathbf{0}
\quad\Longrightarrow\quad
\boxed{\;\mathbf{w} = (X^{\top}X)^{-1}X^{\top}Y\;}
$$

The step in the middle, $X^{\top}X\mathbf{w} = X^{\top}Y$, is called the **normal
equation**. Rearranged it reads $X^{\top}(Y - X\mathbf{w}) = \mathbf{0}$: the residuals
are orthogonal to every feature. Nothing that remains in the error could be explained
by adding more of any column. And since the error surface is a bowl, this flat spot is
the global minimum.

## Twenty-Five Students

Given three exam scores, predict the final. Hold out the first eight students for
testing and fit on the other seventeen. The formula returns

$$
\text{Final} = 0.38\cdot\text{Exam}_1 + 0.57\cdot\text{Exam}_2 + 1.19\cdot\text{Exam}_3 - 9.96.
$$

| | RMSE | SMAPE |
|---|---|---|
| Training (17) | 2.39 | 0.0098 |
| Testing (8) | 2.82 | 0.0153 |

Final scores run from 101 to 196, so a typical miss of about three points is small, and
the test error is close to the training error.

Resist reading the weights as importance. Exam 3 has the largest, but the three exams
are strongly correlated with one another, so they can trade credit with little effect on
the predictions. That is a mild form of the problem that comes next.

## When the Formula Has No Answer

The formula needs $X^{\top}X$ to have an inverse, so its determinant must not be zero.
Take one feature that is exactly twice another, and no bias:

$$
X = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{bmatrix},
\quad
X^{\top}X = \begin{bmatrix} 14 & 28 \\ 28 & 56 \end{bmatrix},
\quad
\det = 14\cdot 56 - 28\cdot 28 = 0.
$$

There is no inverse, and the reason is not numerical. The weights $(2, 0)$ and $(0, 1)$
give identical predictions on every row, and so do endless others. The data cannot
choose between them.

<figure>
<svg viewBox="0 0 600 305" role="img" aria-label="Two contour sketches of squared error over two weights. On the left, nested ellipses around a single minimum. On the right, parallel diagonal lines: the error is a trough whose floor is a full line of equally good weights.">
<ellipse cx="150" cy="165" rx="28" ry="22" fill="none" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<ellipse cx="150" cy="165" rx="55" ry="44" fill="none" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<ellipse cx="150" cy="165" rx="82" ry="66" fill="none" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<ellipse cx="150" cy="165" rx="110" ry="88" fill="none" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<circle cx="150.0" cy="165.0" r="6" class="dgm-accent dgm-fill"/>
<text x="150.0" y="40.0" text-anchor="middle" font-size="15" fill="currentColor" font-weight="700">Independent features</text>
<text x="150.0" y="290.0" text-anchor="middle" font-size="14" fill="currentColor">one lowest point</text>
<line x1="285.0" y1="250.0" x2="445.0" y2="80.0" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<line x1="305.0" y1="250.0" x2="465.0" y2="80.0" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<line x1="325.0" y1="250.0" x2="485.0" y2="80.0" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<line x1="365.0" y1="250.0" x2="525.0" y2="80.0" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<line x1="385.0" y1="250.0" x2="545.0" y2="80.0" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<line x1="405.0" y1="250.0" x2="565.0" y2="80.0" stroke="currentColor" stroke-width="1.5" class="dgm-muted"/>
<line x1="345.0" y1="250.0" x2="505.0" y2="80.0" stroke="currentColor" stroke-width="4" class="dgm-accent"/>
<text x="425.0" y="40.0" text-anchor="middle" font-size="15" fill="currentColor" font-weight="700">One feature twice the other</text>
<text x="425.0" y="290.0" text-anchor="middle" font-size="14" fill="currentColor">a whole line of lowest points</text>
<text x="30.0" y="165.0" text-anchor="middle" font-size="14" fill="currentColor" font-style="italic">w₂</text>
<text x="305.0" y="165.0" text-anchor="middle" font-size="14" fill="currentColor" font-style="italic">w₂</text>
<text x="150.0" y="270.0" text-anchor="middle" font-size="14" fill="currentColor" font-style="italic">w₁</text>
<text x="425.0" y="270.0" text-anchor="middle" font-size="14" fill="currentColor" font-style="italic">w₁</text>
</svg>
<figcaption><b>What a zero determinant looks like</b> (schematic). With independent features the error is a bowl. Make one feature a multiple of the other and the bowl becomes a trough: every point on its floor fits the training data equally well, so there is no single answer to solve for.</figcaption>
</figure>

This occurs in ordinary data more often than it sounds:

- **The same quantity twice**, such as height in inches and in centimeters.
- **One-hot columns for every category plus a bias**, since those columns sum to the bias.
- **Fewer observations than weights.** One observation at $x = 2$ with a bias gives
  $X^{\top}X = \begin{bmatrix} 4 & 2 \\ 2 & 1 \end{bmatrix}$ and determinant
  $4 - 4 = 0$. Infinitely many lines pass through one point.

Near-duplicates are more dangerous than exact ones. The determinant is tiny but not zero,
so the code runs and returns huge weights with opposite signs that swing wildly when one
row changes. You can drop a redundant feature, collect more data, or regularize.

## Regularization as a Repair

Overfit linear models tend to have large weights, so charge for them. **Ridge
regression** blends the error with the average squared weight:

$$
J = (1-\alpha)\,\frac{1}{N}\sum_{i=1}^{N}(y_i - \hat{y}_i)^2
  + \alpha\,\frac{1}{D}\sum_{d=1}^{D}w_d^2,
\qquad 0 \le \alpha \le 1.
$$

The second sum stops at $D$ and leaves out the bias. Penalizing the bias would pull
predictions toward zero merely because zero is zero.

The same derivation goes through, and there is still a closed form:

$$
\mathbf{w} = \left(\frac{1-\alpha}{N}X^{\top}X + \frac{\alpha}{D}I_0\right)^{-1}
\frac{1-\alpha}{N}X^{\top}Y,
$$

where $I_0$ is the identity matrix with its last diagonal entry set to zero, for the
bias. Compare this with the boxed formula. The penalty **adds a positive amount to the
diagonal**. In the example above, adding even a little to 14 and 56 makes the
determinant positive. In the picture, it tilts the floor of the trough so that one
point is lowest: of all the equally good answers, ridge picks the one with small
weights.

On the exam data, with features standardized first:

| $\alpha$ | $w_1$ | $w_2$ | $w_3$ | Train RMSE | Test RMSE |
|---|---|---|---|---|---|
| 0 | 3.12 | 4.98 | 10.96 | 2.39 | 2.82 |
| 0.01 | 3.19 | 4.96 | 10.89 | 2.40 | 2.80 |
| 0.1 | 3.70 | 4.78 | 10.24 | 2.44 | 2.59 |
| 0.5 | 4.64 | 4.37 | 7.51 | 3.59 | 3.25 |
| 0.9 | 2.69 | 2.45 | 3.08 | 10.03 | 18.23 |

Training error can only rise with $\alpha$, since we stopped minimizing it alone. Test
error dips and then climbs. Watch the weights too: they grow more *equal* before they
all shrink, because ridge prefers to share credit among correlated features.

One warning about the table. It shows test error so you can see the curve. Choosing
$\alpha = 0.1$ because of that column would be cheating. The choice belongs to a
validation set or to cross-validation.

## Curves From a Linear Model

"Linear" refers to the weights, not the features. To fit $y = ax^2 + bx + c$, build the
row $\mathbf{x} = [\,x,\; x^2,\; 1\,]$ and use the same formula. The model never
learns that the second column came from the first. Any fixed transformation works, but
each added column moves you closer to the singular case above, which is one reason
polynomial models are nearly always regularized.

```python
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge

Xb = np.column_stack([X, np.ones(len(X))])
w = np.linalg.solve(Xb.T @ Xb, Xb.T @ Y)     # solve; do not invert
w, *_ = np.linalg.lstsq(Xb, Y, rcond=None)   # also survives singular X

LinearRegression().fit(X, Y)                 # coef_ and intercept_
Ridge(alpha=a).fit(X, Y)
```

scikit-learn's `alpha` is not the blending factor used here. Its objective is the *sum*
of squared errors plus `alpha` times the *sum* of squared weights. Dividing our
objective by $(1-\alpha)/N$ puts it in that form and gives the conversion
$a = \dfrac{\alpha N}{(1-\alpha)D}$.

## Why It Matters

The closed form is exact, needs no tuning, and is available for very few models. Change
the squared error to
[the log loss](/sections/advanced-ml/logistic-regression-from-likelihood) and it
disappears. What lasts is the understanding: redundant features leave the data unable to
choose, and a penalty is how you tell it what to prefer. The general-purpose alternative
to solving is stepping, and [that comes next](/sections/advanced-ml/gradient-learning).
