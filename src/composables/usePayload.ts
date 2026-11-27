export function usePayload() {
  function executePayload(code: string) {
    const iframe = document.createElement('iframe')

    iframe.setAttribute('sandbox', 'allow-scripts')
    iframe.style.display = 'none'

    iframe.srcdoc = `
      <!DOCTYPE html>
      <html>
        <body>
          <script>
            try {
              ${code.replace(/<\/script/gi, '<\\/script')}
            } catch (error) {
              console.error('Payload error:', error)
            }
          <\/script>
        </body>
      </html>
    `

    document.body.appendChild(iframe)

    window.setTimeout(() => {
      iframe.remove()
    }, 5000)
  }

  return { executePayload }
}
