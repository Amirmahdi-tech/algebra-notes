**مالک (بخش ۵۰۲ و ۶۰۱، چاپی ۲۱۳–۲۱۵، ۲۱۸ و ۲۴۶):**
- **قضیهٔ ۱۴۰۲۰۵ (چاپی ۲۱۳–۲۱۴ — گروه بودن $\operatorname{Aut}(G)$):** مجموعهٔ $\operatorname{Aut}(G)$ ناتهی است چون نگاشت همانی $i_G \in \operatorname{Aut}(G)$. برای هر $f, g \in \operatorname{Aut}(G)$، ترکیب $f \circ g$ یک [[g-isomorphism|یکریختی]] از $G$ به روی $G$ است (پس بسته است)، $i_G$ عضو همانی است، وارون $f^{-1}$ در $\operatorname{Aut}(G)$ است، و ترکیب توابع شرکت‌پذیر است؛ پس $(\operatorname{Aut}(G), \circ)$ گروه است.
- **قضایای ۱۵۰۲۰۵ و ۱۶۰۲۰۵ (چاپی ۲۱۴–۲۱۵ — [[g-automorphism|خودریختی]] داخلی $\operatorname{Inn}(G)$):** برای هر $a \in G$، نگاشت مزدوج‌گیری $\theta_a : G \to G$ با ضابطهٔ $\theta_a(b) = aba^{-1}$ را در نظر بگیرید:
  1. $\theta_a \in \operatorname{Aut}(G)$ (چون $\theta_a(cd) = acda^{-1} = (aca^{-1})(ada^{-1}) = \theta_a(c)\theta_a(d)$، یک‌به‌یکی با قانون حذف، و پوشایی با $\theta_a(a^{-1}ca) = c$).
  2. برای هر $a, b \in G$: $\theta_a \circ \theta_b = \theta_{ab}$ و $(\theta_a)^{-1} = \theta_{a^{-1}}$.
  3. برای هر $\alpha \in \operatorname{Aut}(G)$ و $a \in G$: $\alpha \circ \theta_a \circ \alpha^{-1} = \theta_{\alpha(a)}$.
  از این روابط نتیجه می‌شود مجموعهٔ خودریختی‌های داخلی $\operatorname{Inn}(G) = \{\theta_a \mid a \in G\}$ یک [[g-normal|زیرگروه نرمال]] از $\operatorname{Aut}(G)$ است ($\operatorname{Inn}(G) \trianglelefteq \operatorname{Aut}(G)$).
- **تمرین حل‌شدهٔ ۷ بخش ۵۰۲۰۱ (چاپی ۲۱۸ — قضیهٔ کلیدی $\operatorname{Aut}(\mathbb{Z}_n) \cong U_n$):** نگاشت $\alpha : \operatorname{Aut}(\mathbb{Z}_n) \to U_n$ را با ضابطهٔ $\alpha(f) = f([1])$ تعریف کنید:
  - *خوش‌تعریفی:* چون $o(f([1])) = o([1]) = n$، پس $f([1])$ مولد $\mathbb{Z}_n$ و لذا عضو $U_n$ است.
  - *همریختی:* اگر $g([1]) = [k]$ باشد، آنگاه:
    $$\alpha(f \circ g) = f(g([1])) = f([k]) = k f([1]) = [k] f([1]) = \alpha(f)\alpha(g)$$
  - *یک‌به‌یکی:* اگر $f \in \ker\alpha$ باشد، $f([1]) = [1]$ و لذا برای هر $[m] \in \mathbb{Z}_n$ داریم $f([m]) = mf([1]) = [m]$؛ پس $\ker\alpha = \{i\}$ و $\alpha$ یک‌به‌یک است.
  - *پوشایی:* برای هر $[t] \in U_n$ (با $\gcd(t, n) = 1$)، نگاشت $f([m]) = [mt]$ خوش‌تعریف، همریختی و یک‌به‌یک است (و چون $\mathbb{Z}_n$ متناهی است پوشا هم هست)، پس $f \in \operatorname{Aut}(\mathbb{Z}_n)$ و $\alpha(f) = [t]$.
  در نتیجه $\operatorname{Aut}(\mathbb{Z}_n) \cong U_n$.
- **مثال تکمیلی (تمرین حل‌شدهٔ ۶ بخش ۶۰۱۰۱، چاپی ۲۴۶):** در [[g-v4|$V_4 \cong \mathbb{Z}_2 \times \mathbb{Z}_2$]]، سه عضو ناهمانی $a, b, c$ همگی مرتبهٔ $2$ دارند و مجموع هر دو تای آن‌ها سومی است. هر خودریختی روی $\{a, b, c\}$ یک جایگشت ایجاد می‌کند و برعکس هر یک از $6$ جایگشت این سه عضو یک خودریختی می‌سازد؛ پس $|\operatorname{Aut}(V_4)| = 6$ (در واقع $\operatorname{Aut}(V_4) \cong S_3$).

**هرشتاین (بخش ۲.۵، چاپی ۸۲–۸۳ و مسائل ۲۶، ۲۸ و ۳۴ ص ۹۱):**
- **مثال ۹ (چاپی ۸۲–۸۳ — خودریختی داخلی):** هرشتاین نگاشت $\varphi_a(x) = a^{-1}xa$ را برای $a \in G$ ثابت معرفی می‌کند و با سه گام ساده نشان می‌دهد که یک خودریختی است (همریختی چون $\varphi_a(xy) = a^{-1}xya = (a^{-1}xa)(a^{-1}ya)$، یک‌به‌یکی با حذف از چپ و راست، و پوشایی با $\varphi_a(axa^{-1}) = x$). در مسئلهٔ ۲۶ همین مفهوم را با قرارداد $\sigma_a(g) = aga^{-1}$ به‌کار می‌برد.
- **مسائل ۲۶، ۲۸ و ۳۴ (چاپی ۹۱):** هرشتاین در این سه تمرین نتیجهٔ ساختاریافتهٔ زیبایی را طرح می‌کند: مجموعهٔ کل خودریختی‌ها $\mathcal{A}(G) = \operatorname{Aut}(G)$ تحت ترکیب گروه است؛ نگاشت $\psi : G \to \operatorname{Aut}(G)$ با ضابطهٔ $\psi(a) = \sigma_a$ یک همریختی است که هستهٔ آن برابر **مرکز گروه** است ($\ker\psi = Z(G)$)؛ و مجموعهٔ خودریختی‌های داخلی $I(G) = \{\sigma_a \mid a \in G\}$ یک زیرگروه نرمال در $\operatorname{Aut}(G)$ است ($I(G) \trianglelefteq \operatorname{Aut}(G)$).
