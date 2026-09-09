// Renders one JSON-LD <script> tag from a plain object. Google reads
// structured data anywhere in the DOM, not only inside <head>, so this
// doesn't need React 19's head-hoisting the way SEO.jsx's tags do.
// dangerouslySetInnerHTML is the correct, standard tool here — the content
// is JSON.stringify'd data this app already controls, never raw user input,
// and passing it as JSX children would get HTML-escaped and corrupt the JSON.
function StructuredData({ data }) {
  if (!data) return null
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export default StructuredData
