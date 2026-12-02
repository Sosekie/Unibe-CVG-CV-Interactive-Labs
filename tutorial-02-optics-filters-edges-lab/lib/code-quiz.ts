import type { QuizTask } from '@/components/code-quiz';

export const quizTasks = [
  {
    title: "Fix the kernel direction",
    instructions: "The code currently correlates the signal and kernel. Change the last line of the function to perform same-size convolution.",
    startingLine: "    return np.correlate(padded, kernel, mode=\"valid\")",
    solution: "    return np.correlate(padded, kernel[::-1], mode=\"valid\")",
    startingCode: [
      "import numpy as np",
      "",
      "def filter_row(signal, kernel):",
      "    padded = np.pad(signal, len(kernel) // 2)",
      "    return np.correlate(padded, kernel, mode=\"valid\")",
      "",
      "print(filter_row([10, 20, 30], [1, 0, 0]))",
    ].join('\n'),
    check: [
      "np.testing.assert_allclose(filter_row([10, 20, 30], [1, 0, 0]), [20, 30, 0])",
      "np.testing.assert_allclose(filter_row([64, 192, 64], [.25, .5, .25]), [80, 128, 80])",
    ].join('\n'),
    hint: "Reverse the 1D kernel before passing it to np.correlate.",
  },
  {
    title: "Fix the padding width",
    instructions: "For an odd-length kernel, retain one valid filtered sample per input position. Fix how many zeros go on each side.",
    startingLine: "    padded = np.pad(signal, len(kernel))",
    solution: "    padded = np.pad(signal, len(kernel) // 2)",
    startingCode: [
      "import numpy as np",
      "",
      "def filter_row(signal, kernel):",
      "    padded = np.pad(signal, len(kernel))",
      "    return np.convolve(padded, kernel, mode=\"valid\")",
      "",
      "print(filter_row([64, 192, 64], [.25, .5, .25]))",
    ].join('\n'),
    check: [
      "np.testing.assert_allclose(filter_row([64, 192, 64], [.25, .5, .25]), [80, 128, 80])",
      "np.testing.assert_allclose(filter_row([0, 0, 1, 0, 0], [1, 2, 3, 2, 1]), [1, 2, 3, 2, 1])",
    ].join('\n'),
    hint: "Use the kernel’s radius as the zero padding on both sides.",
  },
  {
    title: "Fill in the Gaussian normalisation",
    instructions: "Return the weight array with the same shape and a unit sum so a constant region keeps its brightness.",
    startingLine: "    pass  # TODO: normalise the weights",
    solution: "    return weights / weights.sum()",
    startingCode: [
      "import numpy as np",
      "",
      "def normalise(weights):",
      "    pass  # TODO: normalise the weights",
      "",
      "weights = np.outer([1, 2, 1], [1, 2, 1])",
      "print(normalise(weights))",
    ].join('\n'),
    check: [
      "np.testing.assert_allclose(normalise(weights), weights / 16)",
      "other = np.array([[1, 3], [2, 2]])",
      "np.testing.assert_allclose(normalise(other), other / 8)",
    ].join('\n'),
    hint: "Divide every coefficient by the sum of all coefficients.",
  },
] satisfies readonly QuizTask[];
