**یادآوری و معیار [[g-element-order|مرتبه]] برای گروه دوری متناهی:**
- هرگاه $G$ گروهی دوری و متناهی باشد، داریم $\exists g \in G : o(g) = |G|$ (چون $G = \langle g \rangle$ و $|\langle g \rangle| = o(g)$).
- به عکس، هرگاه $G$ متناهی و عضوی $g \in G$ با $o(g) = |G|$ موجود باشد، با قرار دادن $H = \langle g \rangle$ داریم $|H| = o(g) = |G|$ و لذا $H = G$ و $G$ دوری است.

**نتیجه:** در گروه متناهی $G$،
$$G \;\text{دوری نیست} \iff \forall g \in G, \quad o(g) \lneq |G|$$

**سوال (مثال نامتناهی غیردوری):** آیا $(\mathbb{Q}, +)$ دوری است؟

**حل کلاس:** $\frac{m}{n} \in \mathbb{Q}$ را دلخواه فرض کنید و $H = \langle \frac{m}{n} \rangle$. در واقع داریم:

$$H = \left\{\frac{km}{n} \;\middle|\; k \in \mathbb{Z}\right\} = \mathbb{Q}$$

عضو $\frac{m}{2n} \in \mathbb{Q}$ را در نظر بگیرید؛ آیا $\frac{m}{2n} \in H$؟

$$\exists k \in \mathbb{Z} \quad \frac{km}{n} = \frac{m}{2n} \longrightarrow k = \frac{1}{2} \quad (\text{تناقض})$$
