(function () {
  // Заголовок приложения
  function createAppTitle(title) {
    const appTitle = document.createElement('h2');
    appTitle.textContent = title;
    return appTitle;
  }

  // Форма добавления дела
  function createTodoItemForm() {
    const form = document.createElement('form');
    form.classList.add('input-group', 'mb-3');

    const input = document.createElement('input');
    input.classList.add('form-control');
    input.placeholder = 'Введите название нового дела';

    const button = document.createElement('button');
    button.classList.add('btn', 'btn-primary');
    button.textContent = 'Добавить дело';
    button.disabled = true;

    form.append(input, button);

    return { form, input, button };
  }

  // Список
  function createTodoList() {
    const list = document.createElement('ul');
    list.classList.add('list-group');
    return list;
  }

  // Генерация ID
  function getNewId(itemsArray) {
    if (itemsArray.length === 0) return 1;
    return Math.max(...itemsArray.map(item => item.id)) + 1;
  }

  // Сохраняем данные в localStorage
  function saveTodoItems(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Загружаем из localStorage
  function loadTodoItems(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  // Создание одного элемента списка с кнопками и обработчиками
  function createTodoItem(itemData, todoItems, listName, updateItemsCallback) {
    const item = document.createElement('li');
    item.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center');
    item.textContent = itemData.name;

    if (itemData.done) {
      item.classList.add('list-group-item-success');
    }

    const buttonGroup = document.createElement('div');
    buttonGroup.classList.add('btn-group', 'btn-group-sm');

    const doneButton = document.createElement('button');
    doneButton.classList.add('btn', 'btn-success');
    doneButton.textContent = 'Готово';

    const deleteButton = document.createElement('button');
    deleteButton.classList.add('btn', 'btn-danger');
    deleteButton.textContent = 'Удалить';

    buttonGroup.append(doneButton, deleteButton);
    item.append(buttonGroup);

    // Обработчик "Готово"
    doneButton.addEventListener('click', () => {
      itemData.done = !itemData.done;
      saveTodoItems(listName, todoItems);
      item.classList.toggle('list-group-item-success');
    });

    // Обработчик "Удалить"
    deleteButton.addEventListener('click', () => {
      if (confirm('Вы уверены?')) {
        const newItems = todoItems.filter(i => i.id !== itemData.id);
        saveTodoItems(listName, newItems);
        item.remove();
        if (typeof updateItemsCallback === 'function') {
          updateItemsCallback(newItems);
        }
      }
    });

    return { item };
  }

  // Главная функция создания приложения
  function createTodoApp(container, title = 'Список дел', listName = 'default') {
    let todoItems = loadTodoItems(listName);

    const appTitle = createAppTitle(title);
    const todoItemForm = createTodoItemForm();
    const todoList = createTodoList();

    // Функция обновления массива todoItems
    function updateTodoItems(newItems) {
      todoItems = newItems;
    }

    // Отрисовка уже сохранённых дел
    for (const itemData of todoItems) {
      const todoItem = createTodoItem(itemData, todoItems, listName, updateTodoItems);
      todoList.append(todoItem.item);
    }

    // Добавление нового дела
    todoItemForm.form.addEventListener('submit', (e) => {
      e.preventDefault();

      const inputValue = todoItemForm.input.value.trim();
      if (!inputValue) return;

      const newTodo = {
        id: getNewId(todoItems),
        name: inputValue,
        done: false
      };

      todoItems.push(newTodo);
      saveTodoItems(listName, todoItems);

      const todoItem = createTodoItem(newTodo, todoItems, listName, updateTodoItems);
      todoList.append(todoItem.item);

      todoItemForm.input.value = '';
      todoItemForm.button.disabled = true;
    });

    // Включение/отключение кнопки "Добавить дело"
    todoItemForm.input.addEventListener('input', () => {
      todoItemForm.button.disabled = !todoItemForm.input.value.trim();
    });

    // Вставка всего в DOM
    container.append(appTitle, todoItemForm.form, todoList);
  }

  // Делаем доступной глобально
  window.createTodoApp = createTodoApp;
})();
