**جهت $(1) \implies (2)$ (صفحات ۱۲ و ۱۳):** فرض کنید $\varphi(h, k) = hk$ یک یکریختی است.
- **$G = HK$:** چون $\varphi$ پوشاست، $\forall g \in G \; \exists (h, k) \in H \times K : g = \varphi(h, k) = hk \in HK$. چون $HK \subseteq G$ واضح است، پس $G = HK$.
- **$H \cap K = \{e\}$:** فرض کنید $x \in H \cap K$. آنگاه $(x, e), (e, x) \in H \times K$ و $\varphi(x, e) = x = \varphi(e, x)$. چون $\varphi$ یک‌به‌یک است، $(x, e) = (e, x)$ و لذا $x = e$.
- **$hk = kh$:** برای هر $h \in H, k \in K$:
  $$hk = \varphi(h, k) = \varphi((h, e)(e, k)) = \varphi((e, k)(h, e)) = \varphi(e, k)\varphi(h, e) = kh$$

**جهت $(2) \implies (1)$ (صفحهٔ ۱۳):**
- *پوشایی:* چون $G = HK$، هر $g \in G$ به شکل $g = hk = \varphi(h, k)$ است.
- *یک‌به‌یکی:* از $\varphi(h, k) = \varphi(h', k')$ داریم $hk = h'k' \implies h'^{-1}h = k'k^{-1}$. سمت چپ در $H$ و سمت راست در $K$ است، پس در $H \cap K = \{e\}$ قرار دارد. لذا $h'^{-1}h = e \implies h = h'$ و $k'k^{-1} = e \implies k = k'$.
- *همریختی:* با استفاده از فرض جابه‌جایی $kh' = h'k$:
  $$\varphi((h, k)(h', k')) = \varphi(hh', kk') = hh'kk' = h(kh')k' = (hk)(h'k') = \varphi(h, k)\varphi(h', k')$$

**اثبات برای $H = G_1 \times \{e_2\}$ و $K = \{e_1\} \times G_2$ (صفحات ۱۳–۱۴):**
1. $H$ ناتهی است (حاوی $(e_1, e_2)$) و برای $(g_1, 1), (g_2, 1) \in H$ داریم $(g_1, 1)(g_2, 1)^{-1} = (g_1 g_2^{-1}, 1) \in H$؛ پس $H \le G$ و به‌طور مشابه $K \le G$.
2. اگر $(x, y) \in H \cap K$، از عضویت در $H$ داریم $y = 1$ و از عضویت در $K$ داریم $x = 1$؛ پس $(x, y) = (1, 1)$.
3. هر $g = (g_1, g_2) = (g_1, 1)(1, g_2) \in HK$.
4. $(g_1, 1)(1, g_2) = (g_1, g_2) = (1, g_2)(g_1, 1)$.
