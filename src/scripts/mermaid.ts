// <mermaid-diagram code="…"> рисует диаграмму в браузере и перерисовывает её при смене темы.
// Mermaid загружается только на страницах, где есть диаграмма.
let count = 0

const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default')

class MermaidDiagram extends HTMLElement {
  #drawn = ''
  #observer = new MutationObserver(() => this.#draw())

  connectedCallback() {
    this.#observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    void this.#draw()
  }

  disconnectedCallback() {
    this.#observer.disconnect()
  }

  async #draw() {
    const mode = theme()
    if (this.#drawn === mode) return
    this.#drawn = mode
    const code = this.getAttribute('code') ?? ''
    const { default: mermaid } = await import('mermaid')
    // Тему переключили, пока шла загрузка: нарисует следующий вызов.
    if (theme() !== mode) return
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: mode,
      // Этим шрифтом Mermaid измеряет подписи: если он другой, текст обрежется.
      fontFamily: getComputedStyle(document.body).fontFamily,
    })
    try {
      this.innerHTML = (await mermaid.render(`mermaid-${++count}`, code)).svg
      this.removeAttribute('data-mermaid-error')
    } catch (error) {
      console.error('Не удалось нарисовать диаграмму', error)
      this.setAttribute('data-mermaid-error', String(error))
      this.textContent = code
    }
  }
}

customElements.define('mermaid-diagram', MermaidDiagram)
