const tokenKey = "users-service-token";
const userKey = "users-service-user";

// Локальное состояние страницы: JWT-токен и пользователь, который вошел в систему.
const state = {
  token: localStorage.getItem(tokenKey),
  currentUser: readStoredUser(),
};

// Все DOM-элементы собраны в одном объекте, чтобы не искать их по странице в каждом обработчике.
const elements = {
  healthDot: document.querySelector("#healthDot"),
  healthText: document.querySelector("#healthText"),
  logoutButton: document.querySelector("#logoutButton"),
  loginForm: document.querySelector("#loginForm"),
  registerForm: document.querySelector("#registerForm"),
  usersTableBody: document.querySelector("#usersTableBody"),
  loadUsersButton: document.querySelector("#loadUsersButton"),
  lookupForm: document.querySelector("#lookupForm"),
  blockForm: document.querySelector("#blockForm"),
  lookupResult: document.querySelector("#lookupResult"),
  blockResult: document.querySelector("#blockResult"),
  roleBadge: document.querySelector("#roleBadge"),
  currentUserId: document.querySelector("#currentUserId"),
  currentUserEmail: document.querySelector("#currentUserEmail"),
  currentUserName: document.querySelector("#currentUserName"),
  currentUserStatus: document.querySelector("#currentUserStatus"),
  toast: document.querySelector("#toast"),
};

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(userKey));
  } catch {
    return null;
  }
}

// Универсальная функция для запросов к backend API. Она сама добавляет JWT в Authorization.
async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Ошибка ${response.status}`);
  }

  return data;
}

// Небольшое всплывающее сообщение для результата действий пользователя.
function showToast(message, type = "success") {
  elements.toast.textContent = message;
  elements.toast.className = `toast show ${type === "error" ? "error" : ""}`;
  window.setTimeout(() => {
    elements.toast.className = "toast";
  }, 3200);
}

// Приводит дату из API к привычному русскому формату.
function formatDate(value) {
  return new Intl.DateTimeFormat("ru-RU").format(new Date(value));
}

// Готовит пользователя к красивому выводу в блоках результата.
function formatUser(user) {
  return JSON.stringify(
    {
      id: user.id,
      fullName: user.fullName,
      birthDate: formatDate(user.birthDate),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    null,
    2,
  );
}

// Обновляет блок "Текущий пользователь" после входа, выхода или блокировки.
function updateSessionView() {
  const user = state.currentUser;

  elements.currentUserId.textContent = user?.id ?? "-";
  elements.currentUserEmail.textContent = user?.email ?? "-";
  elements.currentUserName.textContent = user?.fullName ?? "-";
  elements.currentUserStatus.textContent = user ? (user.isActive ? "Активен" : "Заблокирован") : "-";

  elements.roleBadge.textContent = user?.role ?? "Нет входа";
  elements.roleBadge.className = `role-badge ${user?.role ?? ""}`;
}

// Сохраняет успешную авторизацию, чтобы страница помнила пользователя после перезагрузки.
function setSession(token, user) {
  state.token = token;
  state.currentUser = user;
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(userKey, JSON.stringify(user));
  updateSessionView();
}

// Очищает авторизацию на клиенте.
function clearSession() {
  state.token = null;
  state.currentUser = null;
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
  updateSessionView();
  renderUsers([]);
}

// Рисует таблицу пользователей. Обычно этот блок нужен админу.
function renderUsers(users) {
  if (!users.length) {
    elements.usersTableBody.innerHTML = '<tr><td colspan="6" class="empty-cell">Нет данных</td></tr>';
    return;
  }

  elements.usersTableBody.innerHTML = users
    .map((user) => {
      const statusClass = user.isActive ? "active" : "blocked";
      const statusText = user.isActive ? "Активен" : "Заблокирован";
      const blockDisabled = user.isActive ? "" : "disabled";

      return `
        <tr>
          <td>${escapeHtml(user.fullName)}</td>
          <td>${escapeHtml(user.email)}</td>
          <td><span class="role-badge ${user.role}">${user.role}</span></td>
          <td><span class="status-badge ${statusClass}">${statusText}</span></td>
          <td>${escapeHtml(user.id)}</td>
          <td><button class="table-action" type="button" data-block-user="${user.id}" ${blockDisabled}>Блокировать</button></td>
        </tr>
      `;
    })
    .join("");
}

// Защищает таблицу от вставки HTML через пользовательские поля.
function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Проверяет, отвечает ли backend.
async function checkHealth() {
  try {
    await apiRequest("/health");
    elements.healthDot.className = "state-dot ok";
    elements.healthText.textContent = "Сервер работает";
  } catch {
    elements.healthDot.className = "state-dot fail";
    elements.healthText.textContent = "Сервер недоступен";
  }
}

// Загружает список пользователей через admin endpoint.
async function loadUsers() {
  const data = await apiRequest("/api/users");
  renderUsers(data.users);
}

// Переключение вкладок входа и регистрации.
document.querySelectorAll("[data-auth-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-auth-tab]").forEach((tab) => tab.classList.remove("active"));
    document.querySelectorAll("[data-auth-panel]").forEach((panel) => panel.classList.add("hidden"));

    button.classList.add("active");
    document.querySelector(`[data-auth-panel="${button.dataset.authTab}"]`).classList.remove("hidden");
  });
});

// Отправка формы логина.
elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);

  try {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(formData)),
    });

    setSession(data.accessToken, data.user);
    showToast("Вход выполнен");

    if (data.user.role === "admin") {
      await loadUsers();
    }
  } catch (error) {
    showToast(error.message, "error");
  }
});

// Отправка формы регистрации.
elements.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);

  try {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(formData)),
    });

    event.currentTarget.reset();
    showToast(`Пользователь создан: ${data.user.email}`);
  } catch (error) {
    showToast(error.message, "error");
  }
});

// Выход очищает токен только на клиенте. На сервере JWT остается действительным до истечения срока.
elements.logoutButton.addEventListener("click", () => {
  clearSession();
  showToast("Сессия очищена");
});

// Ручное обновление списка пользователей.
elements.loadUsersButton.addEventListener("click", async () => {
  try {
    await loadUsers();
    showToast("Список обновлен");
  } catch (error) {
    showToast(error.message, "error");
  }
});

// Получение одного пользователя по ID.
elements.lookupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = new FormData(event.currentTarget).get("id");

  try {
    const data = await apiRequest(`/api/users/${id}`);
    elements.lookupResult.textContent = formatUser(data.user);
  } catch (error) {
    elements.lookupResult.textContent = error.message;
    showToast(error.message, "error");
  }
});

// Блокировка пользователя через отдельную форму.
elements.blockForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = new FormData(event.currentTarget).get("id");

  try {
    const data = await blockUser(id);
    elements.blockResult.textContent = formatUser(data.user);
  } catch (error) {
    elements.blockResult.textContent = error.message;
    showToast(error.message, "error");
  }
});

// Блокировка пользователя кнопкой в таблице.
elements.usersTableBody.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-block-user]");

  if (!button) {
    return;
  }

  try {
    await blockUser(button.dataset.blockUser);
    await loadUsers();
  } catch (error) {
    showToast(error.message, "error");
  }
});

// Общая функция блокировки, чтобы не дублировать запрос в форме и таблице.
async function blockUser(id) {
  const data = await apiRequest(`/api/users/${id}/block`, {
    method: "PATCH",
  });

  if (state.currentUser?.id === data.user.id) {
    clearSession();
  }

  showToast("Пользователь заблокирован");
  return data;
}

// Инициализация страницы после загрузки JS.
checkHealth();
updateSessionView();
