// Global State
const state = {
    xp: parseInt(localStorage.getItem('math_xp') || '0'),
    level: parseInt(localStorage.getItem('math_level') || '1'),
    unlockedLessons: [0],
    completedLessons: []
};

try {
    const unl = localStorage.getItem('math_unlocked');
    if (unl) state.unlockedLessons = JSON.parse(unl);

    const cmp = localStorage.getItem('math_completed');
    if (cmp) state.completedLessons = JSON.parse(cmp);
} catch (e) {
    console.error("Local storage decode error. Resetting.", e);
}

function saveState() {
    localStorage.setItem('math_xp', state.xp);
    localStorage.setItem('math_level', state.level);
    localStorage.setItem('math_unlocked', JSON.stringify(state.unlockedLessons));
    localStorage.setItem('math_completed', JSON.stringify(state.completedLessons));
    updateStatsUI();
}

// Curriculum
const lessons = [
    {
        id: 0,
        title: "Основы случайных величин (СВ)",
        theory: `
            <p><strong>Случайная величина (СВ)</strong> — это величина, которая в результате испытания принимает то или иное значение, причем заранее неизвестно, какое именно.</p>
            <p><strong>Обозначения:</strong></p>
            <ul>
                <li>Заглавные буквы (\(X, Y, Z\)) — сами случайные величины.</li>
                <li>Строчные буквы (\(x, y, z\)) — их возможные значения.</li>
            </ul>
            <h3>Виды СВ:</h3>
            <ol>
                <li><strong>Дискретные:</strong> значения можно пересчитать (1, 2, 3...). Пример: число детей в семье, выпавшие очки на кубике.</li>
                <li><strong>Непрерывные:</strong> принимают любые значения из некоторого интервала. Пример: рост, вес, время ожидания автобуса.</li>
            </ol>
        `,
        task: "Как называется величина, значения которой можно пересчитать (например, 0, 1, 2)? Выберите: <i>дискретная</i> или <i>непрерывная</i>.",
        validate: (input) => input.toLowerCase().includes('дискрет'),
        hint: "Дискретная величина — это та, которую можно 'дискретизировать', то есть посчитать по пальцам."
    },
    {
        id: 1,
        title: "Закон распределения",
        theory: `
            <p>Для дискретной СВ закон распределения часто задается таблицей. В первой строке — значения \(x_i\), во второй — их вероятности \(p_i\).</p>
            <table class="prob-table">
                <tr><th>\(X\)</th><td>\(x_1\)</td><td>\(x_2\)</td><td>...</td><td>\(x_n\)</td></tr>
                <tr><th>\(P\)</th><td>\(p_1\)</td><td>\(p_2\)</td><td>...</td><td>\(p_n\)</td></tr>
            </table>
            <p><strong>Главное условие:</strong> Сумма всех вероятностей в таблице всегда равна 1:</p>
            <p>\[\sum p_i = 1\]</p>
        `,
        task: "Дана таблица распределения: \(p_1 = 0.2\), \(p_2 = 0.5\), \(p_3 = ?\). Найдите пропущенную вероятность \(p_3\).",
        validate: (input) => parseFloat(input.replace(',', '.')) === 0.3,
        hint: "Сумма всех вероятностей должна быть равна 1. Значит, \(p_3 = 1 - (0.2 + 0.5)\)."
    },
    {
        id: 2,
        title: "Математическое ожидание \(M(X)\)",
        theory: `
            <p><strong>Математическое ожидание</strong> — это среднее значение СВ при большом числе испытаний.</p>
            <p>Формула для дискретной СВ:</p>
            <p>\[M(X) = \sum x_i p_i = x_1 p_1 + x_2 p_2 + ... + x_n p_n\]</p>
        `,
        task: "Дана СВ \(X\): \(x_1=10\) (\(p_1=0.4\)) и \(x_2=20\) (\(p_2=0.6\)). Найдите \(M(X)\).",
        validate: (input) => parseFloat(input.replace(',', '.')) === 16,
        hint: "Умножьте каждое значение на его вероятность и сложите: \(10 \times 0.4 + 20 \times 0.6\)."
    },
    {
        id: 3,
        title: "Дисперсия \(D(X)\) и отклонение \(\sigma(X)\)",
        theory: `
            <p><strong>Дисперсия \(D(X)\)</strong> характеризует меру разброса значений СВ вокруг её среднего значения.</p>
            <p>Формула: \(D(X) = M(X^2) - [M(X)]^2\)</p>
            <p><strong>Среднее квадратическое отклонение (СКО)</strong> — это корень из дисперсии:</p>
            <p>\[\sigma(X) = \sqrt{D(X)}\]</p>
        `,
        task: "Если дисперсия \(D(X) = 25\), чему равно среднее квадратическое отклонение \(\sigma(X)\)?",
        validate: (input) => parseFloat(input) === 5,
        hint: "Нужно извлечь квадратный корень из дисперсии. \(\sqrt{25} = ?\)"
    },
    {
        id: 4,
        title: "Мода (\(M_o\)) и Медиана (\(M_e\))",
        theory: `
            <p><strong>Мода (\(M_o\))</strong> — значение СВ, которое имеет наибольшую вероятность.</p>
            <p><strong>Медиана (\(M_e\))</strong> — значение, которое делит распределение пополам (накопленная вероятность достигает 0.5).</p>
        `,
        task: "В таблице СВ: \(x=\{1, 2, 3\}\) с вероятностями \(p=\{0.1, 0.7, 0.2\}\). Какое значение является модой?",
        validate: (input) => parseFloat(input) === 2,
        hint: "Посмотрите, у какого значения \(x\) самая большая вероятность \(p\)."
    },
    {
        id: 5,
        title: "Частные законы: Биномиальный",
        theory: `
            <p><strong>Биномиальный закон</strong> используется, когда проводится \(n\) независимых испытаний, в каждом из которых успех наступает с вероятностью \(p\).</p>
            <p>Формула Бернулли:</p>
            <p>\[P_n(k) = C_n^k p^k (1-p)^{n-k}\]</p>
        `,
        task: "Стрелок стреляет 3 раза. Вероятность попадания \(p=0.8\). Как называется такой закон распределения числа попаданий? (ответьте одним словом)",
        validate: (input) => input.toLowerCase().includes('биномиаль'),
        hint: "Это закон, связанный с 'двумя' (би) исходами в серии испытаний."
    },
    {
        id: 6,
        title: "Частные законы: Гипергеометрический",
        theory: `
            <p><strong>Гипергеометрический закон</strong> используется в задачах на выборку без возвращения.</p>
            <p>Пример: в урне \(N\) шаров, из них \(M\) белых. Извлекают \(n\) шаров. Вероятность того, что среди них окажется ровно \(k\) белых:</p>
            <p>\[P(X=k) = \frac{C_M^k \cdot C_{N-M}^{n-k}}{C_N^n}\]</p>
        `,
        task: "В урне 10 шаров (6 белых). Вытащили 3 шара. Как называется закон распределения числа белых шаров в этой выборке? (ответьте одним словом)",
        validate: (input) => input.toLowerCase().includes('гипергеометр'),
        hint: "Этот закон описывает выборку 'из группы', а не серию независимых попыток."
    },
    {
        id: 7,
        title: "Частные законы: Геометрический",
        theory: `
            <p><strong>Геометрический закон</strong> описывает число испытаний до появления первого успеха.</p>
            <p>Формула:</p>
            <p>\[P(X=k) = (1-p)^{k-1} \cdot p\]</p>
            <p>Где \(k\) — номер испытания, в котором впервые наступил успех.</p>
        `,
        task: "Мы подбрасываем кубик до тех пор, пока не выпадет шестерка. Как называется такой закон распределения числа бросков? (ответьте одним словом)",
        validate: (input) => input.toLowerCase().includes('геометрич'),
        hint: "Это закон 'ожидания первого успеха'."
    }
];

let currentLesson = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    updateStatsUI();
    renderPath();

    // Nav bindings
    document.getElementById('nav-path-main').onclick = () => switchView('view-path');
    document.getElementById('nav-profile').onclick = () => switchView('view-profile');
    document.getElementById('btn-back').onclick = () => switchView('view-path');
    document.getElementById('btn-reset').onclick = resetProgress;

    // Check Answer
    document.getElementById('btn-check').onclick = checkAnswer;
    document.getElementById('answer-input').onkeypress = (e) => {
        if (e.key === 'Enter') checkAnswer();
    };

    // Continue Button
    document.getElementById('btn-continue').onclick = finishLesson;
    document.getElementById('btn-finish-lesson').onclick = () => {
        document.getElementById('celebration-overlay').classList.add('hidden');
        switchView('view-path');
    };
});

function switchView(viewId) {
    document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
    document.getElementById(viewId).classList.remove('hidden');

    // update active nav
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    if (viewId === 'view-path') {
        document.getElementById('nav-path-main').classList.add('active');
        renderPath();
    }
    if (viewId === 'view-profile') {
        document.getElementById('nav-profile').classList.add('active');
        document.getElementById('profile-xp').innerText = state.xp;
        document.getElementById('profile-lessons').innerText = state.completedLessons.length;
    }
}

function updateStatsUI() {
    state.level = Math.floor(state.xp / 50) + 1;
    document.getElementById('user-xp').innerText = state.xp + ' XP';
    document.getElementById('user-lvl').innerText = 'Ур ' + state.level;
}

function renderPath() {
    const container = document.getElementById('path-container');
    container.innerHTML = '';

    lessons.forEach((lesson, index) => {
        const isUnlocked = state.unlockedLessons.includes(lesson.id);
        const isCompleted = state.completedLessons.includes(lesson.id);

        const node = document.createElement('div');
        node.className = 'path-node';

        if (index > 0) {
            const conn = document.createElement('div');
            conn.className = 'path-connector';
            node.appendChild(conn);
        }

        let icon = isCompleted ? 'check' : (isUnlocked ? 'star' : 'lock');
        let classes = 'node-btn';
        if (isCompleted) classes += ' completed';
        else if (isUnlocked) classes += ' unlocked';

        node.innerHTML += `
            <button class="${classes}" onclick="${isUnlocked ? "startLesson(" + lesson.id + ")" : ''}">
                <i data-lucide="${icon}"></i>
            </button>
            <div class="node-title">${lesson.title}</div>
        `;
        container.appendChild(node);
    });
    lucide.createIcons();
}

function startLesson(id) {
    currentLesson = lessons.find(l => l.id == id);

    // Setup UI
    document.getElementById('lesson-title').innerText = currentLesson.title;
    document.getElementById('lesson-content').innerHTML = currentLesson.theory;
    document.getElementById('lesson-task-text').innerHTML = currentLesson.task;
    document.getElementById('answer-input').value = '';
    document.getElementById('results-container').innerHTML = '<div class="empty-state">Введите ответ и нажмите «Проверить»</div>';

    // Reset Footer
    const footer = document.getElementById('lesson-footer');
    footer.className = 'lesson-footer hidden';
    document.getElementById('ai-mentor').classList.add('hidden');
    document.getElementById('lesson-progress').style.width = '0%';

    switchView('view-lesson');

    // Trigger MathJax
    if (window.MathJax) {
        window.MathJax.typesetPromise();
    }
}

function checkAnswer() {
    if (!currentLesson) return;

    const input = document.getElementById('answer-input').value.trim();
    if (!input) return;

    const footer = document.getElementById('lesson-footer');
    const aiMentor = document.getElementById('ai-mentor');
    const mentorTxt = document.getElementById('mentor-text');
    const resContainer = document.getElementById('results-container');

    const isCorrect = currentLesson.validate(input);

    footer.classList.remove('hidden');
    if (isCorrect) {
        footer.className = 'lesson-footer success';
        document.getElementById('feedback-title').innerText = "Супер!";
        document.getElementById('feedback-desc').innerText = "Вы абсолютно правы.";
        document.getElementById('feedback-icon').innerHTML = '<i data-lucide="check-circle"></i>';
        document.getElementById('lesson-progress').style.width = '100%';
        resContainer.innerHTML = '<div style="color:var(--primary); font-size: 24px; font-weight: bold;">Верно! 🎉</div>';
        aiMentor.classList.add('hidden');
    } else {
        footer.className = 'lesson-footer error';
        document.getElementById('feedback-title').innerText = "Пока не совсем точно";
        document.getElementById('feedback-desc').innerText = "Попробуйте еще раз или воспользуйтесь подсказкой.";
        document.getElementById('feedback-icon').innerHTML = '<i data-lucide="x-circle"></i>';
        resContainer.innerHTML = '<div style="color:var(--error); font-size: 20px;">Неверный ответ. Попробуйте еще раз!</div>';

        // Show mentor
        aiMentor.classList.remove('hidden');
        mentorTxt.innerText = "Подсказка: " + currentLesson.hint;
        document.querySelector('.practice-panel').classList.add('shake');
        setTimeout(() => document.querySelector('.practice-panel').classList.remove('shake'), 400);
    }
    lucide.createIcons();
}

function finishLesson() {
    if (!state.completedLessons.includes(currentLesson.id)) {
        state.completedLessons.push(currentLesson.id);
        state.xp += 10;

        // Unlock next
        const idx = lessons.findIndex(l => l.id == currentLesson.id);
        if (idx >= 0 && idx + 1 < lessons.length) {
            const nextId = lessons[idx + 1].id;
            if (!state.unlockedLessons.includes(nextId)) {
                state.unlockedLessons.push(nextId);
            }
        }

        saveState();
        renderPath();

        // Show celebration
        document.getElementById('celebration-overlay').classList.remove('hidden');
    } else {
        switchView('view-path');
    }
}

function resetProgress() {
    if (confirm("Вы уверены, что хотите сбросить весь прогресс?")) {
        localStorage.removeItem('math_xp');
        localStorage.removeItem('math_level');
        localStorage.removeItem('math_unlocked');
        localStorage.removeItem('math_completed');
        location.reload();
    }
}
