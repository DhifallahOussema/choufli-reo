import { useContent } from './ContentProvider'
/** A short editable text from the site_texts table. */
export default function SiteText({ k }: { k: string }) {
  return <>{useContent().texts[k] ?? ''}</>
}
