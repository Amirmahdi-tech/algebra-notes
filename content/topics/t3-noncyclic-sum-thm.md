**قضیه (صفحهٔ ۱۴):** برای هر $n \ge 2$، هیچ‌یک از گروه‌های $\mathbb{Z} \oplus \mathbb{Z}_n$ و $\mathbb{Z} \oplus \mathbb{Z}$ [[g-cyclic|دوری]] نیستند. *(نکتهٔ شفاهی استاد: اگر حاصل‌ضرب دو گروه دوری خود دوری باشد و یکی نامتناهی باشد این اتفاق رخ نمی‌دهد — یعنی اگر $\mathbb{Z}_m \times \mathbb{Z}_n$ دوری باشد باید هر دو متناهی یا یکی بدیهی باشد.)*

**۱. برهان دوری نبودن $\mathbb{Z} \oplus \mathbb{Z}_n$ ($n \ge 2$):**
به‌فرض خلف $\mathbb{Z} \oplus \mathbb{Z}_n = \langle (a, b) \rangle$.
- اگر $a = 0$: آنگاه $\langle (0, b) \rangle$ تنها حداکثر $n$ عضو دارد (چون $o(0, b) \mid n$)، که با نامتناهی بودن $\mathbb{Z} \oplus \mathbb{Z}_n$ تناقض دارد. پس $a \neq 0$.
- اکنون ادعا می‌کنیم $(na, 1) \notin \langle (a, b) \rangle$. به‌فرض خلف اگر $k \in \mathbb{Z}$ باشد که $(na, 1) = k(a, b) = (ka, kb)$، داریم:
  $$\begin{cases} na = ka & \text{در}\; \mathbb{Z} \\ 1 = kb & \text{در}\; \mathbb{Z}_n \end{cases}$$
  چون $a \neq 0$، از معادلهٔ اول $k = n$ به دست می‌آید؛ با جای‌گذاری در معادلهٔ دوم در $\mathbb{Z}_n$ داریم $kb = nb \equiv 0 \neq 1 \pmod n$ (تناقض).

**۲. برهان دوری نبودن $\mathbb{Z} \oplus \mathbb{Z}$ (صفحهٔ ۱۵):**
به‌فرض خلف $\mathbb{Z} \oplus \mathbb{Z} = \langle (a, b) \rangle$. اگر $b = 0$ آنگاه $\langle (a, 0) \rangle = \{(na, 0) \mid n \in \mathbb{Z}\} \neq \mathbb{Z} \oplus \mathbb{Z}$ (تناقض)؛ پس $a, b \neq 0$. اکنون $(a, 0) \notin \langle (a, b) \rangle$ چون اگر $(a, 0) = n(a, b)$:
$$\begin{cases} na = a \implies n = 1 \\ nb = 0 \implies n = 0 \end{cases} \quad (\text{تناقض})$$
