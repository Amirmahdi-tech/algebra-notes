**تعریف [[g-quotient|گروه خارج‌قسمتی]] (صفحهٔ ۲۱):** هرگاه $N \trianglelefteq G$ باشد، مجموعهٔ $G/N = \{aN \mid a \in G\} = \{Na \mid a \in G\}$ با عمل خوش‌تعریف $(aN)(bN) = (ab)N$ یک [[g-group|گروه]] است و آن را **گروه خارج‌قسمتی $G$ به پیمانهٔ $N$** می‌نامیم.

**قضیهٔ هم‌ارزی شرط‌های نرمال بودن (صفحهٔ ۲۱):** فرض کنید $N \le G$. گزاره‌های زیر معادل‌اند:
1. $N \trianglelefteq G$ (یعنی $\forall a \in G : aN = Na$).
2. $\forall a \in G, \; a^{-1}Na = N$.
3. $\forall a \in G, \; a^{-1}Na \subseteq N$.
4. $\forall a \in G \; \forall n \in N, \; n^a = a^{-1}na \in N$.

**برهان دوری ($1 \Rightarrow 2 \Rightarrow 3 \Rightarrow 4 \Rightarrow 1$):**
- $1 \Rightarrow 2$: چون $aN = Na$، ضرب از چپ در $a^{-1}$ می‌دهد $N = a^{-1}aN = a^{-1}Na$.
- $2 \Rightarrow 3$: واضح است (تساوی زیرمجموعه بودن را نتیجه می‌دهد).
- $3 \Rightarrow 4$: برای $a \in G$ و $n \in N$ داریم $n^a = a^{-1}na \in a^{-1}Na \subseteq N$.
- $4 \Rightarrow 1$: برای $a \in G$ و $n \in N$ داریم $a^{-1}na \in N$، پس $n' \in N$ هست که $a^{-1}na = n' \implies na = an' \in aN$؛ لذا $Na \subseteq aN$. با جای‌گذاری $a^{-1}$ به‌جای $a$ داریم $Na^{-1} \subseteq a^{-1}N$ و با ضرب از چپ و راست در $a$ نتیجه می‌شود $aN \subseteq Na$. پس $aN = Na$.

**مثال (صفحهٔ ۲۱ پایین):** [[g-sn-an|$A_n$]] $\trianglelefteq S_n$؛ چون اگر $\alpha \in A_n$ (زوج) و $\beta \in S_n$ باشد، $\beta^{-1}$ و $\beta$ هم‌زوجیت‌اند، پس $\alpha^\beta = \beta^{-1}\alpha\beta$ حاصل‌ضرب جایگشت‌هایی با مجموع زوجیت زوج است، لذا $\alpha^\beta \in A_n$.
