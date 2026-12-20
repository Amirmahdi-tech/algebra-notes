**شمارایی گروه‌های دوری (صفحهٔ ۲):**
- اگر $g$ از مرتبهٔ نامتناهی باشد، $\forall g^n, g^m \in \langle g \rangle : g^n = g^m \to n = m$؛ پس $\operatorname{Card}(\langle g \rangle) = \aleph_0$.
- اگر $o(g) = n$ باشد، $\langle g \rangle = \{1, g, \dots, g^{n-1}\}$.
- **قضیه:** هر [[g-cyclic|گروه دوری]] شمارا است (متناهی یا شمارای نامتناهی).

**فرمول مرتبهٔ توان عضو و مثال $G = \langle g \mid g^8 = 1 \rangle$:**
هرگاه $o(g) = n$ باشد:
$$o(g^k) = \frac{n}{(k, n)}$$
در $G = \{1, g^1, g^2, g^3, g^4, g^5, g^6, g^7\}$ مرتبه‌ها به ترتیب $1, 8, 4, 8, 2, 8, 4, 8$ هستند. لذا چهار عضو از مرتبهٔ ۸ داریم و مولدهای $G$ عبارت‌اند از:
$$G = \langle g \rangle = \langle g^3 \rangle = \langle g^5 \rangle = \langle g^7 \rangle$$

**تعریف مولد و تعداد مولدها:** عضو $g \in G$ را **مولد** گوییم هرگاه $G = \langle g \rangle$. برای گروه دوری متناهی از مرتبهٔ $n$:
$$\text{مجموعهٔ مولدهای}\; G = \{g^k \mid 1 \le k \le n,\; (n, k) = 1\}, \qquad \# = \varphi(n)$$
که $\varphi(n)$ [[g-euler-phi|تابع فی اویلر]] است.

**ادعا و برهان (صفحهٔ ۲ و ۳):** اگر $G = \langle g \rangle$ نامتناهی باشد، تنها مولدهای آن $g$ و $g^{-1}$ هستند.
- *برهان:* فرض کنید $g^k$ مولد باشد؛ پس $g \in \langle g^k \rangle$. بنابراین $n \in \mathbb{Z}$ وجود دارد که $g = (g^k)^n = g^{kn}$. پس $kn = 1$ و لذا $k = n = 1$ یا $k = n = -1$.

**نتیجه و عکس آن (صفحهٔ ۳):** در گروه $G = \langle g \mid g^n = 1 \rangle$:
1. برای هر $x = g^k \in G$ داریم $o(x) = \frac{n}{(n, k)} \mid n$.
2. به عکس، برای هر مقسوم‌علیه مثبت $d \mid n$، عضو $x = g^{n/d}$ دارای مرتبهٔ $d$ است:
$$o\!\left(g^{\frac{n}{d}}\right) = \frac{n}{\left(n, \frac{n}{d}\right)} = \frac{n}{\frac{n}{d}} = d$$
