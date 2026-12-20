**تعریف [[g-index-lagrange|اندیس]] (صفحهٔ ۱۸):** تعداد هم‌رده‌های چپ (یا راست) متمایز $H$ در $G$ را اندیس $H$ در $G$ می‌نامیم:
$$(G:H) = |G:H| = [G:H] = \operatorname{Card}(L) = \operatorname{Card}(R)$$

**قضیهٔ لاگرانژ (صفحهٔ ۱۸):** فرض کنید $G$ یک گروه متناهی و $H \le G$. آنگاه $|H| \mid |G|$.
- *برهان:* $L = \{gH \mid g \in G\}$ یک افراز از $G$ است. اگر $\{g_1 H, \dots, g_n H\}$ تمام هم‌رده‌های متمایز باشند، $G = \bigsqcup_{i=1}^n g_i H$ و لذا:
$$|G| = \sum_{i=1}^n |g_i H| = \sum_{i=1}^n |H| = n|H| \implies |H| \mid |G|$$

**سه نتیجهٔ مهم (برای $G$ متناهی):**
1. برای هر $g \in G$: $o(g) \mid |G|$ (چون $o(g) = |\langle g \rangle|$).
2. برای هر $g \in G$: $g^{|G|} = 1$.
3. $[G:H] = \frac{|G|}{|H|}$ و $[G:H] \mid |G|$.

**کاربرد — قضیهٔ اویلر (صفحهٔ ۱۸):** گروه ضربی $(U_n, \times_n)$ که $U_n = \{\bar{a} \in \mathbb{Z}_n \mid (a, n) = 1\}$ مرتبهٔ $|U_n| = \varphi(n)$ دارد ([[g-euler-phi|تابع فی اویلر]]). از نتیجهٔ (۲) داریم $\bar{a}^{|U_n|} = \bar{1}$ در $\mathbb{Z}_n$؛ یعنی هرگاه $(a, n) = 1$:
$$a^{\varphi(n)} \equiv 1 \pmod n$$

**تمرین‌ها و مثال‌های هم‌رده (صفحهٔ ۱۹):**
- هم‌رده‌های $n\mathbb{Z}$ در $\mathbb{Z}$ دقیقاً $\{n\mathbb{Z}, 1+n\mathbb{Z}, \dots, (n-1)+n\mathbb{Z}\}$ هستند.
- در $G = \mathbb{C}^*$ و $H = S^1$: هم‌رده‌ها دوایر هم‌مرکز $\{r S^1 \mid r \in \mathbb{R}^+\}$ هستند.
- در $G = \mathbb{C}^*$ و $H = \mathbb{R}^+$: هم‌رده‌ها نیم‌خط‌های خروجی از مبدأ $\{z \mathbb{R}^+ \mid z \in S^1\}$ هستند. *(تمرین: ثابت کنید $\mathbb{C}^* \cong \mathbb{R}^+ \times S^1$.)*
