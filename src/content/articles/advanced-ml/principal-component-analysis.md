---
course: advanced-ml
lectureId: A02
title: "Why the Best Axis Is an Eigenvector"
deck: "PCA looks for the direction along which data varies most. Ask for that directly and the calculus returns nonsense. Add one constraint and the eigenvectors of the covariance matrix appear on their own, along with the meaning of the eigenvalues."
order: 2
readingTime: 9
tags: ["pca", "eigenvectors", "curse-of-dimensionality", "lagrange-multipliers", "unsupervised"]
foundations:
  - article: ml-essentials/dimensionality-reduction
    note: "What PCA does, the SVD recipe, and its relatives t-SNE and LDA."
  - article: ai-foundations/machine-learning-and-neural-networks
    note: "Section 9 sizes the curse of dimensionality that PCA is meant to relieve."
concepts:
  - id: curse-of-dimensionality
    term: "Curse of Dimensionality"
    definition: "The number of samples needed to cover a space grows exponentially with its dimension, so high-dimensional data is always sparse and its points are far apart."
  - id: covariance-matrix
    term: "Covariance Matrix"
    definition: "For zero-mean features, Σ = XᵀX / (N − 1). Diagonal entries are the variances of the features and off-diagonal entries are how pairs of features vary together."
  - id: constrained-objective
    term: "Lagrange Multiplier"
    definition: "An extra variable that folds a constraint into an objective. In PCA it enforces unit length, and its value turns out to be the variance along the chosen axis."
  - id: eigenvalue-variance
    term: "Eigenvalue as Variance"
    definition: "For a unit eigenvector w of the covariance matrix, the variance of the data projected on w equals its eigenvalue. Sorting by eigenvalue is therefore sorting by variance."
  - id: explained-variance
    term: "Explained Variance Ratio"
    definition: "The sum of the k largest eigenvalues divided by the sum of all of them. A common rule keeps the smallest k that reaches 0.90 or 0.95."
  - id: reconstruction
    term: "Reconstruction"
    definition: "Mapping reduced data back to the original space with ZWᵀ. It is exact with all components and lossy with fewer; the loss is the sum of the discarded eigenvalues."
---

The introduction to PCA says to find the directions of greatest variance and keep the
top few. In code that is two lines. What the two lines hide is why an *eigenvector*
should have anything to do with variance. The derivation is short, and it contains a
wrong turn worth taking on purpose.

## The Problem Being Solved

One feature with ten possible values needs 10 samples for full coverage. Two features
need $10^2 = 100$. An image with a million pixels at 256 levels each would need
$256^{1{,}000{,}000}$. This is the **curse of dimensionality**, covered with more
examples [in our AI Foundations desk](/sections/ai-foundations/machine-learning-and-neural-networks#9-the-curse-of-dimensionality).
Real datasets are therefore nearly empty: every point is far from every other.

There is a way out, because real features are rarely independent. Neighboring pixels
agree and exam scores move together. If fifty columns really describe three
underlying quantities, the data lies near a three-dimensional sheet inside the
fifty-dimensional space. PCA looks for that sheet, as long as it is flat.

## Set Up the Objective

Let $X$ be $N \times D$ with each column shifted to mean zero. Choose a direction
$\mathbf{w}$, a $D \times 1$ column. Projecting every observation on it gives
$Z = X\mathbf{w}$, one number per observation. We want those numbers spread out as
much as possible, so the objective is their variance:

$$
J = \operatorname{Var}(X\mathbf{w})
  = \frac{(X\mathbf{w})^{\top}(X\mathbf{w})}{N-1}
  = \mathbf{w}^{\top}\,\frac{X^{\top}X}{N-1}\,\mathbf{w}
  = \mathbf{w}^{\top}\Sigma\,\mathbf{w}.
$$

Centering matters here. Only when the columns have mean zero is
$X^{\top}X/(N-1)$ the covariance matrix $\Sigma$. Skip that step and the "first
component" mostly points from the origin toward the middle of the data.

## The Wrong Turn

Differentiate and set the result to zero, as usual:

$$
\frac{\partial J}{\partial \mathbf{w}} = 2\Sigma\mathbf{w} = \mathbf{0}.
$$

Unless some direction has no variance at all, the only solution is
$\mathbf{w} = \mathbf{0}$. That is the *minimum*. There is no maximum to find, because

$$
J(2\mathbf{w}) = (2\mathbf{w})^{\top}\Sigma(2\mathbf{w}) = 4J(\mathbf{w}).
$$

Doubling the vector quadruples the score, so the objective rewards length and
length is not what we meant. We wanted a direction. The calculus did its job on a
badly posed question.

## One Constraint Fixes It

Require unit length, $\mathbf{w}^{\top}\mathbf{w} = 1$, and fold that into the objective
with a multiplier $\lambda$:

$$
L(\mathbf{w}) = \mathbf{w}^{\top}\Sigma\mathbf{w} - \lambda\left(\mathbf{w}^{\top}\mathbf{w} - 1\right).
$$

Whenever the constraint holds, the added term is zero and $L$ equals $J$. Now the
derivative says something:

$$
\frac{\partial L}{\partial \mathbf{w}} = 2\Sigma\mathbf{w} - 2\lambda\mathbf{w} = \mathbf{0}
\quad\Longrightarrow\quad
\Sigma\mathbf{w} = \lambda\mathbf{w}.
$$

That is the definition of an eigenvector. Nobody put it there. It is what "the best
direction, ignoring length" means once written down. The same device of pricing a
constraint with a multiplier returns in the
[support vector machine](/sections/advanced-ml/svm-dual-and-kernels), where there is
one multiplier per observation.

Which eigenvector? Substitute back:

$$
J = \mathbf{w}^{\top}\Sigma\mathbf{w} = \mathbf{w}^{\top}\lambda\mathbf{w}
  = \lambda\,\mathbf{w}^{\top}\mathbf{w} = \lambda.
$$

**The eigenvalue is the variance along its axis.** So take the largest first. Because
$\Sigma$ is symmetric, its eigenvectors can be chosen perpendicular, and the next
largest eigenvalue gives the best direction among those left.

## Five Points by Hand

Take $(1,2),\,(2,1),\,(3,4),\,(4,3),\,(5,5)$. Both means are 3, so the centered data and
its covariance are

$$
X = \begin{bmatrix} -2 & -1 \\ -1 & -2 \\ 0 & 1 \\ 1 & 0 \\ 2 & 2 \end{bmatrix},
\qquad
\Sigma = \frac{X^{\top}X}{4} = \begin{bmatrix} 2.5 & 2.0 \\ 2.0 & 2.5 \end{bmatrix}.
$$

For a matrix of this pattern the eigenvectors lie on the diagonals:

- $\mathbf{w}_1 = \tfrac{1}{\sqrt2}(1, 1)^{\top}$ with $\lambda_1 = 2.5 + 2.0 = 4.5$
- $\mathbf{w}_2 = \tfrac{1}{\sqrt2}(1, -1)^{\top}$ with $\lambda_2 = 2.5 - 2.0 = 0.5$

<figure>
<svg viewBox="0 0 600 335" role="img" aria-label="Scatter plot of five points: (1,2), (2,1), (3,4), (4,3) and (5,5). A diagonal arrow through them is the first principal component with variance 4.5; a shorter perpendicular arrow is the second with variance 0.5. Dashed segments drop each point onto the diagonal.">
<defs><marker id="arw-adv-pca" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dgm-fill"/></marker></defs>
<line x1="70.0" y1="300.0" x2="358.0" y2="300.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<line x1="70.0" y1="300.0" x2="70.0" y2="12.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<text x="118.0" y="320.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="56.0" y="257.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="166.0" y="320.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">2</text>
<text x="56.0" y="209.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">2</text>
<text x="214.0" y="320.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">3</text>
<text x="56.0" y="161.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">3</text>
<text x="262.0" y="320.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">4</text>
<text x="56.0" y="113.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">4</text>
<text x="310.0" y="320.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">5</text>
<text x="56.0" y="65.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">5</text>
<line x1="94.0" y1="276.0" x2="338.8" y2="31.2" stroke="currentColor" stroke-width="2.5" class="dgm-accent" marker-end="url(#arw-adv-pca)"/>
<line x1="257.2" y1="199.2" x2="166.0" y2="108.0" stroke="currentColor" stroke-width="2.5" class="dgm-accent-2" marker-end="url(#arw-adv-pca)"/>
<line x1="118.0" y1="204.0" x2="142.0" y2="228.0" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 3"/>
<circle cx="142.0" cy="228.0" r="4" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="118.0" cy="204.0" r="5.5" class="dgm-fill"/>
<line x1="166.0" y1="252.0" x2="142.0" y2="228.0" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 3"/>
<circle cx="142.0" cy="228.0" r="4" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="166.0" cy="252.0" r="5.5" class="dgm-fill"/>
<line x1="214.0" y1="108.0" x2="238.0" y2="132.0" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 3"/>
<circle cx="238.0" cy="132.0" r="4" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="214.0" cy="108.0" r="5.5" class="dgm-fill"/>
<line x1="262.0" y1="156.0" x2="238.0" y2="132.0" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 3"/>
<circle cx="238.0" cy="132.0" r="4" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<circle cx="262.0" cy="156.0" r="5.5" class="dgm-fill"/>
<circle cx="310.0" cy="60.0" r="5.5" class="dgm-fill"/>
<text x="349.6" y="35.2" text-anchor="start" font-size="14" fill="currentColor" font-weight="700" class="dgm-accent">w₁: variance 4.5</text>
<text x="162.0" y="98.0" text-anchor="middle" font-size="14" fill="currentColor" font-weight="700" class="dgm-accent-2">w₂: variance 0.5</text>
<line x1="400.0" y1="200.0" x2="430.0" y2="200.0" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 3"/>
<text x="438.0" y="205.0" text-anchor="start" font-size="14" fill="currentColor">what k = 1 discards</text>
<circle cx="415.0" cy="232.0" r="5" class="dgm-fill"/>
<text x="438.0" y="237.0" text-anchor="start" font-size="14" fill="currentColor">observation</text>
<circle cx="415.0" cy="264.0" r="4" fill="none" stroke="currentColor" stroke-width="2" class="dgm-accent"/>
<text x="438.0" y="269.0" text-anchor="start" font-size="14" fill="currentColor">its reconstruction</text>
</svg>
<figcaption><b>Five points, two eigenvectors.</b> The diagonal carries 4.5 of the 5.0 units of variance. Keeping it alone moves each point along its dashed segment, and the average squared length of those segments (over N − 1) is the discarded eigenvalue, 0.5.</figcaption>
</figure>

Check the claim. The projections on $\mathbf{w}_1$ are
$-2.12,\,-2.12,\,0.71,\,0.71,\,2.83$. Their squares add to 18, and $18/4 = 4.5$, which
is the eigenvalue. The two eigenvalues sum to 5.0, the same as the two original
variances. PCA moves variance between axes without creating or losing any.

## How Many to Keep

Keep the smallest $k$ whose share of the variance reaches a threshold $\alpha$:

$$
\frac{\sum_{i=1}^{k}\lambda_i}{\sum_{i=1}^{D}\lambda_i} \ge \alpha,
\qquad \alpha \text{ typically } 0.90 \text{ or } 0.95.
$$

In the example one component explains $4.5/5.0 = 90\%$. Whether that is enough depends
on what comes next. For a plot, two or three components are all you can use. Ahead of a
classifier, treat $k$ as a setting to choose on validation data.

## Going Back

Put the top $k$ eigenvectors in the columns of $W$. Reducing and restoring are

$$
Z = XW, \qquad \hat{X} = ZW^{\top}.
$$

Each restored row is a weighted sum of the components, with the projections as
weights. Then add the means back. The point $(1, 2)$ becomes $z = -2.12$ and returns as
$(1.5, 1.5)$: its position along the diagonal survives and its offset does not. Over
all five points the squared error divided by $N-1$ is 0.5, **exactly the discarded
eigenvalue**. Maximizing the variance you keep and minimizing the error you make are
the same problem.

## In NumPy, With Three Traps

```python
import numpy as np

mu = X.mean(axis=0)
Xc = X - mu
Sigma = Xc.T @ Xc / (len(X) - 1)

L, W = np.linalg.eigh(Sigma)     # symmetric input: real, orthonormal
L, W = L[::-1], W[:, ::-1]       # eigh sorts ascending, so reverse

k = np.searchsorted(np.cumsum(L) / L.sum(), 0.95) + 1
Z = Xc @ W[:, :k]
X_hat = Z @ W[:, :k].T + mu
```

**Use `eigh`, not `eig`.** The general routine does not sort, and rounding can hand you
complex numbers. `eigh` knows the matrix is symmetric.

**Signs are arbitrary.** If $\Sigma\mathbf{w} = \lambda\mathbf{w}$, then $-\mathbf{w}$
works too. Two libraries can return the same component with opposite signs, which
flips the projections but changes neither the variance nor the reconstruction. Compare
with `np.allclose(a, b) or np.allclose(a, -b)`.

**scikit-learn stores components as rows.** Use `pca.components_.T` to get $W$. It also
returns at most $\min(N, D)$ components, since $N$ points cannot vary in more
directions than that.

## When Variance Is the Wrong Thing to Keep

PCA assumes that variance is information, and the assumption fails in predictable ways.

- **Units.** Measure one feature in millimeters instead of meters and its variance grows
  a million times, and it becomes the first component. Standardize unless the
  features share a meaningful scale.
- **Labels.** PCA never sees them. If two classes differ along a low-variance
  direction, PCA throws that direction away first.
- **Curves.** The components are straight lines. Data on a spiral needs
  [something else](/sections/ml-essentials/dimensionality-reduction#when-straight-lines-bend).
- **Leakage.** The means and $W$ are learned from data. Fit them on the training split
  and apply them unchanged to the rest.

## Why It Matters

The pattern here recurs throughout machine learning: write what you want as an
objective, notice that the optimizer can cheat, add a constraint, and read the answer
from the gradient. PCA is the friendliest case, since the answer is exact and a
library computes it in one call. It is also a clean example of learning with no
labels, which is the last time on this desk that we do without them.
