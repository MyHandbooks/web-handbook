# Нативные dialog и popover без лишнего JS

Современный HTML предоставляет встроенные механизмы для модальных окон (`<dialog>`) и всплывающих подсказок/меню (`popover`), которые сами управляют слоем Top Layer, `Esc` и фокусом.

## Модальное окно через `<dialog>`

- `dialog.showModal()` открывает окно в **Top Layer** (поверх всех `z-index`), добавляет `::backdrop`, блокирует фон через `inert` и закрывается по клавише `Esc`.
- `dialog.show()` открывает немодальное окно (без блокировки фона).
- Форма внутри `<dialog>` с `<form method="dialog">` автоматически закрывает окно при сабмите и передаёт `value` нажатой кнопки в `dialog.returnValue`.

```html
<button type="button" onclick="confirmModal.showModal()">Удалить</button>

<dialog id="confirmModal" closedby="any">
  <h2>Удалить элемент?</h2>
  <form method="dialog">
    <button value="cancel">Отмена</button>
    <button value="confirm">Удалить</button>
  </form>
</dialog>
```

## Лёгкие меню и тултипы через `popover`

Атрибут `popover` подходит для выпадающих меню, подсказок и уведомлений, где не нужно блокировать остальную страницу:

```html
<button type="button" popovertarget="menu-pop">Меню</button>

<div id="menu-pop" popover>
  <button type="button">Профиль</button>
  <button type="button">Выйти</button>
</div>
```

- `popover="auto"` (по умолчанию) — закрывается при клике вне элемента, по `Esc` и при открытии другого `popover`.
- `popover="manual"` — не закрывается автоматически (удобно для toast-уведомлений).

:::widget html-dialog-preview

## Подводные камни

1. **Стилизация закрытого `<dialog>`:** если задать `dialog { display: flex; }` напрямую, окно станет видимым даже без атрибута `open`. Всегда пишите `dialog[open] { display: flex; }` или перебивайте `[hidden]`!
2. **Анимация закрытия:** Top Layer переключает `display: none` мгновенно; для плавного появления/исчезновения используйте `@starting-style` и `transition-behavior: allow-discrete`.
