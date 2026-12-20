**قضیه ۱ (هم‌اندازه بودن تمام هم‌رده‌ها — صفحهٔ ۱۷):** فرض کنید $G$ یک [[g-group|گروه]] و $H \le G$. برای هر $g \in G$:
$$\operatorname{Card}(gH) = \operatorname{Card}(H) = \operatorname{Card}(Hg)$$
- *برهان:* نگاشت $\varphi : gH \to H$ با ضابطهٔ $\varphi(x) = g^{-1}x$ یک دوسویی است (یک‌به‌یک با قانون حذف چپ، پوشا چون برای هر $h \in H$ داریم $\varphi(gh) = h$). به‌طور مشابه $x \mapsto xg^{-1}$ دوسویی بین $Hg$ و $H$ است.

**قضیه ۲ (برابری تعداد هم‌رده‌های چپ و راست — صفحهٔ ۱۷):** قرار دهید $L = \{gH \mid g \in G\}$ و $R = \{Hg \mid g \in G\}$. آنگاه $\operatorname{Card}(L) = \operatorname{Card}(R)$.
- *برهان:* نگاشت $\varphi : L \to R$ با ضابطهٔ $\varphi(gH) = Hg^{-1}$ را تعریف می‌کنیم:
  - **پوشایی:** برای هر $Hg \in R$ داریم $\varphi(g^{-1}H) = H(g^{-1})^{-1} = Hg$.
  - **خوش‌تعریفی و یک‌به‌یکی (همزمان با هم‌ارزی):**
    $$gH = g'H \iff g^{-1}g' \in H \iff g^{-1}(g'^{-1})^{-1} \in H \iff g^{-1} \sim_r g'^{-1} \iff Hg^{-1} = Hg'^{-1}$$
