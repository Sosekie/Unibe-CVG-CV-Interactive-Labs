import numpy as np

x = np.linspace(0, 4, 25)                     # samples across the worksheet range
worksheet = 3 * x - 7                         # exact worksheet line
y = worksheet + 0.25 * np.sin(3 * x)           # repeatable measurement noise
y[[3, 20]] += [7, 5]                           # add two large outliers
A = np.column_stack([x, np.ones_like(x)])
slope, intercept = np.linalg.lstsq(A, y, rcond=None)[0]  # minimise vertical error
prediction = slope * x + intercept
fit_plot = np.column_stack([x, y, prediction, worksheet])
print(f"Fitted slope = {slope:.3f}, intercept = {intercept:.3f}")
