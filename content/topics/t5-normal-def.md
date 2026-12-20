**بررسی خوش‌تعریفی (صفحهٔ ۲۰):** عمل $(aH)(bH) = abH$ خوش‌تعریف است هرگاه:
$$\begin{cases} aH = cH \\ bH = dH \end{cases} \implies abH = cdH$$
چون $aH = cH$ و $bH = dH$، عناصری $h, h' \in H$ هست که $c = ah$ و $d = bh'$. پس:
$$cdH = ahbh'H = ahbH$$
اگر بتوانیم $hb$ را به‌شکل $bh''$ (برای یک $h'' \in H$) بنویسیم (یعنی **$Hb = bH$**)، آنگاه:
$$ahbH = abh''H = abH$$

**قضیهٔ شرط لازم و کافی (صفحهٔ ۲۰):** عمل $(aH)(bH) = abH$ روی $G/H$ خوش‌تعریف است $\iff \forall a \in G, \; aH = Ha$.
- *برهان کفایت ($\Leftarrow$):* بالا ثابت شد (اگر $Hb = bH$ باشد، به ازای $h \in H$ عنصری $h'' \in H$ هست که $hb = bh''$).
- *برهان ضرورت ($\Rightarrow$):* فرض کنید عمل خوش‌تعریف باشد. برای $h \in H$ و $a \in G$ دلخواه داریم $hH = eH$ و $aH = aH$. با ضرب:
  $$hHaH = eHaH \implies haH = aH \implies \exists h' \in H : ha = ah'$$
  پس $Ha \subseteq aH$. چون $a \in G$ دلخواه است، با جای‌گذاری $a^{-1}$ داریم $Ha^{-1} \subseteq a^{-1}H$. با ضرب از چپ و راست در $a$ به دست می‌آید $aH \subseteq Ha$. لذا $aH = Ha$.

**تعریف [[g-normal|زیرگروه نرمال]] (صفحهٔ ۲۰ پایین):** فرض کنید $H \le G$. زیرگروه $H$ را **نرمال** می‌گوییم هرگاه برای هر $a \in G$ داشته باشیم $aH = Ha$، و می‌نویسیم $H \trianglelefteq G$.
