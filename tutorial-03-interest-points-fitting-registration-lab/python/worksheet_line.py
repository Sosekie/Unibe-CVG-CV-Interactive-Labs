import numpy as np

x = np.array([0., 2., 4.])                 # worksheet horizontal coordinates
y = np.array([-7., -1., 5.])               # worksheet vertical coordinates
A = np.column_stack([x, np.ones(3)])    # columns for slope and intercept
normal_matrix = A.T @ A
right_hand_side = A.T @ y
slope, intercept = np.linalg.solve(normal_matrix, right_hand_side)
prediction = slope * x + intercept
fit_plot = np.column_stack([x, y, prediction])
print(f"y = {slope:g}x {intercept:+g}")
print("Squared residual sum:", round(np.sum((y - prediction)**2), 3))
