import type { QuizTask } from '@/components/code-quiz';

export const quizTasks = [
  {
    title: "Fill in the perspective divide",
    instructions: "Complete the function so it converts homogeneous image coordinates into two pixel coordinates.",
    startingLine: "    pass  # TODO: divide by depth",
    solution: "    return image_h[:, :2] / image_h[:, 2:3]",
    startingCode: [
      "import numpy as np",
      "",
      "def to_pixels(image_h):",
      "    pass  # TODO: divide by depth",
      "",
      "image_h = np.array([[200., 100., 2.], [300., 900., 3.]])",
      "print(to_pixels(image_h))",
    ].join('\n'),
    check: [
      "np.testing.assert_allclose(to_pixels(image_h), [[100, 50], [100, 300]])",
      "np.testing.assert_allclose(to_pixels(np.array([[0, -24, 4]])), [[0, -6]])",
    ].join('\n'),
    hint: "Divide both coordinates in each row by that row’s third coordinate.",
  },
  {
    title: "Fix the vertical principal point",
    instructions: "The intrinsic matrix uses image coordinates in pixels. Fix the entry that keeps the optical axis at (cx, cy).",
    startingLine: "    return np.array([[fx, 0, cx], [0, fy, cx], [0, 0, 1]])",
    solution: "    return np.array([[fx, 0, cx], [0, fy, cy], [0, 0, 1]])",
    startingCode: [
      "import numpy as np",
      "",
      "def intrinsic_matrix(fx, fy, cx, cy):",
      "    return np.array([[fx, 0, cx], [0, fy, cx], [0, 0, 1]])",
      "",
      "print(intrinsic_matrix(1000, 900, 600, 400))",
    ].join('\n'),
    check: [
      "K = intrinsic_matrix(1000, 900, 600, 400)",
      "np.testing.assert_allclose(K @ [0, 0, 1], [600, 400, 1])",
      "np.testing.assert_allclose(intrinsic_matrix(4, 3, 2, 1) @ [1, 2, 1], [6, 7, 1])",
    ].join('\n'),
    hint: "The row that computes v uses the vertical principal point cy.",
  },
  {
    title: "Fix the world-to-camera transform",
    instructions: "The translation t is expressed in the camera frame. Fix the order of the rotation and translation.",
    startingLine: "    return (points + t) @ R.T",
    solution: "    return points @ R.T + t",
    startingCode: [
      "import numpy as np",
      "",
      "def world_to_camera(points, R, t):",
      "    return (points + t) @ R.T",
      "",
      "points = np.array([[1, 2, 5], [0, -1, 2]])",
      "R = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]])",
      "t = np.array([2, 3, 4])",
      "print(world_to_camera(points, R, t))",
    ].join('\n'),
    check: [
      "np.testing.assert_allclose(world_to_camera(points, R, t), [[0, 4, 9], [3, 3, 6]])",
      "np.testing.assert_allclose(world_to_camera(np.zeros((1, 3)), R, t), [t])",
    ].join('\n'),
    hint: "Rotate the world coordinates first, then add the camera-frame translation.",
  },
] satisfies readonly QuizTask[];
