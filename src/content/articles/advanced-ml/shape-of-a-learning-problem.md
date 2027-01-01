---
course: advanced-ml
lectureId: A01
title: "Before the Algorithm: The Shape of a Learning Problem"
deck: "Every method on this desk starts from the same few decisions: what counts as improvement, what the labels are, how a row of data becomes numbers, and why no algorithm deserves to be your default. Settle those and the notation for everything else follows."
order: 1
readingTime: 7
tags: ["problem-framing", "notation", "data-types", "no-free-lunch", "supervised-learning"]
foundations:
  - article: ml-essentials/what-is-machine-learning
    note: "The tasks, the kinds of learning, and the life cycle of a model."
  - article: ai-foundations/machine-learning-and-neural-networks
    note: "Where learning sits inside AI, and what it means to recover a function from examples."
concepts:
  - id: tpe
    term: "Task, Performance, Experience"
    definition: "The operational definition of learning: a program learns if its performance P at task T improves with experience E. Naming all three turns a vague ambition into something measurable."
  - id: data-matrix
    term: "Data Matrix"
    definition: "The N × D array X whose rows are observations and whose columns are features. With a column of ones appended it is N × (D + 1), and the bias becomes an ordinary weight."
  - id: nominal-ordinal
    term: "Nominal and Ordinal Data"
    definition: "Two kinds of category. Nominal values, such as car models, have no order. Ordinal values, such as small, medium and large, do. The difference decides how they may be turned into numbers."
  - id: no-free-lunch
    term: "No Free Lunch Theorem"
    definition: "Averaged over every possible problem, no learning algorithm beats any other. An algorithm wins only where its assumptions match the data, which is why comparison on your own data is unavoidable."
  - id: bias-feature
    term: "Bias Feature"
    definition: "A constant feature equal to 1 on every observation. Its weight plays the part of the intercept, so xw + b can be written as xw."
---

It is tempting to begin with an algorithm. It is usually a mistake. Two teams can
run the same method on the same spreadsheet and solve different problems, because
they disagreed, without noticing, about what was being predicted and how success
would be scored. This feature covers the decisions that come first, then fixes the
notation the rest of the desk relies on.

## Three Letters That Force an Answer

A program learns when its performance at a **task** $T$, scored by a **measure**
$P$, improves with **experience** $E$. The definition earns its keep when you try
to fill it in. For recognizing a person in a photograph:

- $T$: say who is in the picture.
- $P$: the share of pictures named correctly.
- $E$: a collection of faces that have already been labeled.

Change one letter and you have a new problem. If $P$ penalizes naming the wrong
person more than saying "I don't know", the best model changes even though the task
and the data did not. Much of [judging a supervised model](/sections/advanced-ml/judging-supervised-models)
is about choosing $P$ with that in mind.

This is also the cleanest way to separate machine learning from the rest of AI.
AI covers any task we would call intelligent when a person does it, including
[searching for a path](/sections/ai-foundations/heuristics-and-a-star) using rules
that someone wrote down. Machine learning is the part where the decision comes from
data.

## What the Labels Decide

Suppose there are $N$ observations. In **supervised** learning each arrives with its
answer, $\{(\mathbf{x}_i, y_i)\}_{i=1}^{N}$. In **unsupervised** learning there is
only $\{\mathbf{x}_i\}_{i=1}^{N}$, and the goal is to find structure.

| You have | You want | Problem | Example |
|---|---|---|---|
| Labels that are numbers | A number | Regression | The price of a used car |
| Labels that are categories | A category | Classification | Will this visitor buy? |
| No labels | Groups | Clustering | Which customers resemble each other? |
| No labels | Fewer features | Dimensionality reduction | Two axes that summarize fifty |

Labels do more than name the problem. They make it possible to check the answer.
With them you can measure error on data the model never saw. Without them, "good"
has to be defined by something internal, such as the
[variance that PCA keeps](/sections/advanced-ml/principal-component-analysis).

## Turning a Row Into Numbers

Every method ahead multiplies features by weights, so every feature must become a
number, and that step can quietly add false information.

- **Continuous** values, such as blood pressure or height, are already numbers.
  Their units still matter: a feature in millimeters varies a thousand times more
  than the same one in meters, and several methods will take that for importance.
- **Ordinal** categories have an order: small, medium, large. Coding them 1, 2, 3
  keeps the order but also claims that the two gaps are equal. Sometimes that is
  acceptable. It is always an assumption.
- **Nominal** categories have no order. Coding Ford, Honda and Tesla as 1, 2, 3 tells a
  linear model that Honda is halfway between the other two. The standard fix is
  **one-hot encoding**: one column per category, holding 0 or 1.

One-hot encoding has a trap of its own. The columns for one variable always add up
to 1, which is exactly the constant column used for the bias. That redundancy is
enough to make the
[closed-form solution of linear regression](/sections/advanced-ml/linear-regression-in-closed-form)
impossible to compute. Dropping one category's column removes it.

## The Notation, Once

These conventions hold for every feature on this desk:

- $X$ is the data matrix, with one **row** per observation and one column per feature.
- $\mathbf{x}_i$ is row $i$, and $X_{i,j}$ is its $j$-th feature.
- $\mathbf{w}$ is a **column** of weights, so a prediction is $\mathbf{x}\mathbf{w}$.
- $Y$ is the column of targets and $\hat{Y}$ the column of predictions.

Many texts, including our introductory features, make $\mathbf{x}$ a column and write
$\mathbf{w}^{\top}\mathbf{x}$. The number is the same. The row convention is used
here because it matches how data sits in a table and in NumPy.

One trick removes the bias from every later derivation. Instead of
$\hat{y} = \mathbf{x}\mathbf{w} + b$, append a feature that always equals 1. Its
weight *is* the bias, and the formula becomes $\hat{y} = \mathbf{x}\mathbf{w}$.

<figure>
<svg viewBox="0 0 560 260" role="img" aria-label="A data matrix X with four rows and four columns, the last column all ones, multiplied by a column of four weights whose last entry is the bias b, giving a column of four predictions. One row of X and the matching prediction are shaded.">
<rect x="60" y="70" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="94" y="70" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="128" y="70" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="162" y="70" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<text x="179.0" y="92.0" text-anchor="middle" font-size="14" fill="currentColor" font-weight="700" class="dgm-accent">1</text>
<rect x="60" y="104" width="34" height="34" stroke="currentColor" stroke-width="1" class="dgm-soft"/>
<rect x="94" y="104" width="34" height="34" stroke="currentColor" stroke-width="1" class="dgm-soft"/>
<rect x="128" y="104" width="34" height="34" stroke="currentColor" stroke-width="1" class="dgm-soft"/>
<rect x="162" y="104" width="34" height="34" stroke="currentColor" stroke-width="1" class="dgm-soft"/>
<text x="179.0" y="126.0" text-anchor="middle" font-size="14" fill="currentColor" font-weight="700" class="dgm-accent">1</text>
<rect x="60" y="138" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="94" y="138" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="128" y="138" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="162" y="138" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<text x="179.0" y="160.0" text-anchor="middle" font-size="14" fill="currentColor" font-weight="700" class="dgm-accent">1</text>
<rect x="60" y="172" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="94" y="172" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="128" y="172" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="162" y="172" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<text x="179.0" y="194.0" text-anchor="middle" font-size="14" fill="currentColor" font-weight="700" class="dgm-accent">1</text>
<text x="128.0" y="52.0" text-anchor="middle" font-size="18" fill="currentColor" font-weight="700" font-style="italic">X</text>
<text x="128.0" y="230.0" text-anchor="middle" font-size="14" fill="currentColor">N × (D + 1)</text>
<text x="52.0" y="126.0" text-anchor="end" font-size="14" fill="currentColor" font-weight="700" font-style="italic">xᵢ</text>
<text x="179.0" y="252.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-accent">bias column</text>
<text x="230.0" y="145.0" text-anchor="middle" font-size="24" fill="currentColor" font-weight="700">·</text>
<rect x="262" y="70" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5"/>
<rect x="262" y="104" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5"/>
<rect x="262" y="138" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5"/>
<rect x="262" y="172" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5" class="dgm-accent"/>
<text x="279.0" y="194.0" text-anchor="middle" font-size="14" fill="currentColor" font-weight="700" font-style="italic" class="dgm-accent">b</text>
<text x="279.0" y="52.0" text-anchor="middle" font-size="18" fill="currentColor" font-weight="700" font-style="italic">w</text>
<text x="279.0" y="230.0" text-anchor="middle" font-size="14" fill="currentColor">(D + 1) × 1</text>
<text x="336.0" y="145.0" text-anchor="middle" font-size="24" fill="currentColor" font-weight="700">=</text>
<rect x="376" y="70" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="376" y="104" width="34" height="34" stroke="currentColor" stroke-width="1" class="dgm-soft"/>
<rect x="376" y="138" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<rect x="376" y="172" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1"/>
<text x="393.0" y="52.0" text-anchor="middle" font-size="18" fill="currentColor" font-weight="700" font-style="italic">Ŷ</text>
<text x="393.0" y="230.0" text-anchor="middle" font-size="14" fill="currentColor">N × 1</text>
<text x="418.0" y="126.0" text-anchor="start" font-size="14" fill="currentColor" font-weight="700" font-style="italic">ŷᵢ = xᵢ w</text>
</svg>
<figcaption><b>The whole notation in one product.</b> Each row of X is an observation, each column a feature. A column of ones turns the bias into an ordinary weight, so one multiplication predicts every row at once.</figcaption>
</figure>

Shapes are also a free error check. $X^{\top}(\hat{Y} - Y)$ multiplies a
$(D{+}1) \times N$ matrix by an $N \times 1$ column and gives $(D{+}1) \times 1$, the
shape of $\mathbf{w}$. That expression turns out to drive both regressions. If your
version comes out in another shape, the algebra is wrong before the code runs.

## No Free Lunch

The **No Free Lunch theorem** says that, averaged over all possible problems, every
learning algorithm performs equally well. None is best in general.

The theorem is easy to over-read. It does not say that all methods are equally good on
*your* problem. Real problems are a small and structured corner of all possible ones:
nearby inputs tend to have similar outputs, and causes tend to be few. An algorithm
does well when its built-in assumptions match that structure.

| Method | What it assumes |
|---|---|
| PCA | Directions with more variance carry more information |
| Linear regression | The target is a weighted sum of the features, plus noise |
| Logistic regression | The log-odds of a class are a weighted sum of the features |
| Support vector machine | The boundary farthest from the data generalizes best |

So the practical advice is to use the problem to narrow the list, then try the
survivors on held-out data and keep the best. Trying several methods is what the
theorem requires, and does not mean you failed to pick the right one.

## Where Each Feature Picks Up

Our [Machine Learning Essentials](/sections/ml-essentials) desk explains what these
methods do and when to use them. This desk asks where the formulas come from and when
they fail.

| Topic | The essentials | What this desk adds |
|---|---|---|
| PCA | [Fewer Axes, Sharper Vision](/sections/ml-essentials/dimensionality-reduction) | [Why the answer is an eigenvector](/sections/advanced-ml/principal-component-analysis) |
| Evaluation | [When Accuracy Lies](/sections/ml-essentials/regularization-and-classification) | [SMAPE, and when ROC misleads](/sections/advanced-ml/judging-supervised-models) |
| Linear regression | [Rolling Downhill](/sections/ml-essentials/linear-regression) | [The exact solution and its failures](/sections/advanced-ml/linear-regression-in-closed-form) |
| Gradient descent | [Rolling Downhill](/sections/ml-essentials/linear-regression#rolling-downhill) | [The largest safe step size](/sections/advanced-ml/gradient-learning) |
| Logistic regression | [From Lines to Probabilities](/sections/ml-essentials/regularization-and-classification#from-lines-to-probabilities) | [Likelihood, and its gradient](/sections/advanced-ml/logistic-regression-from-likelihood) |
| SVMs | [The Widest Street](/sections/ml-essentials/support-vector-machines) | [The dual, kernels, and XOR by hand](/sections/advanced-ml/svm-dual-and-kernels) |

## Why It Matters

Most failed projects fail here, before any training. The label was a stand-in for the
thing people cared about, a category was coded as a number, or the score rewarded the
wrong behavior. No optimizer repairs those. Write down $T$, $P$ and $E$, check what
each column means, and then choose an algorithm whose assumptions you can defend.
