---
course: advanced-ml
lectureId: A03
title: "Ninety Percent Caught, Ninety-Two Percent Wrong"
deck: "A fraud detector can sit in the best corner of a ROC plot while nine of every ten alarms it raises are false. This feature works through the metrics for supervised models, what each one divides by, and why that choice decides the verdict."
order: 3
readingTime: 9
tags: ["evaluation", "roc", "precision-recall", "class-imbalance", "smape"]
foundations:
  - article: ml-essentials/regularization-and-classification
    note: "Precision, recall, thresholds, and why accuracy misleads."
  - article: ml-essentials/linear-regression
    note: "Cross-validation: how to get an honest score in the first place."
  - article: ml-essentials/probability-calibration
    note: "What to check when you use the predicted probability itself."
concepts:
  - id: rmse
    term: "RMSE"
    definition: "The square root of the mean squared error. It is in the target's own units and punishes large misses heavily, but it cannot be compared across targets with different scales."
  - id: smape
    term: "SMAPE"
    definition: "Symmetric mean absolute percent error: the average of 2|y − ŷ| / (|y| + |ŷ|). It has no units and runs from 0 to 2."
  - id: class-prior
    term: "Class Prior"
    definition: "The share of observations in a class. The largest prior is the accuracy of always guessing the commonest class, so it is the baseline a classifier has to beat."
  - id: smote
    term: "SMOTE"
    definition: "Synthetic Minority Oversampling Technique. It creates new minority examples by interpolating between an existing one and one of its nearest neighbors. Apply it to training data only."
  - id: roc-vs-pr
    term: "ROC vs. Precision–Recall"
    definition: "ROC counts false alarms against all negatives; precision counts them against all alarms. When positives are rare the first can look excellent while the second is poor."
  - id: confusion-matrix
    term: "Confusion Matrix"
    definition: "A table of true classes against predicted classes. The diagonal holds correct predictions and each off-diagonal cell names a specific confusion."
---

Picture a million card transactions, 100 of them fraudulent. A model flags 1,090:
90 of the frauds and 1,000 honest purchases. Is it any good? It caught 90% of the
fraud and disturbed only one honest customer in a thousand. It is also wrong 92% of
the time it speaks. Both are true. Which one you report depends on what you divide by,
and that is the theme of this feature.

## Scoring a Number

When the target $y$ is continuous, the natural measure is the squared error. Averaged,
it is the MSE, and its square root is back in the units of the target:

$$
\text{RMSE} = \sqrt{\frac{1}{N}\sum_{i=1}^{N}(y_i - \hat{y}_i)^2}.
$$

An RMSE of 10 is superb for house prices in dollars and useless for body temperature.
To compare across scales, use the **symmetric mean absolute percent error**:

$$
\text{SMAPE} = \frac{1}{N}\sum_{i=1}^{N}\frac{2\,|y_i - \hat{y}_i|}{|y_i| + |\hat{y}_i|}.
$$

| Target | Prediction | Squared error | SMAPE term |
|---|---|---|---|
| 1000 | 1010 | 100 | 0.010 |
| 100 | 110 | 100 | 0.095 |
| 100 | 90 | 100 | 0.105 |

The first two rows show what it fixes: the same miss of 10 is ten times worse on the
smaller target. The last two show its quirk. Despite the name it is not symmetric
around the truth, and guessing low costs more than guessing high by the same amount.
It is also undefined when the target and the prediction are both zero. Some libraries
multiply by 100, so check before comparing.

## Scoring a Category

Accuracy is the share of predictions that are right. Alone it says nothing. The
comparison you need is the largest **class prior**,

$$
P(y = k) = \frac{1}{N}\sum_{i=1}^{N}\mathbb{1}[y_i = k],
$$

because a program that always answers with the commonest class scores exactly that. In
the fraud data, never flagging anything is 99.99% accurate.

Training has the same weakness. Most learners minimize an average error, and when one
class dominates the average they learn to predict it. Rebalancing the training data
helps:

- **Undersample** the large classes down to the smallest. Simple, but it discards data.
- **Oversample** the small classes, drawing with replacement. This keeps everything but
  repeats rows, so a flexible model may memorize them.
- **SMOTE** invents new minority examples on the line between an existing one and one
  of its nearest neighbors.

> **Split first, then rebalance only the training part.** If you oversample before
> splitting, copies of one row land on both sides and the test score is fiction. The
> test set should keep the class mix the model will meet in use.

## Two Ways to Be Wrong

| | Predicted positive | Predicted negative |
|---|---|---|
| **Actually positive** | True positive (hit) | False negative (miss, Type 2) |
| **Actually negative** | False positive (false alarm, Type 1) | True negative |

Precision reads down the first column: of everything flagged, how much was real? Recall
reads across the first row: of everything real, how much was flagged?

$$
\text{Precision} = \frac{TP}{TP + FP}, \qquad
\text{Recall} = \frac{TP}{TP + FN}, \qquad
F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}.
$$

$F_1$ is a harmonic mean, which stays close to the smaller value. The fraud model has
recall 0.90 and precision 0.083. Their ordinary average is a respectable 0.49; the
$F_1$ is 0.15.

## Ten Examples, Every Threshold

Many classifiers return a probability and leave the cutoff to you. Rather than judge one
cutoff, judge them all. Here are ten examples sorted by score, four of them positive.
Each row shows the result if the cutoff is set to flag everything down to that row.

| Rank | Truth | TP | FP | Recall (TPR) | FPR | Precision |
|---|---|---|---|---|---|---|
| 1 | + | 1 | 0 | 0.25 | 0.00 | 1.00 |
| 2 | + | 2 | 0 | 0.50 | 0.00 | 1.00 |
| 3 | − | 2 | 1 | 0.50 | 0.17 | 0.67 |
| 4 | + | 3 | 1 | 0.75 | 0.17 | 0.75 |
| 5 | − | 3 | 2 | 0.75 | 0.33 | 0.60 |
| 6 | + | 4 | 2 | 1.00 | 0.33 | 0.67 |
| 7–10 | − | 4 | 3–6 | 1.00 | 0.50–1.00 | 0.57–0.40 |

Plot TPR against FPR for the **ROC curve**, whose ideal corner is the top left. Plot
precision against recall for the **PR curve**, whose ideal corner is the top right.

<figure>
<svg viewBox="0 0 600 320" role="img" aria-label="Two panels for the same ten ranked examples. Left, the ROC curve steps up from the origin to recall 0.5, then right and up to the top right corner, area 0.875. Right, the precision-recall curve starts at precision 1 and falls to 0.4 at full recall, area 0.835. Dashed lines mark random guessing.">
<text x="160.0" y="40.0" text-anchor="middle" font-size="15" fill="currentColor" font-weight="700">ROC: area 0.875</text>
<line x1="60.0" y1="265.0" x2="260.0" y2="265.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<line x1="60.0" y1="265.0" x2="60.0" y2="65.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<text x="60.0" y="283.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">0</text>
<text x="52.0" y="270.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">0</text>
<text x="160.0" y="283.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">0.5</text>
<text x="52.0" y="170.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">0.5</text>
<text x="260.0" y="283.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="52.0" y="70.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="160.0" y="305.0" text-anchor="middle" font-size="14" fill="currentColor">false positive rate</text>
<text transform="translate(22,165) rotate(-90)" text-anchor="middle" font-size="14" fill="currentColor">recall (TPR)</text>
<polyline points="60.0,265.0 260.0,65.0" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" class="dgm-muted" stroke-dasharray="5 4"/>
<polyline points="60.0,265.0 60.0,215.0 60.0,165.0 93.3,165.0 93.3,115.0 126.7,115.0 126.7,65.0 160.0,65.0 193.3,65.0 226.7,65.0 260.0,65.0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" class="dgm-accent"/>
<circle cx="60.0" cy="215.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="60.0" cy="165.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="93.3" cy="165.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="93.3" cy="115.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="126.7" cy="115.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="126.7" cy="65.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="160.0" cy="65.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="193.3" cy="65.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="226.7" cy="65.0" r="4" class="dgm-accent dgm-fill"/>
<circle cx="260.0" cy="65.0" r="4" class="dgm-accent dgm-fill"/>
<text x="470.0" y="40.0" text-anchor="middle" font-size="15" fill="currentColor" font-weight="700">PR: area 0.835</text>
<line x1="370.0" y1="265.0" x2="570.0" y2="265.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<line x1="370.0" y1="265.0" x2="370.0" y2="65.0" stroke="currentColor" stroke-width="1" class="dgm-muted"/>
<text x="370.0" y="283.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">0</text>
<text x="362.0" y="270.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">0</text>
<text x="470.0" y="283.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">0.5</text>
<text x="362.0" y="170.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">0.5</text>
<text x="570.0" y="283.0" text-anchor="middle" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="362.0" y="70.0" text-anchor="end" font-size="14" fill="currentColor" class="dgm-muted">1</text>
<text x="470.0" y="305.0" text-anchor="middle" font-size="14" fill="currentColor">recall</text>
<text transform="translate(332,165) rotate(-90)" text-anchor="middle" font-size="14" fill="currentColor">precision</text>
<polyline points="370.0,185.0 570.0,185.0" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" class="dgm-muted" stroke-dasharray="5 4"/>
<polyline points="370.0,65.0 420.0,65.0 470.0,65.0 470.0,131.7 520.0,115.0 520.0,145.0 570.0,131.7 570.0,150.7 570.0,165.0 570.0,176.1 570.0,185.0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" class="dgm-accent-2"/>
<circle cx="420.0" cy="65.0" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="470.0" cy="65.0" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="470.0" cy="131.7" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="520.0" cy="115.0" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="520.0" cy="145.0" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="570.0" cy="131.7" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="570.0" cy="150.7" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="570.0" cy="165.0" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="570.0" cy="176.1" r="4" class="dgm-accent-2 dgm-fill"/>
<circle cx="570.0" cy="185.0" r="4" class="dgm-accent-2 dgm-fill"/>
</svg>
<figcaption><b>One ranking, two curves.</b> Both come from the ten scored examples in the table above. Dashed lines are random guessing: the diagonal for ROC, and a flat line at the positive rate (here 0.4) for PR.</figcaption>
</figure>

The area under either comes from the trapezoid rule. For PR,

$$
\text{AUC} = \frac{1}{2}\sum_{k=1}^{n}(P_k + P_{k-1})(R_k - R_{k-1}).
$$

ROC area has a second meaning that makes it easy to check. It is the chance that a
random positive outranks a random negative. There are $4 \times 6 = 24$ such pairs, and
the four positives beat 6, 6, 5 and 4 negatives. That is $21/24 = 0.875$, matching the
plot.

Notice too that recall never falls as the cutoff loosens, while precision zigzags. It
went *up* from rank 3 to rank 4. "Raising the threshold raises precision" is a tendency
and not a law.

## Which Curve to Believe

Back to the million transactions.

| | ROC view | Precision–recall view |
|---|---|---|
| Fraud caught | TPR = 0.90 | Recall = 0.90 |
| False alarms | FPR = 1,000 / 999,900 ≈ 0.001 | Precision = 90 / 1,090 ≈ 0.08 |
| Verdict | Nearly perfect | 92% of alerts are wrong |

Both use recall. They differ in how they count the same 1,000 false alarms. ROC divides
by all the negatives, and with nearly a million of them almost any number looks small.
Precision divides by the alarms raised, which is the pile someone must work through.

- **Rare positives you care about**, such as fraud, screening or search results: use PR.
- **Balanced classes, or a class mix that may shift after release**: use ROC. TPR and
  FPR are each computed inside one class, so changing the mix leaves them alone.

The baselines differ as well. Random guessing always gives a ROC area of 0.5. For PR it
gives the fraction of positives, which is 0.0001 here. A PR area of 0.30 on this data
would be thousands of times better than chance, so never quote one without the prior.

## More Than Two Classes

Accuracy works unchanged for ten classes, but it hides which ones are failing. The
**confusion matrix** puts true classes in rows and predictions in columns. Read along
a row for where a class's examples went, and down a column for what gets mistaken for it.
A handwritten-digit model that confuses 3 with 8 needs a different remedy from one
that fails evenly.

```python
from sklearn.metrics import (confusion_matrix, accuracy_score, roc_auc_score,
                             precision_recall_curve, auc,
                             root_mean_squared_error)

confusion_matrix(y_true, y_pred)                 # rows are the truth
roc_auc_score(y_true, scores)                    # scores, not labels
p, r, thresholds = precision_recall_curve(y_true, scores)
auc(r, p)                                        # trapezoid rule
```

## Why It Matters

A metric is a statement about which mistakes cost what, and every metric makes one
whether or not you meant it. Decide who pays for a miss and who pays for a false alarm,
then choose. None of these numbers, though, tells you whether errors fall evenly across
groups of people. A model with excellent overall recall can have poor recall for one
group, and only computing the metric separately for each will show it.
