**مثال‌های صفحهٔ ۱۱:**
- $\mathbb{Z}_2 \times \mathbb{Z}_2 = \{(0,0), (0,1), (1,0), (1,1)\}$ با مرتبه‌های $1, 2, 2, 2$؛ پس $\mathbb{Z}_2 \times \mathbb{Z}_2 \cong V_4$ ([[g-v4|۴-گروه کلاین]]، غیردوری).
- $\mathbb{Z}_2 \times \mathbb{Z}_3 = \{(0,0), (0,1), (0,2), (1,0), (1,1), (1,2)\}$ با مرتبه‌های $1, 3, 3, 2, 6, 6$؛ پس $\mathbb{Z}_2 \times \mathbb{Z}_3 \cong \mathbb{Z}_6$ (دوری!).

**قضیه (صفحهٔ ۱۱):** برای اعداد صحیح مثبت $m, n$:
$$\mathbb{Z}_n \times \mathbb{Z}_m \cong \mathbb{Z}_{mn} \iff (m, n) = 1$$

**برهان:**
- اگر $(m, n) = 1$: در $\mathbb{Z}_n \times \mathbb{Z}_m$ داریم $o(1, 1) = [o(1), o(1)] = [n, m] = mn = |\mathbb{Z}_n \times \mathbb{Z}_m|$. پس گروه دارای عضوی از مرتبهٔ گروه است و لذا [[g-cyclic|دوری]] و یکریخت با $\mathbb{Z}_{mn}$ است.
- به عکس، هرگاه $d = (m, n) > 1$: برای هر عضو دلخواه $(a, b) \in \mathbb{Z}_n \times \mathbb{Z}_m$:
$$o(a, b) = [o(a), o(b)] \mid [n, m] = \frac{mn}{d}$$

**سوالات و تمرین کلاس (صفحهٔ ۱۱):**
- آیا $\mathbb{Z} \times \mathbb{Z}_n$ و $\mathbb{Z} \times \mathbb{Z}$ دوری هستند؟ *(پاسخ: خیر — اثبات در صفحهٔ ۱۴–۱۵.)*
- اگر $n = p_1^{\alpha_1} \dots p_t^{\alpha_t}$، ثابت کنید $\mathbb{Z}_n \cong \mathbb{Z}_{p_1^{\alpha_1}} \times \dots \times \mathbb{Z}_{p_t^{\alpha_t}}$ *(نتیجهٔ مستقیم از قضیهٔ بالا و استقرا).*
