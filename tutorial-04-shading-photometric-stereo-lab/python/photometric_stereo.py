import numpy as np

s1 = np.array([0., 0., 1.])                  # light from straight above
s2 = np.array([1, 0, 1]) / np.sqrt(2)     # light tilted towards +x
s3 = np.array([0, 1, 1]) / np.sqrt(2)     # light tilted towards +y
S = np.stack([s1, s2, s3])                # one light direction per row
I = np.array([1/5, 3*np.sqrt(2)/10, 3*np.sqrt(2)/10])  # measured brightness

g = np.linalg.solve(S, I)                 # solve S g = I, where g = rho * n
rho = np.linalg.norm(g)                   # albedo: the length of g
n = g / rho                               # unit normal: the direction of g
print("rho =", round(rho, 3))
print("n =", np.round(n, 3))
