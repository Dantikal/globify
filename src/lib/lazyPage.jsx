import { lazy, useState } from 'react'

// lazy() с предзагрузкой: если модуль уже загружен, рендерим его синхронно.
// Нужно для пререндеринга и гидратации без мигания.
export function lazyPage(load) {
  let Loaded = null
  const Lazy = lazy(load)
  function Page(props) {
    const [Component] = useState(() => Loaded || Lazy)
    return <Component {...props} />
  }
  Page.preload = () =>
    load().then((m) => {
      Loaded = m.default
    })
  return Page
}
