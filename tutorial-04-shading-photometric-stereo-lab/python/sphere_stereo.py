import numpy as np

axis = np.linspace(-0.55, 0.55, 32)          # sample the shadow-free patch
x, y = np.meshgrid(axis, axis[::-1])         # positive y points up
z = np.sqrt(1 - x**2 - y**2)                 # front of the unit sphere
S = np.array([[0, 0, 1], [1, 0, 1], [0, 1, 1]], dtype=float)  # worksheet light directions
S = S / np.linalg.norm(S, axis=1, keepdims=True)  # make each light a unit vector
albedo = 0.6 - 0.2 * (x > 0)                  # two surface reflectances
normals = np.stack([x, y, z], axis=-1)
I1, I2, I3 = (albedo[..., None] * (normals @ S.T)).transpose(2, 0, 1)
I = np.stack([I1.ravel(), I2.ravel(), I3.ravel()])  # one pixel per column
g = np.linalg.solve(S, I).T.reshape(normals.shape)
rho = np.linalg.norm(g, axis=-1)                 # albedo at each pixel
normal_rgb = (g / rho[..., None] + 1) / 2        # map [-1, 1] to RGB [0, 1]
print("Recovered albedos:", np.unique(np.round(rho, 3)))
