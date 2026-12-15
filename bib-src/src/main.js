// Thin composer: wires the bib-pods widget and the book-prompt dialog together and
// configures cori-sdk with the app's identifying strings.
import { setStorageConfig } from "cori-sdk/storage/index.js"
import { CORI, parseTurtle } from "cori-sdk/utils.js"
import configTtl from "../definitions/config.ttl.js"
import { installBookPrompt } from "./book-prompt.js"
import { installWidget } from "./widget.js"
import "./vocab.js"

const configStore = parseTurtle(configTtl)
const configLookup = (iri) => configStore.getObjects(null, iri, null)[0]?.value
setStorageConfig({
    appName: configLookup(CORI + "appName"),
    profileFilename: configLookup(CORI + "profileFilename"),
    provenanceFilename: configLookup(CORI + "provenanceFilename"),
    provenanceGenerator: configLookup(CORI + "provenanceGenerator"),
})

// A Solr select URL stored under this key in the browser's localStorage takes precedence
// over the built-in endpoint, in this browser only:
//   localStorage.setItem("bib-pods-solr-endpoint", "http://localhost:8983/solr/interim-index/select")
const SOLR_ENDPOINT_OVERRIDE_KEY = "bib-pods-solr-endpoint"

export async function mount(root, { solrEndpoint, qdrantEndpoint, solidCallbackUrl, landing, mainHref } = {}) {
    const solrOverride = localStorage.getItem(SOLR_ENDPOINT_OVERRIDE_KEY)
    if (solrOverride) {
        console.log(`[bib-pods] Solr endpoint from localStorage: ${solrOverride}`)
        solrEndpoint = solrOverride
    }
    // book-prompt must exist before the widget's applyState first decorates cards,
    // since decorate-cards calls openBookPrompt on user click.
    let applyState = () => {}
    const openBookPrompt = installBookPrompt(root, { onSaved: () => applyState() })
    const widget = await installWidget(root, { solrEndpoint, qdrantEndpoint, solidCallbackUrl, openBookPrompt, landing, mainHref })
    applyState = widget.applyState
}
