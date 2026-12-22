---
type: cards
id: co3133-cards
title: CO3133 – Kiến thức cần nhớ
course: CO3133
---

## Nền tảng

### Chọn activation + loss thế nào cho đúng?
Hỏi: mỗi mẫu có một nhãn hay nhiều nhãn, và output là class hay số thực?
- Binary: Sigmoid + BCE
- Multi-class (đúng 1 nhãn): Softmax + CE
- Multi-label (nhiều nhãn cùng lúc): Sigmoid từng lớp + BCE, y là multi-hot
- Regression: không activation + MSE / MAE / Huber
Bẫy: multi-label mà dùng softmax là sai, vì softmax bắt các lớp giành nhau tổng = 1.
keywords: sigmoid, softmax, BCE, cross-entropy, multi-hot

### Logits là gì? Vì sao không softmax trước CrossEntropyLoss?
Logits là điểm số thô, chưa qua activation. Trong PyTorch, CrossEntropyLoss đã gồm softmax và BCEWithLogitsLoss đã gồm sigmoid, nên model trả thẳng logits.
- Softmax hai lần: đoán đúng rất chắc mà loss vẫn lớn, gradient sai, học chậm
- Keras mặc định ngược lại: loss nhận xác suất, trừ khi đặt from_logits=True
Bẫy: đề cho code PyTorch có softmax ở lớp cuối rồi đưa vào CrossEntropyLoss, đó chính là lỗi.
keywords: logits, CrossEntropyLoss, BCEWithLogitsLoss, from_logits

### Cross-entropy tính nhanh ra sao?
Với one-hot label, CE = −ln(p của lớp đúng). Xác suất các lớp khác không cần nhìn.
- p = 0.9 → 0.105; 0.8 → 0.223; 0.6 → 0.511; 0.5 → 0.693; 0.1 → 2.303; 0.05 → 2.996
- BCE: y = 1 thì −ln p; y = 0 thì −ln(1 − p)
Bẫy: BCE với y = 0 và p = 0.7 là −ln 0.3 = 1.204, không phải −ln 0.7.
keywords: negative log-likelihood, one-hot, confident but wrong

### MSE, MAE, Huber khác nhau chỗ nào?
- MSE: trung bình e², phạt nặng lỗi lớn nên nhạy với outlier
- MAE: trung bình |e|, bền với outlier hơn, không khả vi tại 0
- Huber: ½e² khi |e| ≤ δ, ngược lại δ(|e| − ½δ); gần 0 giống MSE, ra xa giống MAE
- RMSE = √MSE, cùng đơn vị với y
keywords: outlier, residual, quadratic, linear penalty

### R² nói gì?
R² = 1 − SSE/SST. Nó so model với việc lúc nào cũng đoán giá trị trung bình.
- 1: hoàn hảo
- 0: chỉ ngang đoán trung bình
- Âm: tệ hơn đoán trung bình
Bẫy: R² không bị chặn dưới bởi 0, đừng loại đáp án có R² âm.
keywords: coefficient of determination, SSE, SST, baseline

### Label smoothing làm gì với nhãn?
Thay one-hot cứng bằng nhãn mềm để model bớt overconfident.
- Lớp đúng: 1 − ε
- Mỗi lớp khác: ε/(K − 1)
- Ví dụ ε = 0.1, K = 5: lớp đúng 0.9, mỗi lớp còn lại 0.025
Bẫy: một số thư viện chia ε cho K thay vì K − 1. Theo slide của môn thì là K − 1.
keywords: soft label, overconfidence, ε, regularization

### Focal loss giải quyết chuyện gì?
FL = −α(1 − p)^γ · log p, với p là xác suất của lớp đúng. Mẫu dễ (p cao) bị nhân hệ số rất nhỏ, nên model tập trung vào mẫu khó.
- γ = 0 và α = 1: trở về CE
- p = 0.9, γ = 2: hệ số chỉ 0.01
Dùng khi class imbalance, hoặc background chiếm đa số.
keywords: hard examples, γ focusing, α balance, class imbalance

### Precision, Recall, F1
- Precision = TP/(TP + FP): trong số đã báo positive, bao nhiêu cái đúng
- Recall = TP/(TP + FN): trong số positive thật, bắt được bao nhiêu
- F1 = 2PR/(P + R) = 2TP/(2TP + FP + FN)
Ví dụ TP 30, FP 10, FN 20: P = 0.75, R = 0.6, F1 ≈ 0.667.
Bẫy: bỏ sót nguy hiểm (bệnh) thì ưu tiên recall; báo nhầm tốn kém (spam) thì ưu tiên precision.
keywords: TP, FP, FN, false alarm, miss

### Tăng threshold thì precision và recall đổi sao?
Threshold cao hơn nghĩa là chỉ báo positive khi rất chắc.
- Precision thường tăng
- Recall giảm hoặc giữ nguyên, không thể tăng
Bẫy: precision chỉ "thường" tăng, không phải luôn luôn. Recall thì chắc chắn không tăng.
keywords: threshold τ, precision-recall trade-off, PR curve

### Macro-F1 và Micro-F1
- Macro: tính F1 từng lớp rồi lấy trung bình đều, nên lớp hiếm có tiếng nói ngang lớp đông
- Weighted: trung bình có trọng số theo số mẫu
- Micro: gộp hết TP, FP, FN rồi mới tính
Multi-class một nhãn thì micro-F1 = accuracy.
Bẫy: khi tính macro, bỏ qua số mẫu của từng lớp dù đề có cho.
keywords: macro, micro, weighted, per-class

### Class imbalance: vì sao accuracy đánh lừa?
95% mẫu là lớp 0 thì đoán toàn lớp 0 cũng được accuracy 95%, trong khi recall của lớp hiếm bằng 0.
- Metric nên dùng: macro-F1, recall từng lớp, PR-AUC
- Cách chữa: oversample lớp hiếm, class weights, focal loss, chỉnh threshold
- ROC-AUC đo khả năng xếp hạng: xác suất một positive có score cao hơn một negative
keywords: PR-AUC, ROC-AUC, oversampling, class weights

### Train / Validation / Test và data leakage
- Train: học parameters
- Validation: chọn hyperparameters, early stopping, chọn checkpoint
- Test: đánh giá cuối, chỉ dùng một lần
Leakage là thông tin của test lọt vào lúc train. Mean/std để normalize phải tính chỉ trên train.
Bẫy: normalize hoặc augment trước rồi mới split đều là leakage. Dữ liệu time series phải split theo thời gian, không shuffle.
keywords: data leakage, stratified split, temporal split, k-fold

### Bias – Variance, Underfit – Overfit
Expected error = Bias² + Variance + Noise (phần không giảm được).
- Underfit = high bias: train và val error đều cao → model mạnh hơn, train lâu hơn
- Overfit = high variance: train thấp, val cao → thêm data, augmentation, dropout, weight decay, early stopping
Tăng capacity thường làm bias giảm, variance tăng.
keywords: capacity, generalization, irreducible noise

### Vì sao MLP cần activation phi tuyến?
Chồng nhiều lớp FC mà không có activation thì vẫn chỉ bằng một lớp FC, tức là vẫn tuyến tính.
- FC từ N vào M ra: params = M·N + M
- MLP = feature transformer (FC + activation) + một linear head
- Linear, logistic và softmax regression đều có decision boundary tuyến tính
Bẫy: logistic regression có sigmoid nhưng decision boundary vẫn là hyperplane.
keywords: nonlinearity, hyperplane, universal approximation, linear head

## Huấn luyện

### Epoch, iteration, batch
- Batch size B: số mẫu cho một lần update
- Iteration: một lần update trên một mini-batch
- Epoch: đi hết tập train một lượt
Số iteration mỗi epoch = ⌈N/B⌉, hoặc ⌊N/B⌋ nếu drop_last=True. Ví dụ N = 1000, B = 64: 16, hoặc 15 khi drop_last.
Bẫy: một slide mở đầu ghi epochs là "number of training iterations". Định nghĩa chuẩn (và ở slide training) là số lượt qua toàn bộ dữ liệu.
keywords: mini-batch, step, drop_last

### Thứ tự một training step trong PyTorch
- optimizer.zero_grad()
- logits = model(x), tức là forward
- loss = criterion(logits, y)
- loss.backward() để tính gradient
- optimizer.step() để update
Bẫy: PyTorch cộng dồn gradient, nên quên zero_grad là gradient cũ còn dính vào. zero_grad đặt ở đầu vòng hoặc sau step đều được, miễn là không nằm giữa backward và step.
keywords: zero_grad, forward, backward, step

### Backprop: nhân dọc đường, cộng qua nhánh
Chain rule: trên một đường thì nhân các local derivative; nhiều đường cùng tới một biến thì cộng lại.
- Node cộng: chuyển nguyên gradient
- Node nhân m = w·u: đổi chỗ, ∂m/∂w = u và ∂m/∂u = w
Ví dụ y = w·t² + b, t = x₁ + x₂, w = 3, x₁ = x₂ = 1: ∂y/∂x₁ = w·2t = 12.
keywords: chain rule, computational graph, local derivative

### Slide 02_09 trang 23 ghi nhầm gì?
Đồ thị: t = x₁ + x₂, y = w·F(t) + G(t) + b. Vì x₁ và x₂ đi vào t như nhau nên:
- ∂y/∂x₁ = ∂y/∂x₂ = w·F′(t) + G′(t)
- ∂y/∂w = F(t); ∂y/∂b = 1
Bẫy: slide ghi ∂y/∂x₂ = F′(t) + G′(t), thiếu thừa số w. Đáp án đúng phải có w.
keywords: w·F′(t) + G′(t), backward, sum of paths

### Momentum
v ← μv + g, rồi θ ← θ − ηv. Nó tích luỹ hướng đi cũ nên bớt dao động và chạy nhanh hơn dọc thung lũng.
- Ví dụ μ = 0.9, η = 0.1, g = 1 hai bước, bắt đầu từ 0: v = 1 rồi 1.9; θ = −0.1 rồi −0.29
- NAG: tính gradient tại điểm nhìn trước (lookahead)
Bẫy: θ sau bước 2 cộng dồn cả hai bước, không phải chỉ −0.19.
keywords: velocity, μ = 0.9, Nesterov, lookahead

### AdaGrad và RMSProp
Cả hai chia learning rate theo độ lớn gradient của từng parameter.
- AdaGrad: cộng dồn g² mãi, nên effective lr chỉ có giảm; hợp với sparse data
- RMSProp: dùng trung bình trượt của g², nên chữa được việc lr tắt dần
keywords: per-parameter lr, accumulated g², moving average, sparse

### Adam và bias correction
Adam = Momentum (m) + RMSProp (v) + bias correction.
- m̂ = m/(1 − β₁ᵗ), v̂ = v/(1 − β₂ᵗ); θ ← θ − η·m̂/(√v̂ + ε)
- Mặc định β₁ = 0.9, β₂ = 0.999
Vì m, v khởi tạo bằng 0 nên lúc đầu bị kéo về 0; chia như trên để sửa.
Bẫy: ở bước đầu, Adam đi khoảng đúng bằng lr, gần như không phụ thuộc gradient to hay nhỏ.
keywords: first moment, second moment, bias correction, adaptive

### AdamW khác Adam + L2 chỗ nào?
AdamW tách weight decay ra khỏi gradient: θ ← (1 − ηλ)θ − bước Adam. Còn L2 trong loss thì đi qua m, v nên bị chia theo √v̂.
- Là default cho Transformer
- Gradient luôn bằng 0 thì weight vẫn co lại: 1.0 → 1 − 0.1·0.01 = 0.999
keywords: decoupled weight decay, λ, Transformer default

### L2, L1 và dropout
- L2: kéo weight nhỏ đều lại, ít khi về đúng 0
- L1: đẩy nhiều weight về đúng 0, tạo sparsity, giống feature selection
- Dropout: tắt ngẫu nhiên activation khi train, tránh phụ thuộc vào vài neuron
- Early stopping: dừng khi val không cải thiện sau một số epoch (patience)
keywords: weight decay, sparsity, regularization, patience

### Vanishing và exploding gradient
- Vanishing (về 0): ReLU, He init, residual, normalization, LSTM/GRU
- Exploding (vọt lên, loss NaN): gradient clipping, giảm lr
Sigmoid có đạo hàm tối đa 0.25, nên qua 4 lớp chỉ còn tối đa 0.25⁴ ≈ 0.0039.
Bẫy: clipping chỉ chữa exploding, không chữa vanishing.
keywords: clipping, saturation, residual, NaN

### So sánh activation
- Sigmoid: (0, 1), σ′ = σ(1 − σ) ≤ 0.25, bão hoà
- Tanh: (−1, 1), zero-centered, đạo hàm 1 − tanh² ≤ 1, vẫn bão hoà
- ReLU: max(0, z), nhanh, nhưng có thể dead neuron khi z < 0
- Leaky ReLU: giữ độ dốc nhỏ ở phía âm để tránh dead neuron
- SiLU/Swish: z·σ(z), mượt, hay gặp ở model mới
keywords: ReLU, dead neuron, zero-centered, SiLU

### Khởi tạo weight: Xavier hay He?
- Xavier (Glorot): sigmoid, tanh
- He (Kaiming): ReLU và các biến thể
Khởi tạo mọi weight bằng nhau thì các neuron cùng lớp nhận gradient giống nhau và học y hệt nhau.
Bẫy: lỗi khởi tạo giống nhau gọi là không phá được symmetry. Bias bằng 0 thì vẫn ổn.
keywords: Xavier, He, symmetry breaking, variance

### Learning rate schedule, warmup, batch size
- lr quá lớn: diverge; quá nhỏ: chậm
- Warmup: tăng lr dần ở đầu để tránh update phá model
- Cosine decay: giảm lr mượt về cuối
- Tăng batch k lần thì thường tăng lr k lần (linear scaling rule, chỉ là heuristic)
Batch nhỏ thì gradient nhiễu hơn nhưng thường generalize tốt; batch lớn thì mượt và nhanh hơn.
keywords: warmup, cosine, linear scaling, step decay

## CNN

### Vì sao dùng convolution cho ảnh?
- Locality: pixel gần nhau liên quan nhau
- Weight sharing: một kernel trượt khắp ảnh nên ít parameters
- Translation equivariance: input dịch thì feature map dịch theo
Mỗi filter nhìn hết input channels và tạo ra một output channel.
Bẫy: conv là equivariant (dịch theo). Invariant (dịch mà output không đổi) là chuyện khác, thường nhờ pooling mà gần đạt được.
keywords: locality, weight sharing, equivariance, inductive bias

### Output size của Conv2d và Pooling
H_out = ⌊(H + 2p − d(k − 1) − 1)/s⌋ + 1. Khi d = 1: ⌊(H + 2p − k)/s⌋ + 1.
- H 64, k 5, s 2, p 2 → 32
- H 32, k 3, s 2, p 0 → 15
- H 32, MaxPool k 2 s 2 → 16
Bẫy: đừng quên làm tròn xuống trước rồi mới +1.
keywords: kernel, stride, padding, floor

### Giữ nguyên H×W thì padding bao nhiêu?
Với s = 1 và k lẻ: p = d(k − 1)/2.
- k = 3, d = 1 → p = 1
- k = 5, d = 1 → p = 2
- k = 3, d = 4 → p = 4
Mẹo: k = 3 thì p = d.
keywords: same padding, dilation, k = 3

### Đếm parameters của Conv2d
Params = C_out · C_in · k² + C_out (phần cộng cuối là bias).
- Conv(3→16, k3): 432 + 16 = 448
- Conv(16→32, k3): 4608 + 32 = 4640
- Conv(3→64, k7, bias=False): 9408
Bẫy: params không phụ thuộc H, W, stride, padding hay dilation. Ảnh to gấp đôi thì params của conv y nguyên.
keywords: filter, bias, C_in, C_out

### Receptive field tính thế nào?
Bắt đầu RF = 1, jump = 1. Mỗi lớp: RF += (k − 1)·d·jump, rồi jump *= s.
- Hai conv 3×3 (s1): 5; ba conv: 7
- Hai conv 3×3 đều s2: 7
- Conv 3×3 → MaxPool 2×2 s2 → Conv 3×3: 3 → 4 → 8
Bẫy: stride của chính lớp đó chưa ảnh hưởng RF của nó, chỉ ảnh hưởng các lớp sau.
keywords: receptive field, jump, stacked conv

### Vì sao VGG chồng nhiều conv 3×3?
Ba conv 3×3 có RF 7 như một conv 7×7, nhưng với C channels vào và ra (không bias):
- Ba lớp 3×3: 27C²
- Một lớp 7×7: 49C²
Được ít params hơn và thêm phi tuyến giữa các lớp.
Bẫy: VGG nặng chủ yếu do phần FC classifier, dù conv của nó nhỏ.
keywords: VGG, 27C² vs 49C², nonlinearity

### Conv 1×1 (pointwise) để làm gì?
Trộn thông tin giữa các channels tại từng vị trí, thường để tăng hoặc giảm số channels.
- Không nhìn pixel hàng xóm, nên RF không tăng
- Giữ nguyên H×W khi s = 1
- Params vẫn có: C_in·C_out + C_out
keywords: pointwise, channel mixing, bottleneck

### Depthwise separable conv
Tách conv thường thành hai bước.
- Depthwise: mỗi channel một filter k×k, groups = C_in, không trộn channel
- Pointwise 1×1: trộn channel
- Params (không bias): C_in·k² + C_in·C_out; tỉ lệ so với conv thường ≈ 1/C_out + 1/k²
Ví dụ 64→128, k3: 576 + 8192 = 8768, so với 73728.
Bẫy: phần lớn chi phí nằm ở pointwise, không phải depthwise.
keywords: depthwise, pointwise, groups, MobileNet

### Dilated (atrous) conv
Giãn khoảng cách giữa các phần tử của kernel để nhìn rộng hơn mà không thêm params.
- k_eff = (k − 1)d + 1; k3 d2 thì phủ 5
- Với s = 1 và p đúng thì giữ nguyên H×W
- Nhược điểm: gridding, tức là bỏ sót pixel theo dạng lưới
Bẫy: k3 p1 mà đổi d từ 1 sang 2 thì output nhỏ đi 2 pixel (7 → 5), phải đổi p = 2.
keywords: dilation, atrous, effective kernel, gridding

### Transposed conv
Upsampling có học, hay gặp ở decoder của segmentation.
H_out = (H − 1)s − 2p + (k − 1) + output_padding + 1 (d = 1).
- 7, k3 s2 p1 op1 → 14
- 16, k4 s2 p1 → 32
Có thể gây checkerboard do overlap không đều, nhất là khi k không chia hết cho s. Cách chữa: bilinear/nearest upsample rồi conv.
Bẫy: tên "deconvolution" dễ hiểu nhầm; nó không phải phép nghịch đảo của conv.
keywords: ConvTranspose2d, upsampling, checkerboard, output_padding

## Norm và kiến trúc CNN

### BatchNorm, LayerNorm, InstanceNorm, GroupNorm
Công thức giống nhau, chỉ khác trục dùng để tính mean và variance, với X (B, C, H, W):
- BatchNorm: B, H, W cho mỗi channel
- LayerNorm: các chiều feature của từng mẫu
- InstanceNorm: H, W của từng mẫu, từng channel
- GroupNorm: H, W và một nhóm C/G channels của từng mẫu
Bẫy: chỉ BatchNorm trộn thông tin giữa các mẫu trong batch.
keywords: μ, σ, axes, γ, β

### Nên chọn norm nào?
- CNN, batch lớn: BatchNorm
- Batch nhỏ (detection, segmentation): GroupNorm
- Transformer: LayerNorm
- Style transfer: InstanceNorm
GroupNorm với G = 1 giống LayerNorm trên C, H, W; với G = C giống InstanceNorm.
keywords: small batch, GroupNorm, G = 1, G = C

### BatchNorm khi train và khi eval
- Train: dùng mean/var của mini-batch, đồng thời cập nhật running stats
- Eval: dùng running mean/var đã lưu, nên kết quả không phụ thuộc các mẫu khác
- Params học được: 2C (γ và β). BN(64) = 128
- Conv đứng ngay trước BN thường đặt bias=False vì β đã lo phần dịch
Bẫy: running mean/var không phải learnable parameters.
keywords: running stats, model.eval(), 2C, bias=False

### model.eval() khác torch.no_grad()
- model.eval(): đổi hành vi của BatchNorm và Dropout
- torch.no_grad(): không lưu graph để tính gradient, tiết kiệm memory
Khi validate thì dùng cả hai.
Bẫy: chỉ có no_grad thì dropout vẫn đang bật và BN vẫn dùng batch stats.
keywords: eval mode, no_grad, validation

### Inverted dropout
Khi train: tắt activation với xác suất p, phần giữ lại chia cho (1 − p) để expected value không đổi. Khi eval: không làm gì cả.
- p = 0.2, activation 4.0 được giữ → 4/0.8 = 5.0
- 0 parameters, không đổi shape
- Dropout2d tắt nguyên cả channel
Bẫy: p trong nn.Dropout(p) là xác suất tắt, không phải xác suất giữ.
keywords: 1/(1 − p), keep probability, identity at eval

### Pooling và Global Average Pooling
- MaxPool: giữ tín hiệu mạnh nhất; AvgPool: lấy trung bình
- Giảm H, W, giữ C, 0 parameters, train và eval như nhau
- GAP: (B, C, H, W) → (B, C), giúp bỏ bớt lớp FC to
Ví dụ (B, 128, 4, 4) flatten rồi Linear ra 10: 2048·10 + 10 = 20490 params. Nếu dùng GAP trước: 128·10 + 10 = 1290.
keywords: MaxPool, GAP, 0 params, downsampling

### Residual block (ResNet)
y = F(x) + x, nên block chỉ cần học phần dư F(x) = H(x) − x. Skip cho gradient một đường đi thẳng, nhờ vậy train được mạng rất sâu.
- Shape khác nhau (đổi channels hoặc stride): shortcut dùng conv 1×1 với stride tương ứng
Bẫy: ResNet cộng (add), DenseNet nối (concat).
keywords: skip connection, projection shortcut, identity

### Bottleneck và Inverted residual
- Bottleneck (ResNet-50+): 1×1 giảm → 3×3 → 1×1 tăng, tức là rộng – hẹp – rộng
- Inverted residual (MobileNetV2): 1×1 tăng → depthwise 3×3 → 1×1 giảm, tức là hẹp – rộng – hẹp
- 256→64→64→256 không bias: 16384 + 36864 + 16384 = 69632 weights
Bẫy: lớp 1×1 cuối của inverted residual là linear (không activation). Skip chỉ có khi stride = 1 và C_in = C_out.
keywords: expand, project, linear bottleneck, MobileNetV2

### SE block (Squeeze-and-Excitation)
Channel attention: học xem channel nào quan trọng rồi nhân trọng số vào.
GAP → FC giảm (C/r) → ReLU → FC tăng (C) → Sigmoid → nhân từng channel.
- Thêm khoảng 2C²/r params
- Không đổi shape
Bẫy: dùng sigmoid chứ không phải softmax, vì nhiều channel có thể cùng quan trọng.
keywords: squeeze, excitation, channel re-weighting, reduction ratio

### Mỗi kiến trúc CNN nhớ một ý
- VGG: chồng 3×3, đơn giản nhưng nặng
- Inception: nhiều nhánh kernel khác nhau, concat, multi-scale
- ResNet: residual, cộng
- DenseNet: mỗi lớp nhận mọi lớp trước, concat; C_out = C_in + L·g
- MobileNet: depthwise separable
- EfficientNet: compound scaling cả depth, width, resolution
- ConvNeXt: CNN thuần được hiện đại hoá, không có attention
Ví dụ DenseNet: 64 + 4·32 = 192 channels.
keywords: growth rate, compound scaling, multi-scale, concat

### Data augmentation đúng cách
- Chỉ random augment tập train; val và test dùng transform cố định
- Phải giữ đúng ý nghĩa của nhãn
- Detection/segmentation: crop, flip, rotate phải áp lên cả box và mask
- Resize mask chỉ dùng nearest
Bẫy: split trước rồi mới augment. Làm ngược lại thì bản sao của cùng ảnh nằm ở cả train và test.
keywords: geometric, photometric, MixUp, nearest, leakage

## RNN

### RNN cập nhật thế nào?
h_t = tanh(W_xh·x_t + W_hh·h_{t−1} + b). h_t là bản tóm tắt những gì đã đọc.
- Cùng một bộ weight cho mọi bước t
- Params: H·D + H² + H. Với D = 8, H = 16: 128 + 256 + 16 = 400
Bẫy: params không phụ thuộc độ dài chuỗi T.
keywords: hidden state, weight sharing across time, D, H

### BPTT và vì sao RNN khó nhớ xa
Backprop Through Time là trải RNN theo T bước rồi backprop, nên gradient bị nhân lặp lại nhiều lần.
- Hệ số < 1: vanish; ví dụ 0.9⁵⁰ ≈ 0.005
- Hệ số > 1: explode; ví dụ 1.1⁵⁰ ≈ 117
- Clipping cho exploding; LSTM/GRU cho vanishing
- Truncated BPTT: chỉ lùi một số bước để đỡ tốn
keywords: BPTT, unroll, vanishing, clipping

### LSTM: ba cổng và cell state
- c_t = f ⊙ c_{t−1} + i ⊙ g: quên bớt cái cũ + ghi thêm cái mới
- h_t = o ⊙ tanh(c_t): quyết định lộ ra bao nhiêu
- f, i, o dùng sigmoid; candidate g dùng tanh
Ví dụ c cũ 2.0, f 0.5, i 1.0, g 0.3 → c mới = 1.3.
Bẫy: ⊙ là nhân từng phần tử, không phải dot product.
keywords: forget gate, input gate, output gate, cell state

### Vì sao LSTM đỡ vanishing?
Cell state được cập nhật bằng phép cộng. Theo đường trực tiếp, ∂c_t/∂c_{t−1} ≈ f, nên khi f ≈ 1 thì gradient đi xa mà ít bị co.
Bẫy: chỉ là "giảm", không bảo đảm hết hẳn. LSTM vẫn có thể exploding, nên vẫn cần clipping.
keywords: additive path, f ≈ 1, long-range dependency

### GRU: z gần 1 nghĩa là gì?
Theo slide của môn: h_t = (1 − z) ⊙ h̃ + z ⊙ h_{t−1}.
- z ≈ 1: giữ cái cũ
- z ≈ 0: lấy candidate mới
- r ≈ 0: bỏ qua quá khứ khi tạo h̃
Ví dụ z 0.8, h cũ 1, h̃ −1 → 0.8 − 0.2 = 0.6.
Bẫy: có sách viết ngược vai trò của z. Luôn đọc công thức trong đề trước.
keywords: update gate, reset gate, no cell state

### Đếm params LSTM và GRU
Đặt base = H·D + H² + H.
- RNN ×1; GRU ×3 (2 cổng + candidate); LSTM ×4 (3 cổng + candidate)
- D 10, H 20: base 620, GRU 1860, LSTM 2480
Bẫy: PyTorch dùng hai bias nên đếm ra 640, 1920, 2560. Đề nói "one bias per gate" thì theo công thức slide.
keywords: ×3, ×4, bias, 4(HD + H² + H)

### Shape của RNN trong PyTorch
Với batch_first=True, input là (B, T, D):
- out: (B, T, H), hoặc (B, T, 2H) nếu bidirectional
- h_n, c_n: (số layer × số chiều, B, H)
- LSTM trả (out, (h_n, c_n)); GRU trả (out, h_n)
Bẫy: batch_first không đổi shape của h_n, B vẫn nằm ở giữa.
keywords: batch_first, bidirectional, num_layers, h_n

### Các dạng bài toán sequence
- Many-to-one: sentiment, phân loại cả câu
- Many-to-many đồng bộ: POS tagging, nhãn từng frame
- One-to-many: image captioning
- Many-to-many lệch độ dài: dịch máy, encoder–decoder
Teacher forcing: khi train decoder, input bước sau là token đúng, không phải token model vừa đoán.
Bẫy: bidirectional nhìn cả tương lai, nên không dùng để forecast hay sinh chữ từng bước.
keywords: seq2seq, teacher forcing, bidirectional, readout

## Transformer

### Scaled dot-product attention
Attention(Q, K, V) = softmax(QKᵀ/√d_k + M)·V
- Q: tôi tìm gì; K: tôi có gì để khớp; V: nội dung lấy ra
- Softmax theo từng hàng, mỗi hàng tổng = 1
- Output là trung bình có trọng số của các V
Ví dụ scores sau scale [0, ln 3] → weights [0.25, 0.75]; V = 4 và 8 → 7.
keywords: query, key, value, weighted average

### Vì sao chia cho √d_k?
Nếu các thành phần của q và k độc lập, mean 0, variance 1, thì q·k có variance ≈ d_k. Score quá lớn làm softmax gần thành one-hot và gradient rất nhỏ. Chia √d_k đưa variance về ≈ 1.
Bẫy: chia √d_k, không phải d_k. d_k là chiều mỗi head, không phải d_model.
keywords: variance, softmax saturation, scaling

### Causal mask và padding mask
Cộng −∞ vào các vị trí cấm trước softmax, để weight thành đúng 0 mà hàng vẫn có tổng 1.
- Causal: che j > i, còn lại tam giác dưới; token 3 nhìn token 1, 2, 3
- Padding: che các cột là token PAD
Bẫy: nhân 0/1 sau softmax là sai, vì hàng không còn tổng 1.
keywords: −∞, lower triangular, autoregressive, PAD

### Multi-head attention: shape
d_k = d_model/h. Mỗi head tự attention trên không gian nhỏ, sau đó concat rồi nhân W^O.
- Q, K, V: (B, h, n, d_k)
- Attention weights: (B, h, n, n)
- Output: (B, n, d_model)
Ví dụ X (4, 100, 512), 8 heads → weights (4, 8, 100, 100).
keywords: heads, d_k = d/h, concat, W^O

### Params của một encoder layer
Bỏ bias và LayerNorm:
- MHA: 4d² (W^Q, W^K, W^V, W^O)
- FFN: 2·d·d_ff, bằng 8d² khi d_ff = 4d
- Tổng ≈ 12d². Với d = 512, d_ff = 2048: 1,048,576 + 2,097,152 = 3,145,728
Bẫy: tăng số heads mà giữ d_model thì params không đổi.
keywords: 4d², 8d², 12d², heads

### Attention trộn gì, FFN trộn gì?
- Attention: trộn thông tin giữa các token (token mixing)
- FFN: xử lý từng token riêng, trộn channels (expand → activation → project)
- Residual: giúp gradient đi qua; LayerNorm: ổn định scale
Vì chỉ có attention là các token nói chuyện với nhau, bỏ attention đi thì mỗi token thành độc lập.
keywords: token mixing, channel mixing, FFN, residual

### Pre-norm và Post-norm
- Pre-norm: x + Sublayer(LN(x)), hay dùng ngày nay, dễ train khi sâu
- Post-norm: LN(x + Sublayer(x)), bản gốc 2017
Mẹo: nhìn LN nằm trong (trước sublayer) hay bọc ngoài phép cộng.
keywords: LayerNorm, pre-norm, post-norm, stability

### Self-attention và Cross-attention
- Self: Q, K, V cùng một nguồn
- Cross trong decoder: Q từ decoder, K và V từ encoder
- Weights (B, h, T_Q, T_KV); output có độ dài theo Q
Ví dụ target 10 token, source 25 token → mỗi head có ma trận 10×25, output dài 10.
Bẫy: output dài theo Q, không theo K/V.
keywords: encoder-decoder attention, Q from decoder

### Chi phí theo sequence length
- Attention: compute O(n²d), memory O(B·h·n²)
- FFN: O(n·d·d_ff)
- n gấp đôi: ma trận attention ×4
- ViT giảm patch size một nửa: số patch ×4, ma trận attention ×16
Bẫy: đừng lẫn n (số token) với cạnh của ảnh.
keywords: quadratic, O(n²), sequence length, memory

### Vì sao cần positional encoding?
Self-attention không có vị trí thì permutation-equivariant: xáo token thì output xáo theo y hệt. Model không biết thứ tự.
- Sinusoidal: sin/cos nhiều tần số, 0 params, cộng vào embedding
- Learned absolute: bảng n_max·d params, bị giới hạn độ dài tối đa
Bẫy: equivariant là output xáo theo, không phải output giữ nguyên.
keywords: permutation-equivariant, sinusoidal, learned PE

### RoPE và ALiBi
- RoPE: xoay Q và K theo vị trí, nên Q·K phụ thuộc khoảng cách tương đối; 0 params; hay gặp ở Llama
- ALiBi: thêm bias tuyến tính theo khoảng cách vào attention score, token càng xa càng bị trừ
Bẫy: RoPE không cộng vào embedding và không xoay V.
keywords: rotary, relative position, linear bias, Q and K

### BERT, GPT, T5
- BERT: encoder-only, hai chiều, pretrain MLM + NSP; hợp để hiểu, phân loại, NER
- GPT: decoder-only, causal, next-token prediction; hợp để sinh chữ
- T5: encoder–decoder, span corruption, mọi task thành text-to-text; hợp dịch, tóm tắt
Bẫy: BERT không hợp để sinh văn bản dài từ trái sang phải.
keywords: MLM, causal LM, text-to-text, encoder-only

### ViT đọc ảnh thế nào?
Cắt ảnh thành patch P×P, flatten, chiếu tuyến tính về d_model, thêm [CLS] và position embedding rồi đưa vào encoder.
- Số patch N = HW/P². Ảnh 224, P 16: 196, thêm [CLS] thành 197. Ảnh 256, P 16: 256 + 1 = 257
- Patch embedding tương đương Conv2d với k = s = P
- Ít inductive bias hơn CNN nên cần nhiều data hoặc pretrain
keywords: patch, CLS, inductive bias, 197

## SSL

### Self-supervised learning là gì?
Nhãn tự sinh từ chính dữ liệu, không cần người gán.
- Pretext task (che, xoay, ghép cặp) → encoder học representation
- Pretrain xong thì bỏ pretext head, giữ encoder cho downstream task
Bẫy: pretext accuracy cao không bảo đảm downstream tốt.
keywords: pretext task, downstream, representation, pseudo-label

### SimCLR và số negative
N ảnh → augment thành 2N view. Mỗi view có 1 positive (view kia của cùng ảnh) và 2N − 2 negative.
- N = 64 → 126; N = 256 → 510
- Cần batch lớn để có nhiều negative
- Downstream dùng h (trước projector), không dùng z
Bẫy: mẫu số của loss có 2N − 1 số hạng (cả positive), nhưng negative chỉ 2N − 2.
keywords: positive pair, 2N − 2, projector, augmentation

### NT-Xent / InfoNCE loss
ℓ = −log [ exp(sim(z_i, z_j)/τ) / Σ_{k≠i} exp(sim(z_i, z_k)/τ) ], sim là cosine similarity.
Bản chất là cross-entropy: chọn đúng positive giữa các ứng viên.
- τ nhỏ: tập trung vào hard negatives
- Mọi vector giống hệt nhau: loss = ln(2N − 1)
keywords: contrastive, temperature τ, cosine similarity

### Collapse là gì, ai chống bằng cách nào?
Collapse: encoder cho mọi ảnh cùng một vector, nên loss kéo gần lại dễ mà representation vô dụng.
- SimCLR, MoCo: negative (MoCo thêm queue + momentum encoder)
- BYOL, SimSiam: predictor + stop-gradient (BYOL thêm EMA)
- Barlow Twins, VICReg: ràng buộc correlation / variance
- DINO: centering + sharpening
keywords: collapse, stop-gradient, momentum encoder, centering

### DINO: teacher và student
Self-distillation không cần nhãn: student học khớp output của teacher.
- Teacher là EMA của student: θ_t ← m·θ_t + (1 − m)·θ_s, không backprop qua teacher
- Ví dụ m 0.9, θ_t 2.0, θ_s 1.0 → 1.9
- Multi-crop: teacher xem global crop, student xem cả global và local
keywords: EMA, self-distillation, multi-crop, sharpening

### MAE, MLM, I-JEPA: che rồi đoán gì?
- MLM (BERT): che token, đoán lại token, dùng context hai chiều
- MAE: che phần lớn patch, khôi phục pixel
- I-JEPA: đoán embedding của vùng bị che, không đoán pixel
- Denoising AE: vào ảnh nhiễu, đích là ảnh sạch
Bẫy: MAE đoán pixel, I-JEPA đoán embedding.
keywords: masked modeling, reconstruction, embedding prediction

### Linear probe và fine-tune
- Linear probe: freeze encoder, chỉ train một lớp tuyến tính; dùng để đo chất lượng representation
- Fine-tune: mở cả encoder, lr nhỏ; thường ra kết quả tốt hơn khi đủ nhãn
Augmentation quá yếu thì task quá dễ; quá mạnh thì mất ngữ nghĩa.
keywords: frozen encoder, linear probing, evaluation

## Segmentation

### Semantic, Instance, Panoptic
- Semantic: mỗi pixel một class, hai chiếc xe cạnh nhau vẫn chung nhãn
- Instance: tách từng vật thể riêng
- Panoptic: gộp things (đếm được) và stuff (trời, đường), mỗi pixel đúng một vùng, không chồng nhau
keywords: things, stuff, dense prediction, mask

### U-Net có những phần nào?
- Encoder: giảm H×W, tăng RF, biết "cái gì"
- Bottleneck: sâu nhất, nhiều context
- Decoder: upsample về độ phân giải cao
- Skip connection: đưa chi tiết từ encoder sang, biết "ở đâu", biên nét
- Head: conv 1×1, C → K channels
Bẫy: skip của U-Net là concat (ResNet mới là add). Head không phải decoder.
keywords: encoder-decoder, skip concat, localization, 1×1 head

### Dice và IoU
Đếm TP, FP, FN trước rồi mới thay số.
- IoU = TP/(TP + FP + FN)
- Dice = 2TP/(2TP + FP + FN) = 2·IoU/(1 + IoU)
Ví dụ TP 40, FP 10, FN 30: IoU 0.5, Dice ≈ 0.667. IoU 0.6 → Dice 0.75.
Bẫy: Dice luôn ≥ IoU. TN không nằm trong công thức nào ở trên.
keywords: overlap, Jaccard, F1, mIoU

### Panoptic Quality
PQ = SQ × RQ
- SQ = trung bình IoU của các cặp đã match
- RQ = TP/(TP + ½FP + ½FN)
Ví dụ 3 cặp IoU 0.9, 0.7, 0.8, thêm 1 FP, 1 FN: SQ 0.8, RQ 0.75, PQ 0.6.
Bẫy: SQ chỉ chia cho số TP, không tính FP và FN.
keywords: SQ, RQ, PQ, matching

### Pixel accuracy đánh lừa ra sao?
Foreground chỉ 5% pixel, model đoán toàn background: pixel accuracy 95% nhưng IoU và Dice của foreground bằng 0.
- mIoU: trung bình IoU đều theo từng class
- HD95: đo sai lệch biên, dùng percentile 95 để bớt nhạy outlier
keywords: background dominance, mIoU, HD95, boundary

### Loss cho segmentation
- CE theo pixel: ổn định, baseline
- Dice loss = 1 − Dice: tối ưu thẳng overlap, tốt cho foreground nhỏ, lúc đầu có thể kém ổn định
- Thường kết hợp: CE + λ·Dice
- Tversky: chỉnh riêng trọng số FP và FN; sót tổn thương nhiều thì tăng trọng số FN
keywords: CE + Dice, Tversky, small objects, FN weight

### Shape khi train segmentation bằng CE
- Logits: (B, K, H, W)
- Target: (B, H, W), kiểu long, chứa class index
- Prediction: logits.argmax(dim=1) → (B, H, W)
Logits lệch size thì upsample bằng bilinear được.
Bẫy: mask chỉ resize bằng nearest. Bilinear tạo ra class index không có thật, ví dụ 1.5.
keywords: logits, class index, nearest, ignore_index

### ASPP, DeepLab, SAM
- ASPP: nhiều dilated conv với rate khác nhau chạy song song, rồi gộp lại để có multi-scale context
- DeepLab: dùng ASPP, giữ độ phân giải tốt hơn
- SegFormer: Transformer encoder phân cấp + MLP decoder nhẹ
- Mask2Former: query dự đoán mask, dùng chung cho cả ba loại segmentation
- SAM: promptable, nhận điểm, box hoặc mask rồi trả mask
keywords: atrous rates, multi-scale, promptable, foundation model

## Detection

### IoU của hai box
Giao: w = max(0, min(x₂) − max(x₁)), h tương tự. IoU = giao/(S_A + S_B − giao).
Ví dụ A (0,0,4,4), B (2,2,6,6): giao 2·2 = 4, hợp 16 + 16 − 4 = 28, IoU = 1/7 ≈ 0.143.
Bẫy: quên trừ phần giao trong mẫu số.
keywords: intersection, union, overlap

### TP, FP, FN trong detection
- TP: đúng class và IoU ≥ threshold, match với một GT chưa ai nhận
- FP: sai class, IoU thấp, hoặc box trùng cho cùng một vật
- FN: vật thật mà không box nào bắt được
Bẫy: hai box đều đúng cho cùng một vật thì 1 TP + 1 FP, không phải 2 TP.
keywords: duplicate, ground truth, matching

### AP và mAP
AP = diện tích dưới PR curve của một class. mAP = trung bình AP trên các class.
- mAP@50: IoU threshold 0.5
- mAP@50:95: trung bình các threshold 0.50, 0.55, …, 0.95
Ví dụ 2 GT, thứ tự TP, FP, TP: tại recall 0.5 có P = 1, tại recall 1 có P = 2/3 → AP = 0.5·1 + 0.5·2/3 ≈ 0.833.
Bẫy: phải sort theo confidence trước khi tính.
keywords: PR curve, interpolated precision, COCO

### NMS chạy thế nào?
Trong từng class: sort theo score → giữ box cao nhất → bỏ box có IoU ≥ τ với nó → lặp lại với phần còn lại.
Ví dụ τ = 0.5, A 0.9, B 0.8, C 0.7; IoU(A,B) 0.6, IoU(A,C) 0.3, IoU(B,C) 0.7 → giữ A và C.
Bẫy: B đã bị loại thì không còn quyền loại C. NMS chỉ chạy lúc inference, không phải thứ được học.
keywords: greedy, IoU threshold, duplicates, inference

### YOLO: Backbone – Neck – Head
- Backbone: trích feature P3, P4, P5 (stride 8, 16, 32)
- Neck: FPN đưa ngữ nghĩa từ sâu lên nông; PAN đưa chi tiết vị trí từ nông xuống sâu
- Head: tách nhánh box và nhánh class
Bẫy: P3 có grid mịn nhất nên lo vật nhỏ; P5 lo vật lớn.
keywords: FPN, PAN, P3/P4/P5, decoupled head

### Đếm số vị trí dự đoán của YOLO
Cộng (size/stride)² của từng level.
- 640: 80² + 40² + 20² = 8400
- 320: 40² + 20² + 10² = 2100
- Mỗi vị trí ra 4·N_r + N_c số; N_r 16, N_c 80 → 144
- Tâm ô (i, j) trên ảnh: x = (j + 0.5)s, y = (i + 0.5)s
Bẫy: x đi với cột j, y đi với hàng i.
keywords: stride, 8400, reg_max, anchor point

### DFL (Distribution Focal Loss)
Thay vì đoán thẳng một số, model đoán phân phối trên các bin cho mỗi cạnh trái, trên, phải, dưới. Offset = Σ k·p_k.
Target y lẻ được chia cho hai bin kề nhau, bin gần hơn nặng hơn:
- y = 2.45 → bin 2: 0.55, bin 3: 0.45
- y = 3.3 → bin 3: 0.7, bin 4: 0.3
Bẫy: trọng số của bin dưới là (bin trên − y), dễ bị đảo.
keywords: bins, expectation, soft label, box regression

### Gán nhãn one-to-many và one-to-one
- YOLOv8/11: one-to-many, một GT có nhiều positive; score t = cls^α · IoU^β, chọn top; vì vậy cần NMS
- DETR: one-to-one bằng Hungarian matching
- Slide về YOLOv26: hai head, one-to-many giúp học nhanh, one-to-one để inference bớt phụ thuộc NMS
- v8 dùng C2f; YOLO11 dùng C3k2 + C2PSA; cách head hoạt động về cơ bản vẫn vậy
keywords: TaskAlignedAssigner, top-r, positive samples

### DETR và Hungarian matching
Khoảng 100 object query đi qua Transformer decoder, mỗi query ra một box + class hoặc no-object.
- Hungarian chọn cách ghép one-to-one có tổng cost nhỏ nhất
- Class head có N_c + 1 lớp; query thừa học no-object
- Loss: CE + L1 + GIoU; thường không cần NMS
Ví dụ GT1 (0.2, 0.3), GT2 (0.1, 0.9): chọn GT1→Q2, GT2→Q1, tổng 0.4.
Bẫy: không phải mỗi GT tự lấy cost nhỏ nhất, mà là tối ưu tổng.
keywords: object queries, no-object, set prediction, GIoU

## VAE / GAN / Diffusion

### Generative khác discriminative
- Discriminative: học p(y|x), tức là phân biệt nhãn
- Generative: học p(x) hoặc p(x, y), nên lấy mẫu mới được
AE thường không sinh ảnh tốt vì latent không bị ép theo prior nào, lấy z bừa dễ rơi vào vùng trống.
keywords: p(y|x), p(x), sampling, latent

### VAE: vì sao cần ELBO?
Muốn maximize log p(x), nhưng p(x) = ∫ p(x|z)p(z)dz không tính được. Vì vậy posterior thật p(z|x) = p(x|z)p(z)/p(x) cũng không tính được.
Cách giải: dùng encoder q(z|x) để xấp xỉ posterior, rồi maximize một cận dưới tính được là ELBO.
keywords: intractable, evidence, approximate posterior, variational

### ELBO gồm hai phần nào?
ELBO = E_q[log p(x|z)] − KL(q(z|x) ‖ p(z))
- Phần 1, reconstruction: decode lại giống x
- Phần 2, KL: giữ q(z|x) gần prior N(0, I)
Loss để minimize = −ELBO = recon (BCE hoặc MSE) + KL.
Bẫy: ELBO thì maximize và có dấu trừ trước KL; loss thì minimize và có dấu cộng.
keywords: ELBO, reconstruction, KL, prior

### ELBO suy ra từ đâu? (4 bước)
- Nhân và chia cho q: p(x) = E_q[ p(x|z)p(z)/q(z|x) ]
- Lấy log: log p(x) = log E_q[…], vẫn là đẳng thức
- Jensen, vì log lõm: log E[Y] ≥ E[log Y]
- Tách các log ra: E_q[log p(x|z)] − KL(q(z|x) ‖ p(z))
Bẫy: dấu ≥ chỉ xuất hiện ở bước Jensen. Log lõm (concave) nên chiều là ≥.
keywords: Jensen, concave, lower bound, importance identity

### Hai cái KL trong VAE, đừng lẫn
log p(x) = ELBO + KL(q(z|x) ‖ p(z|x))
- KL với prior p(z): nằm bên trong ELBO, tính được
- KL với posterior thật p(z|x): khoảng hở giữa log p(x) và ELBO, không tính trực tiếp được
ELBO = log p(x) khi q(z|x) = p(z|x).
Bẫy: đề hay tráo thành "khi q bằng prior", đó là sai.
keywords: gap, posterior, prior, tight bound

### Tính KL(N(μ, σ²) ‖ N(0, 1))
KL = ½(μ² + σ² − 1 − ln σ²) cho mỗi chiều, nhiều chiều thì cộng lại.
- μ 0, σ 1 → 0
- μ 1, σ 1 → 0.5
- μ 2, σ 1 → 2
- μ 0, σ 0.5 → 0.318
Bẫy: đề cho σ hay σ²? Encoder thường xuất log σ², nên thay thẳng vào ln σ².
keywords: Gaussian KL, log-variance, closed form

### Reparameterization trick
z = μ + σ ⊙ ε, với ε ~ N(0, I). Đẩy phần random sang ε, nên gradient đi qua được μ và σ để train encoder.
Bẫy: mục đích là để backprop được, không phải để giảm KL hay để sinh ảnh nét hơn.
keywords: differentiable sampling, ε, encoder gradient

### Dùng VAE sau khi train, và β-VAE
- Sinh ảnh mới: z ~ N(0, I) → decoder, không cần encoder
- Reconstruct: x → encoder → z → decoder
- β-VAE: loss = recon + β·KL. β lớn: latent bị ép gần prior hơn, reconstruction kém và mờ hơn
- Ảnh VAE hay mờ vì objective thích lấy trung bình nhiều khả năng
keywords: prior sampling, decoder only, β, blurry

### GAN minimax
min_G max_D E_x[log D(x)] + E_z[log(1 − D(G(z)))]
- D muốn D(ảnh thật) → 1 và D(ảnh giả) → 0
- G muốn D(G(z)) → 1
- Sau khi train chỉ cần G, một lần forward
GAN không có p(x) tường minh và bản vanilla không có encoder.
keywords: generator, discriminator, adversarial, two-player game

### Discriminator tối ưu và điểm cân bằng
Với G cố định: D*(x) = p_data/(p_data + p_g).
- p_data 0.6, p_g 0.2 → D* = 0.75
- Cân bằng: p_g = p_data → D* = ½ ở mọi x
- Giá trị objective lúc đó: ln ½ + ln ½ = −ln 4 ≈ −1.386
Với D tối ưu, objective = −log 4 + 2·JS(p_data ‖ p_g), nên JS = 0 khi cân bằng.
Bẫy: cân bằng là D = ½, không phải D = 1 hay 0.
keywords: D* = ½, −log 4, Jensen–Shannon

### Vì sao dùng non-saturating loss cho G?
Lúc đầu G dở, D(G(z)) ≈ 0. Khi đó minimize log(1 − D(G(z))) cho gradient gần 0 (theo logit của D, độ lớn là D).
Đổi sang maximize log D(G(z)): độ lớn gradient là 1 − D, tức gần 1, nên G học được.
Bẫy: hai dạng cùng muốn D(G(z)) tăng, chỉ khác độ mạnh của gradient lúc đầu.
keywords: saturate, log D(G(z)), early training

### Các bệnh của GAN
- Mode collapse: ảnh đẹp nhưng chỉ vài kiểu, ví dụ toàn số 1
- Train không ổn định, loss khó đọc
- D quá mạnh → G nhận gradient yếu
Mẹo: label smoothing 0.9 cho ảnh thật, cân lại lr và số bước của D/G, BCE with logits.
keywords: mode collapse, instability, balance D and G

### Diffusion: forward process
Thêm Gaussian noise từng bước theo lịch β cố định, không học gì.
- q(x_t | x_{t−1}) = N(√(1 − β_t)·x_{t−1}, β_t·I)
- α_t = 1 − β_t; ᾱ_t = tích của α₁ … α_t
- t lớn: ᾱ_t → 0, x_T gần như N(0, I)
Bẫy: ᾱ_t là tích, không phải tổng hay trung bình. Trong N(·, ·), số thứ hai là variance, không phải std.
keywords: noise schedule, β_t, ᾱ_t, Markov, fixed

### Nhảy thẳng từ x₀ tới x_t
x_t = √ᾱ_t·x₀ + √(1 − ᾱ_t)·ε, với ε ~ N(0, I).
Ví dụ β = 0.1, 0.2, 0.5: ᾱ₃ = 0.9·0.8·0.5 = 0.36. Với x₀ = 5, ε = 1: x₃ = 0.6·5 + 0.8·1 = 3.8.
Bẫy: nhớ lấy căn ở cả hai hệ số. Bình phương hai hệ số cộng lại bằng 1.
keywords: closed form, √ᾱ_t, √(1 − ᾱ_t), variance preserving

### DDPM train và sinh ảnh
- Train: lấy x₀, chọn một t random, thêm noise ra x_t, model đoán ε
- Loss: ‖ε − ε_θ(x_t, t)‖², tức là MSE trên noise
- Sinh: x_T ~ N(0, I) rồi denoise T bước, nên chậm
- Model thường là U-Net có time embedding
Bẫy: train chỉ cần một t mỗi mẫu, không chạy hết T bước. Lúc sinh mới phải lặp T bước.
keywords: noise prediction, ε_θ, U-Net, reverse process

### So sánh VAE, GAN, DDPM
- VAE: maximize ELBO; train ổn định; ảnh hay mờ; sinh 1 lần forward
- GAN: minimax; train khó; ảnh nét; sinh 1 lần forward; không có likelihood
- DDPM: MSE trên noise; train ổn định; ảnh nét và đa dạng; sinh chậm vì lặp T bước
keywords: ELBO, adversarial, denoising, speed vs quality

## LLM

### Causal LM học gì?
p(w₁…w_T) = Π p(w_t | các token trước). Train bằng next-token prediction, label dịch 1 vị trí.
- Chuỗi [A, B, C, D]: input [A, B, C], target [B, C, D]
- Nhờ causal mask nên các vị trí train song song
- Label của padding đặt −100 để bỏ khỏi loss
Bẫy: quên shift label thì model chỉ học chép lại token hiện tại.
keywords: autoregressive, shifted labels, ignore_index, −100

### Teacher forcing và exposure bias
- Train: luôn thấy prefix đúng (teacher forcing)
- Inference: phải dùng token do chính nó sinh, sai sớm thì lỗi dồn về sau
Chênh lệch này gọi là exposure bias.
keywords: teacher forcing, exposure bias, open-loop generation

### Temperature
softmax(z/T):
- T < 1: phân phối nhọn hơn, chắc ăn, ít đa dạng
- T > 1: phẳng hơn, random hơn
- T → 0: gần như greedy
Bẫy: temperature không đổi thứ tự xác suất của các token, chỉ đổi độ chênh.
keywords: logits/T, sharp, flat, diversity

### Top-k, top-p, greedy
- Greedy: luôn lấy token cao nhất, dễ lặp
- Top-k: giữ đúng k token
- Top-p (nucleus): giữ nhóm nhỏ nhất có tổng xác suất ≥ p, nên số token thay đổi theo context
Ví dụ 0.50, 0.25, 0.15, 0.07, 0.03 với p = 0.8: 0.75 chưa đủ, 0.90 đủ → 3 token.
Bẫy: tính cả token làm tổng vượt p.
keywords: nucleus, cumulative probability, beam search

### KV-cache
Khi sinh từng token, lưu K và V của các token cũ để khỏi tính lại; mỗi bước chỉ tính Q, K, V cho token mới.
- Được: nhanh hơn nhiều
- Mất: memory tăng tuyến tính theo độ dài
Bẫy: chỉ dùng lúc generate, không dùng khi train. Cache K và V, không cache Q.
keywords: inference, past key values, memory trade-off

### LoRA
W = W₀ + (α/r)·B·A. W₀ đóng băng, chỉ train A (r × k) và B (d × r).
- Params thêm: r(d + k). Với 1024×1024, r 4: 8192; 4096×4096, r 8: 65536 (khoảng 0.39%)
- target_modules chọn lớp nào được gắn, ví dụ q_proj, v_proj
Bẫy: mỗi ma trận được chọn có cặp A, B riêng; đừng nhân r với d·k.
keywords: low-rank, frozen base, rank r, adapter

### Quantization và QLoRA
Memory của weight = số params × số byte.
- 7B: FP32 28 GB, FP16 14 GB, INT8 7 GB, 4-bit 3.5 GB; 13B 4-bit 6.5 GB
- NF4: 4-bit không đều, chia mịn hơn gần 0 vì weight tập trung ở đó
- Double quantization: nén cả scale
- QLoRA = base 4-bit đóng băng + train LoRA
Bẫy: mấy số trên chỉ là weights, chưa tính activation, KV-cache hay optimizer.
keywords: NF4, double quantization, bytes per param, bitsandbytes

## Multimodal

### Các kiểu fusion
- Early: ghép ở input hoặc feature nông, học tương tác sớm, nhạy với lệch scale
- Late: mỗi modality một model, gộp score cuối; dễ xử lý khi thiếu một modality
- Embedding matching: hai encoder, so similarity (CLIP)
- Token-level: cross-attention (Grounding DINO)
keywords: early fusion, late fusion, alignment, modality

### CLIP
Image encoder và text encoder riêng, kéo về chung một không gian embedding.
- Similarity matrix S (B × B), đường chéo là cặp đúng
- Loss = ½(CE theo hàng + CE theo cột)
- Batch 32: 32 positive, 32² − 32 = 992 ô negative
- Zero-shot: so ảnh với các prompt như "a photo of a cat"
Bẫy: cả ma trận có B² − B negative; mỗi ảnh thì chỉ có B − 1.
keywords: contrastive, dual encoder, zero-shot, InfoNCE

### SigLIP, CLAP, ImageBind
- SigLIP: thay softmax bằng sigmoid cho từng cặp, bớt phụ thuộc batch size
- CLAP: CLIP cho audio và text
- ImageBind: đưa nhiều modality (ảnh, chữ, audio, depth, IMU…) vào một không gian
keywords: pairwise sigmoid, audio-text, joint embedding

### Cross-attention giữa chữ và ảnh
Q = chữ (B, T, D), K = V = ảnh (B, N, D):
- Weights: (B, T, N), nhiều head thì (B, h, T, N)
- Output: (B, T, D)
Ví dụ 20 token chữ, 196 patch → weights (B, 20, 196), output (B, 20, D).
Bẫy: đổi vai Q thành ảnh thì shape đảo lại, output dài N.
keywords: grounding, text queries image, output follows Q

### Grounding DINO + SAM
- Grounding DINO: detect theo câu chữ, open-vocabulary; ra box
- SAM: nhận box, trả mask
- Pipeline: text → box → mask
Khác YOLO thường ở chỗ YOLO chỉ biết tập class cố định lúc train.
keywords: open-vocabulary, Grounded-SAM, phrase grounding

### BLIP-2, LLaVA, Flamingo đưa ảnh vào LLM thế nào?
- BLIP-2: Q-Former dùng một ít learned query để nén ảnh; vision encoder và LLM đều frozen
- LLaVA: projector map visual token sang không gian LLM, rồi nối [V; T]
- Flamingo: Perceiver Resampler + cross-attention chèn bên trong LM, mạnh few-shot
Bẫy: Q-Former là cả một Transformer module, không chỉ một lớp cross-attention.
keywords: Q-Former, projector, Perceiver Resampler, frozen LLM

### Multitask learning và negative transfer
Shared trunk + nhiều head, L = Σ λ_k·L_k. Các task có thể giúp nhau, hoặc phá nhau.
- Dấu hiệu xung đột: ∇L_a · ∇L_b < 0
- Cách chữa: chỉnh λ, uncertainty weighting, GradNorm, DWA, PCGrad
Bẫy: multi-head chưa chắc là multitask. YOLO có head class và head box nhưng vẫn là một task detection.
keywords: shared trunk, gradient conflict, PCGrad, loss weighting
