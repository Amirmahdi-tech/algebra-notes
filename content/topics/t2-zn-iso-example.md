**مثال (صفحهٔ ۵):** فرض کنید $G = \langle a \mid a^n = 1 \rangle$ (با $o(a) = n$). نشان دهید نگاشت $\varphi : \mathbb{Z}_n \to G$ با ضابطهٔ $\varphi(\bar{k}) = a^k$ یک [[g-isomorphism|یکریختی]] است.

- **خوش‌تعریفی:** (چون ورودی یک ردهٔ هم‌ارزی $\bar{k}$ است، باید نشان دهیم حاصل به انتخاب نماینده وابسته نیست!)
  $$\bar{k}_1 = \bar{k}_2 \iff n \mid k_1 - k_2 \iff \exists q \in \mathbb{Z} : k_1 - k_2 = nq$$
  $$\implies a^{k_1 - k_2} = a^{nq} = (a^n)^q = 1 \therefore a^{k_1} = a^{k_2} \implies \varphi(\bar{k}_1) = \varphi(\bar{k}_2)$$

- **یک‌به‌یک (1-1):**
  $$\varphi(\bar{k}_1) = \varphi(\bar{k}_2) \implies a^{k_1} = a^{k_2} \implies a^{k_1 - k_2} = 1 \implies n \mid k_1 - k_2 \implies \bar{k}_1 = \bar{k}_2$$

- **حفظ عمل (همریختی):**
  $$\varphi(\bar{k}_1 + \bar{k}_2) = \varphi(\overline{k_1 + k_2}) = a^{k_1 + k_2} = a^{k_1} a^{k_2} = \varphi(\bar{k}_1)\varphi(\bar{k}_2)$$
