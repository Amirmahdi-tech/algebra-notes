حل گام‌به‌گام **تمرین کلاس صفحهٔ ۹** با استفاده از یکریختی $\operatorname{Aut}(\mathbb{Z}_n) \cong U_n$ (قرارداد: $\varphi_k(1) = k$):

1. **محاسبهٔ $\operatorname{Aut}(\mathbb{Z}_{12})$:**
   اعداد $1 \le k \le 12$ متباین با $12$ عبارت‌اند از $\{1, 5, 7, 11\}$؛ پس $|\operatorname{Aut}(\mathbb{Z}_{12})| = \varphi(12) = 4$ و خودریختی‌ها عبارت‌اند از $\varphi_1, \varphi_5, \varphi_7, \varphi_{11}$. مرتبهٔ هر عضو غیرهمانی را به پیمانهٔ $12$ بررسی می‌کنیم:
   $$\varphi_5 \circ \varphi_5(1) = 5^2 = 25 \equiv 1, \quad \varphi_7 \circ \varphi_7(1) = 7^2 = 49 \equiv 1, \quad \varphi_{11} \circ \varphi_{11}(1) = 11^2 = 121 \equiv 1 \pmod{12}$$
   بنابراین $o(\varphi_5) = o(\varphi_7) = o(\varphi_{11}) = 2$. چون هیچ عضوی از مرتبهٔ $4$ وجود ندارد (و تنها گروه‌های مرتبهٔ $4$ تا حد یکریختی $\mathbb{Z}_4$ و $V_4$ هستند)، نتیجه می‌شود:
   $$\operatorname{Aut}(\mathbb{Z}_{12}) \cong V_4$$

2. **محاسبهٔ $\operatorname{Aut}(\mathbb{Z}_{18})$:**
   اعداد $1 \le k \le 18$ متباین با $18$ عبارت‌اند از $\{1, 5, 7, 11, 13, 17\}$؛ پس $|\operatorname{Aut}(\mathbb{Z}_{18})| = \varphi(18) = 6$. توان‌های عضو $\varphi_5$ را به پیمانهٔ $18$ حساب می‌کنیم:
   $$5^1 \equiv 5, \quad 5^2 = 25 \equiv 7, \quad 5^3 \equiv 35 \equiv 17, \quad 5^4 \equiv 85 \equiv 13, \quad 5^5 \equiv 65 \equiv 11, \quad 5^6 \equiv 55 \equiv 1 \pmod{18}$$
   چون همهٔ ۶ عضو گروه تولید شدند، $o(\varphi_5) = 6$ و گروه دوری است؛ لذا:
   $$\operatorname{Aut}(\mathbb{Z}_{18}) \cong \mathbb{Z}_6$$

> نکتهٔ طلایی امتحانی: چون گروه ضربی $U_n$ همواره [[g-abelian|آبلی]] است، $\operatorname{Aut}(\mathbb{Z}_n) \cong U_n$ نیز همیشه آبلی است. بنابراین هرگاه $\varphi(n) = 6$ باشد (مثل $n = 7, 9, 14, 18$)، گروه $\operatorname{Aut}(\mathbb{Z}_n)$ لزوماً با $\mathbb{Z}_6$ یکریخت است و هرگز با گروه غیرآبلی $S_3$ یکریخت نمی‌شود.
