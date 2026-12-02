import numpy as np

f = 35                                      # focal length in millimetres
fx, fy = f * 1200 / 36, f * 800 / 24         # convert to reference pixels
K = np.array([[fx, 0, 600], [0, fy, 400], [0, 0, 1]])
R = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]], dtype=float)  # rotate about the optical axis
t = np.array([0., 0., 900.])                    # place the front face at depth 900
grid = np.stack(np.meshgrid([-85., 85.], [-85., 85.], [0., 170.], indexing="ij"))
points = np.reshape(grid, (3, -1)).T         # eight corners, one per row
world_h = np.column_stack([points, np.ones(len(points))])
P = K @ np.column_stack([R, t])              # camera projection matrix
image_h = world_h @ P.T                     # homogeneous image points
pixels = image_h[:, :2] / image_h[:, 2:3]    # divide both coordinates by depth
heights = np.abs(pixels[[4, 5], 1] - pixels[[0, 1], 1])
print("Near and far edge heights in px:", np.round(heights, 2))
