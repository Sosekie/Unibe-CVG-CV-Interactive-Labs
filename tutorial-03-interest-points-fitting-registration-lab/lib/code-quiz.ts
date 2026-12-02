import type { QuizTask } from '@/components/code-quiz';

export const quizTasks = [
  {
    title: "Fill in the intercept column",
    instructions: "Build the design matrix for fitting y = mx + b. Each sample should contribute one row with two entries.",
    startingLine: "    pass  # TODO: build row [x, 1] for each sample",
    solution: "    return np.column_stack([x, np.ones_like(x)])",
    startingCode: [
      "import numpy as np",
      "",
      "def design_matrix(x):",
      "    pass  # TODO: build row [x, 1] for each sample",
      "",
      "print(design_matrix(np.array([0, 2, 4])))",
    ].join('\n'),
    check: [
      "np.testing.assert_array_equal(design_matrix(np.array([0, 2, 4])), [[0, 1], [2, 1], [4, 1]])",
      "np.testing.assert_array_equal(design_matrix(np.array([-2, 8])), [[-2, 1], [8, 1]])",
    ].join('\n'),
    hint: "Stack the x values and a column of ones side by side.",
  },
  {
    title: "Fix the normal equations",
    instructions: "A has one row per sample and two columns. Change the solve to use the normal equations for the slope and intercept.",
    startingLine: "    return np.linalg.solve(A, y)",
    solution: "    return np.linalg.solve(A.T @ A, A.T @ y)",
    startingCode: [
      "import numpy as np",
      "",
      "def fit_line(A, y):",
      "    return np.linalg.solve(A, y)",
      "",
      "A = np.array([[0, 1], [2, 1], [4, 1]])",
      "y = np.array([-7, -1, 5])",
      "print(fit_line(A, y))",
    ].join('\n'),
    check: [
      "np.testing.assert_allclose(fit_line(A, y), [3, -7])",
      "A = np.array([[0., 1.], [1., 1.], [2., 1.], [3., 1.]])",
      "y = np.array([1., 2., 1., 4.])",
      "np.testing.assert_allclose(fit_line(A, y), [0.8, 0.8])",
    ].join('\n'),
    hint: "Multiply both sides on the left by A.T before calling the square-system solver.",
  },
  {
    title: "Fix the inlier threshold",
    instructions: "Mark points as inliers when their absolute vertical residual is at most the threshold, including points exactly on it.",
    startingLine: "    return np.abs(residuals) >= threshold",
    solution: "    return np.abs(residuals) <= threshold",
    startingCode: [
      "import numpy as np",
      "",
      "def inlier_mask(residuals, threshold):",
      "    return np.abs(residuals) >= threshold",
      "",
      "residuals = np.array([-2., -0.5, 0., 0.5, 2.])",
      "print(inlier_mask(residuals, 0.5))",
    ].join('\n'),
    check: [
      "np.testing.assert_array_equal(inlier_mask(residuals, .5), [False, True, True, True, False])",
      "np.testing.assert_array_equal(inlier_mask(residuals, 0), [False, False, True, False, False])",
    ].join('\n'),
    hint: "Compare absolute residuals with a less-than-or-equal condition.",
  },
] satisfies readonly QuizTask[];
