دو گام تکمیلی برای تسلط کامل بر صفحهٔ ۲۱:

1. **تکمیل $4 \Rightarrow 1$:** از $Na^{-1} \subseteq a^{-1}N$ کافی است از چپ و راست در $a$ ضرب کنیم:
   $$a(Na^{-1})a \subseteq a(a^{-1}N)a \implies aN \subseteq Na$$
   و با کنار هم گذاشتن $Na \subseteq aN$ و $aN \subseteq Na$ به تساوی $aN = Na$ می‌رسیم.
2. **چرا $A_n \trianglelefteq S_n$ با «زوجیت» در یک خط تمام می‌شود؟** اگر تابع علامت $\operatorname{sgn}(\sigma) \in \{+1, -1\}$ را در نظر بگیریم، برای هر $\alpha \in A_n$ ($\operatorname{sgn}(\alpha) = +1$) و هر $\beta \in S_n$:
   $$\operatorname{sgn}(\beta^{-1}\alpha\beta) = \operatorname{sgn}(\beta)^{-1}\operatorname{sgn}(\alpha)\operatorname{sgn}(\beta) = \operatorname{sgn}(\beta)^{-1}(+1)\operatorname{sgn}(\beta) = +1$$
   پس $\beta^{-1}\alpha\beta$ زوج و عضو $A_n$ است! *(اگر هم در $n = 1$ باشد $A_1 = S_1$ که بدیهی نرمال است؛ برای $n \ge 2$ اندیس $[S_n : A_n] = 2$ است و اصلاً هر زیرگروه با اندیس ۲ همیشه نرمال است!)*
