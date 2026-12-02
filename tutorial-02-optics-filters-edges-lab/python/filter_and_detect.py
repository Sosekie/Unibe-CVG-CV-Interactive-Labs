import numpy as np
from numpy.lib.stride_tricks import sliding_window_view

signal = np.array([64., 192., 64.])                  # middle row of the worksheet
kernel = np.array([0.25, 0.5, 0.25])               # worksheet horizontal kernel
filtered = np.convolve(signal, kernel, mode="same")  # one zero at each end
print("Filtered worksheet row:", filtered)

image = np.broadcast_to(np.arange(32) >= 16, (32, 32)).astype(float)
image[7, 7] = 1                                   # salt noise on the dark side
image[23, 23] = 0                                 # pepper noise on the bright side
gaussian = np.outer([1, 2, 1], [1, 2, 1]) / 16     # normalised 3 by 3 Gaussian
windows = sliding_window_view(np.pad(image, 1, mode="edge"), (3, 3))
smoothed = np.sum(windows * gaussian, axis=(-2, -1))
sobel_x = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]) / 8
windows = sliding_window_view(np.pad(smoothed, 1, mode="edge"), (3, 3))
gx = np.sum(windows * sobel_x, axis=(-2, -1))     # rightward derivative
gy = np.sum(windows * sobel_x.T, axis=(-2, -1))   # downward derivative
magnitude = np.hypot(gx, gy)
print("Peak Sobel magnitude:", round(magnitude.max(), 3))
