/* Тема 7. Тригонометрия */
window.SKANAVI_TOPICS = window.SKANAVI_TOPICS || [];
window.SKANAVI_TOPICS.push({
  id: "trigonometriya",
  title: "Тригонометрия",
  description: "Значения тригонометрических функций в замечательных углах, тождества и простейшие тригонометрические уравнения.",
  problems: [
    {
      id: "trigonometriya-1",
      level: "A",
      title: "Значения в замечательных углах",
      statement: String.raw`Вычислите: $$2\sin\frac{\pi}{6}-3\cos\frac{\pi}{3}+4\operatorname{tg}\frac{\pi}{4}$$`,
      hint: "Вспомните табличные значения: sin 30° = 1/2, cos 60° = 1/2, tg 45° = 1.",
      answer: String.raw`$$3{,}5$$`,
      steps: [
        {
          title: "Переводим радианы в градусы (если так проще)",
          html: String.raw`<p>$\frac{\pi}{6}=30^\circ$, $\frac{\pi}{3}=60^\circ$, $\frac{\pi}{4}=45^\circ$. Из табличных значений:</p>$$\sin 30^\circ=\frac{1}{2},\qquad \cos 60^\circ=\frac{1}{2},\qquad \operatorname{tg} 45^\circ=1$$`
        },
        {
          title: "Подставляем в выражение",
          html: String.raw`<p>Заменяем каждую функцию её числом:</p>$$2\cdot\frac{1}{2}-3\cdot\frac{1}{2}+4\cdot 1$$`
        },
        {
          title: "Считаем",
          html: String.raw`<p>По порядку действий: сначала умножение, потом сложение и вычитание.</p>$$1-1{,}5+4=3{,}5$$`
        }
      ]
    },
    {
      id: "trigonometriya-2",
      level: "B",
      title: "Упрощение тригонометрического выражения",
      statement: String.raw`Упростите выражение: $$\frac{1}{\operatorname{tg}\alpha}+\frac{1}{\operatorname{ctg}\alpha}$$`,
      hint: "Выразите тангенс и котангенс через синус и косинус: tg α = sin α / cos α, ctg α = cos α / sin α. Вспомните основное тригонометрическое тождество.",
      answer: String.raw`$$\frac{1}{\sin\alpha\cos\alpha}$$, или короче: $$\frac{2}{\sin 2\alpha}$$ (при $\sin\alpha\neq 0$ и $\cos\alpha\neq 0$).`,
      steps: [
        {
          title: "Переводим тангенс и котангенс",
          html: String.raw`<p>Перевёрнутый тангенс — это котангенс, а котангенс — это $\frac{\cos\alpha}{\sin\alpha}$:</p>$$\frac{1}{\operatorname{tg}\alpha}=\frac{\cos\alpha}{\sin\alpha},\qquad \frac{1}{\operatorname{ctg}\alpha}=\frac{\sin\alpha}{\cos\alpha}$$`
        },
        {
          title: "Приводим к общему знаменателю",
          html: String.raw`<p>Общий знаменатель — $\sin\alpha\cos\alpha$:</p>$$\frac{\cos\alpha}{\sin\alpha}+\frac{\sin\alpha}{\cos\alpha}=\frac{\cos^2\alpha+\sin^2\alpha}{\sin\alpha\cos\alpha}$$`
        },
        {
          title: "Применяем основное тождество",
          html: String.raw`<p>В числителе — основное тригонометрическое тождество: $\sin^2\alpha+\cos^2\alpha=1$.</p>$$\frac{\cos^2\alpha+\sin^2\alpha}{\sin\alpha\cos\alpha}=\frac{1}{\sin\alpha\cos\alpha}$$`
        },
        {
          title: "Бонус: запись через двойной угол",
          html: String.raw`<p class="note">Если умножить числитель и знаменатель на 2, получится ещё более компактный вид, потому что $\sin 2\alpha=2\sin\alpha\cos\alpha$: $\;\frac{2}{\sin 2\alpha}$.</p>`
        }
      ]
    },
    {
      id: "trigonometriya-3",
      level: "C",
      title: "Тригонометрическое уравнение",
      statement: String.raw`Решите уравнение: $$2\sin^2 x-\cos x=1$$`,
      hint: "Используйте тождество sin²x = 1 − cos²x, чтобы выразить всё через косинус. Затем сделайте замену t = cos x и решите квадратное уравнение.",
      answer: String.raw`$$x=\pm\frac{\pi}{3}+2\pi k;\qquad x=\pi+2\pi k,\quad k\in\mathbb{Z}$$`,
      steps: [
        {
          title: "Приводим всё к косинусу",
          html: String.raw`<p>Заменяем $\sin^2 x$ на $1-\cos^2 x$:</p>$$2(1-\cos^2 x)-\cos x=1$$`
        },
        {
          title: "Раскрываем скобки и переносим",
          html: String.raw`<p>$$2-2\cos^2 x-\cos x-1=0\quad\Rightarrow\quad 2\cos^2 x+\cos x-1=0$$</p>`
        },
        {
          title: "Замена и квадратное уравнение",
          html: String.raw`<p>Пусть $t=\cos x$, причём $|t|\leq 1$ (косинус никогда не больше 1 и не меньше −1):</p>$$2t^2+t-1=0$$<p>Дискриминант: $D=1+8=9$, $\sqrt{D}=3$.</p>$$t=\frac{-1\pm 3}{4}\quad\Rightarrow\quad t_1=\frac{1}{2},\quad t_2=-1$$<p>Оба значения лежат в отрезке $[-1;1]$ — годятся.</p>`
        },
        {
          title: "Возвращаемся к уравнению cos x = …",
          html: String.raw`<p>• $\cos x=\frac{1}{2}$ — это известные углы $\pm 60^\circ$, то есть:</p>$$x=\pm\frac{\pi}{3}+2\pi k$$<p>• $\cos x=-1$ — это угол $180^\circ$:</p>$$x=\pi+2\pi k$$<p>где $k$ — любое целое число.</p>`
        }
      ]
    }
  ]
});