(function () {
  var match = document.cookie.match(/(?:^|; )rn_theme=(light|dark)/)
  var dark = match ? match[1] === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
})()
