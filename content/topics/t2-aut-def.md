**تعریف [[g-automorphism|خودریختی]] (صفحهٔ ۸):** هر [[g-isomorphism|یکریختی]] $f : G \to G$ از یک گروه به روی خودش را یک **خودریختی** گروه $G$ می‌نامیم.
- *مثال:* $f : \mathbb{Z} \to \mathbb{Z}$ با ضابطهٔ $f(x) = -x$ یک خودریختی است.

**قضیه (صفحهٔ ۹):** مجموعهٔ تمام خودریختی‌های گروه $G$ با عمل ترکیب توابع، یعنی $(\operatorname{Aut}(G), \circ)$، یک [[g-group|گروه]] است.

**محاسبهٔ $\operatorname{Aut}(\mathbb{Z}_n)$:** برای هر $f \in \operatorname{Aut}(\mathbb{Z}_n)$، چون یکریختی دوری بودن را حفظ می‌کند، $f(1)$ باید یک مولد $\mathbb{Z}_n$ باشد. مولدهای $\mathbb{Z}_n$ دقیقاً کلاس‌های $\bar{k}$ با $(k, n) = 1$ هستند و با تعیین $f(1)$ مقدار $f(m) = m \cdot f(1)$ برای کل گروه یکتا تعیین می‌شود؛ لذا:
$$|\operatorname{Aut}(\mathbb{Z}_n)| = \varphi(n)$$

**مثال محاسبه‌شده در کلاس ($\mathbb{Z}_8$):** مولدهای $\mathbb{Z}_8$ اعداد $\{1, 3, 5, 7\}$ هستند. پس چهار خودریختی داریم:
$$\varphi_1(1)=1, \quad \varphi_2(1)=3, \quad \varphi_3(1)=5, \quad \varphi_4(1)=7$$
برای $\varphi_3$: $\varphi_3(2)=5+5\equiv 2$، $\varphi_3(3)=3\varphi_3(1)\equiv 7$، $\varphi_3(4)=4\varphi_3(1)\equiv 4 \pmod 8$. همچنین:
$$\varphi_2 \circ \varphi_2(1) = 3 \times 3 = 9 \equiv 1 \implies o(\varphi_2) = 2$$
$$\varphi_3 \circ \varphi_3(1) = 5 \times 5 = 25 \equiv 1 \implies o(\varphi_3) = 2$$

**تمرین کلاس (صفحهٔ ۹):** گروه‌های $\operatorname{Aut}(\mathbb{Z}_{12})$ و $\operatorname{Aut}(\mathbb{Z}_{18})$ را محاسبه و تعیین کنید هر یک با کدام گروه شناخته‌شده یکریخت است. *(پاسخ کوتاه: $\operatorname{Aut}(\mathbb{Z}_{12}) \cong V_4$ و $\operatorname{Aut}(\mathbb{Z}_{18}) \cong \mathbb{Z}_6$.)*
