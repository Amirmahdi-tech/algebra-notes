**تعمیم همنهشتی به پیمانهٔ $n$ (صفحهٔ ۱۵):** در $\mathbb{Z}$ داشتیم $a \equiv b \pmod n \iff a - b \in n\mathbb{Z}$. برای هر [[g-group|گروه]] دلخواه $G$ و [[g-subgroup|زیرگروه]] $H \le G$ دو رابطه تعریف می‌کنیم:
$$a \underset{\ell}{\stackrel{H}{\equiv}} b \iff a^{-1}b \in H, \qquad a \underset{r}{\stackrel{H}{\equiv}} b \iff ab^{-1} \in H$$

**قضیه و برهان (صفحات ۱۵–۱۶):** رابطهٔ $\underset{\ell}{\stackrel{H}{\equiv}}$ یک [[g-equivalence|رابطهٔ هم‌ارزی]] است:
- *بازتابی:* $a^{-1}a = e \in H \implies a \equiv_\ell^H a$.
- *تقارنی:* $a^{-1}b \in H \implies b^{-1}a = (a^{-1}b)^{-1} \in H$.
- *تعدی:* $a^{-1}b \in H$ و $b^{-1}c \in H \implies a^{-1}c = (a^{-1}b)(b^{-1}c) \in H$.

**استخراج [[g-coset|هم‌ردهٔ چپ و راست]] (صفحهٔ ۱۶):**
$$[g]_\ell = \{a \in G \mid g^{-1}a \in H\} = \{a \in G \mid \exists h \in H : a = gh\} = gH$$
و به‌طور مشابه برای رابطهٔ راست، $[g]_r = Hg$.

**مثال کلیدی در [[g-sn-an|$S_3$]] با $H = \langle \mu_1 \rangle = \{\rho_0, \mu_1\}$ (صفحهٔ ۱۶):**
- *هم‌رده‌های چپ:* $\rho_0 H = \mu_1 H = \{\rho_0, \mu_1\}$، $\rho_1 H = \mu_2 H = \{\rho_1, \mu_2\}$، $\rho_2 H = \mu_3 H = \{\rho_2, \mu_3\}$.
- *هم‌رده‌های راست:* $H\rho_0 = H\mu_1 = \{\rho_0, \mu_1\}$، $H\rho_1 = H\mu_3 = \{\rho_1, \mu_3\}$، $H\rho_2 = H\mu_2 = \{\rho_2, \mu_2\}$.
- *نتیجه:* $\rho_1 H = \mu_2 H$ **اما** $H\rho_1 \neq H\mu_2$ (هم‌رده‌های چپ و راست لزوماً یکی نیستند!).
